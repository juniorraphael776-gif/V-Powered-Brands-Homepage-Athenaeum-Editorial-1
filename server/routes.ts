import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage.js";
import { registerAdminRoutes, requireAdmin } from "./adminRoutes.js";
import { generateICS } from "./calendarService.js";
import { sendTicketConfirmation, sendContactAutoReply } from "./emailService.js";
import { escapeHtml, escapeHref, escapeSubject, maskEmail, maskName, maskToken } from "./sanitize.js";
import { contactLimiter, waitlistLimiter, checkoutLimiter, generalApiLimiter } from "./rateLimit.js";
import { db } from "./db.js";
import { eq } from "drizzle-orm";
import { contactMessages, waitlist } from "../shared/schema.js";
import Stripe from "stripe";
import QRCode from "qrcode";
import crypto from "crypto";

/* ── Stripe singleton ──────────────────────────────── */
function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY not set");
  return new Stripe(key, { apiVersion: "2023-10-16" as any });
}

/* ── Ticket prices ─────────────────────────────────── */
const TIERS: Record<string, { label: string; amount: number }> = {
  General: { label: "General Admission",  amount: 6500  }, // $65
  VIP:     { label: "VIP — Exclusive Access", amount: 12500 }, // $125
};

/* ── Fulfill a completed Stripe checkout ───────────── */
async function fulfillCheckout(session: Stripe.Checkout.Session) {
  /* Idempotency — skip if ticket already created for this session */
  const existing = await storage.getTicketBySessionId(session.id);
  if (existing) return;

  const tier     = (session.metadata?.tier as string) || "General";
  const qty      = parseInt(session.metadata?.quantity || "1", 10);
  const email    = session.customer_details?.email || "";
  const fullName = session.customer_details?.name  || "";
  const [firstName, ...rest] = fullName.trim().split(" ");
  const lastName = rest.join(" ") || "";
  const totalPaid = session.amount_total || 0;

  /* Find or create user */
  let user = await storage.getUserByEmail(email);
  if (!user) {
    user = await storage.createUser({ email, firstName: firstName || null, lastName: lastName || null });
  }

  /* Generate unique QR token */
  const token      = crypto.randomUUID();
  const walletUrl  = `https://vpoweredbrands.com/ticket?token=${token}`;
  const qrDataUrl  = await QRCode.toDataURL(walletUrl, { width: 400, margin: 2 });

  /* Create ticket */
  const ticket = await storage.createTicket({
    userId:               user.id,
    tier,
    quantity:             qty,
    totalPaid,
    stripeSessionId:      session.id,
    stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : null,
    qrCode:               qrDataUrl,
    qrCodeData:           token,
    status:               "paid",
    organization:         null,
    emailSent:            false,
  });

  console.log(`[checkout] ✅ Ticket created — ${maskEmail(email)} · ${tier} × ${qty} · $${(totalPaid / 100).toFixed(0)}`);

  /* Send confirmation email via emailService (clean HTML + plain text + .ics attachment) */
  try {
    await sendTicketConfirmation(user, ticket);
    await storage.markEmailSent(ticket.id);
    console.log(`[checkout] 📧 Confirmation sent — ${maskEmail(email)}`);
  } catch (emailErr: any) {
    console.error(`[checkout] Email failed (ticket saved) — ${emailErr.message}`);
  }
}


async function getSendGrid() {
  const sgMail = (await import("@sendgrid/mail")).default;
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) throw new Error("SENDGRID_API_KEY not set");
  sgMail.setApiKey(apiKey);
  const fromEmail = process.env.FROM_EMAIL!;
  return { client: sgMail, fromEmail };
}


const BASE_URL = "https://vpoweredbrands.com";
const TODAY   = new Date().toISOString().split("T")[0];

