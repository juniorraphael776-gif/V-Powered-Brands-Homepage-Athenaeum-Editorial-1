// Stripe webhooks removed — payments disabled
export class WebhookHandlers {
  static async processWebhook(_payload: Buffer, _signature: string): Promise<void> {
    console.warn("[webhook] Stripe removed — webhook disabled");
  }
}
