import type { Express, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { sql, eq, desc } from "drizzle-orm";
import { adminUsers, users, tickets, blogPosts, events, contactMessages } from "@shared/schema";

/* ── Auth middleware ─────────────────────────────── */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.session?.adminId) return next();
  return res.status(401).json({ error: "Unauthorized" });
}

/* ── Register all admin routes ───────────────────── */
export function registerAdminRoutes(app: Express) {

  /* ── POST /api/admin/login ────────────────────── */
  app.post("/api/admin/login", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "Username and password required" });

    try {
      const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
      if (!admin) return res.status(401).json({ error: "Invalid credentials" });

      const valid = await bcrypt.compare(password, admin.passwordHash);
      if (!valid) return res.status(401).json({ error: "Invalid credentials" });

      req.session.adminId = admin.id;
      req.session.adminUsername = admin.username;
      req.session.save((err) => {
        if (err) return res.status(500).json({ error: "Session save failed" });
        return res.json({ ok: true, username: admin.username });
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/admin/logout ───────────────────── */
  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy(() => {});
    return res.json({ ok: true });
  });

  /* ── GET /api/admin/me ────────────────────────── */
  app.get("/api/admin/me", requireAdmin, (req, res) => {
    return res.json({ username: req.session.adminUsername });
  });

  /* ── GET /api/admin/stats ─────────────────────── */
  app.get("/api/admin/stats", requireAdmin, async (_req, res) => {
    try {
      const allTickets = await db.select().from(tickets).orderBy(desc(tickets.createdAt));
      const allUsers = await db.select().from(users);

      const totalTickets = allTickets.reduce((s, t) => s + t.quantity, 0);
      const totalRevenue = allTickets.filter(t => t.status === "paid").reduce((s, t) => s + t.totalPaid, 0);
      const byTier = { General: 0, VIP: 0, Patron: 0 } as Record<string, number>;
      const byStatus = { paid: 0, pending: 0, used: 0, cancelled: 0 } as Record<string, number>;

      for (const t of allTickets) {
        byTier[t.tier] = (byTier[t.tier] || 0) + t.quantity;
        byStatus[t.status] = (byStatus[t.status] || 0) + 1;
      }

      const revenueByTier = {
        General: allTickets.filter(t => t.tier === "General" && t.status === "paid").reduce((s, t) => s + t.totalPaid, 0),
        VIP: allTickets.filter(t => t.tier === "VIP" && t.status === "paid").reduce((s, t) => s + t.totalPaid, 0),
        Patron: allTickets.filter(t => t.tier === "Patron" && t.status === "paid").reduce((s, t) => s + t.totalPaid, 0),
      };

      return res.json({
        totalTickets,
        totalRevenue,
        totalAttendees: allUsers.length,
        totalOrders: allTickets.length,
        byTier,
        byStatus,
        revenueByTier,
        recentTickets: allTickets.slice(0, 5),
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/admin/tickets ───────────────────── */
  app.get("/api/admin/tickets", requireAdmin, async (req, res) => {
    try {
      const rows = await db.execute(sql`
        SELECT t.*, u.first_name, u.last_name, u.email, u.phone
        FROM tickets t
        LEFT JOIN users u ON t.user_id = u.id
        ORDER BY t.created_at DESC
      `);
      return res.json(rows.rows);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── PATCH /api/admin/tickets/:id ─────────────── */
  app.patch("/api/admin/tickets/:id", requireAdmin, async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "status required" });
    try {
      const [updated] = await db
        .update(tickets)
        .set({ status })
        .where(eq(tickets.id, req.params.id))
        .returning();
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/admin/users ─────────────────────── */
  app.get("/api/admin/users", requireAdmin, async (_req, res) => {
    try {
      const rows = await db.execute(sql`
        SELECT u.*, COUNT(t.id)::int as ticket_count,
               SUM(CASE WHEN t.status = 'paid' THEN t.total_paid ELSE 0 END)::int as total_spent
        FROM users u
        LEFT JOIN tickets t ON t.user_id = u.id
        WHERE u.email IS NOT NULL
        GROUP BY u.id
        ORDER BY u.created_at DESC
      `);
      return res.json(rows.rows);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/admin/blog ──────────────────────── */
  app.get("/api/admin/blog", requireAdmin, async (_req, res) => {
    try {
      const posts = await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
      return res.json(posts);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/admin/blog ─────────────────────── */
  app.post("/api/admin/blog", requireAdmin, async (req, res) => {
    const { title, slug, excerpt, content, author, status, tags, imageUrl } = req.body;
    if (!title || !content) return res.status(400).json({ error: "title and content required" });
    const safeSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    try {
      const [post] = await db.insert(blogPosts).values({
        title, excerpt, content, author, tags, imageUrl,
        slug: safeSlug,
        status: status || "draft",
        publishedAt: status === "published" ? new Date() : null,
      }).returning();
      return res.json(post);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── PATCH /api/admin/blog/:id ────────────────── */
  app.patch("/api/admin/blog/:id", requireAdmin, async (req, res) => {
    const { title, slug, excerpt, content, author, status, tags, imageUrl } = req.body;
    try {
      const current = await db.select().from(blogPosts).where(eq(blogPosts.id, req.params.id));
      if (!current[0]) return res.status(404).json({ error: "Not found" });

      const [updated] = await db
        .update(blogPosts)
        .set({
          ...(title && { title }),
          ...(slug && { slug }),
          ...(excerpt !== undefined && { excerpt }),
          ...(content && { content }),
          ...(author && { author }),
          ...(tags !== undefined && { tags }),
          ...(imageUrl !== undefined && { imageUrl }),
          ...(status && {
            status,
            publishedAt: status === "published" && !current[0].publishedAt ? new Date() : current[0].publishedAt,
          }),
        })
        .where(eq(blogPosts.id, req.params.id))
        .returning();
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── DELETE /api/admin/blog/:id ───────────────── */
  app.delete("/api/admin/blog/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(blogPosts).where(eq(blogPosts.id, req.params.id));
      return res.json({ ok: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/admin/events ────────────────────── */
  app.get("/api/admin/events", requireAdmin, async (_req, res) => {
    try {
      const evts = await db.select().from(events).orderBy(desc(events.createdAt));
      return res.json(evts);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/admin/events ───────────────────── */
  app.post("/api/admin/events", requireAdmin, async (req, res) => {
    const { name, date, time, location, description, capacity, ticketUrl, status, imageUrl } = req.body;
    if (!name || !date) return res.status(400).json({ error: "name and date required" });
    try {
      const [evt] = await db.insert(events).values({
        name, date, time, location, description, capacity: capacity ? parseInt(capacity) : null,
        ticketUrl, status: status || "draft", imageUrl,
      }).returning();
      return res.json(evt);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── PATCH /api/admin/events/:id ─────────────── */
  app.patch("/api/admin/events/:id", requireAdmin, async (req, res) => {
    const { name, date, time, location, description, capacity, ticketUrl, status, imageUrl } = req.body;
    try {
      const [updated] = await db
        .update(events)
        .set({
          ...(name && { name }),
          ...(date && { date }),
          ...(time !== undefined && { time }),
          ...(location !== undefined && { location }),
          ...(description !== undefined && { description }),
          ...(capacity !== undefined && { capacity: capacity ? parseInt(capacity) : null }),
          ...(ticketUrl !== undefined && { ticketUrl }),
          ...(status && { status }),
          ...(imageUrl !== undefined && { imageUrl }),
        })
        .where(eq(events.id, req.params.id))
        .returning();
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── DELETE /api/admin/events/:id ────────────── */
  app.delete("/api/admin/events/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(events).where(eq(events.id, req.params.id));
      return res.json({ ok: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/admin/analytics ────────────────── */
  app.get("/api/admin/analytics", requireAdmin, async (req, res) => {
    try {
      const days = parseInt(String(req.query.days || "30"));

      /* Page views by page (last N days) */
      const pageViews = await db.execute(sql`
        SELECT page, COUNT(*)::int as views
        FROM analytics_events
        WHERE event_type = 'page_view'
          AND created_at >= NOW() - (${days} || ' days')::interval
        GROUP BY page
        ORDER BY views DESC
      `);

      /* Views over time (daily for last 14 days) */
      const viewsOverTime = await db.execute(sql`
        SELECT DATE(created_at) as date, COUNT(*)::int as views
        FROM analytics_events
        WHERE event_type = 'page_view'
          AND created_at >= NOW() - '14 days'::interval
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `);

      /* Ticket clicks by tier */
      const ticketClicks = await db.execute(sql`
        SELECT tier, COUNT(*)::int as clicks
        FROM analytics_events
        WHERE event_type = 'ticket_click' AND tier IS NOT NULL
          AND created_at >= NOW() - (${days} || ' days')::interval
        GROUP BY tier
      `);

      /* Checkout starts */
      const checkoutStarts = await db.execute(sql`
        SELECT COUNT(*)::int as starts
        FROM analytics_events
        WHERE event_type = 'checkout_start'
          AND created_at >= NOW() - (${days} || ' days')::interval
      `);

      /* Ticket page views (for conversion rate) */
      const ticketPageViews = await db.execute(sql`
        SELECT COUNT(*)::int as views
        FROM analytics_events
        WHERE event_type = 'page_view' AND page = '/tickets'
          AND created_at >= NOW() - (${days} || ' days')::interval
      `);

      /* Paid orders (conversions) */
      const paidOrders = await db.execute(sql`
        SELECT COUNT(*)::int as conversions
        FROM tickets
        WHERE status = 'paid'
          AND created_at >= NOW() - (${days} || ' days')::interval
      `);

      const ticketViews = (ticketPageViews.rows[0] as any)?.views || 0;
      const conversions = (paidOrders.rows[0] as any)?.conversions || 0;
      const conversionRate = ticketViews > 0 ? ((conversions / ticketViews) * 100).toFixed(1) : "0";

      return res.json({
        pageViews: pageViews.rows,
        viewsOverTime: viewsOverTime.rows,
        ticketClicks: ticketClicks.rows,
        checkoutStarts: (checkoutStarts.rows[0] as any)?.starts || 0,
        ticketPageViews: ticketViews,
        conversions,
        conversionRate,
        totalPageViews: (pageViews.rows as any[]).reduce((s: number, r: any) => s + r.views, 0),
        days,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/admin/change-password ─────────── */
  app.post("/api/admin/change-password", requireAdmin, async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ error: "Both passwords required" });
    try {
      const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.id, req.session.adminId!));
      if (!admin) return res.status(404).json({ error: "Admin not found" });
      const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
      if (!valid) return res.status(401).json({ error: "Current password incorrect" });
      const hash = await bcrypt.hash(newPassword, 10);
      await db.update(adminUsers).set({ passwordHash: hash }).where(eq(adminUsers.id, admin.id));
      return res.json({ ok: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/admin/reminders/trigger ────────── */
  // Manually run the reminder job (for testing or emergency use)
  app.post("/api/admin/reminders/trigger", requireAdmin, async (req, res) => {
    try {
      const { runReminderJob } = await import("./reminderService");
      const result = await runReminderJob();
      return res.json({ ok: true, ...result });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/admin/waitlist ──────────────────── */
  app.get("/api/admin/waitlist", requireAdmin, async (_req, res) => {
    try {
      const rows = await db.execute(sql`
        SELECT id, email, created_at FROM waitlist ORDER BY created_at DESC
      `);
      return res.json(rows.rows);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── DELETE /api/admin/waitlist/:id ───────────── */
  app.delete("/api/admin/waitlist/:id", requireAdmin, async (req, res) => {
    try {
      await db.execute(sql`DELETE FROM waitlist WHERE id = ${Number(req.params.id)}`);
      return res.json({ ok: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/admin/messages ─────────────────── */
  app.get("/api/admin/messages", requireAdmin, async (_req, res) => {
    try {
      const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
      return res.json(rows);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── PATCH /api/admin/messages/:id/read ──────── */
  app.patch("/api/admin/messages/:id/read", requireAdmin, async (req, res) => {
    try {
      await db.update(contactMessages).set({ read: true }).where(eq(contactMessages.id, req.params.id));
      return res.json({ ok: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/admin/messages/:id/reply ──────── */
  app.post("/api/admin/messages/:id/reply", requireAdmin, async (req, res) => {
    const { replyText } = req.body;
    if (!replyText?.trim()) return res.status(400).json({ error: "Reply text required" });
    try {
      const [msg] = await db.select().from(contactMessages).where(eq(contactMessages.id, req.params.id));
      if (!msg) return res.status(404).json({ error: "Message not found" });

      const sgMail = (await import("@sendgrid/mail")).default;
      const apiKey = process.env.SENDGRID_API_KEY;
      if (!apiKey) return res.status(500).json({ error: "SendGrid not configured" });
      sgMail.setApiKey(apiKey);
      const fromEmail = process.env.SENDGRID_FROM_EMAIL || "hello@vpoweredbrands.com";

      await sgMail.send({
        to: msg.email,
        from: { email: fromEmail, name: "Vanessa — V Powered Brands" },
        replyTo: { email: process.env.SENDGRID_FROM_EMAIL || "vanessa@vpoweredbrands.com", name: "Vanessa" },
        subject: `Re: ${msg.reason || "Your message"} — V Powered Brands`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#f9f9f9;border-radius:8px">
            <h2 style="color:#1a0035;margin-bottom:4px">V Powered Brands</h2>
            <p style="color:#888;font-size:13px;margin-top:0">vpoweredbrands.com</p>
            <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0"/>
            <p style="font-size:14px;color:#333">Hi ${msg.name},</p>
            <p style="font-size:14px;color:#333;line-height:1.7;white-space:pre-wrap">${replyText}</p>
            <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0"/>
            <p style="font-size:12px;color:#aaa">Your original message: "${msg.message.substring(0, 120)}${msg.message.length > 120 ? "…" : ""}"</p>
          </div>
        `,
        text: `Hi ${msg.name},\n\n${replyText}\n\n— Vanessa, V Powered Brands`,
      });

      await db.update(contactMessages)
        .set({ replied: true, replyText, repliedAt: new Date(), read: true })
        .where(eq(contactMessages.id, req.params.id));

      return res.json({ ok: true });
    } catch (err: any) {
      const detail = err.response?.body ? JSON.stringify(err.response.body) : err.message;
      console.error("[reply] SendGrid error:", detail);
      return res.status(500).json({ error: "Failed to send reply" });
    }
  });

  /* ── DELETE /api/admin/messages/:id ──────────── */
  app.delete("/api/admin/messages/:id", requireAdmin, async (req, res) => {
    try {
      await db.delete(contactMessages).where(eq(contactMessages.id, req.params.id));
      return res.json({ ok: true });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── POST /api/admin/test-ticket-flow ─────────── */
  /* Simulates the full post-payment workflow: creates ticket + sends email */
  app.post("/api/admin/test-ticket-flow", requireAdmin, async (req, res) => {
    const { email, tier = "VIP", quantity = 1, firstName = "Test", lastName = "Attendee" } = req.body;
    if (!email) return res.status(400).json({ error: "email required" });
    if (!["General", "VIP"].includes(tier)) return res.status(400).json({ error: "Invalid tier" });

    try {
      const QRCode  = (await import("qrcode")).default;
      const crypto  = await import("crypto");
      const { storage } = await import("./storage");

      const PRICES: Record<string, number> = { General: 6500, VIP: 12500 };
      const totalPaid = PRICES[tier] * quantity;

      /* Find or create user */
      let user = await storage.getUserByEmail(email);
      if (!user) {
        user = await storage.createUser({ email, firstName, lastName });
      }

      /* Generate QR */
      const token      = crypto.randomUUID();
      const walletUrl  = `https://vpoweredbrands.com/ticket?token=${token}`;
      const qrDataUrl  = await QRCode.toDataURL(walletUrl, { width: 400, margin: 2 });

      /* Create ticket */
      const fakeSessionId = `test_${Date.now()}`;
      const ticket = await storage.createTicket({
        userId:               user.id,
        tier,
        quantity,
        totalPaid,
        stripeSessionId:      fakeSessionId,
        stripePaymentIntentId: null,
        qrCode:               qrDataUrl,
        qrCodeData:           token,
        status:               "paid",
        organization:         null,
        emailSent:            false,
      });

      /* Send email */
      let emailSent = false;
      try {
        const sgMail = (await import("@sendgrid/mail")).default;
        const apiKey = process.env.SENDGRID_API_KEY;
        if (apiKey) {
          sgMail.setApiKey(apiKey);
          const fromEmail = process.env.SENDGRID_FROM_EMAIL || "hello@vpoweredbrands.com";
          await sgMail.send({
            to: email,
            from: { email: fromEmail, name: "V Powered Brands" },
            subject: `[TEST] Your Ticket — Powered by Purpose: The Launch 🎟`,
            html: `
              <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px;background:#0a061a;color:#f5f0e8;border-radius:8px">
                <p style="background:#fbbf24;color:#000;padding:8px 16px;font-size:12px;font-weight:700;margin:0 0 24px">🧪 TEST EMAIL — Simulated post-payment workflow</p>
                <h1 style="font-family:Georgia,serif;font-weight:300;font-size:32px;color:#ff4ecd;margin-bottom:4px">You're In.</h1>
                <p style="color:rgba(255,255,255,0.5);font-size:13px;margin-top:0">Powered by Purpose: The Launch</p>
                <hr style="border:none;border-top:1px solid rgba(255,255,255,0.1);margin:24px 0"/>
                <p style="font-size:15px">Hi ${firstName},</p>
                <p style="font-size:14px;color:rgba(255,255,255,0.7);line-height:1.7">Your <strong style="color:#ff4ecd">${tier}</strong> ticket is confirmed. We can't wait to see you.</p>
                <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,78,205,0.2);padding:20px;border-radius:4px;margin:24px 0">
                  <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.5)">📅 Thursday, May 21, 2026 · 6:30 PM ET</p>
                  <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.5)">📍 UMass Club — 1 Beacon Street, Boston, MA</p>
                  <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.5)">🎟 ${quantity}× ${tier} — $${(totalPaid / 100).toFixed(0)} total</p>
                </div>
                <p style="font-size:13px;color:rgba(255,255,255,0.5)">Show this QR code at the door:</p>
                <div style="text-align:center;margin:24px 0">
                  <img src="${qrDataUrl}" alt="QR Code" style="width:200px;height:200px;"/>
                </div>
                <p style="font-size:12px;color:rgba(255,255,255,0.3)">Ticket wallet: <a href="${walletUrl}" style="color:#ff4ecd">${walletUrl}</a></p>
              </div>
            `,
          });
          emailSent = true;
        }
      } catch (emailErr: any) {
        console.error("[test-flow] Email error:", emailErr.message);
      }

      return res.json({
        ok: true,
        ticketId:   ticket.id,
        token,
        walletUrl,
        emailSent,
        message:    `Test ticket created for ${email}. Check your inbox.`,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  /* ── GET /api/admin/reminders/logs ────────────── */
  app.get("/api/admin/reminders/logs", requireAdmin, async (req, res) => {
    try {
      const rows = await db.execute(sql`
        SELECT rl.*, t.tier, t.quantity, u.email, u.first_name, u.last_name
        FROM reminder_logs rl
        JOIN tickets t ON t.id = rl.ticket_id
        JOIN users u ON u.id = t.user_id
        ORDER BY rl.sent_at DESC
        LIMIT 100
      `);
      return res.json(rows.rows);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });
}
