import sgMail from '@sendgrid/mail';
import type { Ticket, User } from "../shared/schema.js";
import { generateICS } from "./calendarService.js";
import { escapeHtml, escapeSubject, maskEmail } from "./sanitize.js";

function getSendGridClient() {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) throw new Error('SENDGRID_API_KEY not set');

  const fromEmail = process.env.FROM_EMAIL!;
  sgMail.setApiKey(apiKey);
  return { client: sgMail, fromEmail };
}

export async function sendTicketConfirmation(user: User, ticket: Ticket): Promise<void> {
  const eventDate     = "Thursday, May 21, 2026 at 6:30 PM ET";
  const eventLocation = "UMass Club — 1 Beacon Street, Boston, MA";
  const tierName      = ticket.tier;
  const quantityLabel = ticket.quantity > 1 ? `${ticket.quantity} tickets` : "1 ticket";
  const totalLabel    = `$${(ticket.totalPaid / 100).toFixed(0)}`;
  const firstName     = user.firstName || "Guest";
  const walletUrl     = `https://vpoweredbrands.com/ticket?token=${ticket.qrCodeData}`;

  /* Safe HTML-escaped versions for use inside HTML templates */
  const safeFirstName     = escapeHtml(firstName);
  const safeTierName      = escapeHtml(tierName);
  const safeQuantityLabel = escapeHtml(quantityLabel);
  const safeEventDate     = escapeHtml(eventDate);
  const safeEventLocation = escapeHtml(eventLocation);

  /* ── Plain-text version (required for inbox delivery) ── */
  const text = [
    `Hi ${firstName},`,
    ``,
    `You're registered for Powered by Purpose: The Launch!`,
    ``,
    `EVENT DETAILS`,
    `Date:     ${eventDate}`,
    `Location: ${eventLocation}`,
    `Ticket:   ${tierName} · ${quantityLabel}`,
    `Total:    ${totalLabel}`,
    ``,
    `View your ticket & QR code here:`,
    walletUrl,
    ``,
    `Present your QR code at the door. A .ics calendar file is attached.`,
    ``,
    `Questions? ${process.env.FROM_EMAIL || "hello@vpoweredbrands.com"}`,
    ``,
    `See you May 21st,`,
    `Vanessa & the V Powered Brands team`,
    ``,
    `V Powered Brands · Boston, MA`,
    `Tickets are refundable up to 14 days before the event.`,
  ].join("\n");

  /* ── HTML version ── */
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Ticket — Powered by Purpose: The Launch</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1a1a2e;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">

        <!-- Header -->
        <tr><td style="padding-bottom:8px;">
          <p style="margin:0;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#7c3aed;font-weight:600;">V Powered Brands</p>
        </td></tr>
        <tr><td style="padding-bottom:4px;">
          <h1 style="margin:0;font-size:28px;font-weight:700;color:#1a1a2e;line-height:1.2;">You're in, ${safeFirstName}!</h1>
        </td></tr>
        <tr><td style="padding-bottom:32px;">
          <p style="margin:0;font-size:15px;color:#6b7280;">Powered by Purpose: The Launch</p>
        </td></tr>

        <!-- Ticket details box -->
        <tr><td style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:8px;padding:24px;margin-bottom:24px;">
          <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#7c3aed;font-weight:600;">Your Ticket Details</p>
          <table cellpadding="0" cellspacing="0" style="width:100%;margin-top:12px;">
            <tr>
              <td style="font-size:14px;color:#374151;padding:4px 0;width:100px;">Date</td>
              <td style="font-size:14px;color:#1a1a2e;font-weight:500;padding:4px 0;">${safeEventDate}</td>
            </tr>
            <tr>
              <td style="font-size:14px;color:#374151;padding:4px 0;">Location</td>
              <td style="font-size:14px;color:#1a1a2e;font-weight:500;padding:4px 0;">${safeEventLocation}</td>
            </tr>
            <tr>
              <td style="font-size:14px;color:#374151;padding:4px 0;">Ticket</td>
              <td style="font-size:14px;color:#1a1a2e;font-weight:500;padding:4px 0;">${safeTierName} &middot; ${safeQuantityLabel}</td>
            </tr>
            <tr>
              <td style="font-size:14px;color:#374151;padding:4px 0;">Total paid</td>
              <td style="font-size:14px;color:#1a1a2e;font-weight:500;padding:4px 0;">${totalLabel}</td>
            </tr>
          </table>
        </td></tr>

        <!-- Spacer -->
        <tr><td style="height:24px;"></td></tr>

        <!-- View ticket button (QR in browser, not inline image) -->
        <tr><td align="center" style="padding:24px;background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;">
          <p style="margin:0 0 16px;font-size:13px;color:#6b7280;">Tap the button to view your QR code for entry</p>
          <a href="${walletUrl}"
             style="display:inline-block;padding:14px 32px;background:#7c3aed;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;border-radius:6px;letter-spacing:0.05em;">
            View My Ticket &amp; QR Code
          </a>
          <p style="margin:12px 0 0;font-size:11px;color:#9ca3af;">Present your QR code at the door on May 21st</p>
        </td></tr>

        <!-- Spacer -->
        <tr><td style="height:24px;"></td></tr>

        <!-- Calendar note -->
        <tr><td>
          <p style="margin:0;font-size:13px;color:#6b7280;">
            A calendar invite (.ics) is attached to this email — add it to your calendar so you don't miss it.
          </p>
        </td></tr>

        <!-- Spacer -->
        <tr><td style="height:32px;"></td></tr>

        <!-- Body copy -->
        <tr><td>
          <p style="margin:0 0 16px;font-size:14px;color:#374151;line-height:1.7;">
            Join us for an evening of connection, inspiration, and community. This isn't just a launch — it's the beginning of a movement.
          </p>
          <p style="margin:0;font-size:14px;color:#374151;line-height:1.7;">
            Questions? Reply to this email or contact us at
            <a href="mailto:${process.env.FROM_EMAIL || "hello@vpoweredbrands.com"}" style="color:#7c3aed;text-decoration:none;">${process.env.FROM_EMAIL || "hello@vpoweredbrands.com"}</a>
          </p>
        </td></tr>

        <!-- Spacer -->
        <tr><td style="height:40px;border-top:1px solid #f3f4f6;margin-top:32px;"></td></tr>

        <!-- Footer -->
        <tr><td>
          <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.6;">
            V Powered Brands &middot; Boston, MA<br>
            Tickets are refundable up to 14 days before the event.<br>
            You received this email because you purchased a ticket at vpoweredbrands.com.
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  try {
    const { client, fromEmail } = getSendGridClient();

    const icsContent = generateICS(ticket);
    const icsBase64  = Buffer.from(icsContent).toString("base64");

    const msg: any = {
      to:      user.email,
      from:    { email: fromEmail, name: "V Powered Brands" },
      replyTo: process.env.FROM_EMAIL!,
      subject: `Order Confirmed: Your Ticket to Powered by Purpose`,
      text,
      html,
      headers: {
        "List-Unsubscribe": `<mailto:${process.env.FROM_EMAIL}?subject=unsubscribe>`,
        "X-Entity-Ref-ID":  ticket.id,
      },
      attachments: [
        {
          filename:    "powered-by-purpose-2026.ics",
          content:     icsBase64,
          type:        "text/calendar; method=PUBLISH",
          disposition: "attachment",
        },
      ],
    };

    await client.send(msg);
    console.log(`[email] Confirmation sent — ${maskEmail(user.email)}`);
  } catch (err: any) {
    if (err.message?.includes('SENDGRID_API_KEY not set')) {
      console.log(`[email] Skipped — SENDGRID_API_KEY not configured`);
    } else {
      console.error(`[email] Failed — ${maskEmail(user.email)}: ${err.message}`);
      throw err;
    }
  }
}

