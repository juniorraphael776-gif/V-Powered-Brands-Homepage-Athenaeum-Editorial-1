import { useState, useEffect, useRef, useCallback } from "react";
import {
  CheckCircle2, XCircle, AlertTriangle, Loader2,
  ScanLine, Keyboard, X, ShieldCheck,
} from "lucide-react";

/* ── Types ────────────────────────────────────────── */
type Phase =
  | "pin-gate"   // enter staff PIN once per session
  | "idle"       // ready — "Scan Ticket" button shown
  | "starting"   // initialising ZXing + camera
  | "scanning"   // camera live, hunting for QR
  | "detected"   // QR found — green flash + calling API
  | "result"     // showing GREEN / ORANGE / RED (auto-restarts after 2.5 s)
  | "cam-error"  // camera failed
  | "manual";    // manual token entry fallback

type ValidateStatus = "valid" | "used" | "invalid";

interface ValidateResult {
  status:    ValidateStatus;
  message:   string;
  attendee?: { firstName: string | null; lastName: string | null; email: string };
  ticket?:   { tier: string; quantity: number; eventName: string };
}

/* ── Status display config ────────────────────────── */
const CFG: Record<ValidateStatus, {
  bg: string; color: string; label: string; icon: any; vibration: number[];
}> = {
  valid:   { bg: "#041610", color: "#4ade80", label: "ACCESS GRANTED",  icon: CheckCircle2,  vibration: [60, 30, 60] },
  used:    { bg: "#1a0e04", color: "#fb923c", label: "ALREADY USED",    icon: AlertTriangle, vibration: [200]        },
  invalid: { bg: "#180404", color: "#f87171", label: "INVALID TICKET",  icon: XCircle,       vibration: [400]        },
};

/* ── Helpers ──────────────────────────────────────── */
function extractToken(raw: string): string {
  try {
    const url = new URL(raw);
    const t = url.searchParams.get("token");
    if (t) return t;
  } catch {}
  return raw.trim();
}

function loadPin(): string | null {
  try { return sessionStorage.getItem("vpb_pin"); } catch { return null; }
}
function savePin(v: string) {
  try { sessionStorage.setItem("vpb_pin", v); } catch {}
}
function clearPin() {
  try { sessionStorage.removeItem("vpb_pin"); } catch {}
}

function beep(status: ValidateStatus) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.connect(g);
    g.connect(ctx.destination);
    osc.type = "sine";

    if (status === "valid") {
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.15);
    } else if (status === "used") {
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.2);
    } else {
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.35);
    }

    const dur = status === "invalid" ? 0.4 : 0.25;
    g.gain.setValueAtTime(0.35, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start();
    osc.stop(ctx.currentTime + dur);
    setTimeout(() => ctx.close(), 1000);
  } catch {}
}

function vibrate(pattern: number[]) {
  try { navigator.vibrate?.(pattern); } catch {}
}

