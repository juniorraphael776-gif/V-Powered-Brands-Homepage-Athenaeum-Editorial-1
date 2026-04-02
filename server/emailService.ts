import sgMail from '@sendgrid/mail';
import type { Ticket, User } from "@shared/schema";
import { generateICS } from "./calendarService";

function getSendGridClient() {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) throw new Error('SENDGRID_API_KEY not set');

  const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'hello@vpoweredbrands.com';
  sgMail.setApiKey(apiKey);
  return { client: sgMail, fromEmail };
}

export async function sendTicketConfirmation(user: User, ticket: Ticket): Promise<void> {
  const eventDate = "Thursday, May 21, 2026 · 6:30 PM";
  const eventLocation = "UMass Club — 1 Beacon Street, Boston, MA";
  const tierName = ticket.tier;
  const quantityLabel = ticket.quantity > 1 ? `${ticket.quantity} tickets` : "1 ticket";
  const totalLabel = `$${(ticket.totalPaid / 100).toFixed(0)}`;
  const firstName = user.firstName || "Guest";

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#0a061a;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#f5f0e8;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;padding:40px 20px;">
        <tr><td>
          <p style="font-size:9px;letter-spacing:0.5em;text-transform:uppercase;color:#ff4ecd;margin:0 0 24px;">V Powered Brands</p>
          <h1 style="font-size:36px;font-weight:300;color:#f5f0e8;margin:0 0 8px;">You're In, ${firstName}.</h1>
          <h2 style="font-size:16px;font-weight:400;color:rgba(255,255,255,0.5);margin:0 0 40px;">Powered by Purpose: The Launch</h2>

          <table width="100%" style="background:rgba(255,78,205,0.06);border:1px solid rgba(255,78,205,0.2);padding:28px;margin-bottom:32px;">
            <tr><td>
              <p style="font-size:11px;letter-spacing:0.3em;text-transform:uppercase;color:#ff4ecd;margin:0 0 16px;">Your Ticket Details</p>
              <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.75);">📅 ${eventDate}</p>
              <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.75);">📍 ${eventLocation}</p>
              <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.75);">🎫 ${tierName} · ${quantityLabel}</p>
              <p style="margin:0;font-size:14px;color:rgba(255,255,255,0.75);">💳 Total paid: ${totalLabel}</p>
            </td></tr>
          </table>

          ${ticket.qrCode ? `
          <table width="100%" style="text-align:center;margin-bottom:32px;">
            <tr><td>
              <p style="font-size:11px;letter-spacing:0.3em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin:0 0 16px;">Present this QR code at the door</p>
              <img src="cid:qrcode" alt="Your event QR code" style="width:200px;height:200px;background:#fff;padding:12px;" />
              <p style="font-size:9px;color:rgba(255,255,255,0.25);margin:12px 0 0;font-family:monospace;letter-spacing:0.2em;">${ticket.qrCodeData}</p>
            </td></tr>
          </table>
          ` : ""}

          <table width="100%" style="text-align:center;margin-bottom:32px;">
            <tr><td>
              <a href="data:text/calendar;charset=utf8," style="display:inline-block;padding:12px 28px;background:rgba(255,78,205,0.12);border:1px solid rgba(255,78,205,0.35);color:#ff4ecd;text-decoration:none;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;">
                📆 Add to Calendar
              </a>
              <p style="font-size:11px;color:rgba(255,255,255,0.3);margin:10px 0 0;">A .ics calendar file is attached to this email</p>
            </td></tr>
          </table>

          <p style="font-size:13px;color:rgba(255,255,255,0.4);line-height:1.8;margin:0 0 40px;">
            Join us for an electrifying evening of connection, inspiration, and community. This isn't just a launch party — it's the beginning of a movement.<br><br>
            Questions? Contact us at <a href="mailto:hello@vpoweredbrands.com" style="color:#ff4ecd;text-decoration:none;">hello@vpoweredbrands.com</a>
          </p>

          <p style="font-size:9px;letter-spacing:0.3em;text-transform:uppercase;color:rgba(255,255,255,0.18);">
            V Powered Brands · Boston, MA · Refundable 14 days prior to event
          </p>
        </td></tr>
      </table>
    </body>
    </html>
  `;

  try {
    const { client, fromEmail } = getSendGridClient();

    const icsContent = generateICS(ticket);
    const icsBase64 = Buffer.from(icsContent).toString("base64");

    const msg: any = {
      to: user.email,
      from: { email: fromEmail, name: "V Powered Brands" },
      replyTo: process.env.SENDGRID_REPLY_TO || fromEmail,
      subject: `You're in — Powered by Purpose: The Launch (${tierName})`,
      html,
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

    // Always attach the .ics calendar file
    msg.attachments.push({
      filename: "powered-by-purpose-2026.ics",
      content: icsBase64,
      type: "text/calendar; method=PUBLISH",
      disposition: "attachment",
    });

    await client.send(msg);
    console.log(`[email] Confirmation sent to ${user.email}`);
  } catch (err: any) {
    if (err.message?.includes('SENDGRID_API_KEY not set')) {
      console.log(`[email] Skipped — SENDGRID_API_KEY not configured`);
    } else {
      console.error(`[email] Failed to send to ${user.email}:`, err.response?.body || err.message);
      throw err;
    }
  }
}
