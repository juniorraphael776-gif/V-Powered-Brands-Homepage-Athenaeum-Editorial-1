import { useState, useEffect, useRef, useCallback } from "react";
import {
  CheckCircle2, XCircle, AlertTriangle, Loader2,
  ScanLine, Keyboard, X, ShieldCheck,
} from "lucide-react";

/* ── Types ────────────────────────────────────────── */
type Phase =
  | "pin-gate"   // enter staff PIN once per session
  | "idle"       // ready — "Scan Ticket" button shown
  | "starting"   // initialising camera
  | "scanning"   // camera live, hunting for QR
  | "detected"   // QR found — green flash + calling API
  | "result"     // showing GREEN / ORANGE / RED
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

const QR_DIV_ID = "vpb-qr-scanner";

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
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.22);
    } else {
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.38);
    }
    const dur = status === "invalid" ? 0.4 : 0.28;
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

  /* ── Scanner state refs ────────────────────────── */
  const scannerRef    = useRef<any>(null);   // Html5Qrcode instance
  const scannerRunning = useRef(false);      // guard — one instance at a time
  const resetTimer    = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isScanning = phase === "scanning" || phase === "detected";
  const isStarting = phase === "starting";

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

  /* ── Nuclear teardown helper ──────────────────── */
  /* Fully destroys instance + clears any DOM debris html5-qrcode left behind.
     Without clearing innerHTML, the next Html5Qrcode(id) call throws
     "HTML Element with id=... is already occupied". */
  const nukeScanner = useCallback(async () => {
    scannerRunning.current = false;
    try {
      if (scannerRef.current) {
        const s = scannerRef.current;
        scannerRef.current = null;
        try { await s.stop(); }  catch {}
        try { await s.clear(); } catch {}
      }
    } catch {}
    /* Remove any residual child nodes injected by html5-qrcode */
    try {
      const div = document.getElementById(QR_DIV_ID);
      if (div) div.innerHTML = "";
    } catch {}
  }, []);

  /* ── Stop scanner (public alias) ──────────────── */
  const stopScanner = nukeScanner;

  /* ── Start scanner ────────────────────────────── */
  const startCamera = useCallback(async () => {
    /* Hard guard — only one instance at a time */
    if (scannerRunning.current) return;
    scannerRunning.current = true;
    setCamError("");
    setPhase("starting");

    /* Always fully destroy any previous instance first */
    await nukeScanner();
    scannerRunning.current = true; /* restore after nukeScanner reset it */

    /* 500 ms breathing room for iOS Safari to fully release camera resources */
    await new Promise<void>(r => setTimeout(r, 500));
    if (!scannerRunning.current) return;

    try {
      const { Html5Qrcode, Html5QrcodeScanType } = await import("html5-qrcode");

      /* Fresh instance every time — never reuse a stopped instance */
      scannerRef.current = new Html5Qrcode(QR_DIV_ID, {
        verbose: false,
        experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      });

      setPhase("scanning");

      const scanConfig = {
        fps: 15,
        qrbox: { width: 220, height: 220 },
        aspectRatio: 1.0,
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
        disableFlip: false,
      };

      const onSuccess = async (decodedText: string) => {
        if (!scannerRunning.current) return;

        const token = extractToken(decodedText);
        if (!token || token.length < 8) return;  /* reject garbage */

        scannerRunning.current = false;
        setPhase("detected");

        /* Stop scanner BEFORE calling API */
        try {
          const s = scannerRef.current;
          scannerRef.current = null;
          try { await s?.stop(); }  catch {}
          try { await s?.clear(); } catch {}
        } catch {}

        const currentPin = loadPin() ?? pin;
        await new Promise<void>(r => setTimeout(r, 450)); /* let green flash render */
        await validateToken(token, currentPin);
      };

      const onError = (_: string) => { /* noop — fires every frame without a QR */ };

      /* ── Two-attempt camera start ──────────────────────────────────────
         First try:  exact: "environment" — forces the rear camera on iOS/Android
         Fallback:   ideal "environment"  — works on desktops / front-camera-only devices
         ─────────────────────────────────────────────────────────────── */
      try {
        await scannerRef.current.start(
          { facingMode: { exact: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          scanConfig, onSuccess, onError,
        );
      } catch (firstErr: any) {
        const fe = (firstErr?.message || firstErr?.toString() || "").toLowerCase();
        /* Retry without exact if device can't satisfy the constraint */
        if (fe.includes("overconstrained") || fe.includes("notfound") ||
            fe.includes("no device")       || fe.includes("constraint")) {
          await scannerRef.current.start(
            { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
            scanConfig, onSuccess, onError,
          );
        } else {
          throw firstErr;
        }
      }

    } catch (err: any) {
      /* Full cleanup on any failure so the next "Try Again" starts clean */
      await nukeScanner();

      const msg = ((err?.name || "") + " " + (err?.message || err?.toString() || "")).toLowerCase();

      if (msg.includes("notallowed") || msg.includes("permission") || msg.includes("denied")) {
        setCamError("Camera access denied. Open Settings → Safari → Camera and allow access, then tap Try Again.");
      } else if (msg.includes("notfound") || msg.includes("no camera") || msg.includes("no device")) {
        setCamError("No camera found on this device.");
      } else if (msg.includes("notreadable") || msg.includes("could not start") || msg.includes("hardware")) {
        setCamError("Camera is in use by another app. Close it and tap Try Again.");
      } else if (msg.includes("play") || msg.includes("interrupted") || msg.includes("abort")) {
        /* Safari play() race on first gesture — return to idle silently; user can tap again */
        setPhase("idle");
        return;
      } else {
        setCamError(`Camera unavailable${err?.name ? ` (${err.name})` : ""}. Tap Try Again or enter token manually.`);
      }
      setPhase("cam-error");
    }
  }, [pin, validateToken, nukeScanner]);

  /* ── Cleanup on unmount ───────────────────────── */
  useEffect(() => () => {
    stopScanner();
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, [stopScanner]);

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
            style={pinInputStyle(!!pinErr)}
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

  /* ── Result screen ────────────────────────────── */
  if (phase === "result" && result) {
    const cfg  = CFG[result.status] ?? CFG.invalid;
    const Icon = cfg.icon;
    const name = result.attendee
      ? (`${result.attendee.firstName ?? ""} ${result.attendee.lastName ?? ""}`).trim()
        || result.attendee.email
      : null;

    return (
      <div
        style={{ ...page(cfg.bg), animation: "fadeIn 0.16s ease-out" }}
        onClick={dismissResult}
        data-testid={`result-screen-${result.status}`}
      >
        <div style={{ width: 124, height: 124, borderRadius: "50%", background: `${cfg.color}12`, border: `2px solid ${cfg.color}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28, animation: "popIn 0.22s ease-out" }}>
          <Icon size={62} color={cfg.color} style={{ filter: `drop-shadow(0 0 20px ${cfg.color})` }} />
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

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color, animation: "pulse 1s ease-in-out infinite" }} />
          <p style={{ fontSize: "10px", letterSpacing: "0.35em", color: "rgba(255,255,255,0.18)", margin: 0 }}>
            Returning to scanner…
          </p>
        </div>

        <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.08)", marginTop: 20, letterSpacing: "0.2em" }}>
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
        Always in DOM — display toggled via CSS only.
        html5-qrcode injects a <video> into #vpb-qr-scanner.
        Our custom UI layers over it.
        ═══════════════════════════════════════════════
      */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 100, overflow: "hidden",
        display: (isScanning || isStarting) ? "block" : "none",
      }}>

        {/* html5-qrcode mounts its video stream here.
            We hide its own UI chrome with GlobalStyles and keep just the video. */}
        <div
          id={QR_DIV_ID}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "#000" }}
        />

        {/* Green flash on detection */}
        {phase === "detected" && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(74,222,128,0.18)", display: "flex", alignItems: "center", justifyContent: "center", animation: "flashIn 0.1s ease-out", zIndex: 4 }}>
            <div style={{ width: 140, height: 140, borderRadius: "50%", background: "rgba(74,222,128,0.14)", border: "3px solid #4ade80", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CheckCircle2 size={70} color="#4ade80" style={{ filter: "drop-shadow(0 0 28px #4ade80)" }} />
            </div>
          </div>
        )}

        {/* Starting spinner */}
        {isStarting && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.9)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 4 }}>
            <Loader2 size={46} color="#4ade80" style={{ animation: "spin 1s linear infinite" }} />
          </div>
        )}

        {/* Custom scan box + corners + scan line (on top of camera) */}
        {isScanning && phase !== "detected" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 3 }}>
            <div style={{ width: 240, height: 240, boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)", borderRadius: 4, position: "relative" }}>
              {/* Corner brackets */}
              {(["top","bottom"] as const).flatMap(v =>
                (["left","right"] as const).map(h => (
                  <div key={v+h} style={{
                    position: "absolute",
                    [v]: -2, [h]: -2,
                    width: 34, height: 34,
                    [`border${v[0].toUpperCase()+v.slice(1)}`]: "3px solid #4ade80",
                    [`border${h[0].toUpperCase()+h.slice(1)}`]: "3px solid #4ade80",
                    borderRadius:
                      v === "top"    && h === "left"  ? "3px 0 0 0"  :
                      v === "top"    && h === "right" ? "0 3px 0 0"  :
                      v === "bottom" && h === "left"  ? "0 0 0 3px"  : "0 0 3px 0",
                  }} />
                ))
              )}
              {/* Animated scan line */}
              <div style={{
                position: "absolute", left: 6, right: 6, height: 2,
                background: "linear-gradient(90deg, transparent, #4ade80, transparent)",
                boxShadow: "0 0 14px 3px #4ade80",
                animation: "scanLine 1.9s ease-in-out infinite",
              }} />
            </div>
          </div>
        )}

        {/* Top bar */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "max(env(safe-area-inset-top),16px) 20px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(to bottom,rgba(0,0,0,0.75),transparent)", zIndex: 5 }}>
          <div>
            <p style={{ fontSize: "9px", letterSpacing: "0.48em", textTransform: "uppercase", color: "#ff4ecd", margin: "0 0 2px" }}>V Powered Brands</p>
            <p style={{ fontSize: "13px", color: "#f5f0e8", margin: 0, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>Ticket Validation</p>
          </div>
          <button
            onClick={async () => { await stopScanner(); setPhase("idle"); }}
            style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", zIndex: 6 }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Bottom hint */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 24px max(env(safe-area-inset-bottom),36px)", background: "linear-gradient(to top,rgba(0,0,0,0.72),transparent)", textAlign: "center", zIndex: 5 }}>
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
            <div style={{ maxWidth: 340, marginBottom: 24, display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
              <div style={{ background: "rgba(248,113,113,0.06)", border: "1px solid rgba(248,113,113,0.2)", padding: "14px 20px", fontSize: "13px", color: "#f87171", lineHeight: 1.8, textAlign: "left", width: "100%" }}>
                {camError}
              </div>
              <button onClick={startCamera} data-testid="btn-retry" style={{ ...btnOutline, alignSelf: "center" }}>
                <ScanLine size={13} /> Try Again
              </button>
              {/* Prominent fallback — visible immediately on camera error */}
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 14, width: "100%", textAlign: "center" }}>
                <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", letterSpacing: "0.25em", textTransform: "uppercase", marginBottom: 10 }}>
                  Camera not working?
                </p>
                <button
                  onClick={() => setPhase("manual")}
                  data-testid="btn-manual-fallback"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.4)", fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", cursor: "pointer", padding: "10px 20px" }}
                >
                  <Keyboard size={11} /> Enter Token Manually
                </button>
              </div>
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
function pinInputStyle(hasErr: boolean): React.CSSProperties {
  return { width: "100%", padding: "16px 14px", background: "rgba(255,255,255,0.05)", border: `1px solid ${hasErr ? "rgba(248,113,113,0.5)" : "rgba(255,78,205,0.3)"}`, color: "#f5f0e8", fontSize: "24px", letterSpacing: "0.4em", textAlign: "center", outline: "none", boxSizing: "border-box", marginBottom: 10 };
}

const btnPrimary: React.CSSProperties = {
  width: "100%", padding: "14px",
  background: "linear-gradient(135deg,#ff4ecd,#d066ff)",
  border: "none", color: "#fff",
  fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer",
};

const btnOutline: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 10, padding: "16px 40px",
  background: "rgba(255,78,205,0.07)", border: "1px solid rgba(255,78,205,0.45)",
  color: "#ff4ecd", fontSize: "11px", fontWeight: 600, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer",
};

/* ── Keyframes + html5-qrcode chrome suppression ─── */
function GlobalStyles() {
  return (
    <style>{`
      @keyframes spin    { to { transform: rotate(360deg); } }
      @keyframes fadeIn  { from { opacity:0 } to { opacity:1 } }
      @keyframes flashIn { from { opacity:0 } to { opacity:1 } }
      @keyframes popIn   { from { transform:scale(0.55) rotate(-4deg); opacity:0 } to { transform:scale(1) rotate(0deg); opacity:1 } }
      @keyframes pulse   { 0%,100% { opacity:0.4 } 50% { opacity:1 } }
      @keyframes scanLine {
        0%   { top:0px;   opacity:0 }
        6%   { opacity:1 }
        94%  { opacity:1 }
        100% { top:236px; opacity:0 }
      }

      /* ── Hide html5-qrcode's own UI chrome ── */
      /* Keep only the raw video stream — we draw our own overlay */
      #${QR_DIV_ID} > * { display:none !important; }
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
