import cron from "node-cron";
import sgMail from "@sendgrid/mail";
import { db } from "./db.js";
import { sql, eq, and } from "drizzle-orm";
import { tickets, users, reminderLogs } from "../shared/schema.js";
import { generateICS } from "./calendarService.js";
import { maskEmail } from "./sanitize.js";

// Fixed event — May 21, 2026 · 6:30 PM ET (Boston)
const EVENT_DATE = new Date("2026-05-21T22:30:00Z"); // UTC
const REMINDER_DAYS = [5, 2, 1] as const;

function dayLabel(days: number): string {
  return days === 1 ? "Tomorrow" : `${days} days`;
}

function getSendGrid() {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) throw new Error("SENDGRID_API_KEY not set");
  sgMail.setApiKey(apiKey);
  const fromEmail = process.env.FROM_EMAIL!;
  return { client: sgMail, fromEmail };
}

function buildReminderHtml(firstName: string, days: number): string {
  const heading = days === 1 ? "See You Tomorrow." : `${days} Days Away.`;
  const subline =
    days === 5
      ? "Your seat is reserved — the movement is almost here."
      : days === 2
        ? "Final preparations are underway. Get ready to be inspired."
        : "Pack your energy. Tonight, we build something together.";

  return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#0a061a;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#f5f0e8;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;padding:40px 20px;">
        <tr><td>
          <p style="font-size:9px;letter-spacing:0.5em;text-transform:uppercase;color:#ff4ecd;margin:0 0 24px;">V Powered Brands · Event Reminder</p>
          <h1 style="font-size:36px;font-weight:300;color:#f5f0e8;margin:0 0 8px;">${heading}</h1>
          <p style="font-size:16px;color:rgba(255,255,255,0.45);margin:0 0 40px;">${subline}</p>

          <table width="100%" style="background:rgba(255,78,205,0.06);border:1px solid rgba(255,78,205,0.2);padding:28px;margin-bottom:32px;">
            <tr><td>
              <p style="font-size:11px;letter-spacing:0.3em;text-transform:uppercase;color:#ff4ecd;margin:0 0 16px;">Event Details</p>
              <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.75);">📅 Thursday, May 21, 2026 · 6:30 PM</p>
              <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.75);">📍 UMass Club — 1 Beacon Street, Boston, MA</p>
              <p style="margin:0;font-size:14px;color:rgba(255,255,255,0.75);">🎟 Powered by Purpose: The Launch</p>
            </td></tr>
          </table>

          <table width="100%" style="text-align:center;margin-bottom:32px;">
            <tr><td>
              <p style="font-size:11px;letter-spacing:0.3em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin:0 0 16px;">Your entry QR code</p>
              <img src="cid:qrcode" alt="Your ticket QR code" style="width:180px;height:180px;background:#fff;padding:12px;" />
              <p style="font-size:11px;color:rgba(255,255,255,0.3);margin:12px 0 0;">Present this at the door</p>
            </td></tr>
          </table>

          <p style="font-size:13px;color:rgba(255,255,255,0.4);line-height:1.8;margin:0 0 40px;">
            Hi ${firstName}, we can't wait to see you there. If you have any questions before the event, reach out at
            <a href="mailto:hello@vpoweredbrands.com" style="color:#ff4ecd;text-decoration:none;">hello@vpoweredbrands.com</a>
          </p>

          <p style="font-size:9px;letter-spacing:0.3em;text-transform:uppercase;color:rgba(255,255,255,0.18);">
            V Powered Brands · Boston, MA · A calendar file is attached to this email
          </p>
        </td></tr>
      </table>
    </body>
    </html>
  `;
}

async function hasReminderBeenSent(ticketId: string, daysBefore: number): Promise<boolean> {
  const rows = await db
    .select()
    .from(reminderLogs)
    .where(and(eq(reminderLogs.ticketId, ticketId), eq(reminderLogs.daysBefore, daysBefore)));
  return rows.length > 0;
}

async function markReminderSent(ticketId: string, daysBefore: number): Promise<void> {
  await db.insert(reminderLogs).values({ ticketId, daysBefore });
}

async function sendReminderEmail(
  ticket: typeof tickets.$inferSelect,
  user: typeof users.$inferSelect,
  daysBefore: number
): Promise<void> {
  const { client, fromEmail } = getSendGrid();
  const firstName = user.firstName || "Guest";
  const icsContent = generateICS(ticket);
  const icsBase64 = Buffer.from(icsContent).toString("base64");

  const msg: any = {
    to: user.email,
    from: { email: fromEmail, name: "V Powered Brands" },
    replyTo: process.env.SENDGRID_REPLY_TO || fromEmail,
    subject: `Reminder — ${dayLabel(daysBefore)} until Powered by Purpose: The Launch`,
    html: buildReminderHtml(firstName, daysBefore),
    attachments: [],
  };

  if (ticket.qrCode) {
    msg.attachments.push({
      filename: "ticket-qr.png",
      content: ticket.qrCode.replace(/^data:image\/png;base64,/, ""),
      type: "image/png",
      disposition: "inline",
      content_id: "qrcode",
    });
  }

  msg.attachments.push({
    filename: "powered-by-purpose-2026.ics",
    content: icsBase64,
    type: "text/calendar; method=PUBLISH",
    disposition: "attachment",
  });

  await client.send(msg);
  console.log(`[reminder] Sent ${daysBefore}-day reminder — ${maskEmail(user.email)}`);
}

export async function runReminderJob(): Promise<{ sent: number; skipped: number; errors: number }> {
  const now = new Date();
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysUntilEvent = Math.round((EVENT_DATE.getTime() - now.getTime()) / msPerDay);

  console.log(`[reminder] Running job — ${daysUntilEvent} days until event`);

  // Only send reminders if we're within range (1-5 days before event)
  if (!REMINDER_DAYS.includes(daysUntilEvent as any)) {
    console.log(`[reminder] No reminder scheduled for today (${daysUntilEvent} days out)`);
    return { sent: 0, skipped: 0, errors: 0 };
  }

  const daysBefore = daysUntilEvent as 5 | 2 | 1;

  // Get all paid tickets with their users
  const rows = await db
    .select({ ticket: tickets, user: users })
    .from(tickets)
    .innerJoin(users, eq(tickets.userId, users.id))
    .where(eq(tickets.status, "paid"));

  let sent = 0;
  let skipped = 0;
  let errors = 0;

  for (const { ticket, user } of rows) {
    try {
      const alreadySent = await hasReminderBeenSent(ticket.id, daysBefore);
      if (alreadySent) {
        skipped++;
        continue;
      }

      await sendReminderEmail(ticket, user, daysBefore);
      await markReminderSent(ticket.id, daysBefore);
      sent++;
    } catch (err: any) {
      console.error(`[reminder] Failed for ticket ${ticket.id}:`, err.message);
      errors++;
    }
  }

  console.log(`[reminder] Done — sent: ${sent}, skipped: ${skipped}, errors: ${errors}`);
  return { sent, skipped, errors };
}

export function startReminderCron(): void {
  // Run daily at 9:00 AM ET (13:00 UTC during EDT, 14:00 UTC during EST)
  // Using 13:00 UTC which covers summer (EDT = UTC-4)
  cron.schedule("0 13 * * *", async () => {
    try {
      await runReminderJob();
    } catch (err: any) {
      console.error("[reminder] Cron job error:", err.message);
    }
  }, { timezone: "America/New_York" });

  console.log("[reminder] Cron job scheduled — daily at 9:00 AM ET");
}
