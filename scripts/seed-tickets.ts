/**
 * Create the 3 ticket products in Stripe for the "Powered by Purpose: The Launch" event.
 * Run once: npx tsx scripts/seed-tickets.ts
 *
 * After running, update server/routes.ts with the returned price IDs,
 * or set them as env vars STRIPE_PRICE_GENERAL, STRIPE_PRICE_VIP, STRIPE_PRICE_PATRON.
 */

// Dynamic import to allow running outside the normal build
const { getUncachableStripeClient } = await import("../server/stripeClient.js");

async function seed() {
  const stripe = await getUncachableStripeClient();

  const eventMeta = {
    eventId: "powered-by-purpose-2026",
    eventDate: "2026-05-21",
    eventName: "Powered by Purpose: The Launch",
    venue: "UMass Club — Beacon Street, Boston, MA",
  };

  const tiers = [
    {
      name: "General Admission — Powered by Purpose: The Launch",
      description: "General Event Access · Welcome Reception & Networking Mixer · All Keynote Sessions · V Powered Brands Welcome Kit",
      amount: 5000,
      tier: "General",
    },
    {
      name: "VIP — Powered by Purpose: The Launch",
      description: "Priority Seating · Speaker Meet & Greet · VIP Lounge Access · Exclusive Gift Bag · Post-Event Private Reception",
      amount: 10000,
      tier: "VIP",
    },
    {
      name: "Patron — Powered by Purpose: The Launch",
      description: "All VIP benefits + Name in Program · Private Roundtable · 1-on-1 with Founder · Year-Round Digital Access",
      amount: 15000,
      tier: "Patron",
    },
  ];

  for (const tier of tiers) {
    // Check if already created
    const existing = await stripe.products.search({
      query: `name:'${tier.name}' AND active:'true'`,
    });

    if (existing.data.length > 0) {
      console.log(`✓ Already exists: ${tier.name}`);
      const prices = await stripe.prices.list({ product: existing.data[0].id, active: true });
      if (prices.data.length > 0) {
        console.log(`  Price ID: ${prices.data[0].id}`);
      }
      continue;
    }

    const product = await stripe.products.create({
      name: tier.name,
      description: tier.description,
      metadata: { ...eventMeta, tier: tier.tier },
    });

    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: tier.amount,
      currency: "usd",
    });

    console.log(`✓ Created ${tier.tier}: ${product.id}`);
    console.log(`  Price ID: ${price.id}`);
    console.log(`  Set env: STRIPE_PRICE_${tier.tier.toUpperCase()}=${price.id}`);
  }

  console.log("\n✅ Done. Add the price IDs above to your environment variables.");
}

seed().catch(console.error);
