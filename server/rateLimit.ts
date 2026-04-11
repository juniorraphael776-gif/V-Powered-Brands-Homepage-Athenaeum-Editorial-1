import rateLimit from "express-rate-limit";

/* ── Shared 429 JSON handler ─────────────────────── */
const jsonRateLimitHandler = (_req: any, res: any) => {
  res.status(429).json({ error: "Too many requests. Please try again later." });
};

/**
 * Contact form — 5 submissions per IP per 15 minutes.
 * Generous enough for any real user, tight enough to block automation.
 */
export const contactLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             5,
  standardHeaders: "draft-7",
  legacyHeaders:   false,
  handler:         jsonRateLimitHandler,
  skip:            () => process.env.NODE_ENV === "test",
});

/**
 * Waitlist signup — 3 attempts per IP per 15 minutes.
 * One real user needs at most 1; this provides headroom without allowing bulk enrollment.
 */
export const waitlistLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             3,
  standardHeaders: "draft-7",
  legacyHeaders:   false,
  handler:         jsonRateLimitHandler,
  skip:            () => process.env.NODE_ENV === "test",
});

/**
 * Ticket checkout — 10 sessions per IP per 15 minutes.
 * Prevents rapid automated checkout abuse while allowing genuine retries.
 */
export const checkoutLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             10,
  standardHeaders: "draft-7",
  legacyHeaders:   false,
  handler:         jsonRateLimitHandler,
  skip:            () => process.env.NODE_ENV === "test",
});

/**
 * General API — 120 requests per IP per minute.
 * Broad protection against scraping and DoS on any unlisted endpoints.
 */
export const generalApiLimiter = rateLimit({
  windowMs:        60 * 1000,
  max:             120,
  standardHeaders: "draft-7",
  legacyHeaders:   false,
  handler:         jsonRateLimitHandler,
  skip:            (req) =>
    process.env.NODE_ENV === "test" ||
    req.path === "/api/webhook",           // never rate-limit Stripe webhooks
});
