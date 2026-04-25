import * as Sentry from "@sentry/node";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { validateEnv } from "./validateEnv";

validateEnv();

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  sendDefaultPii: false,          // never attach PII (IP, cookies, user data) to error reports
});

const app = express();
const httpServer = createServer(app);
const isProd = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);

/* ── www → canonical redirect (301) ─────────────── */
/* Catches: http://www.vpoweredbrands.com, https://www.vpoweredbrands.com
   Redirects all to: https://vpoweredbrands.com                          */
app.use((req, res, next) => {
  const host = req.hostname;
  if (host && host.startsWith("www.")) {
    const canonical = `https://${host.replace(/^www\./, "")}${req.url}`;
    return res.redirect(301, canonical);
  }
  next();
});

/* ── Security headers (Helmet) ───────────────────── */
app.use(helmet({
  /* Remove X-Powered-By to avoid revealing Express */
  hidePoweredBy: true,

  /* X-Frame-Options — prevent clickjacking */
  frameguard: { action: "sameorigin" },

  /* X-Content-Type-Options — prevent MIME sniffing */
  noSniff: true,

  /* X-DNS-Prefetch-Control */
  dnsPrefetchControl: { allow: false },

  /* Strict-Transport-Security — force HTTPS */
  hsts: {
    maxAge: 31536000,         // 1 year
    includeSubDomains: true,
    preload: true,
  },

  /* Referrer-Policy */
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },

  /* Cross-Origin-Embedder-Policy: off — needed for Google Fonts, Stripe, external videos */
  crossOriginEmbedderPolicy: false,

  /* Content-Security-Policy — only in production to avoid breaking Vite HMR */
  contentSecurityPolicy: isProd ? {
    directives: {
      defaultSrc:     ["'self'"],
      scriptSrc:      ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
      styleSrc:       ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc:        ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc:         ["'self'", "data:", "blob:", "https:"],
      mediaSrc:       ["'self'", "blob:"],
      connectSrc:     ["'self'", "https://api.stripe.com", "https://hooks.stripe.com", "https://*.sentry.io", "https:"],
      frameSrc:       ["'self'", "https://js.stripe.com", "https://hooks.stripe.com"],
      workerSrc:      ["'self'", "blob:"],
      objectSrc:      ["'none'"],
      baseUri:        ["'self'"],
      formAction:     ["'self'"],
    },
  } : false,
}));

/* ── Permissions-Policy (camera needed for QR check-in) ── */
app.use((_req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(self), microphone=(), geolocation=(), payment=(self \"https://js.stripe.com\")"
  );
  next();
});

/* ── Rate limiting ───────────────────────────────────── */
/* General: 100 requests per 15 min per IP for all API routes */
const apiLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,
  max:              100,
  standardHeaders:  "draft-7",
  legacyHeaders:    false,
  message:          { error: "Too many requests — please try again later." },
  skip:             (req) => req.path === "/api/webhook", // never block Stripe webhooks
});

/* Auth: 5 attempts per 15 min per IP for login/auth routes */
const authLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,
  max:              5,
  standardHeaders:  "draft-7",
  legacyHeaders:    false,
  message:          { error: "Too many attempts — please wait 15 minutes before trying again." },
});

app.use("/api/", apiLimiter);
app.use("/api/admin/login",           authLimiter);
app.use("/api/admin/change-password", authLimiter);
app.use("/api/tickets/validate",      authLimiter);
app.use("/api/validate",              authLimiter);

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


/* ── Session middleware ───────────────────────────── */
app.use(session({
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure:   process.env.NODE_ENV === "production",
    sameSite: "lax",              // CSRF: blocks cross-origin POST/PUT/DELETE from sending cookies
    maxAge:   24 * 60 * 60 * 1000, // 24h
  },
}));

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
export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}

/* Paths whose response bodies must never be logged (contain PII/ticket data) */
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


(async () => {
  /* Run DB migrations */
  try {
    const { db } = await import("./db");
    const { sql } = await import("drizzle-orm");

    /* Legacy users table (ensure columns exist) */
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
    await db.execute(sql`ALTER TABLE users ALTER COLUMN username DROP NOT NULL`);
    await db.execute(sql`ALTER TABLE users ALTER COLUMN password DROP NOT NULL`);
    await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users(email) WHERE email IS NOT NULL`);

    /* Tickets */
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
    /* Ticket columns added after initial schema — safe to run every boot */
    await db.execute(sql`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS checked_in BOOLEAN DEFAULT false`);
    await db.execute(sql`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMP`);
    await db.execute(sql`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS unlocked_at TIMESTAMP`);

    /* Admin users */
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS admin_users (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);

    /* Blog posts */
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

    /* Events */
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

    /* Analytics */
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

    /* Reminder logs */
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

    /* Seed admin user if none exists */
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

  /* Reminder cron (best-effort) */
  try {
    const { startReminderCron } = await import("./reminderService");
    startReminderCron();
  } catch (err: any) {
    console.warn("[reminder] Could not start cron:", err.message);
  }

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    console.error("Internal Server Error:", err);
    if (res.headersSent) return next(err);
    return res.status(status).json({ message });
  });

  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen({ port, host: "0.0.0.0", reusePort: true }, () => {
    log(`serving on port ${port}`);
  });
})();
