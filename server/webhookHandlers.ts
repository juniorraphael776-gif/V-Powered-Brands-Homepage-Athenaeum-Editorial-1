import { getStripeSync, getUncachableStripeClient } from "./stripeClient";
import { fulfillTicketOrder } from "./ticketService";
import { storage } from "./storage";

/* ─────────────────────────────────────────────────────────────
   handleCheckoutCompleted
   Called when Stripe fires checkout.session.completed.
   Idempotent — safe to call multiple times for same session.
───────────────────────────────────────────────────────────── */
async function handleCheckoutCompleted(session: any): Promise<void> {
  const sessionId = session.id;

  /* Idempotency guard — skip if ticket already created */
  const existing = await storage.getTicketBySessionId(sessionId);
  if (existing) {
    console.log(`[webhook] Ticket already exists for session ${sessionId} — skipping`);
    return;
  }

  /* Only fulfill paid sessions */
  if (session.payment_status !== "paid") {
    console.warn(`[webhook] Session ${sessionId} not paid — skipping`);
    return;
  }

  const meta = session.metadata || {};
  const userId    = meta.userId;
  const tier      = meta.tier      || "General";
  const quantity  = parseInt(meta.quantity || "1", 10);
  const org       = meta.organization || undefined;
  const totalPaid = session.amount_total ?? 0;
  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;

  if (!userId) {
    console.error("[webhook] Missing userId in session metadata — cannot create ticket");
    return;
  }

  const user = await storage.getUserById(userId);
  if (!user) {
    console.error(`[webhook] User ${userId} not found — cannot create ticket`);
    return;
  }

  await fulfillTicketOrder({
    user,
    tier,
    quantity,
    totalPaid,
    stripeSessionId: sessionId,
    stripePaymentIntentId: paymentIntentId,
    organization: org,
  });

  console.log(`[webhook] ✅ Ticket fulfilled — ${user.email} · ${tier} × ${quantity}`);
}

/* ─────────────────────────────────────────────────────────────
   processWebhook
   Entry point called from index.ts.

   Verification strategy (in order):
   1. If STRIPE_WEBHOOK_SECRET is set → verify with Stripe SDK
      (use this for webhooks registered in the Stripe Dashboard)
   2. Otherwise → delegate to stripe-replit-sync managed webhook
      (auto-created webhook, secret managed internally)

   In both cases, checkout.session.completed triggers
   fulfillTicketOrder to create the ticket in the database.
───────────────────────────────────────────────────────────── */
export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        "STRIPE WEBHOOK ERROR: Payload must be a Buffer. " +
        "Received: " + typeof payload + ". " +
        "FIX: Register webhook route BEFORE app.use(express.json())."
      );
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    let event: any;

    if (webhookSecret) {
      /* ── Path 1: Direct Stripe signature verification ── */
      try {
        const stripe = await getUncachableStripeClient();
        event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
      } catch (err: any) {
        throw new Error(`Webhook signature verification failed: ${err.message}`);
      }
    } else {
      /* ── Path 2: stripe-replit-sync managed webhook ── */
      try {
        const sync = await getStripeSync();
        await sync.processWebhook(payload, signature);
      } catch (err: any) {
        throw new Error(`Managed webhook processing failed: ${err.message}`);
      }
      /* Parse raw payload (already verified by sync) */
      try {
        event = JSON.parse(payload.toString());
      } catch {
        throw new Error("Failed to parse webhook payload as JSON");
      }
    }

    /* ── Handle checkout completion ── */
    if (event?.type === "checkout.session.completed") {
      try {
        await handleCheckoutCompleted(event.data?.object);
      } catch (err: any) {
        /* Log but don't re-throw — Stripe already received 200 from verification */
        console.error("[webhook] Fulfillment error:", err.message);
      }
    }
  }
}
