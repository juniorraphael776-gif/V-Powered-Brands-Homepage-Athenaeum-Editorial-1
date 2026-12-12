import * as Sentry from "@sentry/node";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import { registerRoutes } from "./routes.js";
import { createServer } from "http";
import { validateEnv } from "./validateEnv.js";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  sendDefaultPii: false,
});

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

declare module "express-session" {
  interface SessionData {
    adminId?: string;
    adminUsername?: string;
  }
}

let _appPromise: Promise<{
  app: express.Express;
  httpServer: ReturnType<typeof createServer>;
}> | null = null;

/**
 * Creates and initialises the Express app (DB migrations, routes, middleware).
 * Safe to call multiple times — returns the same promise after first call.
 * Does NOT start listening (that's the caller's job).
 */
export function getApp() {
  if (_appPromise) return _appPromise;

  _appPromise = (async () => {
    // Serverless-safe env check: never process.exit() (that crashes every
    // request with a non-JSON error). If config is incomplete, serve a minimal
    // app that returns a clean JSON 503 on /api so the client shows a readable
    // message instead of "Unexpected token 'A'… is not valid JSON".
    const missingEnv = validateEnv();
    if (missingEnv.length > 0) {
      const fallback = express();
      const fallbackHttpServer = createServer(fallback);
      fallback.set("trust proxy", 1);
      fallback.use(express.json());
      fallback.all(/^\/api(\/.*)?$/, (_req, res) => {
        res.status(503).json({
          message:
            "Service temporarily unavailable — the server configuration is incomplete. Please try again shortly.",
        });
      });
      return { app: fallback, httpServer: fallbackHttpServer };
    }

    const app = express();
    const httpServer = createServer(app);
    const isProd = process.env.NODE_ENV === "production";

    app.set("trust proxy", 1);

    // NOTE: domain canonicalization (www vs non-www) is handled by the hosting
    // platform (Vercel). An app-level www→non-www redirect here conflicts with
    // Vercel's non-www→www redirect and creates an infinite loop on /api/*
    // ("Failed to fetch" on the client). Do not add a host redirect here.

    /* ── Security headers (Helmet) ───────────────────── */
    app.use(
      helmet({
        hidePoweredBy: true,
        frameguard: { action: "sameorigin" },
        noSniff: true,
        dnsPrefetchControl: { allow: false },
        hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
        referrerPolicy: { policy: "strict-origin-when-cross-origin" },
        crossOriginEmbedderPolicy: false,
        contentSecurityPolicy: isProd
          ? {
              directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
                imgSrc: ["'self'", "data:", "blob:", "https:"],
                mediaSrc: ["'self'", "blob:"],
                connectSrc: [
                  "'self'",
                  "https://api.stripe.com",
                  "https://hooks.stripe.com",
                  "https://*.sentry.io",
                  "https:",
                ],
                frameSrc: ["'self'", "https://js.stripe.com", "https://hooks.stripe.com"],
                workerSrc: ["'self'", "blob:"],
                objectSrc: ["'none'"],
                baseUri: ["'self'"],
                formAction: ["'self'"],
              },
            }
          : false,
      })
    );

    /* ── Permissions-Policy ──────────────────────────── */
    app.use((_req, res, next) => {
      res.setHeader(
        "Permissions-Policy",
        'camera=(self), microphone=(), geolocation=(), payment=(self "https://js.stripe.com")'
      );
      next();
    });

    /* ── Rate limiting ───────────────────────────────── */
    const apiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { error: "Too many requests — please try again later." },
      skip: (req) => req.path === "/api/webhook",
    });
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 5,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { error: "Too many attempts — please wait 15 minutes before trying again." },
    });

    app.use("/api/", apiLimiter);
    app.use("/api/admin/login", authLimiter);
    app.use("/api/admin/change-password", authLimiter);
    app.use("/api/tickets/validate", authLimiter);
    app.use("/api/validate", authLimiter);

    /* ── Session middleware ───────────────────────────── */
    let sessionStore: session.Store | undefined;
    if (process.env.DATABASE_URL) {
      try {
        const connectPgSimple = (await import("connect-pg-simple")).default;
        const PgSession = connectPgSimple(session);
        sessionStore = new PgSession({
          conString: process.env.DATABASE_URL,
          tableName: "session",
          createTableIfMissing: true,
        });
      } catch {
        log("connect-pg-simple unavailable, falling back to MemoryStore", "session");
      }
    }

    app.use(
      session({
        store: sessionStore,
        secret: process.env.SESSION_SECRET!,
        resave: false,
        saveUninitialized: false,
        cookie: {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 24 * 60 * 60 * 1000,
        },
      })
    );

    /* ── Standard middleware ─────────────────────────── */
    app.use(
      express.json({
        verify: (req, _res, buf) => {
          req.rawBody = buf;
        },
      })
    );
    app.use(express.urlencoded({ extended: false }));

    /* ── Request logger ──────────────────────────────── */
    const SENSITIVE_RESPONSE_PATHS = [
      "/api/webhook",
      "/api/tickets",
      "/api/admin",
      "/api/users",
    ];

    app.use((req, res, next) => {
      const start = Date.now();
      const path = req.path;
      let capturedJsonResponse: Record<string, any> | undefined;
      const originalResJson = res.json;
      res.json = function (bodyJson, ...args) {
        capturedJsonResponse = bodyJson;
        return originalResJson.apply(res, [bodyJson, ...args]);
      };
      res.on("finish", () => {
        const duration = Date.now() - start;
        if (path.startsWith("/api")) {
          let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
          const isSensitive = SENSITIVE_RESPONSE_PATHS.some((p) => path.startsWith(p));
          if (capturedJsonResponse && !isSensitive) {
            logLine += ` :: ${JSON.stringify(capturedJsonResponse).slice(0, 80)}`;
          }
          log(logLine);
        }
      });
      next();
    });

    /* ── DB migrations ───────────────────────────────── */
    try {
      const { db } = await import("./db.js");
      const { sql } = await import("drizzle-orm");

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          email TEXT,
          first_name TEXT,
          last_name TEXT,
          phone TEXT,
          stripe_customer_id TEXT,
          created_at TIMESTAMP DEFAULT NOW() NOT NULL
        )
      `);
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT`);
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name TEXT`);
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name TEXT`);
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT`);
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT`);
      await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW()`);
      // NOTE: the current users schema has no username/password columns, so the
      // previous `ALTER COLUMN username/password DROP NOT NULL` statements threw
      // on a fresh database and aborted the whole migration — leaving admin_users,
      // contact_messages, etc. uncreated. They are removed.
      await db.execute(
        sql`CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users(email) WHERE email IS NOT NULL`
      );

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          organization TEXT,
          reason TEXT,
          message TEXT NOT NULL,
          read BOOLEAN NOT NULL DEFAULT false,
          replied BOOLEAN NOT NULL DEFAULT false,
          reply_text TEXT,
          replied_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT NOW() NOT NULL
        )
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS waitlist (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          email TEXT NOT NULL UNIQUE,
          created_at TIMESTAMP DEFAULT NOW() NOT NULL
        )
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS tickets (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id VARCHAR NOT NULL REFERENCES users(id),
          event_id TEXT NOT NULL DEFAULT 'powered-by-purpose-2026',
          tier TEXT NOT NULL,
          quantity INTEGER NOT NULL DEFAULT 1,
          total_paid INTEGER NOT NULL,
          stripe_session_id TEXT,
          stripe_payment_intent_id TEXT,
          qr_code TEXT,
          qr_code_data TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          organization TEXT,
          email_sent BOOLEAN DEFAULT false,
          created_at TIMESTAMP DEFAULT NOW() NOT NULL
        )
      `);
      await db.execute(sql`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS checked_in BOOLEAN DEFAULT false`);
      await db.execute(sql`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMP`);
      await db.execute(sql`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS unlocked_at TIMESTAMP`);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS admin_users (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          username TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT NOW() NOT NULL
        )
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS blog_posts (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          title TEXT NOT NULL,
          slug TEXT NOT NULL UNIQUE,
          excerpt TEXT,
          content TEXT NOT NULL,
          author TEXT DEFAULT 'V Powered Brands',
          status TEXT NOT NULL DEFAULT 'draft',
          tags TEXT,
          image_url TEXT,
          published_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT NOW() NOT NULL
        )
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS events (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          name TEXT NOT NULL,
          date TEXT NOT NULL,
          time TEXT,
          location TEXT,
          description TEXT,
          capacity INTEGER,
          ticket_url TEXT,
          status TEXT NOT NULL DEFAULT 'draft',
          image_url TEXT,
          created_at TIMESTAMP DEFAULT NOW() NOT NULL
        )
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS analytics_events (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          event_type TEXT NOT NULL,
          page TEXT,
          tier TEXT,
          session_id TEXT,
          referrer TEXT,
          user_agent TEXT,
          created_at TIMESTAMP DEFAULT NOW() NOT NULL
        )
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS reminder_logs (
          id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
          ticket_id VARCHAR NOT NULL REFERENCES tickets(id),
          days_before INTEGER NOT NULL,
          sent_at TIMESTAMP DEFAULT NOW() NOT NULL,
          UNIQUE(ticket_id, days_before)
        )
      `);

      log("Database tables ready", "db");

      const bcryptMod = await import("bcryptjs");
      const bcrypt = bcryptMod.default || bcryptMod;
      const existing = await db.execute(sql`SELECT id FROM admin_users LIMIT 1`);
      if (existing.rows.length === 0) {
        const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD;
        if (!adminPassword) {
          console.error("[admin] ADMIN_DEFAULT_PASSWORD not set — cannot seed admin user");
        } else {
          const hash = await bcrypt.hash(adminPassword, 10);
          await db.execute(sql`
            INSERT INTO admin_users (username, password_hash)
            VALUES ('admin', ${hash})
          `);
          log("Admin seeded — username: admin (password set from ADMIN_DEFAULT_PASSWORD)", "admin");
        }
      }
    } catch (err: any) {
      console.error("[db] Failed to create tables:", err.message);
    }

    await registerRoutes(httpServer, app);

    /* ── Error handler ───────────────────────────────── */
    app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      console.error("Internal Server Error:", err);
      if (res.headersSent) return next(err);
      return res.status(status).json({ message });
    });

    return { app, httpServer };
  })();

  return _appPromise;
}
