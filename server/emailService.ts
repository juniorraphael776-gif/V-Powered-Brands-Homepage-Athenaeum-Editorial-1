import nodemailer from "nodemailer";
import type { Ticket, User } from "@shared/schema";

function createTransport() {
  if (process.env.SENDGRID_API_KEY) {
    return nodemailer.createTransport({
      host: "smtp.sendgrid.net",
      port: 587,
      secure: false,
      auth: {
        user: "apikey",
        pass: process.env.SENDGRID_API_KEY,
      },
    });
  }
  // Development fallback — logs email to console
  return nodemailer.createTransport({ jsonTransport: true } as any);
}

export async function sendTicketConfirmation(user: User, ticket: Ticket): Promise<void> {
  const transport = createTransport();
  const eventDate = "Thursday, May 21, 2026 · 6:30 PM";
  const eventLocation = "UMass Club — Beacon Street, Boston, MA";
  const tierName = ticket.tier;
  const quantityLabel = ticket.quantity > 1 ? `${ticket.quantity} tickets` : "1 ticket";
  const totalLabel = `$${(ticket.totalPaid / 100).toFixed(0)}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:0;background:#0a061a;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#f5f0e8;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;padding:40px 20px;">
        <tr>
          <td>
            <p style="font-size:9px;letter-spacing:0.5em;text-transform:uppercase;color:#ff4ecd;margin:0 0 24px;">V Powered Brands</p>
            <h1 style="font-size:36px;font-weight:300;color:#f5f0e8;margin:0 0 8px;">You're In.</h1>
            <h2 style="font-size:16px;font-weight:400;color:rgba(255,255,255,0.5);margin:0 0 40px;">Powered by Purpose: The Launch</h2>

            <table width="100%" style="background:rgba(255,78,205,0.06);border:1px solid rgba(255,78,205,0.2);padding:28px;margin-bottom:32px;">
              <tr><td>
                <p style="font-size:11px;letter-spacing:0.3em;text-transform:uppercase;color:#ff4ecd;margin:0 0 16px;">Your Ticket Details</p>
                <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.75);">📅 ${eventDate}</p>
                <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.75);">📍 ${eventLocation}</p>
                <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.75);">🎫 ${tierName} · ${quantityLabel}</p>
                <p style="margin:0 0 0;font-size:14px;color:rgba(255,255,255,0.75);">💳 Total paid: ${totalLabel}</p>
              </td></tr>
            </table>

            ${ticket.qrCode ? `
            <table width="100%" style="text-align:center;margin-bottom:32px;">
              <tr><td>
                <p style="font-size:11px;letter-spacing:0.3em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin:0 0 16px;">Your QR Code — present at the door</p>
                <img src="cid:qrcode" alt="Your event QR code" style="width:200px;height:200px;background:#fff;padding:12px;" />
                <p style="font-size:9px;color:rgba(255,255,255,0.25);margin:12px 0 0;letter-spacing:0.2em;">${ticket.qrCodeData}</p>
              </td></tr>
            </table>
            ` : ""}

            <p style="font-size:13px;color:rgba(255,255,255,0.4);line-height:1.8;margin:0 0 40px;">
              Join us for an electrifying evening of connection, inspiration, and community. This isn't just a launch party — it's the beginning of a movement.<br><br>
              Questions? Reply to this email or visit <a href="https://vpoweredbrands.com" style="color:#ff4ecd;text-decoration:none;">vpoweredbrands.com</a>
            </p>

            <p style="font-size:9px;letter-spacing:0.3em;text-transform:uppercase;color:rgba(255,255,255,0.18);">
              V Powered Brands · Boston, MA · Refundable 14 days prior to event
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const mailOptions: any = {
    from: process.env.FROM_EMAIL || "tickets@vpoweredbrands.com",
    to: user.email,
    subject: `Your ticket to Powered by Purpose: The Launch — ${tierName}`,
    html,
  };

  if (ticket.qrCode) {
    mailOptions.attachments = [
      {
        filename: "ticket-qr.png",
        content: ticket.qrCode.replace(/^data:image\/png;base64,/, ""),
        encoding: "base64",
        cid: "qrcode",
      },
    ];
  }

  const info = await transport.sendMail(mailOptions);
  if (process.env.NODE_ENV !== "production" && !process.env.SENDGRID_API_KEY) {
    console.log("[email] Ticket confirmation (dev mode, not sent):", user.email, "—", JSON.stringify(info).slice(0, 200));
  }
}
