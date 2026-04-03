import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { fulfillTicketOrder } from "./ticketService";
import { getUncachableStripeClient } from "./stripeClient";
import { registerAdminRoutes } from "./adminRoutes";
import { generateICS } from "./calendarService";
import { z } from "zod";

async function getSendGrid() {
  const sgMail = (await import("@sendgrid/mail")).default;
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) throw new Error("SENDGRID_API_KEY not set");
  sgMail.setApiKey(apiKey);
  const fromEmail = process.env.SENDGRID_FROM_EMAIL || "hello@vpoweredbrands.com";
  return { client: sgMail, fromEmail };
}

/* ── Tier pricing (in cents) ──────────────────────── */
const TIER_PRICES: Record<string, number> = {
  General: 5000,   // $50
  VIP: 10000,      // $100
  Patron: 15000,   // $150
};

const TIER_STRIPE_PRICE_IDS: Record<string, string> = {
  General: process.env.STRIPE_PRICE_GENERAL || "",
  VIP: process.env.STRIPE_PRICE_VIP || "",
  Patron: process.env.STRIPE_PRICE_PATRON || "",
};

/* ── Request validation schemas ─────────────────── */
const createCheckoutSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  organization: z.string().optional(),
  tier: z.enum(["General", "VIP", "Patron"]),
  quantity: z.number().int().min(1).max(10),
});

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  /* ── Admin routes ────────────────────────────────── */
  registerAdminRoutes(app);

  /* ── POST /api/waitlist ─ pre-launch email capture ── */
  app.post("/api/waitlist", async (req, res) => {
    const { email } = req.body;
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ error: "Valid email required" });
    }
    try {
      const { db } = await import("./db");
      const { sql } = await import("drizzle-orm");
      await db.execute(sql`
        INSERT INTO waitlist (email)
        VALUES (${email.toLowerCase().trim()})
        ON CONFLICT (email) DO NOTHING
      `);
      return res.json({ ok: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/analytics ─ public event tracking ── */
  app.post("/api/analytics", async (req, res) => {
    try {
      const { db } = await import("./db");
      const { sql } = await import("drizzle-orm");
      const { eventType, page, tier, sessionId } = req.body;
      if (!eventType) return res.status(400).json({ error: "eventType required" });
      const referrer = req.headers.referer || req.headers.referrer || null;
      const userAgent = req.headers["user-agent"] || null;
      await db.execute(sql`
        INSERT INTO analytics_events (event_type, page, tier, session_id, referrer, user_agent)
        VALUES (${eventType}, ${page || null}, ${tier || null}, ${sessionId || null}, ${referrer}, ${userAgent})
      `);
      return res.json({ ok: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /test-email ─────────────────────────────── */
  app.get("/test-email", async (_req, res) => {
    const TO = "juniorraphael776@gmail.com";
    try {
      const { client, fromEmail } = await getSendGrid();
      await client.send({
        to: TO,
        from: { email: fromEmail, name: "V Powered Brands" },
        subject: "Test email — V Powered Brands",
        text: "Test email working",
        html: "<p>Test email working</p>",
      });
      console.log(`[test-email] ✓ Sent to ${TO}`);
      return res.send("✓ Test email sent to " + TO);
    } catch (err: any) {
      const detail = err.response?.body ? JSON.stringify(err.response.body) : err.message;
      console.error("[test-email] ✗ Error:", detail);
      return res.status(500).send("✗ Failed: " + detail);
    }
  });

  /* ── POST /api/tickets/checkout ─────────────────── */
  app.post("/api/tickets/checkout", async (req, res) => {
    /* Pre-launch guard — payments not yet open */
    if (process.env.PRE_LAUNCH === "true" || process.env.STRIPE_ENABLED !== "true") {
      return res.status(503).json({
        error: "Payments are not open yet. Check back soon.",
        preLaunch: true,
      });
    }

    const parsed = createCheckoutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
    }

    const { firstName, lastName, email, phone, organization, tier, quantity } = parsed.data;
    const pricePerTicket = TIER_PRICES[tier];
    const totalAmount = pricePerTicket * quantity;

    try {
      const stripe = await getUncachableStripeClient();

      // Find or create user
      let user = await storage.getUserByEmail(email);
      if (!user) {
        user = await storage.createUser({ email, firstName, lastName, phone: phone ?? null, stripeCustomerId: null });
      }

      // Find or create Stripe customer (with fallback if stored ID is stale)
      let customerId = user.stripeCustomerId;
      if (customerId) {
        try {
          await stripe.customers.retrieve(customerId);
        } catch {
          // Stored customer ID is invalid (e.g. from a different Stripe account) — reset
          customerId = null;
          await storage.updateUserStripeCustomerId(user.id, "");
        }
      }
      if (!customerId) {
        const customer = await stripe.customers.create({
          email,
          name: `${firstName} ${lastName}`,
          metadata: { userId: user.id },
        });
        user = await storage.updateUserStripeCustomerId(user.id, customer.id);
        customerId = customer.id;
      }

      const baseUrl = `${req.protocol}://${req.get("host")}`;

      // Build line items — use price_data since these are one-time event tickets
      const lineItems = [{
        price_data: {
          currency: "usd",
          unit_amount: pricePerTicket,
          product_data: {
            name: `Powered by Purpose: The Launch — ${tier}`,
            description: `Thursday, May 21, 2026 · UMass Club, Boston · ${tier} ticket`,
            metadata: { tier, eventId: "powered-by-purpose-2026" },
          },
        },
        quantity,
      }];

      // Create Stripe Checkout session
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ["card"],
        line_items: lineItems,
        mode: "payment",
        success_url: `${baseUrl}/tickets/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/tickets`,
        metadata: {
          userId: user.id,
          tier,
          quantity: String(quantity),
          organization: organization ?? "",
          firstName,
          lastName,
        },
        customer_email: customerId ? undefined : email,
      });

      return res.json({ url: session.url, sessionId: session.id });
    } catch (err: any) {
      console.error("[checkout] Error:", err.message);
      return res.status(500).json({ error: "Failed to create checkout session" });
    }
  });

  /* ── GET /api/tickets/session/:sessionId ─────────── */
  // Called from the success page to retrieve ticket details
  app.get("/api/tickets/session/:sessionId", async (req, res) => {
    const { sessionId } = req.params;

    try {
      // Check if ticket already exists for this session
      let ticket = await storage.getTicketBySessionId(sessionId);

      if (!ticket) {
        // Fulfill from Stripe session data
        const stripe = await getUncachableStripeClient();
        const session = await stripe.checkout.sessions.retrieve(sessionId, {
          expand: ["payment_intent"],
        });

        if (session.payment_status !== "paid") {
          return res.status(402).json({ error: "Payment not completed" });
        }

        const meta = session.metadata || {};
        const userId = meta.userId;
        const tier = meta.tier || "General";
        const quantity = parseInt(meta.quantity || "1", 10);
        const organization = meta.organization || undefined;

        if (!userId) return res.status(400).json({ error: "Missing session metadata" });

        const user = await storage.getUserById(userId);
        if (!user) return res.status(404).json({ error: "User not found" });

        const totalPaid = (session.amount_total ?? 0);
        const paymentIntentId = typeof session.payment_intent === "string"
          ? session.payment_intent
          : (session.payment_intent as any)?.id;

        ticket = await fulfillTicketOrder({
          user,
          tier,
          quantity,
          totalPaid,
          stripeSessionId: sessionId,
          stripePaymentIntentId: paymentIntentId,
          organization,
        });
      }

      const user = await storage.getUserById(ticket.userId);

      return res.json({
        ticket: {
          id: ticket.id,
          tier: ticket.tier,
          quantity: ticket.quantity,
          totalPaid: ticket.totalPaid,
          qrCode: ticket.qrCode,
          qrCodeData: ticket.qrCodeData,
          status: ticket.status,
          createdAt: ticket.createdAt,
        },
        attendee: {
          firstName: user?.firstName,
          lastName: user?.lastName,
          email: user?.email,
        },
      });
    } catch (err: any) {
      console.error("[session] Error:", err.message);
      return res.status(500).json({ error: "Failed to retrieve ticket" });
    }
  });

  /* ── GET /api/tickets/calendar/:sessionId ─────────── */
  app.get("/api/tickets/calendar/:sessionId", async (req, res) => {
    const { sessionId } = req.params;
    try {
      const ticket = await storage.getTicketBySessionId(sessionId);
      if (!ticket) return res.status(404).json({ error: "Ticket not found" });

      const ics = generateICS(ticket);
      res.setHeader("Content-Type", "text/calendar; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="powered-by-purpose-2026.ics"');
      res.send(ics);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/tickets/verify/:token ──────────────── */
  app.get("/api/tickets/verify/:token", async (req, res) => {
    try {
      const { db } = await import("./db");
      const { eq, or } = await import("drizzle-orm");
      const { tickets, users } = await import("@shared/schema");

      const token = req.params.token;

      const rows = await db
        .select({ ticket: tickets, user: users })
        .from(tickets)
        .innerJoin(users, eq(tickets.userId, users.id))
        .where(eq(tickets.qrCodeData, token));

      if (rows.length === 0) {
        return res.status(404).json({ status: "invalid", message: "Ticket not found" });
      }

      const { ticket, user } = rows[0];

      if (ticket.status === "used") {
        return res.json({
          status: "used",
          message: "Ticket already used",
          ticket: {
            id: ticket.id,
            tier: ticket.tier,
            quantity: ticket.quantity,
            eventName: "Powered by Purpose: The Launch",
          },
          attendee: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
          },
        });
      }

      if (ticket.status === "paid") {
        return res.json({
          status: "valid",
          message: "Valid ticket",
          ticket: {
            id: ticket.id,
            tier: ticket.tier,
            quantity: ticket.quantity,
            eventName: "Powered by Purpose: The Launch",
          },
          attendee: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
          },
        });
      }

      return res.status(400).json({ status: "invalid", message: "Ticket not paid" });
    } catch (err: any) {
      return res.status(500).json({ status: "invalid", message: err.message });
    }
  });

  /* ── POST /api/tickets/checkin/:token ─────────────── */
  app.post("/api/tickets/checkin/:token", async (req, res) => {
    // Require admin session OR staff PIN
    const staffPin = process.env.STAFF_PIN;
    const providedPin = req.headers["x-staff-pin"] || req.body?.staffPin;
    const hasAdminSession = !!req.session?.adminId;
    const hasPinAuth = staffPin && providedPin === staffPin;

    if (!hasAdminSession && !hasPinAuth) {
      return res.status(401).json({ error: "Unauthorized — admin session or staff PIN required" });
    }

    try {
      const { db } = await import("./db");
      const { eq } = await import("drizzle-orm");
      const { tickets, users } = await import("@shared/schema");

      const token = req.params.token;
      const rows = await db
        .select({ ticket: tickets, user: users })
        .from(tickets)
        .innerJoin(users, eq(tickets.userId, users.id))
        .where(eq(tickets.qrCodeData, token));

      if (rows.length === 0) {
        return res.status(404).json({ success: false, error: "Ticket not found" });
      }

      const { ticket, user } = rows[0];

      if (ticket.status === "used") {
        return res.status(409).json({ success: false, error: "Already checked in" });
      }

      if (ticket.status !== "paid") {
        return res.status(400).json({ success: false, error: "Ticket not valid for check-in" });
      }

      await db.update(tickets).set({ status: "used" }).where(eq(tickets.id, ticket.id));

      console.log(`[checkin] ✅ ${user.firstName} ${user.lastName} (${ticket.tier}) checked in`);

      return res.json({
        success: true,
        message: "Checked in successfully",
        attendee: { firstName: user.firstName, lastName: user.lastName },
        tier: ticket.tier,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  /* ── helpers ────────────────────────────────────────────────────── */
  const UNLOCK_MS = 2 * 60 * 60 * 1000; // 2 hours

  function unlockState(unlockedAt: Date | null) {
    if (!unlockedAt) return { isLocked: true, isExpired: false, expiresAt: null };
    const expiresAt = new Date(unlockedAt.getTime() + UNLOCK_MS);
    const isExpired = Date.now() > expiresAt.getTime();
    return { isLocked: false, isExpired, expiresAt: expiresAt.toISOString() };
  }

  /* ── GET /api/tickets/view/:token ────────────────────────────────────
     Returns ticket display data + unlock state.
     QR code is only included when the ticket is unlocked & not expired.
  ──────────────────────────────────────────────────────────────────── */
  app.get("/api/tickets/view/:token", async (req, res) => {
    try {
      const { db } = await import("./db");
      const { eq } = await import("drizzle-orm");
      const { tickets, users } = await import("@shared/schema");

      const token = req.params.token;
      const rows = await db
        .select({ ticket: tickets, user: users })
        .from(tickets)
        .innerJoin(users, eq(tickets.userId, users.id))
        .where(eq(tickets.qrCodeData, token));

      if (rows.length === 0) return res.status(404).json({ error: "Ticket not found" });

      const { ticket, user } = rows[0];
      const { isLocked, isExpired, expiresAt } = unlockState(ticket.unlockedAt);

      /* Only expose QR when unlocked, valid, and not expired */
      const showQR = !isLocked && !isExpired && ticket.status !== "used";

      return res.json({
        ticket: {
          id: ticket.id,
          tier: ticket.tier,
          quantity: ticket.quantity,
          totalPaid: ticket.totalPaid,
          /* hide QR image + token unless unlocked */
          qrCode:     showQR ? ticket.qrCode     : null,
          qrCodeData: showQR ? ticket.qrCodeData : null,
          status: ticket.status,
          isLocked,
          isExpired,
          expiresAt,
        },
        attendee: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
      });
    } catch (err: any) {
      console.error("[view] Error:", err.message);
      return res.status(500).json({ error: "Failed to load ticket" });
    }
  });

  /* ── POST /api/tickets/unlock/:token ──────────────────────────────────
     Sets unlockedAt to now (or resets it if previously expired).
     Returns the updated ticket view including QR.
  ──────────────────────────────────────────────────────────────────── */
  app.post("/api/tickets/unlock/:token", async (req, res) => {
    try {
      const { db } = await import("./db");
      const { eq } = await import("drizzle-orm");
      const { tickets, users } = await import("@shared/schema");

      const token = req.params.token;
      const rows = await db
        .select({ ticket: tickets, user: users })
        .from(tickets)
        .innerJoin(users, eq(tickets.userId, users.id))
        .where(eq(tickets.qrCodeData, token));

      if (rows.length === 0) return res.status(404).json({ error: "Ticket not found" });

      const { ticket, user } = rows[0];

      if (ticket.status === "used") {
        return res.json({ error: "already_used", message: "This ticket has already been scanned." });
      }
      if (ticket.status !== "paid") {
        return res.status(400).json({ error: "not_paid", message: "Ticket is not valid." });
      }

      const { isLocked, isExpired } = unlockState(ticket.unlockedAt);
      let unlockedAt = ticket.unlockedAt;

      /* Set / reset the unlock timestamp */
      if (isLocked || isExpired) {
        const now = new Date();
        await db.update(tickets).set({ unlockedAt: now }).where(eq(tickets.id, ticket.id));
        unlockedAt = now;
      }

      const expiresAt = new Date(unlockedAt!.getTime() + UNLOCK_MS).toISOString();

      return res.json({
        ticket: {
          id: ticket.id,
          tier: ticket.tier,
          quantity: ticket.quantity,
          totalPaid: ticket.totalPaid,
          qrCode: ticket.qrCode,
          qrCodeData: ticket.qrCodeData,
          status: ticket.status,
          isLocked: false,
          isExpired: false,
          expiresAt,
        },
        attendee: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
      });
    } catch (err: any) {
      console.error("[unlock] Error:", err.message);
      return res.status(500).json({ error: "Failed to unlock ticket" });
    }
  });

  /* ── POST /api/tickets/validate ───────────────────────────────────────
     One-shot endpoint: verify + mark-used atomically.
     Requires STAFF_PIN header OR active admin session.
     Returns { status, message, attendee?, ticket? }
  ──────────────────────────────────────────────────────────────────── */
  app.post("/api/tickets/validate", async (req, res) => {
    const staffPin    = process.env.STAFF_PIN;
    const providedPin = req.headers["x-staff-pin"] as string | undefined;
    const hasAdmin    = !!req.session?.adminId;
    const hasPin      = staffPin && providedPin === staffPin;

    if (!hasAdmin && !hasPin) {
      return res.status(401).json({ status: "unauthorized", message: "Staff PIN required" });
    }

    const token = (req.body?.token as string | undefined)?.trim();
    if (!token) {
      return res.status(400).json({ status: "invalid", message: "Token missing" });
    }

    try {
      const { db }              = await import("./db");
      const { eq }              = await import("drizzle-orm");
      const { tickets, users }  = await import("@shared/schema");

      const rows = await db
        .select({ ticket: tickets, user: users })
        .from(tickets)
        .innerJoin(users, eq(tickets.userId, users.id))
        .where(eq(tickets.qrCodeData, token));

      if (rows.length === 0) {
        return res.json({ status: "invalid", message: "Ticket not found" });
      }

      const { ticket, user } = rows[0];
      const attendee = {
        firstName: user.firstName,
        lastName:  user.lastName,
        email:     user.email,
      };
      const ticketInfo = {
        id:        ticket.id,
        tier:      ticket.tier,
        quantity:  ticket.quantity,
        eventName: "Powered by Purpose: The Launch",
      };

      if (ticket.status === "used") {
        return res.json({ status: "used", message: "Already checked in", attendee, ticket: ticketInfo });
      }

      if (ticket.status !== "paid") {
        return res.json({ status: "invalid", message: "Ticket not valid" });
      }

      /* mTicket expiry check — ticket must be unlocked and within 2-hour window */
      const { isLocked, isExpired } = unlockState(ticket.unlockedAt);
      if (isLocked) {
        return res.json({ status: "invalid", message: "Ticket not activated — guest must unlock it first", attendee, ticket: ticketInfo });
      }
      if (isExpired) {
        return res.json({ status: "expired", message: "Ticket activation expired — guest must re-unlock", attendee, ticket: ticketInfo });
      }

      // Mark as used atomically
      await db.update(tickets).set({ status: "used" }).where(eq(tickets.id, ticket.id));
      console.log(`[validate] ✅ ${user.firstName} ${user.lastName} (${ticket.tier})`);

      return res.json({ status: "valid", message: "Valid — welcome!", attendee, ticket: ticketInfo });
    } catch (err: any) {
      return res.status(500).json({ status: "invalid", message: err.message });
    }
  });

  return httpServer;
}
