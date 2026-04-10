import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { registerAdminRoutes } from "./adminRoutes";
import { generateICS } from "./calendarService";
import { db } from "./db";
import { contactMessages } from "@shared/schema";


async function getSendGrid() {
  const sgMail = (await import("@sendgrid/mail")).default;
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) throw new Error("SENDGRID_API_KEY not set");
  sgMail.setApiKey(apiKey);
  const fromEmail = process.env.SENDGRID_FROM_EMAIL || "hello@vpoweredbrands.com";
  return { client: sgMail, fromEmail };
}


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

  /* ── POST /api/contact ─ contact form → email to Vanessa ── */
  app.post("/api/contact", async (req, res) => {
    const { name, email, organization, reason, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email and message are required." });
    }
    try {
      const { client, fromEmail } = await getSendGrid();
      /* Save to DB first so it's always retrievable even if email fails */
      await db.insert(contactMessages).values({ name, email, organization: organization || null, reason: reason || null, message });

      console.log(`[contact] Sending email FROM ${fromEmail} TO Vanessa@vpoweredbrands.com — subject: New Contact: ${reason || "General Inquiry"} — ${name}`);
      await client.send({
        to: "Vanessa@vpoweredbrands.com",
        from: { email: fromEmail, name: "V Powered Brands Website" },
        replyTo: { email, name },
        subject: `New Contact: ${reason || "General Inquiry"} — ${name}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#f9f9f9;border-radius:8px">
            <h2 style="color:#1a0035;margin-bottom:4px">New message from your website</h2>
            <p style="color:#888;font-size:13px;margin-top:0">via vpoweredbrands.com/contact</p>
            <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0"/>
            <table style="width:100%;font-size:14px;color:#333">
              <tr><td style="padding:6px 0;font-weight:bold;width:130px">Name</td><td>${name}</td></tr>
              <tr><td style="padding:6px 0;font-weight:bold">Email</td><td><a href="mailto:${email}" style="color:#7c3aed">${email}</a></td></tr>
              ${organization ? `<tr><td style="padding:6px 0;font-weight:bold">Organization</td><td>${organization}</td></tr>` : ""}
              ${reason ? `<tr><td style="padding:6px 0;font-weight:bold">Topic</td><td>${reason}</td></tr>` : ""}
            </table>
            <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0"/>
            <p style="font-size:14px;color:#333;line-height:1.7;white-space:pre-wrap">${message}</p>
            <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0"/>
            <p style="font-size:12px;color:#aaa">Hit Reply to respond directly to ${name}.</p>
          </div>
        `,
        text: `New message from ${name} (${email})\nOrg: ${organization || "N/A"}\nTopic: ${reason || "N/A"}\n\n${message}`,
      });
      return res.json({ ok: true });
    } catch (err: any) {
      const detail = err.response?.body ? JSON.stringify(err.response.body) : err.message;
      console.error("[contact] SendGrid error:", detail);
      return res.status(500).json({ error: "Failed to send message. Please email us directly at Vanessa@vpoweredbrands.com" });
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

  /* ── POST /api/tickets/checkout — DISABLED (no payment system) ── */
  app.post("/api/tickets/checkout", (_req, res) => {
    res.status(503).json({ error: "Payment system not available." });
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
