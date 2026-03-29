import sgMail from '@sendgrid/mail';
import type { Ticket, User } from "@shared/schema";

// SendGrid client via Replit integration — WARNING: Never cache this
async function getUncachableSendGridClient() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? 'repl ' + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
    ? 'depl ' + process.env.WEB_REPL_RENEWAL
    : null;

  if (!xReplitToken) throw new Error('X-Replit-Token not found for repl/depl');

  const settings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=sendgrid',
    {
      headers: { 'Accept': 'application/json', 'X-Replit-Token': xReplitToken },
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!settings || !settings.settings.api_key || !settings.settings.from_email) {
    throw new Error('SendGrid not connected');
  }

  sgMail.setApiKey(settings.settings.api_key);
  return { client: sgMail, fromEmail: settings.settings.from_email };
}

export async function sendTicketConfirmation(user: User, ticket: Ticket): Promise<void> {
  const eventDate = "Thursday, May 21, 2026 · 6:30 PM";
  const eventLocation = "UMass Club — Beacon Street, Boston, MA";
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
    const { client, fromEmail } = await getUncachableSendGridClient();

    const msg: any = {
      to: user.email,
      from: { email: fromEmail, name: "V Powered Brands" },
      subject: `You're in — Powered by Purpose: The Launch (${tierName})`,
      html,
    };

    if (ticket.qrCode) {
      msg.attachments = [
        {
          filename: "ticket-qr.png",
          content: ticket.qrCode.replace(/^data:image\/png;base64,/, ""),
          type: "image/png",
          disposition: "inline",
          content_id: "qrcode",
        },
      ];
    }

    await client.send(msg);
    console.log(`[email] Confirmation sent to ${user.email}`);
  } catch (err: any) {
    // Dev fallback: just log if SendGrid isn't configured
    if (err.message?.includes('SendGrid not connected') || err.message?.includes('X-Replit-Token')) {
      console.log(`[email] Dev mode — confirmation would be sent to ${user.email} (SendGrid not configured)`);
    } else {
      throw err;
    }
  }
}
