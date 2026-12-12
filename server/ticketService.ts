import QRCode from "qrcode";
import { randomUUID } from "crypto";
import { storage } from "./storage.js";
import { sendTicketConfirmation } from "./emailService.js";
import type { Ticket, User } from "../shared/schema.js";

export interface CreateTicketParams {
  user: User;
  tier: string;
  quantity: number;
  totalPaid: number;
  stripeSessionId: string;
  stripePaymentIntentId?: string;
  organization?: string;
  eventId?: string;
}

/**
 * Generate a unique QR code data string for this ticket.
 * Format: VPB-{eventId}-{ticketId}-{random}
 */
function buildQrCodeData(eventId: string, ticketId: string): string {
  const rand = randomUUID().split("-")[0].toUpperCase();
  return `VPB-${eventId.toUpperCase().slice(0, 8)}-${ticketId.split("-")[0].toUpperCase()}-${rand}`;
}

/**
 * Build the full validation URL for a QR token.
 * Scanned by staff at the door — opens the live validation UI.
 */
function buildValidationUrl(token: string): string {
  const domain =
    process.env.REPLIT_DOMAINS?.split(",")[0] ||
    process.env.REPLIT_DEV_DOMAIN ||
    "localhost:5000";
  const protocol = domain.startsWith("localhost") ? "http" : "https";
  return `${protocol}://${domain}/validate?token=${encodeURIComponent(token)}`;
}

/**
 * Generate a QR code PNG as a base64 data URL.
 * Encodes the full validation URL so scanning opens the live UI.
 */
async function generateQRCode(token: string): Promise<string> {
  const url = buildValidationUrl(token);
  return await QRCode.toDataURL(url, {
    errorCorrectionLevel: "H",
    type: "image/png",
    width: 300,
    margin: 2,
    color: {
      dark: "#0a061a",
      light: "#f5f0e8",
    },
  });
}

/**
 * Full post-payment ticket creation flow:
 * 1. Create (or find) user record
 * 2. Create ticket with "paid" status
 * 3. Generate QR code
 * 4. Attach QR code to ticket
 * 5. Send confirmation email
 */
export async function fulfillTicketOrder(params: CreateTicketParams): Promise<Ticket> {
  const { user, tier, quantity, totalPaid, stripeSessionId, stripePaymentIntentId, organization, eventId = "powered-by-purpose-2026" } = params;

  // 1. Create ticket (initially without QR code)
  const ticket = await storage.createTicket({
    userId: user.id,
    eventId,
    tier,
    quantity,
    totalPaid,
    stripeSessionId,
    stripePaymentIntentId: stripePaymentIntentId ?? null,
    status: "paid",
    organization: organization ?? null,
    qrCode: null,
    qrCodeData: null,
    emailSent: false,
  });

  // 2. Generate QR code
  const qrCodeData = buildQrCodeData(eventId, ticket.id);
  const qrCode = await generateQRCode(qrCodeData);

  // 3. Update ticket with QR code
  const updatedTicket = await storage.updateTicketPayment(ticket.id, {
    qrCode,
    qrCodeData,
  });

  // 4. Send confirmation email (non-blocking — don't fail order on email error)
  try {
    await sendTicketConfirmation(user, updatedTicket);
    await storage.updateTicketPayment(updatedTicket.id, { emailSent: true });
  } catch (err) {
    console.error("[ticket] Failed to send confirmation email:", err);
  }

  return updatedTicket;
}
