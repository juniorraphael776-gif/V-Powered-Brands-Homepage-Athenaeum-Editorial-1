import { getApp, log } from "./app.js";

// Re-export log so existing imports from "./index.js" still work
export { log };

(async () => {
  const { app, httpServer } = await getApp();

  /* Reminder cron (best-effort — skipped in serverless environments) */
  if (!process.env.VERCEL) {
    try {
      const { startReminderCron } = await import("./reminderService.js");
      startReminderCron();
    } catch (err: any) {
      console.warn("[reminder] Could not start cron:", err.message);
    }
  }

  if (process.env.NODE_ENV === "production") {
    const { serveStatic } = await import("./static.js");
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite.js");
    await setupVite(httpServer, app);
  }

  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen({ port, host: "0.0.0.0", reusePort: true }, () => {
    log(`serving on port ${port}`);
  });
})();
