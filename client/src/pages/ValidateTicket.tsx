import { useState, useEffect, useRef, useCallback } from "react";
import {
  CheckCircle2, XCircle, AlertTriangle, Loader2,
  ScanLine, Keyboard, X, ShieldCheck,
} from "lucide-react";

/* ── Types ────────────────────────────────────────── */
type Phase =
  | "pin-gate"           // enter staff PIN once
  | "idle"               // ready, "Scan Ticket" button
  | "starting"           // initialising camera
  | "scanning"           // camera live, hunting for QR
  | "detected"           // QR found — green flash + calling API
  | "result"             // showing GREEN / ORANGE / RED (auto-resets after 2 s)
  | "cam-error"          // camera failed
  | "manual";            // manual token entry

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
  valid:   { bg: "#071f12", color: "#4ade80", label: "VALID — ADMIT",   icon: CheckCircle2,  vibration: [60, 30, 60] },
  used:    { bg: "#1f1207", color: "#fb923c", label: "ALREADY USED",   icon: AlertTriangle, vibration: [200]        },
  invalid: { bg: "#1f0707", color: "#f87171", label: "INVALID TICKET", icon: XCircle,       vibration: [400]        },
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

function beep(ok: boolean) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(ok ? 1400 : 440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(ok ? 900 : 300, ctx.currentTime + 0.15);
    g.gain.setValueAtTime(0.3, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.start(); osc.stop(ctx.currentTime + 0.25);
    setTimeout(() => ctx.close(), 600);
  } catch {}
}

function vibrate(pattern: number[]) {
  try { navigator.vibrate?.(pattern); } catch {}
}

