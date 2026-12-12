/**
 * Vercel serverless entry point.
 * All /api/* requests are routed here by vercel.json.
 */
import type { IncomingMessage, ServerResponse } from "http";
import { getApp } from "../server/app.js";

// Cache the initialised app across warm invocations (same Lambda container).
let appPromise: ReturnType<typeof getApp> | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!appPromise) {
    appPromise = getApp();
  }
  const { app } = await appPromise;
  return app(req as any, res as any);
}
