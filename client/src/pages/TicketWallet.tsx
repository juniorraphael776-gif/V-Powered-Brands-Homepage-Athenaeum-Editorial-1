import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, MapPin, Ticket, Lock, Unlock, Share2, Smartphone, BookmarkPlus, RefreshCw, ShieldCheck } from "lucide-react";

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
    isLocked: boolean;
    isExpired: boolean;
    expiresAt: string | null;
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

function useToken(): string | null {
  return new URLSearchParams(window.location.search).get("token");
}

/* ─── Countdown ──────────────────────────────────────── */
function useCountdown(expiresAt: string | null) {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    if (!expiresAt) { setMs(null); return; }
    const tick = () => setMs(Math.max(0, new Date(expiresAt).getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);
  return ms;
}

function fmtCountdown(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}

/* ═══════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════ */
export default function TicketWallet() {
  const token    = useToken();
  const platform = detectPlatform();
  const qc       = useQueryClient();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied]       = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const guideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── PWA meta tags ───────────────────────────────── */
  useEffect(() => {
    document.title = "My Ticket — Powered by Purpose";
    const set = (name: string, val: string) => {
      let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
      if (!el) { el = document.createElement("meta"); el.name = name; document.head.appendChild(el); }
      el.content = val;
    };
    set("apple-mobile-web-app-capable", "yes");
    set("apple-mobile-web-app-status-bar-style", "black-translucent");
    set("apple-mobile-web-app-title", "VPB Ticket");
    set("mobile-web-app-capable", "yes");
    set("theme-color", "#0a061a");
  }, []);

  useEffect(() => () => { if (guideTimer.current) clearTimeout(guideTimer.current); }, []);

  /* ── Fetch ticket ────────────────────────────────── */
  const { data, isLoading, isError } = useQuery<TicketData>({
    queryKey: ["/api/tickets/view", token],
    queryFn: async () => {
      const res = await fetch(`/api/tickets/view/${token}`);
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: !!token,
    staleTime: 0,
    refetchInterval: (q) => {
      /* Poll every 30s while unlocked so expiry stays fresh */
      const d = q.state.data as TicketData | undefined;
      if (d && !d.ticket.isLocked && !d.ticket.isExpired && d.ticket.status !== "used") return 30_000;
      return false;
    },
  });

  /* ── Countdown from expiresAt ────────────────────── */
  const remaining = useCountdown(data?.ticket.expiresAt ?? null);

  /* ── Unlock mutation ─────────────────────────────── */
  const doUnlock = useCallback(async () => {
    if (!token) return;
    setUnlocking(true);
    try {
      const res = await fetch(`/api/tickets/unlock/${token}`, { method: "POST" });
      const json = await res.json();
      if (json.error) {
        alert(json.message || "Could not unlock ticket.");
        return;
      }
      /* Merge result into the query cache so UI updates instantly */
      qc.setQueryData(["/api/tickets/view", token], (old: TicketData | undefined) =>
        old ? { ...old, ticket: { ...old.ticket, ...json.ticket } } : json
      );
    } catch {
      alert("Network error — please try again.");
    } finally {
      setUnlocking(false);
    }
  }, [token, qc]);

  /* ── Wallet guide (Add to Home Screen) ──────────── */
  const openGuide = () => {
    setShowGuide(true);
    if (guideTimer.current) clearTimeout(guideTimer.current);
    guideTimer.current = setTimeout(() => setShowGuide(false), 5000);
  };

  const handleAddToWallet = async () => {
    if (platform === "ios") { openGuide(); return; }
    if (platform === "android") {
      if (navigator.share) {
        try { await navigator.share({ title: "My VPB Ticket", url: window.location.href }); return; } catch {}
      }
      openGuide(); return;
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  /* ─────────────────── DERIVED STATE ─────────────── */
  const ticket   = data?.ticket;
  const attendee = data?.attendee;
  const name     = attendee
    ? (`${attendee.firstName ?? ""} ${attendee.lastName ?? ""}`).trim() || attendee.email
    : "";

  const isUsed    = ticket?.status === "used";
  const isLocked  = !!ticket?.isLocked;
  const isExpired = !!ticket?.isExpired;
  const isActive  = !isLocked && !isExpired && !isUsed;

  /* Countdown urgency colour */
  const urgency  = remaining !== null && remaining < 10 * 60 * 1000  /* <10 min */
    ? (remaining < 3 * 60 * 1000 ? "#f87171" : "#fbbf24")  /* red / amber */
    : "#4ade80";

  /* ═══════════════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════════════ */
  return (
    <div style={{ minHeight: "100vh", background: "#0a061a", color: "#f5f0e8", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>

      {/* ── Brand header ─────────────────────────── */}
      <div style={{ background: "linear-gradient(135deg,#ff4ecd,#d066ff)", padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ fontSize: 10, letterSpacing: "0.55em", textTransform: "uppercase", color: "#fff", fontWeight: 700, margin: 0 }}>V Powered Brands</p>
        {ticket && (
          <div style={{ background: "rgba(255,255,255,0.22)", padding: "3px 10px", fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", color: "#fff" }}>
            {ticket.tier}
          </div>
        )}
      </div>

      {/* ── Loading ───────────────────────────────── */}
      {isLoading && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "100px 24px", gap: 16 }}>
          <div style={{ width: 36, height: 36, border: "1.5px solid rgba(255,78,205,0.3)", borderTop: "1.5px solid #ff4ecd", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
          <p style={{ fontSize: 10, letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)" }}>Loading your ticket…</p>
        </div>
      )}

      {/* ── Error ─────────────────────────────────── */}
      {(isError || (!isLoading && !data && token)) && (
        <div style={{ padding: "80px 24px", textAlign: "center" }}>
          <p style={{ fontSize: 11, letterSpacing: "0.4em", textTransform: "uppercase", color: "#f87171", marginBottom: 12 }}>Ticket Not Found</p>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.7 }}>
            This link may be invalid or expired.<br />Check your confirmation email.
          </p>
        </div>
      )}

      {/* ── Main content ──────────────────────────── */}
      {data && ticket && (
        <div style={{ padding: "24px 18px 48px", maxWidth: 420, margin: "0 auto" }}>

          {/* Event title */}
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(24px,7vw,40px)", fontWeight: 300, lineHeight: 1.1, margin: "0 0 6px", color: "#f5f0e8" }}>
              Powered by Purpose
            </h1>
            <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(16px,5vw,24px)", fontWeight: 300, color: "#ff4ecd", margin: 0 }}>
              The Launch
            </p>
          </div>

          {/* Event details */}
          <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 22 }}>
            {([
              { Icon: Calendar, text: "Thursday, May 21, 2026 · 6:30 PM ET" },
              { Icon: MapPin,   text: "UMass Club · 1 Beacon Street, Boston MA" },
              { Icon: Ticket,   text: `${ticket.quantity} × ${ticket.tier} ticket${ticket.quantity !== 1 ? "s" : ""}` },
            ] as const).map(({ Icon, text }, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "rgba(255,255,255,0.5)" }}>
                <Icon size={12} style={{ color: "#ff4ecd", flexShrink: 0 }} />
                {text}
              </div>
            ))}
          </div>

          {/* ═══ TICKET CARD ══════════════════════ */}
          <div style={{
            background: isUsed ? "rgba(18,12,30,0.7)" : "rgba(22,12,42,0.97)",
            border: `1px solid ${isUsed ? "rgba(255,255,255,0.06)" : "rgba(255,78,205,0.22)"}`,
            position: "relative",
            marginBottom: 18,
            overflow: "hidden",
            boxShadow: isActive ? "0 20px 60px rgba(0,0,0,0.7), 0 0 60px rgba(255,78,205,0.06)" : "none",
            filter: isUsed ? "grayscale(0.6)" : "none",
            transition: "all 0.4s ease",
          }}>

            {/* Attendee strip */}
            <div style={{ padding: "16px 18px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <p style={{ fontSize: 8, letterSpacing: "0.45em", textTransform: "uppercase", color: "rgba(255,255,255,0.22)", marginBottom: 3 }}>Ticket Holder</p>
              <p style={{ fontSize: 16, color: isUsed ? "rgba(255,255,255,0.4)" : "#f5f0e8", fontFamily: "Cormorant Garamond, serif", fontWeight: 400, margin: 0 }}>{name}</p>
            </div>

            {/* Perforation line */}
            <div style={{ position: "relative", height: 1, background: "rgba(255,255,255,0.05)" }}>
              <div style={{ position: "absolute", left: -1, top: -6, width: 13, height: 13, borderRadius: "50%", background: "#0a061a" }} />
              <div style={{ position: "absolute", right: -1, top: -6, width: 13, height: 13, borderRadius: "50%", background: "#0a061a" }} />
            </div>

            {/* ── QR AREA ──────────────────────── */}
            <div style={{ padding: "28px 18px 22px", textAlign: "center", position: "relative", minHeight: 240 }}>

              {/* ── LOCKED STATE ─────────────── */}
              {isLocked && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                  {/* Blurred fake QR placeholder */}
                  <div style={{ position: "relative", width: "min(190px,52vw)", height: "min(190px,52vw)", margin: "0 auto 4px" }}>
                    <div style={{ width: "100%", height: "100%", background: "rgba(255,255,255,0.04)", filter: "blur(2px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {/* Fake QR pattern */}
                      <svg width="60%" height="60%" viewBox="0 0 100 100" opacity={0.15}>
                        <rect x="0"  y="0"  width="35" height="35" rx="4" fill="#f5f0e8"/>
                        <rect x="65" y="0"  width="35" height="35" rx="4" fill="#f5f0e8"/>
                        <rect x="0"  y="65" width="35" height="35" rx="4" fill="#f5f0e8"/>
                        <rect x="10" y="10" width="15" height="15" fill="#0a061a"/>
                        <rect x="75" y="10" width="15" height="15" fill="#0a061a"/>
                        <rect x="10" y="75" width="15" height="15" fill="#0a061a"/>
                        <rect x="45" y="5"  width="8"  height="8"  fill="#f5f0e8"/>
                        <rect x="5"  y="45" width="8"  height="8"  fill="#f5f0e8"/>
                        <rect x="55" y="45" width="8"  height="8"  fill="#f5f0e8"/>
                        <rect x="45" y="55" width="8"  height="8"  fill="#f5f0e8"/>
                        <rect x="65" y="55" width="8"  height="8"  fill="#f5f0e8"/>
                        <rect x="55" y="65" width="8"  height="8"  fill="#f5f0e8"/>
                        <rect x="75" y="65" width="8"  height="8"  fill="#f5f0e8"/>
                      </svg>
                    </div>
                    {/* Lock icon overlay */}
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }}>
                      <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(10,6,26,0.9)", border: "1px solid rgba(255,78,205,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Lock size={22} color="#ff4ecd" />
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.28)", letterSpacing: "0.05em", maxWidth: 200, lineHeight: 1.6 }}>
                    QR code hidden until you activate your ticket
                  </p>
                </div>
              )}

              {/* ── ACTIVE (UNLOCKED) STATE ──── */}
              {isActive && ticket.qrCode && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
                  {/* Animated holographic background behind QR */}
                  <div style={{ position: "relative", display: "inline-block" }}>
                    <div style={{
                      position: "absolute", inset: -8,
                      background: "linear-gradient(45deg,#ff4ecd33,#d066ff33,#ff7be533,#ff4ecd33)",
                      backgroundSize: "400% 400%",
                      animation: "hologram 3s ease infinite",
                      filter: "blur(12px)",
                    }} />
                    <div style={{ position: "relative", background: "#fff", padding: 14, display: "inline-block" }}>
                      <img
                        src={ticket.qrCode}
                        alt="Ticket QR Code"
                        data-testid="wallet-qr-code"
                        style={{ display: "block", width: "min(190px,52vw)", height: "min(190px,52vw)" }}
                      />
                    </div>
                  </div>
                  <p style={{ fontSize: 8.5, letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", margin: "16px 0 3px" }}>Present at entry</p>
                  <p style={{ fontSize: 9, fontFamily: "monospace", color: "rgba(255,255,255,0.14)", letterSpacing: "0.1em", wordBreak: "break-all", padding: "0 8px" }}>
                    {ticket.qrCodeData}
                  </p>
                </div>
              )}

              {/* ── EXPIRED STATE ────────────── */}
              {isExpired && !isUsed && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <RefreshCw size={26} color="#fbbf24" />
                  </div>
                  <p style={{ fontSize: 11, letterSpacing: "0.35em", textTransform: "uppercase", color: "#fbbf24", margin: 0 }}>Activation Expired</p>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.28)", lineHeight: 1.7, maxWidth: 220 }}>
                    Your 2-hour window has closed. Tap Re-activate to get a fresh QR.
                  </p>
                </div>
              )}

              {/* ── USED STATE ───────────────── */}
              {isUsed && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <ShieldCheck size={28} color="#4ade80" />
                  </div>
                  <p style={{ fontSize: 11, letterSpacing: "0.35em", textTransform: "uppercase", color: "#4ade80", margin: 0 }}>Checked In</p>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)", lineHeight: 1.7 }}>This ticket has been scanned at entry.</p>
                </div>
              )}
            </div>

            {/* ── COUNTDOWN TIMER (active only) ── */}
            {isActive && remaining !== null && (
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: urgency, boxShadow: `0 0 8px ${urgency}`, animation: "pulse 1.5s ease-in-out infinite" }} />
                  <p style={{ fontSize: 9, letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)", margin: 0 }}>Active</p>
                </div>
                <p style={{ fontFamily: "monospace", fontSize: 18, color: urgency, margin: 0, letterSpacing: "0.04em", fontWeight: 600 }}>
                  {remaining > 0 ? fmtCountdown(remaining) : "00:00:00"}
                </p>
              </div>
            )}

            {/* Status row (locked / used / expired) */}
            {(isLocked || isUsed || isExpired) && (
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "10px 18px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: isUsed ? "#4ade80" : isExpired ? "#fbbf24" : "rgba(255,255,255,0.2)" }} />
                <p style={{ fontSize: 9, letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)", margin: 0 }}>
                  {isUsed ? "Used" : isExpired ? "Expired" : "Locked"}
                </p>
              </div>
            )}
          </div>

          {/* ═══ CTA BUTTONS ══════════════════════ */}

          {/* UNLOCK / RE-ACTIVATE */}
          {(isLocked || isExpired) && !isUsed && (
            <button
              onClick={doUnlock}
              disabled={unlocking}
              data-testid="btn-unlock-ticket"
              style={{ width: "100%", padding: "18px", background: "linear-gradient(135deg,#ff4ecd,#d066ff)", border: "none", color: "#fff", fontSize: 11, fontWeight: 700, letterSpacing: "0.45em", textTransform: "uppercase", cursor: unlocking ? "wait" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 12, opacity: unlocking ? 0.7 : 1 }}
            >
              {unlocking
                ? <><div style={{ width: 14, height: 14, border: "1.5px solid rgba(255,255,255,0.4)", borderTop: "1.5px solid #fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Activating…</>
                : isExpired
                  ? <><RefreshCw size={14} /> Re-activate Ticket</>
                  : <><Unlock size={14} /> Unlock Ticket</>
              }
            </button>
          )}

          {/* ADD TO WALLET (shown when unlocked) */}
          {!isUsed && (
            <button
              onClick={handleAddToWallet}
              data-testid="btn-add-to-wallet"
              style={{ width: "100%", padding: isActive ? "14px" : "18px", background: isActive ? "transparent" : "linear-gradient(135deg,#ff4ecd,#d066ff)", border: isActive ? "1px solid rgba(255,78,205,0.3)" : "none", color: isActive ? "rgba(255,78,205,0.8)" : "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "0.45em", textTransform: "uppercase", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 10 }}
            >
              {platform === "ios"     && <><Smartphone size={13} /> Add to Home Screen</>}
              {platform === "android" && <><Share2 size={13} /> Save to Device</>}
              {platform === "other"   && <><BookmarkPlus size={13} /> {copied ? "Link Copied!" : "Copy Ticket Link"}</>}
            </button>
          )}

          {/* Download QR (active only) */}
          {isActive && ticket.qrCode && (
            <a
              href={ticket.qrCode}
              download="vpb-ticket-qr.png"
              data-testid="btn-download-qr"
              style={{ width: "100%", padding: "12px", background: "transparent", border: "1px solid rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.2)", fontSize: 9, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", boxSizing: "border-box" }}
            >
              Save QR Image
            </a>
          )}
        </div>
      )}

      {/* ── Add to Home Screen guide ──────────── */}
      {showGuide && (
        <div onClick={() => setShowGuide(false)} style={{ position: "fixed", inset: 0, zIndex: 999 }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.6) 60%, transparent 100%)" }} />
          <div onClick={e => e.stopPropagation()}
            style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-58%)", width: "min(300px, 86vw)", background: "#160d2b", border: "1px solid rgba(255,78,205,0.35)", padding: "26px 22px 20px", textAlign: "center", animation: "popIn .2s ease-out" }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(255,78,205,0.12)", border: "1px solid rgba(255,78,205,0.35)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff4ecd" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="8 6 12 2 16 6" /><line x1="12" y1="2" x2="12" y2="15" />
                <path d="M20 21H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h3" />
                <path d="M17 8h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4" />
              </svg>
            </div>
            <p style={{ fontSize: 16, fontFamily: "Cormorant Garamond, serif", fontWeight: 400, color: "#f5f0e8", lineHeight: 1.4, margin: "0 0 6px" }}>
              {platform === "ios"
                ? `Tap the share icon below, then "Add to Home Screen"`
                : `Tap the menu (\u22ee) then "Add to Home Screen"`}
            </p>
            <p style={{ fontSize: 10, color: "rgba(255,255,255,0.28)", margin: 0 }}>
              {platform === "ios" ? "Share button ▼ at the bottom of Safari" : "Three-dot menu ▲ at the top of Chrome"}
            </p>
          </div>
          {platform === "ios" && (
            <>
              <div style={{ position: "absolute", bottom: "calc(env(safe-area-inset-bottom) + 76px)", left: "50%", transform: "translateX(-50%)", fontSize: 26, color: "#ff4ecd", filter: "drop-shadow(0 0 10px #ff4ecd)", animation: "bounceDown 1.1s ease-in-out infinite" }}>↓</div>
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "calc(env(safe-area-inset-bottom) + 60px)", background: "linear-gradient(to top, rgba(255,78,205,0.18), transparent)", pointerEvents: "none" }} />
            </>
          )}
          {platform === "android" && (
            <div style={{ position: "absolute", top: "calc(env(safe-area-inset-top) + 6px)", right: 18, fontSize: 24, color: "#ff4ecd", filter: "drop-shadow(0 0 10px #ff4ecd)", animation: "bounceUp 1.1s ease-in-out infinite" }}>↑</div>
          )}
        </div>
      )}

      <style>{`
        @keyframes spin       { to { transform:rotate(360deg) } }
        @keyframes hologram   {
          0%  { background-position:0%   50% }
          50% { background-position:100% 50% }
          100%{ background-position:0%   50% }
        }
        @keyframes pulse      {
          0%,100%{ opacity:1; transform:scale(1)   }
          50%    { opacity:.5; transform:scale(1.4) }
        }
        @keyframes popIn      { from{transform:translate(-50%,-58%) scale(.88);opacity:0} to{transform:translate(-50%,-58%) scale(1);opacity:1} }
        @keyframes bounceDown { 0%,100%{transform:translateX(-50%) translateY(0)} 50%{transform:translateX(-50%) translateY(10px)} }
        @keyframes bounceUp   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
      `}</style>
    </div>
  );
}
