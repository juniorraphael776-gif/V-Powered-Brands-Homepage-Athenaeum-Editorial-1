import { useEffect, useRef } from "react";
import { useLocation } from "wouter";

/* Generate or retrieve an anonymous session ID */
function getSessionId(): string {
  let sid = sessionStorage.getItem("_vpb_sid");
  if (!sid) {
    sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem("_vpb_sid", sid);
  }
  return sid;
}

/* Fire-and-forget event */
export function trackEvent(eventType: string, extra: { page?: string; tier?: string } = {}) {
  try {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, sessionId: getSessionId(), ...extra }),
    }).catch(() => {});
  } catch {
    // never crash the app over analytics
  }
}

/* Hook: fires page_view on every route change */
export function usePageTracking() {
  const [location] = useLocation();
  const lastTracked = useRef<string | null>(null);

  useEffect(() => {
    if (location === lastTracked.current) return;
    lastTracked.current = location;
    trackEvent("page_view", { page: location });
  }, [location]);
}
