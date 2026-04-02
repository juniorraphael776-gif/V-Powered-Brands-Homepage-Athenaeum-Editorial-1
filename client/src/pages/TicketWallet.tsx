import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, MapPin, Ticket, Share2, Smartphone, BookmarkPlus } from "lucide-react";

/* ─── Types ─────────────────────────────────────────── */
interface TicketData {
  ticket: {
    id: string;
    tier: string;
    quantity: number;
    totalPaid: number;
    qrCode: string | null;
    qrCodeData: string | null;
    status: string;
  };
  attendee: {
    firstName: string | null;
    lastName: string | null;
    email: string;
  };
}

/* ─── Platform detection ─────────────────────────────── */
function detectPlatform(): "ios" | "android" | "other" {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  if (/android/.test(ua)) return "android";
  return "other";
}

/* ─── Get token from URL ─────────────────────────────── */
function useToken(): string | null {
  return new URLSearchParams(window.location.search).get("token");
}

/* ═══════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════ */
export default function TicketWallet() {
  const token    = useToken();
  const platform = detectPlatform();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── Set meta tags for PWA / home screen ──────────── */
  useEffect(() => {
    document.title = "My Ticket — Powered by Purpose";
    /* These tags make iOS/Android treat the page as an app when saved */
    const setMeta = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
      if (!el) { el = document.createElement("meta"); el.name = name; document.head.appendChild(el); }
      el.content = content;
    };
    setMeta("apple-mobile-web-app-capable",          "yes");
    setMeta("apple-mobile-web-app-status-bar-style", "black-translucent");
    setMeta("apple-mobile-web-app-title",            "VPB Ticket");
    setMeta("mobile-web-app-capable",                "yes");
    setMeta("theme-color",                           "#0a061a");
  }, []);

  const { data, isLoading, isError } = useQuery<TicketData>({
    queryKey: ["/api/tickets/view", token],
    queryFn: async () => {
      const res = await fetch(`/api/tickets/view/${token}`);
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: !!token,
    staleTime: Infinity,
  });

  /* ── Add to Wallet handler ─────────────────────────── */
  const openGuide = () => {
    setShowGuide(true);
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    dismissTimer.current = setTimeout(() => setShowGuide(false), 4500);
  };

  const closeGuide = () => {
    setShowGuide(false);
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
  };

  const handleAddToWallet = async () => {
    if (platform === "ios") { openGuide(); return; }
    if (platform === "android") {
      if (navigator.share) {
        try { await navigator.share({ title: "My VPB Ticket", url: window.location.href }); return; } catch {}
      }
      openGuide();
      return;
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  /* Cleanup timer on unmount */
  useEffect(() => () => { if (dismissTimer.current) clearTimeout(dismissTimer.current); }, []);

  /* ── Status badge ──────────────────────────────────── */
  const statusColor = data?.ticket.status === "used" ? "#fb923c"
    : data?.ticket.status === "paid" ? "#4ade80"
    : "rgba(255,255,255,0.3)";

  const name = data
    ? (`${data.attendee.firstName ?? ""} ${data.attendee.lastName ?? ""}`).trim() || data.attendee.email
    : "";

  /* ─────────────────────────────────────────────────── */
  return (
    <div style={{ minHeight: "100vh", background: "#0a061a", color: "#f5f0e8", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>

      {/* ── Header stripe ─────────────────────────── */}
      <div style={{ background: "linear-gradient(135deg,#ff4ecd,#d066ff)", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ fontSize: 10, letterSpacing: "0.55em", textTransform: "uppercase", color: "#fff", fontWeight: 700, margin: 0 }}>V Powered Brands</p>
        {data && (
          <div style={{ background: "rgba(255,255,255,0.2)", padding: "3px 10px", fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", color: "#fff" }}>
            {data.ticket.tier}
          </div>
        )}
      </div>

      {/* ── Loading ───────────────────────────────── */}
      {isLoading && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 24px", gap: 16 }}>
          <div style={{ width: 36, height: 36, border: "1.5px solid rgba(255,78,205,0.3)", borderTop: "1.5px solid #ff4ecd", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
          <p style={{ fontSize: 10, letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)" }}>Loading your ticket…</p>
        </div>
      )}

      {/* ── Error ─────────────────────────────────── */}
      {(isError || (!isLoading && !data && token)) && (
        <div style={{ padding: "60px 24px", textAlign: "center" }}>
          <p style={{ fontSize: 11, letterSpacing: "0.4em", textTransform: "uppercase", color: "#f87171", marginBottom: 12 }}>Ticket Not Found</p>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.7 }}>
            This link may be invalid or expired. Check your confirmation email for your ticket.
          </p>
        </div>
      )}

      {/* ── Ticket ────────────────────────────────── */}
      {data && (
        <div style={{ padding: "28px 20px 40px", maxWidth: 420, margin: "0 auto" }}>

          {/* Event title */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(26px,7vw,42px)", fontWeight: 300, lineHeight: 1.1, margin: "0 0 8px", color: "#f5f0e8" }}>
              Powered by Purpose
            </h1>
            <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(18px,5vw,26px)", fontWeight: 300, color: "#ff4ecd", margin: 0 }}>
              The Launch
            </p>
          </div>

          {/* Event details */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            {[
              { Icon: Calendar, text: "Thursday, May 21, 2026 · 6:30 PM ET" },
              { Icon: MapPin,   text: "UMass Club · 1 Beacon Street, Boston MA" },
              { Icon: Ticket,   text: `${data.ticket.quantity} × ${data.ticket.tier} ticket${data.ticket.quantity !== 1 ? "s" : ""}` },
            ].map(({ Icon, text }, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "rgba(255,255,255,0.55)" }}>
                <Icon size={13} style={{ color: "#ff4ecd", flexShrink: 0 }} />
                {text}
              </div>
            ))}
          </div>

          {/* Ticket card with QR */}
          <div style={{ background: "rgba(22,12,42,0.97)", border: "1px solid rgba(255,78,205,0.2)", position: "relative", marginBottom: 20, boxShadow: "0 20px 60px rgba(0,0,0,0.7), 0 0 60px rgba(255,78,205,0.04)" }}>

            {/* Attendee strip */}
            <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <p style={{ fontSize: 9, letterSpacing: "0.45em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)", marginBottom: 4 }}>Ticket Holder</p>
              <p style={{ fontSize: 17, color: "#f5f0e8", fontFamily: "Cormorant Garamond, serif", fontWeight: 400, margin: 0 }}>{name}</p>
            </div>

            {/* Perforation */}
            <div style={{ position: "relative", height: 1, background: "rgba(255,255,255,0.06)" }}>
              <div style={{ position: "absolute", left: -1, top: -6, width: 13, height: 13, borderRadius: "50%", background: "#0a061a", border: "1px solid rgba(255,255,255,0.07)" }} />
              <div style={{ position: "absolute", right: -1, top: -6, width: 13, height: 13, borderRadius: "50%", background: "#0a061a", border: "1px solid rgba(255,255,255,0.07)" }} />
            </div>

            {/* QR code — large and centered */}
            <div style={{ padding: "32px 20px 24px", textAlign: "center" }}>
              {data.ticket.qrCode ? (
                <>
                  <div style={{ display: "inline-block", background: "#fff", padding: 16, marginBottom: 16 }}>
                    <img
                      src={data.ticket.qrCode}
                      alt="Ticket QR Code"
                      data-testid="wallet-qr-code"
                      style={{ display: "block", width: "min(200px, 55vw)", height: "min(200px, 55vw)" }}
                    />
                  </div>
                  <p style={{ fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", margin: "0 0 4px" }}>Scan at entry</p>
                  <p style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.18)", letterSpacing: "0.12em", wordBreak: "break-all" }}>
                    {data.ticket.qrCodeData}
                  </p>
                </>
              ) : (
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", padding: "20px 0" }}>QR code will appear here once confirmed.</p>
              )}
            </div>

            {/* Status badge */}
            <div style={{ padding: "10px 20px 16px", display: "flex", justifyContent: "center" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 9, letterSpacing: "0.35em", textTransform: "uppercase", color: statusColor }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor }} />
                {data.ticket.status === "paid" ? "Valid · Ready to use" : data.ticket.status === "used" ? "Already used" : data.ticket.status}
              </div>
            </div>
          </div>

          {/* ── Add to Wallet button ─────────────── */}
          <button
            onClick={handleAddToWallet}
            data-testid="btn-add-to-wallet"
            style={{ width: "100%", padding: "18px", background: "linear-gradient(135deg,#ff4ecd,#d066ff)", border: "none", color: "#fff", fontSize: 11, fontWeight: 700, letterSpacing: "0.45em", textTransform: "uppercase", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 12 }}
          >
            {platform === "ios"     && <><Smartphone size={14} /> Add to Home Screen</>}
            {platform === "android" && <><Share2 size={14} /> Save to Device</>}
            {platform === "other"   && <><BookmarkPlus size={14} /> {copied ? "Link Copied!" : "Copy Ticket Link"}</>}
          </button>

          {/* Download QR fallback */}
          {data.ticket.qrCode && (
            <a
              href={data.ticket.qrCode}
              download="vpb-ticket-qr.png"
              data-testid="btn-download-qr"
              style={{ width: "100%", padding: "14px", background: "transparent", border: "1px solid rgba(255,78,205,0.3)", color: "rgba(255,78,205,0.7)", fontSize: 10, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", boxSizing: "border-box" }}
            >
              Save QR Image
            </a>
          )}
        </div>
      )}

      {/* ── iOS / Android "Add to Home Screen" guide ── */}
      {showGuide && (
        <div
          onClick={closeGuide}
          style={{ position: "fixed", inset: 0, zIndex: 999, pointerEvents: "all" }}
        >
          {/* Dark vignette — clear at bottom so share bar stays visible */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.6) 60%, transparent 100%)" }} />

          {/* Message card — centred in upper portion */}
          <div
            onClick={e => e.stopPropagation()}
            style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-60%)", width: "min(320px, 88vw)", background: "#160d2b", border: "1px solid rgba(255,78,205,0.35)", padding: "28px 24px 22px", textAlign: "center", animation: "popIn .22s ease-out" }}
          >
            {/* Share icon illustration */}
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(255,78,205,0.12)", border: "1px solid rgba(255,78,205,0.35)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              {/* Classic iOS share icon: box with up-arrow */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ff4ecd" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="8 6 12 2 16 6" />
                <line x1="12" y1="2" x2="12" y2="15" />
                <path d="M20 21H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h3" />
                <path d="M17 8h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4" />
              </svg>
            </div>

            <p style={{ fontSize: 17, fontFamily: "Cormorant Garamond, serif", fontWeight: 400, color: "#f5f0e8", lineHeight: 1.4, margin: "0 0 8px" }}>
              {platform === "ios"
                ? "Tap the share icon below, then\u00a0\"Add to Home Screen\""
                : "Tap the menu (\u22ee) then\u00a0\"Add to Home Screen\""}
            </p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", margin: 0 }}>
              {platform === "ios" ? "Look for the share button \u25bc at the bottom" : "Look for the three-dot menu \u25b2 at the top"}
            </p>
          </div>

          {/* Animated arrow pointing toward the share bar */}
          {platform === "ios" && (
            <div style={{ position: "absolute", bottom: "calc(env(safe-area-inset-bottom) + 80px)", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, animation: "bounceDown 1.2s ease-in-out infinite" }}>
              <div style={{ fontSize: 28, color: "#ff4ecd", lineHeight: 1, filter: "drop-shadow(0 0 12px #ff4ecd)" }}>↓</div>
            </div>
          )}
          {platform === "android" && (
            <div style={{ position: "absolute", top: "calc(env(safe-area-inset-top) + 8px)", right: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, animation: "bounceUp 1.2s ease-in-out infinite" }}>
              <div style={{ fontSize: 26, color: "#ff4ecd", lineHeight: 1, filter: "drop-shadow(0 0 12px #ff4ecd)" }}>↑</div>
            </div>
          )}

          {/* Bottom glow highlight where the share button lives (iOS) */}
          {platform === "ios" && (
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "calc(env(safe-area-inset-bottom) + 64px)", background: "linear-gradient(to top, rgba(255,78,205,0.18), transparent)", pointerEvents: "none" }} />
          )}
        </div>
      )}

      <style>{`
        @keyframes spin       { to { transform:rotate(360deg) } }
        @keyframes slideUp    { from{transform:translateY(100%);opacity:0} to{transform:translateY(0);opacity:1} }
        @keyframes popIn      { from{transform:translate(-50%,-60%) scale(.88);opacity:0} to{transform:translate(-50%,-60%) scale(1);opacity:1} }
        @keyframes bounceDown {
          0%,100%{ transform:translateX(-50%) translateY(0) }
          50%    { transform:translateX(-50%) translateY(10px) }
        }
        @keyframes bounceUp {
          0%,100%{ transform:translateY(0) }
          50%    { transform:translateY(-10px) }
        }
      `}</style>
    </div>
  );
}