const SITEMAP_URLS = [
  { loc: "/",             changefreq: "weekly",  priority: "1.0" },
  { loc: "/vision",       changefreq: "monthly", priority: "0.8" },
  { loc: "/services",     changefreq: "monthly", priority: "0.8" },
  { loc: "/events",       changefreq: "weekly",  priority: "0.9" },
  { loc: "/tickets",      changefreq: "weekly",  priority: "0.9" },
  { loc: "/blog",         changefreq: "weekly",  priority: "0.8" },
  { loc: "/portfolio",    changefreq: "monthly", priority: "0.7" },
  { loc: "/projects",     changefreq: "monthly", priority: "0.7" },
  { loc: "/testimonials", changefreq: "monthly", priority: "0.7" },
  { loc: "/contact",      changefreq: "monthly", priority: "0.6" },
];

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {

  /* ── Sitemap ─────────────────────────────────────── */
  app.get("/sitemap.xml", (_req, res) => {
    const urls = SITEMAP_URLS.map(u =>
      `  <url>\n    <loc>${BASE_URL}${u.loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    ).join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
    res.setHeader("Content-Type", "application/xml");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(xml);
  });

  /* ── Admin routes ────────────────────────────────── */
  registerAdminRoutes(app);

  /* ── General API rate limit (skip Stripe webhook) ── */
  app.use("/api", generalApiLimiter);

  /* ── POST /api/waitlist ─ pre-launch email capture ── */
  app.post("/api/waitlist", waitlistLimiter, async (req, res) => {
    const raw   = req.body?.email;
    const email = typeof raw === "string" ? raw.toLowerCase().trim() : "";

    /* Validate format */
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email)) {
      return res.status(400).json({ error: "A valid email address is required." });
    }

    try {
      /* Check duplicate BEFORE inserting */
      const [existing] = await db
        .select()
        .from(waitlist)
        .where(eq(waitlist.email, email));
      if (existing) {
        return res.status(409).json({ error: "This email is already on the waitlist." });
      }

      /* Insert — must succeed for us to return ok */
      const [row] = await db
        .insert(waitlist)
        .values({ email })
        .returning();
      if (!row) throw new Error("Insert returned no row");

      console.log(`[waitlist] ✅ ${maskEmail(email)}`);
      return res.json({ ok: true });
    } catch (err: any) {
      console.error("[waitlist] Error:", err.message);
      return res.status(500).json({ error: "Failed to save email. Please try again." });
    }
  });

  /* ── POST /api/analytics ─ public event tracking ── */
  app.post("/api/analytics", async (req, res) => {
    try {
      const { db } = await import("./db.js");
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

  /* ── POST /api/contact ─ contact form → DB + email to Vanessa ── */
  app.post("/api/contact", contactLimiter, async (req, res) => {
    const { name, email, organization, reason, message } = req.body;

    /* ── Validate ── */
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Name is required." });
    }
    if (!email || !emailRe.test(email.trim())) {
      return res.status(400).json({ error: "A valid email address is required." });
    }
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Message is required." });
    }

    const cleanName  = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMsg   = message.trim();

    try {
      /* ── Step 1: Save to DB — success depends on this ── */
      const [row] = await db
        .insert(contactMessages)
        .values({
          name:         cleanName,
          email:        cleanEmail,
          organization: organization?.trim() || null,
          reason:       reason?.trim()       || null,
          message:      cleanMsg,
        })
        .returning();

      if (!row) throw new Error("Insert returned no row");
      console.log(`[contact] ✅ Saved — ${maskName(cleanName)} <${maskEmail(cleanEmail)}>`);

      /* ── Step 2: Send emails. On Vercel the serverless function can freeze
         as soon as the HTTP response is sent, so a fire-and-forget email may
         never run. Await it before responding. The DB save already succeeded,
         so an email failure is caught below and stays non-fatal. ── */
      await (async () => {
        /* Auto-reply to the sender */
        try {
          await sendContactAutoReply({ name: cleanName, email: cleanEmail, reason: reason?.trim() || undefined });
        } catch { /* logged inside sendContactAutoReply */ }

        /* Notification to Vanessa */
        const toEmail = process.env.CONTACT_NOTIFICATION_EMAIL;
        if (!toEmail) {
          console.error("[contact] CONTACT_NOTIFICATION_EMAIL env var is not set — notification email not sent");
          return;
        }

        /* Escape all user-supplied values before inserting into HTML */
        const safeName  = escapeHtml(cleanName);
        const safeEmail = escapeHtml(cleanEmail);
        const safeOrg   = organization?.trim() ? escapeHtml(organization.trim()) : "";
        const safeReason = reason?.trim() ? escapeHtml(reason.trim()) : "";
        const safeMsg   = escapeHtml(cleanMsg);
        const safeSubject = escapeSubject(`New Contact: ${reason?.trim() || "General Inquiry"} — ${cleanName}`);

        try {
          const { client, fromEmail } = await getSendGrid();
          await client.send({
            to:      toEmail,
            from:    { email: fromEmail, name: "V Powered Brands Website" },
            replyTo: { email: cleanEmail, name: cleanName },
            subject: safeSubject,
            html: `
              <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#f9f9f9;border-radius:8px">
                <h2 style="color:#1a0035;margin-bottom:4px">New message from your website</h2>
                <p style="color:#888;font-size:13px;margin-top:0">via vpoweredbrands.com/contact</p>
                <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0"/>
                <table style="width:100%;font-size:14px;color:#333">
                  <tr><td style="padding:6px 0;font-weight:bold;width:130px">Name</td><td>${safeName}</td></tr>
                  <tr><td style="padding:6px 0;font-weight:bold">Email</td><td><a href="mailto:${escapeHref(cleanEmail)}" style="color:#7c3aed">${safeEmail}</a></td></tr>
                  ${safeOrg ? `<tr><td style="padding:6px 0;font-weight:bold">Organization</td><td>${safeOrg}</td></tr>` : ""}
                  ${safeReason ? `<tr><td style="padding:6px 0;font-weight:bold">Topic</td><td>${safeReason}</td></tr>` : ""}
                </table>
                <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0"/>
                <p style="font-size:14px;color:#333;line-height:1.7;white-space:pre-wrap">${safeMsg}</p>
                <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0"/>
                <p style="font-size:12px;color:#aaa">Reply to respond directly to ${safeName}.</p>
              </div>
            `,
            text: `From: ${cleanName} (${cleanEmail})\nOrg: ${organization?.trim() || "N/A"}\nTopic: ${reason?.trim() || "N/A"}\n\n${cleanMsg}`,
          });
          console.log(`[contact] 📧 Email sent to Vanessa`);
        } catch (emailErr: any) {
          console.error("[contact] Email failed (message was saved):", emailErr.message);
        }
      })();

      /* ── Success: DB save succeeded ── */
      return res.json({ ok: true });

    } catch (err: any) {
      console.error("[contact] DB error:", err.message);
      return res.status(500).json({ error: "Failed to save your message. Please try again or email Vanessa@vpoweredbrands.com directly." });
    }
  });

  /* ── GET /test-email — dev-only, admin-protected ─── */
  app.get("/test-email", requireAdmin, async (_req, res) => {
    if (process.env.NODE_ENV === "production") {
      return res.status(404).json({ error: "Not found." });
    }
    const TO = process.env.CONTACT_NOTIFICATION_EMAIL!;
    try {
      const { client, fromEmail } = await getSendGrid();
      await client.send({
        to: TO,
        from: { email: fromEmail, name: "V Powered Brands" },
        subject: "Test email — V Powered Brands",
        text: "Test email working",
        html: "<p>Test email working</p>",
      });
      console.log(`[test-email] ✓ Sent — ${maskEmail(TO)}`);
      return res.send("✓ Test email sent to " + maskEmail(TO));
    } catch (err: any) {
      console.error("[test-email] ✗ Error:", err.message);
      return res.status(500).json({ error: "Failed to send test email." });
    }
  });

  /* ── POST /api/webhook — Stripe payment confirmation ── */
  app.post("/api/webhook", async (req, res) => {
    const sig           = req.headers["stripe-signature"] as string | undefined;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("[webhook] STRIPE_WEBHOOK_SECRET not set");
      return res.status(400).json({ error: "Webhook not configured" });
    }
    if (!sig) {
      return res.status(400).json({ error: "Missing stripe-signature header" });
    }

    let event: Stripe.Event;
    try {
      const stripe = getStripe();
      event = stripe.webhooks.constructEvent(req.rawBody as Buffer, sig, webhookSecret);
    } catch (err: any) {
      console.error("[webhook] Signature failed:", err.message);
      return res.status(400).json({ error: `Webhook error: ${err.message}` });
    }

    if (event.type === "checkout.session.completed") {
      try {
        await fulfillCheckout(event.data.object as Stripe.Checkout.Session);
      } catch (err: any) {
        console.error("[webhook] Fulfill error:", err.message);
        return res.status(500).json({ error: "Fulfillment failed" });
      }
    }

    return res.json({ received: true });
  });

  /* ── POST /api/tickets/checkout — Create Stripe Checkout Session ── */
  app.post("/api/tickets/checkout", checkoutLimiter, async (req, res) => {
    const { tier, quantity = 1 } = req.body;

    if (!tier || !TIERS[tier]) {
      return res.status(400).json({ error: "Invalid tier. Choose General or VIP." });
    }
    if (quantity < 1 || quantity > 10) {
      return res.status(400).json({ error: "Quantity must be between 1 and 10." });
    }

    try {
      const stripe    = getStripe();
      const tierInfo  = TIERS[tier];
      const origin    = process.env.NODE_ENV === "production"
        ? "https://vpoweredbrands.com"
        : (req.headers.origin || "http://localhost:5000");

      const session = await stripe.checkout.sessions.create({
        mode:            "payment",
        line_items: [{
          price_data: {
            currency:     "usd",
            product_data: {
              name:        `Powered by Purpose: The Launch — ${tierInfo.label}`,
              description: "Thursday, May 21, 2026 · 6:30 PM ET · UMass Club, 1 Beacon St, Boston MA",
              images:      ["https://vpoweredbrands.com/event-promo.jpg"],
            },
            unit_amount: tierInfo.amount,
          },
          quantity,
        }],
        payment_method_types: ["card"],
        metadata:     { tier, quantity: String(quantity) },
        success_url:  `${origin}/tickets/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url:   `${origin}/tickets`,
        billing_address_collection: "auto",
      });

      console.log(`[checkout] Session created — ${tier} × ${quantity} — ${maskToken(session.id)}`);
      return res.json({ url: session.url });
    } catch (err: any) {
      console.error("[checkout] Stripe error:", err.message);
      return res.status(500).json({ error: "Failed to create checkout session." });
    }
  });

  /* ── POST /api/tickets/validate — staff QR validation (used by ValidateTicket page) ── */
  app.post("/api/tickets/validate", async (req, res) => {
    const pin        = req.headers["x-staff-pin"] as string | undefined;
    const validPin   = process.env.STAFF_PIN || "VP0426";
    const { token }  = req.body;

    if (!pin || pin !== validPin) return res.status(401).json({ error: "Invalid PIN" });
    if (!token?.trim()) return res.status(400).json({ error: "Token required" });

    try {
      const ticket = await storage.getTicketByQrToken(token.trim());
      if (!ticket) return res.json({ status: "invalid" });

      const user     = await storage.getUserById(ticket.userId);
      const attendee = { firstName: user?.firstName ?? null, lastName: user?.lastName ?? null, email: user?.email ?? "" };
      const ticketInfo = { tier: ticket.tier, quantity: ticket.quantity, eventName: "Powered by Purpose: The Launch" };

      if (ticket.checkedIn) {
        return res.json({ status: "used", attendee, ticket: ticketInfo });
      }
      if (ticket.status !== "paid") {
        return res.json({ status: "invalid", attendee, ticket: ticketInfo });
      }

      await storage.checkInTicket(ticket.id);
      console.log(`[validate] ✅ ${maskName(`${attendee.firstName} ${attendee.lastName}`)} — ${ticket.tier}`);
      return res.json({ status: "valid", attendee, ticket: ticketInfo });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/tickets/view/:token — attendee ticket wallet ── */
  app.get("/api/tickets/view/:token", async (req, res) => {
    try {
      const ticket = await storage.getTicketByQrToken(req.params.token);
      if (!ticket) return res.status(404).json({ error: "Ticket not found" });
      const user = await storage.getUserById(ticket.userId);
      return res.json({
        ticket: {
          id:          ticket.id,
          tier:        ticket.tier,
          quantity:    ticket.quantity,
          totalPaid:   ticket.totalPaid,
          status:      ticket.checkedIn ? "used" : ticket.status,
          qrCode:      ticket.qrCode,
          qrCodeData:  ticket.qrCodeData,
          eventName:   "Powered by Purpose: The Launch",
          eventDate:   "Thursday, May 21, 2026",
          eventTime:   "6:30 PM ET",
          eventLocation: "UMass Club — 1 Beacon St, Boston, MA",
          isLocked:    false,
          isExpired:   false,
          expiresAt:   null,
          checkedIn:   ticket.checkedIn,
          checkedInAt: ticket.checkedInAt,
        },
        attendee: { firstName: user?.firstName, lastName: user?.lastName, email: user?.email },
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/tickets/unlock/:token — (kept for compat) ── */
  app.post("/api/tickets/unlock/:token", async (req, res) => {
    try {
      const ticket = await storage.getTicketByQrToken(req.params.token);
      if (!ticket) return res.status(404).json({ error: "Ticket not found" });
      return res.json({ ticket: { ...ticket, isLocked: false, isExpired: false } });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/tickets/wallet/:token — public ticket wallet ── */
  app.get("/api/tickets/wallet/:token", async (req, res) => {
    try {
      const ticket = await storage.getTicketByQrToken(req.params.token);
      if (!ticket) return res.status(404).json({ error: "Ticket not found" });
      const user = await storage.getUserById(ticket.userId);
      return res.json({
        ticket: { ...ticket, qrCode: ticket.qrCode },
        attendee: { firstName: user?.firstName, lastName: user?.lastName, email: user?.email },
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/tickets/checkin — staff scan + check-in ── */
  app.post("/api/tickets/checkin", async (req, res) => {
    const { token, pin } = req.body;
    const validPin = process.env.STAFF_PIN || "VP0426";

    if (pin !== validPin) return res.status(401).json({ error: "Invalid PIN" });
    if (!token?.trim()) return res.status(400).json({ error: "Token required" });

    try {
      const ticket = await storage.getTicketByQrToken(token.trim());
      if (!ticket) return res.status(404).json({ error: "Ticket not found — QR code invalid" });

      const user = await storage.getUserById(ticket.userId);
      const attendee = { firstName: user?.firstName, lastName: user?.lastName, email: user?.email };

      if (ticket.checkedIn) {
        return res.status(409).json({
          status: "already_used",
          ticket,
          attendee,
          message: `Already checked in at ${ticket.checkedInAt ? new Date(ticket.checkedInAt).toLocaleString("en-US", { timeZone: "America/New_York" }) : "unknown time"}`,
        });
      }

      if (ticket.status !== "paid") {
        return res.status(400).json({ status: "invalid", ticket, attendee, message: "Ticket not paid" });
      }

      const updated = await storage.checkInTicket(ticket.id);
      console.log(`[checkin] ✅ ${maskName(`${attendee.firstName} ${attendee.lastName}`)} — ${ticket.tier} — ${ticket.id}`);
      return res.json({ status: "valid", ticket: updated, attendee });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/tickets/session/:sessionId — for TicketSuccess page ── */
  app.get("/api/tickets/session/:sessionId", async (req, res) => {
    const { sessionId } = req.params;

    /* Basic format guard — Stripe session IDs start with cs_ */
    if (!sessionId || !sessionId.startsWith("cs_")) {
      return res.status(400).json({ error: "Invalid session ID." });
    }

    try {
      const ticket = await storage.getTicketBySessionId(sessionId);

      if (ticket) {
        /* Ticket already fulfilled — verify it was actually paid */
        if (ticket.status !== "paid") {
          return res.status(402).json({ error: "Payment not completed." });
        }
        const user = await storage.getUserById(ticket.userId);
        return res.json({ ticket, attendee: { firstName: user?.firstName, lastName: user?.lastName, email: user?.email } });
      }

      /* Ticket not in DB yet — fetch from Stripe to check payment status */
      try {
        const stripe  = getStripe();
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session.payment_status !== "paid") {
          return res.status(402).json({ error: "Payment not completed." });
        }

        /* Payment confirmed — fulfill now (webhook may still be in flight) */
        await fulfillCheckout(session);
        const created = await storage.getTicketBySessionId(sessionId);
        if (created) {
          const user = await storage.getUserById(created.userId);
          return res.json({ ticket: created, attendee: { firstName: user?.firstName, lastName: user?.lastName, email: user?.email } });
        }
      } catch (stripeErr: any) {
        console.error("[session] Stripe retrieve error:", stripeErr.message);
      }

      return res.status(404).json({ error: "Ticket not found. If you just paid, please wait a moment and refresh." });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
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
      const { db } = await import("./db.js");
      const { eq, or } = await import("drizzle-orm");
      const { tickets, users } = await import("../shared/schema.js");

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
      const { db } = await import("./db.js");
      const { eq } = await import("drizzle-orm");
      const { tickets, users } = await import("../shared/schema.js");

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

      console.log(`[checkin] ✅ ${maskName(`${user.firstName} ${user.lastName}`)} (${ticket.tier}) checked in`);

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
      const { db } = await import("./db.js");
      const { eq } = await import("drizzle-orm");
      const { tickets, users } = await import("../shared/schema.js");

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
      const { db } = await import("./db.js");
      const { eq } = await import("drizzle-orm");
      const { tickets, users } = await import("../shared/schema.js");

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
      const { db }              = await import("./db.js");
      const { eq }              = await import("drizzle-orm");
      const { tickets, users }  = await import("../shared/schema.js");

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
      console.log(`[validate] ✅ ${maskName(`${user.firstName} ${user.lastName}`)} (${ticket.tier})`);

      return res.json({ status: "valid", message: "Valid — welcome!", attendee, ticket: ticketInfo });
    } catch (err: any) {
      return res.status(500).json({ status: "invalid", message: err.message });
    }
  });

  return httpServer;
}
