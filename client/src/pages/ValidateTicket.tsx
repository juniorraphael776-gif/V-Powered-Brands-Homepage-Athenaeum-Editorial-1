import { useState, useEffect, useRef, useCallback } from "react";
import {
  CheckCircle2, XCircle, AlertTriangle, Loader2,
  ScanLine, Keyboard, X, ShieldCheck, Camera,
} from "lucide-react";

/* ── Phases ───────────────────────────────────────────
   pin-gate → idle → scanning → detected → result → idle
   denied   : camera permission blocked
   manual   : staff types token manually
   ───────────────────────────────────────────────────── */
type Phase = "pin-gate" | "idle" | "scanning" | "detected" | "result" | "denied" | "manual";

type ValidateStatus = "valid" | "used" | "invalid";
interface ValidateResult {
  status:    ValidateStatus;
  message:   string;
  attendee?: { firstName: string | null; lastName: string | null; email: string };
  ticket?:   { tier: string; quantity: number; eventName: string };
}

const CFG: Record<ValidateStatus, { bg: string; color: string; label: string; icon: any; vibration: number[] }> = {
  valid:   { bg: "#041610", color: "#4ade80", label: "ACCESS GRANTED",  icon: CheckCircle2,  vibration: [60, 30, 60] },
  used:    { bg: "#1a0e04", color: "#fb923c", label: "ALREADY USED",    icon: AlertTriangle, vibration: [200]        },
  invalid: { bg: "#180404", color: "#f87171", label: "INVALID TICKET",  icon: XCircle,       vibration: [400]        },
};

const QR_DIV_ID = "vpb-qr-reader";

/* ── Helpers ──────────────────────────────────────── */
function extractToken(raw: string): string {
  try { const u = new URL(raw); const t = u.searchParams.get("token"); if (t) return t; } catch {}
  return raw.trim();
}
function loadPin():    string | null { try { return sessionStorage.getItem("vpb_pin"); } catch { return null; } }
function savePin(v: string)          { try { sessionStorage.setItem("vpb_pin", v); }    catch {} }
function clearPin()                  { try { sessionStorage.removeItem("vpb_pin"); }     catch {} }

function beep(status: ValidateStatus) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx(), osc = ctx.createOscillator(), g = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination); osc.type = "sine";
    if (status === "valid")   { osc.frequency.setValueAtTime(1400, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.15); }
    else if (status === "used") { osc.frequency.setValueAtTime(600, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.22); }
    else                        { osc.frequency.setValueAtTime(440, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.38); }
    const dur = status === "invalid" ? 0.4 : 0.28;
    g.gain.setValueAtTime(0.35, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(); osc.stop(ctx.currentTime + dur);
    setTimeout(() => ctx.close(), 1000);
  } catch {}
}
function vibrate(p: number[]) { try { navigator.vibrate?.(p); } catch {} }

/* ── Nuclear scanner teardown ─────────────────────
   Destroys the Html5Qrcode instance AND clears its
   injected DOM so the next start() works cleanly.  */
async function nukeScanner(ref: React.MutableRefObject<any>) {
  try {
    if (ref.current) {
      const s = ref.current; ref.current = null;
      try { await s.stop(); }  catch {}
      try { await s.clear(); } catch {}
    }
  } catch {}
  try { const d = document.getElementById(QR_DIV_ID); if (d) d.innerHTML = ""; } catch {}
}

/* ════════════════════════════════════════════════════
   COMPONENT
   ════════════════════════════════════════════════════ */