/* ════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════ */
export default function ValidateTicket() {
  const [phase, setPhase]         = useState<Phase>(() => loadPin() ? "idle" : "pin-gate");
  const [pin, setPin]             = useState<string>(() => loadPin() ?? "");
  const [pinInput, setPinInput]   = useState("");
  const [pinErr, setPinErr]       = useState("");
  const [camError, setCamError]   = useState("");
  const [result, setResult]       = useState<ValidateResult | null>(null);
  const [manualVal, setManualVal] = useState("");

  /* ── ZXing refs ────────────────────────────────── */
  const readerRef  = useRef<any>(null);
  /* Single video ref — this element stays mounted at all times.
     The overlay div is always in the DOM; only its CSS display toggles.
     Keeping one stable element prevents the ZXing "play() was interrupted" crash. */
  const videoRef   = useRef<HTMLVideoElement>(null);
  const running    = useRef(false);
  const didScan    = useRef(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isScanning = phase === "scanning" || phase === "detected";
  const isStarting = phase === "starting";
  const overlayOn  = isScanning || isStarting || phase === "result";

  /* ── Stop camera ──────────────────────────────── */
  const stopCamera = useCallback(() => {
    running.current = false;
    try { readerRef.current?.reset(); } catch {}
  }, []);

  /* ── Cleanup on unmount ───────────────────────── */
  useEffect(() => () => {
    stopCamera();
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, [stopCamera]);

  /* ── Validate token via backend ───────────────── */
  const validateToken = useCallback(async (token: string, staffPin: string) => {
    try {
      const res = await fetch("/api/tickets/validate", {
        method:  "POST",
        headers: { "Content-Type": "application/json", "x-staff-pin": staffPin },
        credentials: "include",
        body: JSON.stringify({ token }),
      });

      if (res.status === 401) {
        clearPin();
        setPin("");
        setPhase("pin-gate");
        setPinErr("PIN incorrect. Please re-enter.");
        return;
      }

      const data: ValidateResult = await res.json();
      const cfg = CFG[data.status] ?? CFG.invalid;
      beep(data.status);
      vibrate(cfg.vibration);
      setResult(data);
      setPhase("result");

      /* Auto-restart scanner after 2.5 s */
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => {
        setResult(null);
        setPhase("idle");
      }, 2500);

    } catch {
      beep("invalid");
      vibrate([400]);
      setResult({ status: "invalid", message: "Network error — check connection" });
      setPhase("result");
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => {
        setResult(null);
        setPhase("idle");
      }, 2500);
    }
  }, []);

  /* ── Start camera ─────────────────────────────── */
  const startCamera = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    didScan.current = false;
    setCamError("");
    setPhase("starting");

    /* Destroy any previous reader instance */
    try { readerRef.current?.reset(); } catch {}
    readerRef.current = null;

    /* Small delay for iOS Safari to prepare the video element */
    await new Promise<void>(r => setTimeout(r, 260));
    if (!running.current) return;

    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");

      /* Fresh reader instance each session — prevents stale state */
      readerRef.current = new BrowserQRCodeReader();
      setPhase("scanning");

      readerRef.current
        .decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: "environment" },
              width:  { ideal: 1280 },
              height: { ideal: 720 },
            },
          },
          videoRef.current!,
          (result: any, err: any) => {
            /* ZXing fires err (NotFoundException) on EVERY frame without a QR — normal, ignore */
            if (err || !result || !running.current || didScan.current) return;

            const raw   = result.getText() as string;
            const token = extractToken(raw);

            /* Reject garbage strings — must look like our URL or token format */
            const looksValid =
              raw.startsWith("http") ||
              raw.startsWith("VPB-")  ||
              token.length >= 8;
            if (!looksValid) return;

            /* Lock — no more callbacks until next session */
            didScan.current = true;
            running.current = false;
            setPhase("detected");  /* green flash */

            const currentPin = loadPin() ?? pin;

            /* 400 ms flash, then call API */
            setTimeout(async () => {
              try { readerRef.current?.reset(); } catch {}
              await validateToken(token, currentPin);
            }, 400);
          }
        )
        .catch((err: any) => {
          if (!running.current) return;
          running.current = false;

          const msg = ((err?.name || "") + " " + (err?.message || err?.toString() || "")).toLowerCase();

          if (msg.includes("notallowed") || msg.includes("denied")) {
            setCamError("Camera access denied. Allow camera in browser settings, then tap Try Again.");
          } else if (msg.includes("notfound") || msg.includes("no device")) {
            setCamError("No camera found on this device.");
          } else if (msg.includes("notreadable") || msg.includes("could not start")) {
            setCamError("Camera is in use by another app. Close it and try again.");
          } else if (msg.includes("play") || msg.includes("interrupted")) {
            /* Safari play() race — silently return to idle, user can retry */
            setPhase("idle");
            return;
          } else {
            setCamError(`Camera unavailable${err?.name ? ` (${err.name})` : ""}. Try again or enter token manually.`);
          }
          setPhase("cam-error");
        });

    } catch {
      running.current = false;
      setCamError("Failed to load scanner. Please refresh the page.");
      setPhase("cam-error");
    }
  }, [pin, validateToken]);

  /* ── PIN submit ───────────────────────────────── */
  const submitPin = () => {
    const p = pinInput.trim();
    if (!p) { setPinErr("Please enter the staff PIN."); return; }
    savePin(p);
    setPin(p);
    setPinInput("");
    setPinErr("");
    setPhase("idle");
  };

  const dismissResult = () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setResult(null);
    setPhase("idle");
  };

  /* ════════════════════ RENDER ════════════════════ */

  /* ── PIN gate ─────────────────────────────────── */
  if (phase === "pin-gate") {
    return (
      <div style={page("#0a061a")}>
        <div style={iconRing("#ff4ecd")}>
          <ShieldCheck size={26} color="#ff4ecd" />
        </div>
        <p style={eyebrow("#ff4ecd")}>V Powered Brands · Staff Portal</p>
        <h1 style={serif(36)}>Staff Authentication</h1>
        <p style={sub()}>Enter your staff PIN to access ticket validation.</p>

        <div style={{ width: "100%", maxWidth: 300, marginTop: 8 }}>
          <input
            type="password"
            value={pinInput}
            onChange={e => { setPinInput(e.target.value); setPinErr(""); }}
            onKeyDown={e => e.key === "Enter" && submitPin()}
            placeholder="••••••"
            autoFocus
            data-testid="input-pin-gate"
            style={pinInput_style(!!pinErr)}
          />
          {pinErr && <p style={{ fontSize: "12px", color: "#f87171", marginBottom: 10 }}>{pinErr}</p>}
          <button onClick={submitPin} data-testid="btn-pin-submit" style={btnPrimary}>
            Unlock Scanner
          </button>
        </div>
        <GlobalStyles />
      </div>
    );
  }

  /* ── Result screen (separate full-page return) ── */
  if (phase === "result" && result) {
    const cfg  = CFG[result.status] ?? CFG.invalid;
    const Icon = cfg.icon;
    const name = result.attendee
      ? (`${result.attendee.firstName ?? ""} ${result.attendee.lastName ?? ""}`).trim()
        || result.attendee.email
      : null;

    return (
      <div
        style={{ ...page(cfg.bg), animation: "fadeIn 0.18s ease-out" }}
        onClick={dismissResult}
        data-testid={`result-screen-${result.status}`}
      >
        <div style={{ width: 120, height: 120, borderRadius: "50%", background: `${cfg.color}12`, border: `2px solid ${cfg.color}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28, animation: "popIn 0.22s ease-out" }}>
          <Icon size={60} color={cfg.color} style={{ filter: `drop-shadow(0 0 18px ${cfg.color})` }} />
        </div>

        <p style={{ fontSize: "12px", letterSpacing: "0.75em", textTransform: "uppercase", color: cfg.color, fontWeight: 700, marginBottom: 16 }}>
          {cfg.label}
        </p>

        {name && (
          <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(28px,8vw,52px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1.1, marginBottom: 10 }}>
            {name}
          </h1>
        )}

        {result.ticket && (
          <div style={{ background: `${cfg.color}0e`, border: `1px solid ${cfg.color}30`, padding: "14px 28px", margin: "8px 0 24px", maxWidth: 340, width: "100%" }}>
            <p style={{ fontSize: "10px", letterSpacing: "0.35em", textTransform: "uppercase", color: cfg.color, margin: "0 0 5px" }}>
              {result.ticket.eventName}
            </p>
            <p style={{ fontSize: "15px", color: "#f5f0e8", margin: 0 }}>
              {result.ticket.tier} · {result.ticket.quantity} {result.ticket.quantity === 1 ? "ticket" : "tickets"}
            </p>
          </div>
        )}

        {result.status === "used" && (
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.3)", marginBottom: 20, lineHeight: 1.7 }}>
            This ticket has already been scanned.
          </p>
        )}
        {result.status === "invalid" && (
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.3)", marginBottom: 20, lineHeight: 1.7 }}>
            No matching ticket found in the system.
          </p>
        )}

        {/* Countdown indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color, animation: "pulse 1s ease-in-out infinite" }} />
          <p style={{ fontSize: "10px", letterSpacing: "0.35em", color: "rgba(255,255,255,0.18)", margin: 0 }}>
            Returning to scanner…
          </p>
        </div>

        <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.1)", marginTop: 20, letterSpacing: "0.2em" }}>
          Tap anywhere to dismiss
        </p>

        <GlobalStyles />
      </div>
    );
  }

  /* ── Scanner page ─────────────────────────────── */
  return (
    <div style={page("#0a061a")}>

      {/*
        ══ CAMERA OVERLAY ══════════════════════════════
        IMPORTANT: This div + <video> are ALWAYS mounted
        in the DOM — never conditionally removed.
        We only toggle CSS `display` so ZXing always has
        a stable HTMLVideoElement to stream to.
        Conditionally unmounting the video causes the
        Safari "play() interrupted" crash.
        ═══════════════════════════════════════════════
      */}
      <div style={{
        position: "fixed", inset: 0, background: "#000",
        zIndex: 100, overflow: "hidden",
        display: (isScanning || isStarting) ? "flex" : "none",
        flexDirection: "column",
      }}>
        {/* ── THE ONLY <video> element — ref is always attached ── */}
        <video
          ref={videoRef}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          muted
          playsInline
          autoPlay
        />

        {/* Dark vignette + scan box */}
        {isScanning && phase !== "detected" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <div style={{ width: 270, height: 270, boxShadow: "0 0 0 9999px rgba(0,0,0,0.58)", borderRadius: 4, position: "relative" }}>
              {/* Corner brackets */}
              {(["top","bottom"] as const).flatMap(v =>
                (["left","right"] as const).map(h => (
                  <div key={v+h} style={{
                    position: "absolute",
                    [v]: -2, [h]: -2,
                    width: 32, height: 32,
                    [`border${v[0].toUpperCase()+v.slice(1)}`]: "3px solid #4ade80",
                    [`border${h[0].toUpperCase()+h.slice(1)}`]: "3px solid #4ade80",
                    borderRadius:
                      v === "top" && h === "left"   ? "3px 0 0 0" :
                      v === "top" && h === "right"  ? "0 3px 0 0" :
                      v === "bottom" && h === "left"? "0 0 0 3px" : "0 0 3px 0",
                  }} />
                ))
              )}
              {/* Animated scan line */}
              <div style={{
                position: "absolute", left: 4, right: 4, height: 2,
                background: "linear-gradient(90deg, transparent, #4ade80, transparent)",
                boxShadow: "0 0 14px 2px #4ade80",
                animation: "scanLine 2s ease-in-out infinite",
              }} />
            </div>
          </div>
        )}

        {/* Green flash on detection */}
        {phase === "detected" && (
          <div style={{
            position: "absolute", inset: 0,
            background: "rgba(74,222,128,0.18)",
            display: "flex", alignItems: "center", justifyContent: "center",
            animation: "flashIn 0.1s ease-out",
          }}>
            <div style={{ width: 136, height: 136, borderRadius: "50%", background: "rgba(74,222,128,0.14)", border: "3px solid #4ade80", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CheckCircle2 size={68} color="#4ade80" style={{ filter: "drop-shadow(0 0 24px #4ade80)" }} />
            </div>
          </div>
        )}

        {/* Starting spinner */}
        {isStarting && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Loader2 size={44} color="#4ade80" style={{ animation: "spin 1s linear infinite" }} />
          </div>
        )}

        {/* Top bar */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "max(env(safe-area-inset-top),16px) 20px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(to bottom,rgba(0,0,0,0.72),transparent)", zIndex: 2 }}>
          <div>
            <p style={{ fontSize: "9px", letterSpacing: "0.48em", textTransform: "uppercase", color: "#ff4ecd", margin: "0 0 2px" }}>V Powered Brands</p>
            <p style={{ fontSize: "13px", color: "#f5f0e8", margin: 0, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>Ticket Validation</p>
          </div>
          <button
            onClick={() => { stopCamera(); setPhase("idle"); }}
            style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Bottom hint */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 24px max(env(safe-area-inset-bottom),36px)", background: "linear-gradient(to top,rgba(0,0,0,0.7),transparent)", textAlign: "center", zIndex: 2 }}>
          {phase === "detected"
            ? <p style={{ fontSize: "12px", color: "#4ade80", letterSpacing: "0.45em", fontWeight: 700, margin: 0 }}>QR CODE DETECTED</p>
            : <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", letterSpacing: "0.28em", textTransform: "uppercase", margin: 0 }}>
                Hold QR code inside the frame
              </p>
          }
        </div>
      </div>

      {/* ── Idle / error / manual ── */}
      {!isScanning && !isStarting && (
        <>
          <p style={eyebrow("#ff4ecd")}>V Powered Brands · Staff Portal</p>
          <h1 style={serif(36)}>Ticket Validation</h1>
          <p style={sub()}>
            {phase === "manual"
              ? "Enter the ticket token manually to validate."
              : "Scan a guest QR code to validate their entry."}
          </p>

          {/* Camera error */}
          {phase === "cam-error" && (
            <div style={{ maxWidth: 340, marginBottom: 24, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ background: "rgba(248,113,113,0.06)", border: "1px solid rgba(248,113,113,0.2)", padding: "14px 20px", fontSize: "13px", color: "#f87171", lineHeight: 1.8, textAlign: "left" }}>
                {camError}
              </div>
              <button onClick={startCamera} data-testid="btn-retry"
                style={{ ...btnOutline, alignSelf: "center" }}>
                <ScanLine size={13} /> Try Again
              </button>
            </div>
          )}

          {/* Manual token input */}
          {phase === "manual" && (
            <div style={{ width: "100%", maxWidth: 360, marginBottom: 24 }}>
              <input
                type="text"
                value={manualVal}
                onChange={e => setManualVal(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === "Enter" && manualVal.trim() && validateToken(manualVal.trim(), pin)}
                placeholder="VPB-POWERED--XXXXXXXX"
                autoFocus
                data-testid="input-token"
                style={{ width: "100%", padding: "14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,78,205,0.3)", color: "#f5f0e8", fontSize: "13px", fontFamily: "monospace", letterSpacing: "0.07em", marginBottom: 10, outline: "none", boxSizing: "border-box" }}
              />
              <button onClick={() => manualVal.trim() && validateToken(manualVal.trim(), pin)} data-testid="btn-validate" style={btnPrimary}>
                Validate Ticket
              </button>
            </div>
          )}

          {/* Scan button */}
          {phase !== "manual" && (
            <button onClick={startCamera} data-testid="btn-scan" style={{ ...btnOutline, padding: "18px 48px", marginBottom: 16 }}>
              <ScanLine size={15} /> Scan Ticket
            </button>
          )}

          {/* Manual toggle */}
          <button
            onClick={() => setPhase(p => p === "manual" ? "idle" : "manual")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: "rgba(255,255,255,0.2)", fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", cursor: "pointer", padding: "6px 0", marginBottom: 32 }}
          >
            <Keyboard size={10} />
            {phase === "manual" ? "← Back to scanner" : "Enter token manually"}
          </button>

          {/* Change PIN */}
          <button
            onClick={() => { clearPin(); setPin(""); setPinInput(""); setPhase("pin-gate"); }}
            style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.1)", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", cursor: "pointer" }}
          >
            Change PIN
          </button>
        </>
      )}

      <GlobalStyles />
    </div>
  );
}

/* ── Style helpers ────────────────────────────────── */
function page(bg: string): React.CSSProperties {
  return { minHeight: "100vh", background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" };
}
function iconRing(color: string): React.CSSProperties {
  return { width: 56, height: 56, borderRadius: "50%", background: `${color}1a`, border: `1px solid ${color}4d`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 };
}
function eyebrow(color: string): React.CSSProperties {
  return { fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color, marginBottom: 14 };
}
function serif(size: number): React.CSSProperties {
  return { fontFamily: "Cormorant Garamond, serif", fontSize: `clamp(${Math.round(size * 0.65)}px,5vw,${size}px)`, fontWeight: 300, color: "#f5f0e8", marginBottom: 8 };
}
function sub(): React.CSSProperties {
  return { fontSize: "12px", color: "rgba(255,255,255,0.3)", lineHeight: 1.7, marginBottom: 28, maxWidth: 320 };
}
function pinInput_style(hasErr: boolean): React.CSSProperties {
  return { width: "100%", padding: "16px 14px", background: "rgba(255,255,255,0.05)", border: `1px solid ${hasErr ? "rgba(248,113,113,0.5)" : "rgba(255,78,205,0.3)"}`, color: "#f5f0e8", fontSize: "24px", letterSpacing: "0.4em", textAlign: "center", outline: "none", boxSizing: "border-box", marginBottom: 10 };
}

const btnPrimary: React.CSSProperties = {
  width: "100%", padding: "14px", background: "linear-gradient(135deg,#ff4ecd,#d066ff)", border: "none", color: "#fff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer",
};

const btnOutline: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 10, padding: "16px 40px", background: "rgba(255,78,205,0.07)", border: "1px solid rgba(255,78,205,0.45)", color: "#ff4ecd", fontSize: "11px", fontWeight: 600, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer",
};

/* ── Keyframe animations ──────────────────────────── */
function GlobalStyles() {
  return (
    <style>{`
      @keyframes spin    { to { transform: rotate(360deg); } }
      @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
      @keyframes flashIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes popIn   { from { transform: scale(0.55) rotate(-4deg); opacity: 0; } to { transform: scale(1) rotate(0deg); opacity: 1; } }
      @keyframes pulse   { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }
      @keyframes scanLine {
        0%   { top: 0px;   opacity: 0; }
        6%   { opacity: 1; }
        94%  { opacity: 1; }
        100% { top: 266px; opacity: 0; }
      }
    `}</style>
  );
}
