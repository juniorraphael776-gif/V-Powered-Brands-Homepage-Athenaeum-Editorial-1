const REQUIRED_ENV_VARS = [
  "SESSION_SECRET",
  "STRIPE_SECRET_KEY",
  "STRIPE_PUBLISHABLE_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "SENDGRID_API_KEY",
  "CONTACT_NOTIFICATION_EMAIL",
  "FROM_EMAIL",
] as const;

/** Returns the list of required env vars that are missing or blank. */
export function getMissingEnv(): string[] {
  const missing: string[] = [];
  for (const key of REQUIRED_ENV_VARS) {
    if (!process.env[key] || process.env[key]!.trim() === "") {
      missing.push(key);
    }
  }
  return missing;
}

/**
 * Logs any missing required env vars and returns the list.
 *
 * IMPORTANT: this never calls process.exit(). On a serverless host (Vercel) or
 * an autoscale container, exiting the process crashes EVERY request with an
 * opaque non-JSON error ("A server error has occurred" → the client's
 * response.json() then throws "Unexpected token 'A'… is not valid JSON").
 * Instead the caller degrades gracefully: see getApp() in app.ts, which serves
 * a clean JSON 503 on /api while config is incomplete.
 */
export function validateEnv(): string[] {
  const missing = getMissingEnv();
  if (missing.length > 0) {
    console.error(
      `[env] Missing required environment variables:\n` +
      missing.map((k) => `  - ${k}`).join("\n") +
      `\nThe API will answer 503 until these are set in the deployment environment.`
    );
  } else {
    console.log("[env] All required environment variables are set ✓");
  }
  return missing;
}