export default function ValidateTicket() {
  const [phase, setPhase]       = useState<Phase>(() => loadPin() ? "idle" : "pin-gate");
  const [pin, setPin]           = useState<string>(() => loadPin() ?? "");
  const [pinInput, setPinInput] = useState("");
  const [pinErr, setPinErr]     = useState("");
  const [result, setResult]     = useState<ValidateResult | null>(null);
  const [manualVal, setManualVal] = useState("");
  const [initialising, setInitialising] = useState(false); /* spinner before camera is live */

  const scannerRef   = useRef<any>(null);
  const activeRef    = useRef(false);   /* prevents double-start & stale callbacks */
  const resetTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cameraVisible = phase === "scanning" || phase === "detected";

  /* ── Validate via backend ─────────────────────── */
  const validateToken = useCallback(async (token: string, staffPin: string) => {
    try {
      const res = await fetch("/api/tickets/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-staff-pin": staffPin },
        credentials: "include",
        body: JSON.stringify({ token }),
      });
      if (res.status === 401) { clearPin(); setPin(""); setPhase("pin-gate"); setPinErr("PIN incorrect. Please re-enter."); return; }
      const data: ValidateResult = await res.json();
      const cfg = CFG[data.status] ?? CFG.invalid;
      beep(data.status); vibrate(cfg.vibration);
      setResult(data); setPhase("result");
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => { setResult(null); setPhase("idle"); }, 2500);
    } catch {
      beep("invalid"); vibrate([400]);
      setResult({ status: "invalid", message: "Network error" });
      setPhase("result");
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => { setResult(null); setPhase("idle"); }, 2500);
    }
  }, []);

  /* ── Stop & nuke scanner ──────────────────────── */
  const stop = useCallback(async () => {
    activeRef.current = false;
    await nukeScanner(scannerRef);
  }, []);

  /* ── Start scanner ────────────────────────────── */
  const startCamera = useCallback(async () => {
    if (activeRef.current) return;          /* already running */
    activeRef.current = true;

    /* Show camera overlay immediately — feels instant to the user */
    setPhase("scanning");
    setInitialising(true);

    /* Destroy any previous instance + clear DOM debris */
    await nukeScanner(scannerRef);
    activeRef.current = true;              /* restore after nuke */

    /* 500 ms for iOS Safari to release the camera hardware track */
    await new Promise<void>(r => setTimeout(r, 500));
    if (!activeRef.current) return;

    try {
      const { Html5Qrcode, Html5QrcodeScanType } = await import("html5-qrcode");

      scannerRef.current = new Html5Qrcode(QR_DIV_ID, {
        verbose: false,
        experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      });

      const scanConfig = {
        fps: 15,
        qrbox: { width: 220, height: 220 },
        aspectRatio: 1.0,
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
        disableFlip: false,
      };

      const onSuccess = async (decoded: string) => {
        if (!activeRef.current) return;
        const token = extractToken(decoded);
        if (!token || token.length < 8) return;

        activeRef.current = false;
        setInitialising(false);
        setPhase("detected");

        /* Stop scanner before API call */
        const s = scannerRef.current; scannerRef.current = null;
        try { await s?.stop(); } catch {} try { await s?.clear(); } catch {}

        await new Promise<void>(r => setTimeout(r, 450)); /* green flash */
        await validateToken(token, loadPin() ?? pin);
      };

      await scannerRef.current.start(
        { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        scanConfig,
        onSuccess,
        (_: string) => { /* noop — NotFoundException fires every frame without a QR */ },
      );

      setInitialising(false); /* camera is live */

    } catch (err: any) {
      activeRef.current = false;
      setInitialising(false);
      await nukeScanner(scannerRef);

      const msg = ((err?.name || "") + " " + (err?.message || err?.toString() || "")).toLowerCase();

      /* Only show "denied" screen for permission errors — everything else silently returns to idle */
      if (msg.includes("notallowed") || msg.includes("permission") || msg.includes("denied")) {
        setPhase("denied");
      } else {
        /* Safari play() race, device busy, etc — go back to idle silently */
        setPhase("idle");
      }
    }
  }, [pin, validateToken]);

  /* ── Cleanup on unmount ───────────────────────── */
  useEffect(() => () => { stop(); if (resetTimer.current) clearTimeout(resetTimer.current); }, [stop]);

  /* ── PIN submit ───────────────────────────────── */
  const submitPin = () => {
    const p = pinInput.trim();
    if (!p) { setPinErr("Please enter the staff PIN."); return; }
    savePin(p); setPin(p); setPinInput(""); setPinErr(""); setPhase("idle");
  };

  /* ═══════════════ RENDER ═══════════════════════ */

  /* ── PIN gate ─────────────────────────────────── */
  if (phase === "pin-gate") return (
    <div style={pg("#0a061a")}>
      <div style={ring("#ff4ecd")}><ShieldCheck size={26} color="#ff4ecd" /></div>
      <p style={ew("#ff4ecd")}>V Powered Brands · Staff Portal</p>
      <h1 style={sr(36)}>Staff Authentication</h1>
      <p style={sb()}>Enter your staff PIN to access ticket validation.</p>
      <div style={{ width: "100%", maxWidth: 300, marginTop: 8 }}>
        <input
          type="password" value={pinInput} placeholder="••••••" autoFocus
          onChange={e => { setPinInput(e.target.value); setPinErr(""); }}
          onKeyDown={e => e.key === "Enter" && submitPin()}
          data-testid="input-pin-gate"
          style={{ width: "100%", padding: "16px 14px", background: "rgba(255,255,255,0.05)", border: `1px solid ${pinErr ? "rgba(248,113,113,0.5)" : "rgba(255,78,205,0.3)"}`, color: "#f5f0e8", fontSize: "24px", letterSpacing: "0.4em", textAlign: "center", outline: "none", boxSizing: "border-box", marginBottom: 10 }}
        />
        {pinErr && <p style={{ fontSize: "12px", color: "#f87171", marginBottom: 10 }}>{pinErr}</p>}
        <button onClick={submitPin} data-testid="btn-pin-submit" style={BP}>Unlock Scanner</button>
      </div>
      <GS />
    </div>
  );

  /* ── Result screen ─────────────────────────────── */
  if (phase === "result" && result) {
    const cfg = CFG[result.status] ?? CFG.invalid;
    const Icon = cfg.icon;
    const name = result.attendee
      ? (`${result.attendee.firstName ?? ""} ${result.attendee.lastName ?? ""}`).trim() || result.attendee.email
      : null;
    return (
      <div style={{ ...pg(cfg.bg), animation: "fadeIn 0.16s ease-out" }} onClick={() => { if (resetTimer.current) clearTimeout(resetTimer.current); setResult(null); setPhase("idle"); }} data-testid={`result-${result.status}`}>
        <div style={{ width: 124, height: 124, borderRadius: "50%", background: `${cfg.color}12`, border: `2px solid ${cfg.color}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28, animation: "popIn 0.22s ease-out" }}>
          <Icon size={62} color={cfg.color} style={{ filter: `drop-shadow(0 0 20px ${cfg.color})` }} />
        </div>
        <p style={{ fontSize: "12px", letterSpacing: "0.75em", textTransform: "uppercase", color: cfg.color, fontWeight: 700, marginBottom: 16 }}>{cfg.label}</p>
        {name && <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(28px,8vw,52px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1.1, marginBottom: 10 }}>{name}</h1>}
        {result.ticket && (
          <div style={{ background: `${cfg.color}0e`, border: `1px solid ${cfg.color}30`, padding: "14px 28px", margin: "8px 0 24px", maxWidth: 340, width: "100%" }}>
            <p style={{ fontSize: "10px", letterSpacing: "0.35em", textTransform: "uppercase", color: cfg.color, margin: "0 0 5px" }}>{result.ticket.eventName}</p>
            <p style={{ fontSize: "15px", color: "#f5f0e8", margin: 0 }}>{result.ticket.tier} · {result.ticket.quantity} {result.ticket.quantity === 1 ? "ticket" : "tickets"}</p>
          </div>
        )}
        {result.status === "used"    && <p style={dimText()}>This ticket has already been scanned.</p>}
        {result.status === "invalid" && <p style={dimText()}>No matching ticket found in the system.</p>}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color, animation: "pulse 1s ease-in-out infinite" }} />
          <p style={{ fontSize: "10px", letterSpacing: "0.35em", color: "rgba(255,255,255,0.18)", margin: 0 }}>Returning to scanner…</p>
        </div>
        <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.07)", marginTop: 18, letterSpacing: "0.2em" }}>Tap anywhere to dismiss</p>
        <GS />
      </div>
    );
  }

  /* ── Camera permission denied ──────────────────── */
  if (phase === "denied") return (
    <div style={pg("#0a061a")}>
      <div style={ring("#f87171")}><Camera size={24} color="#f87171" /></div>
      <p style={ew("#f87171")}>Camera Access Required</p>
      <h1 style={sr(30)}>Please Allow Camera Access</h1>
      <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", lineHeight: 1.8, marginBottom: 32, maxWidth: 300 }}>
        To scan tickets, open your browser settings and allow camera access for this site.
      </p>
      <button onClick={startCamera} data-testid="btn-enable-camera" style={{ ...BO, padding: "16px 40px", marginBottom: 16 }}>
        <Camera size={14} /> Enable Camera
      </button>
      <button onClick={() => setPhase("manual")} style={ghostBtn}>
        <Keyboard size={10} /> Enter token manually instead
      </button>
      <GS />
    </div>
  );

  /* ── Camera overlay (scanning / detected) ─────── */
  if (cameraVisible) return (
    <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 100, overflow: "hidden" }}>

      {/* html5-qrcode mounts the <video> here.
          GlobalStyles hides its chrome and stretches video to fill. */}
      <div id={QR_DIV_ID} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />

      {/* Initialising spinner — shown while camera warms up */}
      {initialising && (
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.88)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 5, gap: 18 }}>
          <Loader2 size={48} color="#4ade80" style={{ animation: "spin 1s linear infinite" }} />
          <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", letterSpacing: "0.4em", textTransform: "uppercase" }}>Starting camera…</p>
        </div>
      )}

      {/* Green flash on detection */}
      {phase === "detected" && (
        <div style={{ position: "absolute", inset: 0, background: "rgba(74,222,128,0.18)", display: "flex", alignItems: "center", justifyContent: "center", animation: "flashIn 0.1s ease-out", zIndex: 4 }}>
          <div style={{ width: 140, height: 140, borderRadius: "50%", background: "rgba(74,222,128,0.14)", border: "3px solid #4ade80", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckCircle2 size={70} color="#4ade80" style={{ filter: "drop-shadow(0 0 28px #4ade80)" }} />
          </div>
        </div>
      )}

      {/* Scan box + corners + scan line — only while actively hunting */}
      {!initialising && phase === "scanning" && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 3 }}>
          <div style={{ width: 240, height: 240, boxShadow: "0 0 0 9999px rgba(0,0,0,0.52)", borderRadius: 4, position: "relative" }}>
            {(["top","bottom"] as const).flatMap(v =>
              (["left","right"] as const).map(h => (
                <div key={v+h} style={{ position: "absolute", [v]: -2, [h]: -2, width: 34, height: 34,
                  [`border${v[0].toUpperCase()+v.slice(1)}`]: "3px solid #4ade80",
                  [`border${h[0].toUpperCase()+h.slice(1)}`]: "3px solid #4ade80",
                  borderRadius: v==="top"&&h==="left" ? "3px 0 0 0" : v==="top"&&h==="right" ? "0 3px 0 0" : v==="bottom"&&h==="left" ? "0 0 0 3px" : "0 0 3px 0",
                }} />
              ))
            )}
            <div style={{ position: "absolute", left: 6, right: 6, height: 2, background: "linear-gradient(90deg,transparent,#4ade80,transparent)", boxShadow: "0 0 14px 3px #4ade80", animation: "scanLine 1.9s ease-in-out infinite" }} />
          </div>
        </div>
      )}

      {/* Top bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "max(env(safe-area-inset-top),16px) 20px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(to bottom,rgba(0,0,0,0.75),transparent)", zIndex: 6 }}>
        <div>
          <p style={{ fontSize: "9px", letterSpacing: "0.48em", textTransform: "uppercase", color: "#ff4ecd", margin: "0 0 2px" }}>V Powered Brands</p>
          <p style={{ fontSize: "13px", color: "#f5f0e8", margin: 0, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>Ticket Validation</p>
        </div>
        <button onClick={async () => { await stop(); setPhase("idle"); }}
          style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <X size={16} />
        </button>
      </div>

      {/* Bottom hint */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 24px max(env(safe-area-inset-bottom),36px)", background: "linear-gradient(to top,rgba(0,0,0,0.7),transparent)", textAlign: "center", zIndex: 6 }}>
        {phase === "detected"
          ? <p style={{ fontSize: "12px", color: "#4ade80", letterSpacing: "0.45em", fontWeight: 700, margin: 0 }}>QR CODE DETECTED</p>
          : <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.38)", letterSpacing: "0.28em", textTransform: "uppercase", margin: 0 }}>
              {initialising ? "" : "Hold QR code inside the frame"}
            </p>
        }
      </div>
      <GS />
    </div>
  );

  /* ── Idle / manual ─────────────────────────────── */
  return (
    <div style={pg("#0a061a")}>
      <p style={ew("#ff4ecd")}>V Powered Brands · Staff Portal</p>
      <h1 style={sr(36)}>Ticket Validation</h1>
      <p style={sb()}>{phase === "manual" ? "Enter the ticket token manually to validate." : "Scan a guest QR code to validate their entry."}</p>

      {/* Manual token input */}
      {phase === "manual" && (
        <div style={{ width: "100%", maxWidth: 360, marginBottom: 24 }}>
          <input type="text" value={manualVal}
            onChange={e => setManualVal(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === "Enter" && manualVal.trim() && validateToken(manualVal.trim(), pin)}
            placeholder="VPB-POWERED--XXXXXXXX" autoFocus data-testid="input-token"
            style={{ width: "100%", padding: "14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,78,205,0.3)", color: "#f5f0e8", fontSize: "13px", fontFamily: "monospace", letterSpacing: "0.07em", marginBottom: 10, outline: "none", boxSizing: "border-box" }}
          />
          <button onClick={() => manualVal.trim() && validateToken(manualVal.trim(), pin)} data-testid="btn-validate" style={BP}>Validate Ticket</button>
        </div>
      )}

      {/* Primary action — the ONE button */}
      {phase !== "manual" && (
        <button onClick={startCamera} data-testid="btn-scan"
          style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "20px 52px", background: "linear-gradient(135deg,rgba(255,78,205,0.12),rgba(208,102,255,0.12))", border: "1px solid rgba(255,78,205,0.5)", color: "#ff4ecd", fontSize: "11px", fontWeight: 700, letterSpacing: "0.5em", textTransform: "uppercase", cursor: "pointer", marginBottom: 20, transition: "opacity 0.15s" }}>
          <ScanLine size={16} /> Scan Ticket
        </button>
      )}

      {/* Manual toggle — subtle, not prominent */}
      <button onClick={() => setPhase(p => p === "manual" ? "idle" : "manual")}
        style={ghostBtn}>
        <Keyboard size={10} /> {phase === "manual" ? "← Back to scanner" : "Enter token manually"}
      </button>

      {/* Change PIN — very subtle */}
      <button onClick={() => { clearPin(); setPin(""); setPinInput(""); setPhase("pin-gate"); }}
        style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.09)", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", cursor: "pointer", marginTop: 36 }}>
        Change PIN
      </button>

      <GS />
    </div>
  );
}

/* ── Style constants ──────────────────────────────── */
function pg(bg: string): React.CSSProperties {
  return { minHeight: "100vh", background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" };
}
function ring(c: string): React.CSSProperties {
  return { width: 56, height: 56, borderRadius: "50%", background: `${c}1a`, border: `1px solid ${c}4d`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 };
}
function ew(c: string): React.CSSProperties {
  return { fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color: c, marginBottom: 14 };
}
function sr(size: number): React.CSSProperties {
  return { fontFamily: "Cormorant Garamond, serif", fontSize: `clamp(${Math.round(size * 0.65)}px,5vw,${size}px)`, fontWeight: 300, color: "#f5f0e8", marginBottom: 8 };
}
function sb(): React.CSSProperties {
  return { fontSize: "12px", color: "rgba(255,255,255,0.3)", lineHeight: 1.7, marginBottom: 28, maxWidth: 320 };
}
function dimText(): React.CSSProperties {
  return { fontSize: "13px", color: "rgba(255,255,255,0.28)", marginBottom: 20, lineHeight: 1.7 };
}

const BP: React.CSSProperties = {
  width: "100%", padding: "14px", background: "linear-gradient(135deg,#ff4ecd,#d066ff)",
  border: "none", color: "#fff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em",
  textTransform: "uppercase", cursor: "pointer",
};
const BO: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 10,
  background: "rgba(255,78,205,0.07)", border: "1px solid rgba(255,78,205,0.45)",
  color: "#ff4ecd", fontSize: "11px", fontWeight: 600, letterSpacing: "0.4em",
  textTransform: "uppercase", cursor: "pointer",
};
const ghostBtn: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 6,
  background: "transparent", border: "none",
  color: "rgba(255,255,255,0.18)", fontSize: "10px", letterSpacing: "0.3em",
  textTransform: "uppercase", cursor: "pointer", padding: "6px 0", marginBottom: 4,
};

/* ── Keyframes + html5-qrcode chrome suppression ─── */
function GS() {
  return (
    <style>{`
      @keyframes spin    { to { transform:rotate(360deg) } }
      @keyframes fadeIn  { from { opacity:0 } to { opacity:1 } }
      @keyframes flashIn { from { opacity:0 } to { opacity:1 } }
      @keyframes popIn   { from { transform:scale(0.55) rotate(-4deg);opacity:0 } to { transform:scale(1) rotate(0);opacity:1 } }
      @keyframes pulse   { 0%,100% { opacity:0.4 } 50% { opacity:1 } }
      @keyframes scanLine {
        0%   { top:0px;   opacity:0 }
        6%   { opacity:1 }
        94%  { opacity:1 }
        100% { top:236px; opacity:0 }
      }
      /* Strip html5-qrcode's injected UI — show only the raw video */
      #${QR_DIV_ID} > *:not(video) { display:none !important }
      #${QR_DIV_ID} video {
        display:block !important;
        position:absolute !important;
        inset:0 !important;
        width:100% !important;
        height:100% !important;
        object-fit:cover !important;
      }
    `}</style>
  );
}
