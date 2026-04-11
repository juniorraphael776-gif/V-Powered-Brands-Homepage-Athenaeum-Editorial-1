const REQUIRED_ENV_VARS = [
  "SESSION_SECRET",
  "STRIPE_SECRET_KEY",
  "STRIPE_PUBLISHABLE_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "SENDGRID_API_KEY",
  "CONTACT_NOTIFICATION_EMAIL",
  "FROM_EMAIL",
] as const;

export function validateEnv(): void {
  const missing: string[] = [];

  for (const key of REQUIRED_ENV_VARS) {
    if (!process.env[key] || process.env[key]!.trim() === "") {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    console.error(
      `[env] FATAL — Missing required environment variables:\n` +
      missing.map((k) => `  - ${k}`).join("\n") +
      `\nServer will not start until these are set.`
    );
    process.exit(1);
  }

  console.log("[env] All required environment variables are set ✓");
}
