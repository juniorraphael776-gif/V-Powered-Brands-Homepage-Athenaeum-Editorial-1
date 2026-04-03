import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { WebhookHandlers } from "./webhookHandlers";

const app = express();
const httpServer = createServer(app);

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

/* ── Stripe webhook — MUST be before express.json() ── */
app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req: Request, res: Response) => {
    const signature = req.headers["stripe-signature"];
    if (!signature) return res.status(400).json({ error: "Missing stripe-signature" });
    const sig = Array.isArray(signature) ? signature[0] : signature;
    try {
      await WebhookHandlers.processWebhook(req.body as Buffer, sig);
      res.status(200).json({ received: true });
    } catch (err: any) {
      console.error("[webhook]", err.message);
      res.status(400).json({ error: "Webhook error" });
    }
  }
);

/* ── Session middleware ───────────────────────────── */
app.use(session({
  secret: process.env.SESSION_SECRET || "vpowered-admin-secret-2026",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000, // 24h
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
      if (capturedJsonResponse) logLine += ` :: ${JSON.stringify(capturedJsonResponse).slice(0, 120)}`;
      log(logLine);
    }
  });
  next();
});

/* ── Stripe init ─────────────────────────────────── */
async function initStripe() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.warn("[stripe] DATABASE_URL not set — skipping Stripe initialization");
    return;
  }
  try {
    const { runMigrations } = await import("stripe-replit-sync");
    await runMigrations({ databaseUrl, schema: "stripe" });
    log("Stripe schema ready", "stripe");

    const { getStripeSync } = await import("./stripeClient");
    const stripeSync = await getStripeSync();
    const webhookBaseUrl = `https://${process.env.REPLIT_DOMAINS?.split(",")[0]}`;
    await stripeSync.findOrCreateManagedWebhook(`${webhookBaseUrl}/api/stripe/webhook`);
    log("Webhook configured", "stripe");

    stripeSync.syncBackfill()
      .then(() => log("Stripe data synced", "stripe"))
      .catch((err: any) => console.error("[stripe] Sync error:", err));
  } catch (err: any) {
    console.warn("[stripe] Initialization skipped:", err.message);
  }
}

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
      const DEFAULT_PASSWORD = "vpowered2026";
      const hash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
      await db.execute(sql`
        INSERT INTO admin_users (username, password_hash)
        VALUES ('admin', ${hash})
      `);
      log(`Admin seeded — username: admin / password: ${DEFAULT_PASSWORD}`, "admin");
    }
  } catch (err: any) {
    console.error("[db] Failed to create tables:", err.message);
  }

  /* Stripe (best-effort, skipped in pre-launch mode) */
  if (process.env.PRE_LAUNCH !== "true") {
    await initStripe();
  } else {
    console.warn("[stripe] Skipped — PRE_LAUNCH=true");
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