/* ────────────────────────────────────────────────────────────
   Contact form auto-reply — sent to the person who submitted
──────────────────────────────────────────────────────────── */
export async function sendContactAutoReply(opts: {
  name:    string;
  email:   string;
  reason?: string;
}): Promise<void> {
  const { name, email, reason } = opts;
  const firstName  = name.split(" ")[0] || name;
  const topicLabel = reason?.trim() ? ` regarding "${reason.trim()}"` : "";
  const fromEmail  = process.env.FROM_EMAIL!;

  /* Safe HTML-escaped versions for use inside HTML templates */
  const safeFirstName  = escapeHtml(firstName);
  const safeTopicLabel = reason?.trim()
    ? ` regarding &ldquo;${escapeHtml(reason.trim())}&rdquo;`
    : "";

  const text = [
    `Hi ${firstName},`,
    ``,
    `Thank you for reaching out to V Powered Brands${topicLabel}.`,
    ``,
    `We received your message and will get back to you within 1–2 business days.`,
    ``,
    `In the meantime, you can learn more about our work at vpoweredbrands.com.`,
    ``,
    `Warmly,`,
    `Vanessa & the V Powered Brands team`,
    ``,
    `V Powered Brands · Boston, MA · vpoweredbrands.com`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>We received your message</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1a1a2e;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;">

        <tr><td style="padding-bottom:6px;">
          <p style="margin:0;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#7c3aed;font-weight:600;">V Powered Brands</p>
        </td></tr>
        <tr><td style="padding-bottom:28px;">
          <h1 style="margin:0;font-size:26px;font-weight:700;color:#1a1a2e;line-height:1.2;">Message received, ${safeFirstName}!</h1>
        </td></tr>

        <tr><td style="background:#faf5ff;border:1px solid #e9d5ff;border-radius:8px;padding:22px;margin-bottom:24px;">
          <p style="margin:0;font-size:14px;color:#374151;line-height:1.7;">
            Thank you for reaching out${safeTopicLabel}. We've received your message and will reply within <strong>1–2 business days</strong>.
          </p>
        </td></tr>

        <tr><td style="height:24px;"></td></tr>

        <tr><td>
          <p style="margin:0;font-size:14px;color:#374151;line-height:1.7;">
            While you wait, explore our work at
            <a href="https://vpoweredbrands.com" style="color:#7c3aed;text-decoration:none;">vpoweredbrands.com</a>.
          </p>
        </td></tr>

        <tr><td style="height:32px;border-top:1px solid #f3f4f6;margin-top:28px;"></td></tr>

        <tr><td>
          <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.6;">
            V Powered Brands &middot; Boston, MA<br>
            You received this email because you submitted a contact form at vpoweredbrands.com.
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  try {
    const { client } = getSendGridClient();
    await client.send({
      to:      email,
      from:    { email: fromEmail, name: "V Powered Brands" },
      replyTo: fromEmail,
      subject: `We received your message — V Powered Brands`,
      text,
      html,
      headers: {
        "List-Unsubscribe": `<mailto:${fromEmail}?subject=unsubscribe>`,
      },
    });
    console.log(`[email] Auto-reply sent — ${maskEmail(email)}`);
  } catch (err: any) {
    if (err.message?.includes('SENDGRID_API_KEY not set')) {
      console.log(`[email] Auto-reply skipped — SENDGRID_API_KEY not configured`);
    } else {
      /* Non-fatal — never throw, contact was already saved */
      console.error(`[email] Auto-reply failed — ${maskEmail(email)}: ${err.message}`);
    }
  }
}
