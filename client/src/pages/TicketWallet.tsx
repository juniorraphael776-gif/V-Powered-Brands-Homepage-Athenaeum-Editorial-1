import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, MapPin, Ticket, Share2, X, Smartphone, BookmarkPlus } from "lucide-react";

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
  const [showInstructions, setShowInstructions] = useState(false);
  const [copied, setCopied] = useState(false);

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
  const handleAddToWallet = async () => {
    if (platform === "ios") {
      setShowInstructions(true);
      return;
    }
    if (platform === "android") {
      /* Try Web Share API first (native Android share sheet) */
      if (navigator.share) {
        try {
          await navigator.share({ title: "My VPB Ticket", url: window.location.href });
          return;
        } catch {}
      }
      /* Fall back to instructions */
      setShowInstructions(true);
      return;
    }
    /* Desktop — copy link */
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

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

      {/* ── Platform instructions overlay ──────── */}
      {showInstructions && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 999, display: "flex", alignItems: "flex-end", justifyContent: "center" }}
          onClick={() => setShowInstructions(false)}>
          <div style={{ background: "#160d2b", border: "1px solid rgba(255,78,205,0.25)", padding: "32px 28px 40px", width: "100%", maxWidth: 480, animation: "slideUp .25s ease-out" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <p style={{ fontSize: 10, letterSpacing: "0.45em", textTransform: "uppercase", color: "#ff4ecd", margin: 0 }}>
                {platform === "ios" ? "Add to iPhone Home Screen" : "Save to Android"}
              </p>
              <button onClick={() => setShowInstructions(false)}
                style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", padding: 4 }}>
                <X size={18} />
              </button>
            </div>

            {platform === "ios" && (
              <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 18 }}>
                {[
                  { step: "1", text: "Tap the Share button at the bottom of your browser (the square with an arrow pointing up)." },
                  { step: "2", text: 'Scroll down and tap "Add to Home Screen".' },
                  { step: "3", text: 'Tap "Add" in the top right corner.' },
                  { step: "4", text: "Your ticket will appear as an app icon on your home screen — tap it any time to show your QR code." },
                ].map(({ step, text }) => (
                  <li key={step} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#ff4ecd,#d066ff)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 11, fontWeight: 700, color: "#fff" }}>{step}</div>
                    <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.65)", lineHeight: 1.6, margin: 0 }}>{text}</p>
                  </li>
                ))}
              </ol>
            )}

            {platform === "android" && (
              <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 18 }}>
                {[
                  { step: "1", text: "Tap the three-dot menu (⋮) in the top right of your browser." },
                  { step: "2", text: 'Tap "Add to Home screen" or "Install app".' },
                  { step: "3", text: "Confirm by tapping Add. Your ticket will appear on your home screen." },
                ].map(({ step, text }) => (
                  <li key={step} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#ff4ecd,#d066ff)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 11, fontWeight: 700, color: "#fff" }}>{step}</div>
                    <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.65)", lineHeight: 1.6, margin: 0 }}>{text}</p>
                  </li>
                ))}
              </ol>
            )}

            <button onClick={() => setShowInstructions(false)}
              style={{ width: "100%", padding: "14px", background: "rgba(255,78,205,0.1)", border: "1px solid rgba(255,78,205,0.35)", color: "#ff4ecd", fontSize: 10, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer", marginTop: 28 }}>
              Got It
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin    { to { transform:rotate(360deg) } }
        @keyframes slideUp { from{transform:translateY(100%);opacity:0} to{transform:translateY(0);opacity:1} }
      `}</style>
    </div>
  );
}