/* ════════════════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════════════════ */
export default function ValidateTicket() {
  const [phase, setPhase]         = useState<Phase>(() => loadPin() ? "idle" : "pin-gate");
  const [pin, setPin]             = useState<string>(() => loadPin() ?? "");
  const [pinInput, setPinInput]   = useState("");
  const [pinErr, setPinErr]       = useState("");
  const [camError, setCamError]   = useState("");
  const [result, setResult]       = useState<ValidateResult | null>(null);
  const [manualVal, setManualVal] = useState("");

  /* ZXing refs */
  const readerRef = useRef<any>(null);
  const videoRef  = useRef<HTMLVideoElement>(null);
  const running   = useRef(false);
  const didScan   = useRef(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── Reset to idle (back to scanner) ───────────────── */
  const resetToIdle = useCallback(() => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    setResult(null);
    setPhase("idle");
  }, []);

  /* ── Stop camera ──────────────────────────────────── */
  const stopCamera = useCallback(async () => {
    running.current = false;
    try { readerRef.current?.reset(); } catch {}
  }, []);

  /* ── Validate token via backend ───────────────────── */
  const validateToken = useCallback(async (token: string, staffPin: string) => {
    try {
      const res = await fetch("/api/tickets/validate", {
        method:  "POST",
        headers: { "Content-Type": "application/json", "x-staff-pin": staffPin },
        credentials: "include",
        body: JSON.stringify({ token }),
      });

      if (res.status === 401) {
        /* PIN wrong / missing — clear and re-prompt */
        clearPin();
        setPin("");
        setPhase("pin-gate");
        setPinErr("PIN incorrect. Please re-enter.");
        return;
      }

      const data: ValidateResult = await res.json();
      const cfg = CFG[data.status] ?? CFG.invalid;
      beep(data.status === "valid");
      vibrate(cfg.vibration);
      setResult(data);
      setPhase("result");

      /* Auto-reset after 2 s */
      resetTimer.current = setTimeout(resetToIdle, 2000);
    } catch {
      setResult({ status: "invalid", message: "Network error" });
      setPhase("result");
      resetTimer.current = setTimeout(resetToIdle, 2000);
    }
  }, [resetToIdle]);

  /* ── Start camera ─────────────────────────────────── */
  const startCamera = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    didScan.current = false;
    setCamError("");
    setPhase("starting");

    try { readerRef.current?.reset(); } catch {}
    await new Promise<void>(r => setTimeout(r, 250));
    if (!running.current) return;

    try {
      /* BrowserQRCodeReader — QR codes ONLY.
         BrowserMultiFormatReader tries 20+ barcode formats and causes false
         positives on everyday patterns (business cards, packaging, shadows). */
      const { BrowserQRCodeReader } = await import("@zxing/browser");

      /* Always create a fresh instance to guarantee clean state between sessions */
      try { readerRef.current?.reset(); } catch {}
      readerRef.current = new BrowserQRCodeReader();

      setPhase("scanning");

      readerRef.current
        .decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } } },
          videoRef.current!,
          (result: any, err: any) => {
            /* err is normal (NotFoundException every frame with no QR) — always ignore */
            if (err || !result || !running.current || didScan.current) return;

            /* Extract + validate the token BEFORE accepting the scan.
               ZXing can still return short garbage strings — we reject those. */
            const raw   = result.getText() as string;
            const token = extractToken(raw);

            /* Must look like our URL or a VPB token (minimum 8 chars) */
            const looksValid = raw.startsWith("http") || raw.startsWith("VPB-") || token.length >= 8;
            if (!looksValid) return;  // ignore false positive

            didScan.current = true;
            setPhase("detected");   // green flash overlay

            const currentPin = loadPin() ?? pin;

            setTimeout(async () => {
              running.current = false;
              try { readerRef.current?.reset(); } catch {}
              await validateToken(token, currentPin);
            }, 400);
          }
        )
        .catch((err: any) => {
          if (!running.current) return;
          running.current = false;
          const full = ((err?.name || "") + " " + (err?.message || err?.toString() || "")).toLowerCase();

          if (full.includes("notallowed") || full.includes("denied")) {
            setCamError("Camera access denied. Allow camera in browser settings, then tap Try Again.");
          } else if (full.includes("notfound") || full.includes("no device")) {
            setCamError("No camera found on this device.");
          } else if (full.includes("notreadable") || full.includes("could not start")) {
            setCamError("Camera is in use by another app. Close other camera apps and try again.");
          } else if (full.includes("play") || full.includes("interrupted")) {
            setPhase("idle"); return;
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

  /* Cleanup */
  useEffect(() => () => {
    stopCamera();
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, [stopCamera]);

  /* ── PIN gate submit ──────────────────────────────── */
  const submitPin = () => {
    const p = pinInput.trim();
    if (!p) { setPinErr("Please enter the staff PIN."); return; }
    savePin(p);
    setPin(p);
    setPinInput("");
    setPinErr("");
    setPhase("idle");
  };

  /* ════════════════════ RENDER ════════════════════ */

  /* ── 1. PIN gate ── shown once until PIN is stored */
  if (phase === "pin-gate") {
    return (
      <div style={fullPage("#0a061a")}>
        <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(255,78,205,0.1)", border: "1px solid rgba(255,78,205,0.3)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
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
            style={{
              width: "100%", padding: "16px 14px",
              background: "rgba(255,255,255,0.05)",
              border: `1px solid ${pinErr ? "rgba(248,113,113,0.5)" : "rgba(255,78,205,0.3)"}`,
              color: "#f5f0e8", fontSize: "24px",
              letterSpacing: "0.4em", textAlign: "center",
              outline: "none", boxSizing: "border-box",
              marginBottom: 10,
            }}
          />
          {pinErr && <p style={{ fontSize: "12px", color: "#f87171", marginBottom: 10 }}>{pinErr}</p>}
          <button onClick={submitPin} data-testid="btn-pin-submit"
            style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg,#ff4ecd,#d066ff)", border: "none", color: "#fff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer" }}>
            Unlock Scanner
          </button>
        </div>
        <GlobalStyles />
      </div>
    );
  }

  /* ── 2. Result screen (auto-resets after 2 s) ── */
  if (phase === "result" && result) {
    const cfg = CFG[result.status] ?? CFG.invalid;
    const Icon = cfg.icon;
    const name = result.attendee
      ? (`${result.attendee.firstName ?? ""} ${result.attendee.lastName ?? ""}`).trim() || result.attendee.email
      : null;

    return (
      <div style={{ ...fullPage(cfg.bg), animation: "fadeIn 0.2s ease-out" }}>
        {/* Large icon */}
        <div style={{ width: 110, height: 110, borderRadius: "50%", background: `${cfg.color}15`, border: `2px solid ${cfg.color}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28, animation: "popIn 0.25s ease-out" }}>
          <Icon size={56} color={cfg.color} />
        </div>

        {/* Status label */}
        <p style={{ fontSize: "12px", letterSpacing: "0.7em", textTransform: "uppercase", color: cfg.color, fontWeight: 700, marginBottom: 14 }}>
          {cfg.label}
        </p>

        {/* Attendee name */}
        {name && (
          <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(30px,8vw,54px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1.1, marginBottom: 10 }}>
            {name}
          </h1>
        )}

        {/* Ticket info */}
        {result.ticket && (
          <div style={{ background: `${cfg.color}0d`, border: `1px solid ${cfg.color}30`, padding: "14px 24px", margin: "8px 0 24px", maxWidth: 340, width: "100%" }}>
            <p style={{ fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", color: cfg.color, margin: "0 0 5px" }}>{result.ticket.eventName}</p>
            <p style={{ fontSize: "15px", color: "#f5f0e8", margin: 0 }}>
              {result.ticket.tier} · {result.ticket.quantity} {result.ticket.quantity === 1 ? "ticket" : "tickets"}
            </p>
          </div>
        )}

        {/* Context message */}
        {result.status === "used" && (
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginBottom: 20, lineHeight: 1.7 }}>
            This ticket was already scanned.
          </p>
        )}
        {result.status === "invalid" && (
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginBottom: 20, lineHeight: 1.7 }}>
            No matching ticket found.
          </p>
        )}

        {/* Auto-reset countdown */}
        <div style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color, animation: "pulse 1s ease-in-out infinite" }} />
          <p style={{ fontSize: "10px", letterSpacing: "0.3em", color: "rgba(255,255,255,0.2)" }}>
            Returning to scanner…
          </p>
        </div>

        {/* Tap to skip */}
        <button onClick={resetToIdle}
          style={{ marginTop: 24, padding: "8px 20px", background: "transparent", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.3)", fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", cursor: "pointer" }}>
          <ScanLine size={10} style={{ display: "inline", marginRight: 6 }} />
          Scan Next
        </button>

        <GlobalStyles />
      </div>
    );
  }

  /* ── 3. Scanner / idle / error / manual ── */
  const isActive   = phase === "scanning" || phase === "detected";
  const isDetected = phase === "detected";
  const isStarting = phase === "starting";

  return (
    <div style={fullPage("#0a061a")}>

      {/* ══ FULL-SCREEN CAMERA OVERLAY ══ */}
      {(isActive || isStarting) && (
        <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 100, overflow: "hidden" }}>
          {/* Camera feed */}
          <video ref={videoRef}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
            muted playsInline autoPlay
          />

          {/* Dark surround + scan box */}
          {!isDetected && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
              <div style={{ width: 260, height: 260, boxShadow: "0 0 0 9999px rgba(0,0,0,0.6)", borderRadius: 4, position: "relative" }}>
                {/* Corners */}
                {[["top","left"],["top","right"],["bottom","left"],["bottom","right"]].map(([v,h]) => (
                  <div key={v+h} style={{
                    position:"absolute", [v]:-2, [h]:-2, width:30, height:30,
                    [`border${v.charAt(0).toUpperCase()+v.slice(1)}`]: "3px solid #4ade80",
                    [`border${h.charAt(0).toUpperCase()+h.slice(1)}`]: "3px solid #4ade80",
                    borderRadius: v==="top" && h==="left" ? "3px 0 0 0" : v==="top" ? "0 3px 0 0" : h==="left" ? "0 0 0 3px" : "0 0 3px 0",
                  }} />
                ))}
                {/* Scan line */}
                <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: "linear-gradient(90deg,transparent,#4ade80,transparent)", boxShadow: "0 0 12px #4ade80", animation: "scanLine 1.8s ease-in-out infinite" }} />
              </div>
            </div>
          )}

          {/* Green flash on detection */}
          {isDetected && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(74,222,128,0.2)", display: "flex", alignItems: "center", justifyContent: "center", animation: "flashIn 0.12s ease-out" }}>
              <div style={{ width: 130, height: 130, borderRadius: "50%", background: "rgba(74,222,128,0.15)", border: "3px solid #4ade80", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <CheckCircle2 size={66} color="#4ade80" style={{ filter: "drop-shadow(0 0 20px #4ade80)" }} />
              </div>
            </div>
          )}

          {/* Starting overlay */}
          {isStarting && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Loader2 size={40} color="#4ade80" style={{ animation: "spin 1s linear infinite" }} />
            </div>
          )}

          {/* Top bar */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "max(env(safe-area-inset-top),16px) 20px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(to bottom,rgba(0,0,0,0.7),transparent)" }}>
            <div>
              <p style={{ fontSize: "9px", letterSpacing: "0.45em", textTransform: "uppercase", color: "#ff4ecd", margin: "0 0 2px" }}>V Powered Brands</p>
              <p style={{ fontSize: "13px", color: "#f5f0e8", margin: 0, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>Ticket Validation</p>
            </div>
            <button onClick={stopCamera}
              style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <X size={16} />
            </button>
          </div>

          {/* Bottom hint */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 24px max(env(safe-area-inset-bottom),32px)", background: "linear-gradient(to top,rgba(0,0,0,0.7),transparent)", textAlign: "center" }}>
            {isDetected
              ? <p style={{ fontSize: "12px", color: "#4ade80", letterSpacing: "0.4em", fontWeight: 600, margin: 0 }}>QR CODE DETECTED</p>
              : <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", letterSpacing: "0.25em", textTransform: "uppercase", margin: 0 }}>Hold QR code inside the frame</p>
            }
          </div>
        </div>
      )}

      {/* Hidden video — always in DOM for ZXing to attach before overlay mounts */}
      <video ref={videoRef} style={{ display: "none" }} muted playsInline autoPlay />

      {/* ── Idle / error / manual content ── */}
      {!isActive && !isStarting && (
        <>
          <p style={eyebrow("#ff4ecd")}>V Powered Brands · Staff Portal</p>
          <h1 style={serif(36)}>Ticket Validation</h1>
          <p style={sub()}>
            {phase === "manual" ? "Enter the ticket token manually." : "Scan a guest QR code to validate entry."}
          </p>

          {/* Camera error */}
          {phase === "cam-error" && (
            <div style={{ maxWidth: 340, marginBottom: 24, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ background: "rgba(248,113,113,0.07)", border: "1px solid rgba(248,113,113,0.2)", padding: "14px 18px", fontSize: "13px", color: "#f87171", lineHeight: 1.7, textAlign: "left" }}>
                {camError}
              </div>
              <button onClick={startCamera} data-testid="btn-retry"
                style={{ padding: "12px 24px", background: "linear-gradient(135deg,rgba(255,78,205,0.12),rgba(208,102,255,0.12))", border: "1px solid rgba(255,78,205,0.4)", color: "#ff4ecd", fontSize: "11px", fontWeight: 600, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, alignSelf: "center" }}>
                <ScanLine size={13} /> Try Again
              </button>
            </div>
          )}

          {/* Manual input */}
          {phase === "manual" && (
            <div style={{ width: "100%", maxWidth: 360, marginBottom: 24 }}>
              <input type="text" value={manualVal} onChange={e => setManualVal(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === "Enter" && manualVal.trim() && validateToken(manualVal.trim(), pin)}
                placeholder="VPB-POWERED--XXXXXXXX" autoFocus data-testid="input-token"
                style={{ width: "100%", padding: "14px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,78,205,0.3)", color: "#f5f0e8", fontSize: "13px", fontFamily: "monospace", letterSpacing: "0.07em", marginBottom: 10, outline: "none", boxSizing: "border-box" }} />
              <button onClick={() => manualVal.trim() && validateToken(manualVal.trim(), pin)} data-testid="btn-validate"
                style={{ width: "100%", padding: 14, background: "linear-gradient(135deg,#ff4ecd,#d066ff)", border: "none", color: "#fff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer" }}>
                Validate Ticket
              </button>
            </div>
          )}

          {/* Scan button */}
          {phase !== "manual" && (
            <button onClick={startCamera} data-testid="btn-scan"
              style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "16px 40px", background: "linear-gradient(135deg,rgba(255,78,205,0.12),rgba(208,102,255,0.12))", border: "1px solid rgba(255,78,205,0.5)", color: "#ff4ecd", fontSize: "11px", fontWeight: 600, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer", marginBottom: 16 }}>
              <ScanLine size={14} /> Scan Ticket
            </button>
          )}

          <button onClick={() => setPhase(p => p === "manual" ? "idle" : "manual")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: "rgba(255,255,255,0.22)", fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", cursor: "pointer", padding: "6px 0", marginBottom: 24 }}>
            <Keyboard size={10} /> {phase === "manual" ? "← Back to scanner" : "Enter token manually"}
          </button>

          {/* Change PIN link */}
          <button onClick={() => { clearPin(); setPin(""); setPinInput(""); setPhase("pin-gate"); }}
            style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.12)", fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", cursor: "pointer" }}>
            Change PIN
          </button>
        </>
      )}

      <GlobalStyles />
    </div>
  );
}

/* ── Style helpers ────────────────────────────────── */
function fullPage(bg: string): React.CSSProperties {
  return { minHeight: "100vh", background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" };
}
function eyebrow(color: string): React.CSSProperties {
  return { fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color, marginBottom: 14 };
}
function serif(size: number): React.CSSProperties {
  return { fontFamily: "Cormorant Garamond, serif", fontSize: `clamp(${size * 0.65}px,5vw,${size}px)`, fontWeight: 300, color: "#f5f0e8", marginBottom: 8 };
}
function sub(): React.CSSProperties {
  return { fontSize: "12px", color: "rgba(255,255,255,0.3)", lineHeight: 1.7, marginBottom: 28 };
}

function GlobalStyles() {
  return (
    <style>{`
      @keyframes spin     { to { transform: rotate(360deg); } }
      @keyframes fadeIn   { from { opacity: 0; } to { opacity: 1; } }
      @keyframes flashIn  { from { opacity: 0; } to { opacity: 1; } }
      @keyframes popIn    { from { transform: scale(0.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      @keyframes pulse    { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }
      @keyframes scanLine {
        0%   { top: 0px;   opacity: 0; }
        6%   { opacity: 1; }
        94%  { opacity: 1; }
        100% { top: 258px; opacity: 0; }
      }
    `}</style>
  );
}
