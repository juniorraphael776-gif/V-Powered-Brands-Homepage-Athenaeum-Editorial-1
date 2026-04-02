import { useState, useRef, useEffect, useCallback } from "react";
import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, ScanLine, Keyboard } from "lucide-react";

/* ── Types ─────────────────────────────────────────── */
type Screen = "pin" | "idle" | "scanning" | "result" | "error";
type ValidateStatus = "valid" | "used" | "invalid";

interface ValidateResult {
  status:    ValidateStatus;
  message:   string;
  attendee?: { firstName: string | null; lastName: string | null; email: string };
  ticket?:   { tier: string; quantity: number; eventName: string };
}

/* ── Result colours ─────────────────────────────────── */
const COLORS: Record<ValidateStatus, { bg: string; accent: string; label: string; Icon: any }> = {
  valid:   { bg: "#041610", accent: "#4ade80", label: "ACCESS GRANTED",  Icon: CheckCircle2  },
  used:    { bg: "#1a0e04", accent: "#fb923c", label: "ALREADY USED",    Icon: AlertTriangle },
  invalid: { bg: "#180404", accent: "#f87171", label: "INVALID TICKET",  Icon: XCircle       },
};

const QR_ID = "vpb-qr";

/* ── Session PIN helpers ─────────────────────────────── */
const loadPin  = () => { try { return sessionStorage.getItem("vpb_pin"); } catch { return null; } };
const savePin  = (v: string) => { try { sessionStorage.setItem("vpb_pin", v); } catch {} };
const clearPin = () => { try { sessionStorage.removeItem("vpb_pin"); } catch {} };

/* ── Beep ─────────────────────────────────────────────── */
function beep(status: ValidateStatus) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx(), osc = ctx.createOscillator(), g = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination); osc.type = "sine";
    osc.frequency.setValueAtTime(status === "valid" ? 1400 : 440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(status === "valid" ? 900 : 220, ctx.currentTime + 0.2);
    g.gain.setValueAtTime(0.3, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(); osc.stop(ctx.currentTime + 0.3);
    setTimeout(() => ctx.close(), 800);
  } catch {}
}

/* ════════════════════════════════════════════════════
   COMPONENT
   ════════════════════════════════════════════════════ */
export default function ValidateTicket() {
  const [screen, setScreen] = useState<Screen>(() => loadPin() ? "idle" : "pin");
  const [pin, setPin]       = useState(() => loadPin() ?? "");
  const [pinInput, setPinInput] = useState("");
  const [pinErr, setPinErr] = useState("");
  const [result, setResult] = useState<ValidateResult | null>(null);
  const [errMsg, setErrMsg] = useState("");
  const [manualToken, setManualToken] = useState("");
  const [showManual, setShowManual] = useState(false);

  const scannerRef = useRef<any>(null);  /* Html5Qrcode instance */
  const didScan    = useRef(false);      /* prevents double-scan */
  const timer      = useRef<any>(null);

  /* ── Stop & clean up scanner ─────────────────────── */
  const stopScanner = useCallback(async () => {
    /* 1. Stop html5-qrcode instance */
    try {
      if (scannerRef.current) {
        const s = scannerRef.current;
        scannerRef.current = null;
        try { await s.stop(); }  catch {}
        try { await s.clear(); } catch {}
      }
    } catch {}
    /* 2. Force-stop the raw MediaStream tracks so iOS/Safari releases the camera.
          html5-qrcode's stop() sometimes leaves the track alive, which makes
          the next getUserMedia() call fail with NotReadableError. */
    try {
      const vid = document.getElementById(QR_ID)?.querySelector("video") as HTMLVideoElement | null;
      if (vid?.srcObject) {
        (vid.srcObject as MediaStream).getTracks().forEach(t => t.stop());
        vid.srcObject = null;
      }
    } catch {}
    /* 3. Wipe the DOM so the next Html5Qrcode(id) starts clean */
    try { const el = document.getElementById(QR_ID); if (el) el.innerHTML = ""; } catch {}
  }, []);

  /* Cleanup on unmount */
  useEffect(() => () => {
    stopScanner();
    if (timer.current) clearTimeout(timer.current);
  }, [stopScanner]);

  /* ── Validate token with backend ─────────────────── */
  const validate = useCallback(async (token: string, staffPin: string) => {
    try {
      const res = await fetch("/api/tickets/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-staff-pin": staffPin },
        credentials: "include",
        body: JSON.stringify({ token }),
      });
      if (res.status === 401) {
        clearPin(); setPin(""); setScreen("pin"); setPinErr("PIN incorrect. Re-enter.");
        return;
      }
      const data: ValidateResult = await res.json();
      beep(data.status);
      try { navigator.vibrate?.(data.status === "valid" ? [60, 30, 60] : [300]); } catch {}
      setResult(data);
      setScreen("result");
      /* Return to idle after 2 seconds — no auto-restart */
      timer.current = setTimeout(() => { setResult(null); setScreen("idle"); }, 2000);
    } catch {
      beep("invalid");
      setResult({ status: "invalid", message: "Network error" });
      setScreen("result");
      timer.current = setTimeout(() => { setResult(null); setScreen("idle"); }, 2000);
    }
  }, []);

  /* ── Start scanner ───────────────────────────────── */
  const startScan = useCallback(async () => {
    if (scannerRef.current) return;  /* already running */
    didScan.current = false;
    setErrMsg("");
    setScreen("scanning");

    /* Destroy leftover state first */
    await stopScanner();

    /* Small pause so iOS Safari releases the camera track */
    await new Promise<void>(r => setTimeout(r, 400));

    try {
      const { Html5Qrcode } = await import("html5-qrcode");

      scannerRef.current = new Html5Qrcode(QR_ID, {
        verbose: false,
        /* Use the browser's native BarcodeDetector API when available
           (Chrome 83+, Edge, Android WebView) — 2-3× faster than WASM */
        experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      });

      const scanConfig = {
        fps: 15,    /* 15 frames/s — faster reaction time */
        qrbox: 300, /* large box = detectable from farther away */
      };

      const onSuccess = async (decoded: string) => {
        if (didScan.current) return;
        didScan.current = true;
        await stopScanner();
        const token = (() => {
          try { const u = new URL(decoded); const t = u.searchParams.get("token"); if (t) return t; } catch {}
          return decoded.trim();
        })();
        await validate(token, loadPin() ?? pin);
      };

      const onError = () => {}; /* fires every frame without a QR — ignore */

      /* Try with 1280×720 first (good quality, widely supported).
         If the device rejects that constraint, fall back to plain facingMode. */
      try {
        await scannerRef.current.start(
          { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
          scanConfig, onSuccess, onError,
        );
      } catch {
        /* Fallback — no resolution constraint, just request rear camera */
        await scannerRef.current.start(
          { facingMode: "environment" },
          scanConfig, onSuccess, onError,
        );
      }
    } catch (err: any) {
      await stopScanner();
      const msg = ((err?.name ?? "") + " " + (err?.message ?? err?.toString() ?? "")).toLowerCase();
      if (msg.includes("notallowed") || msg.includes("permission") || msg.includes("denied")) {
        setErrMsg("Camera not available. Please allow camera access.");
      } else if (msg.includes("play") || msg.includes("interrupted") || msg.includes("abort")) {
        /* Safari play() race — go back to idle silently */
        setScreen("idle");
        return;
      } else {
        setErrMsg("Camera not available. Please allow camera access.");
      }
      setScreen("error");
    }
  }, [pin, validate, stopScanner]);

  /* ── PIN submit ──────────────────────────────────── */
  const submitPin = () => {
    const p = pinInput.trim();
    if (!p) { setPinErr("Please enter your staff PIN."); return; }
    savePin(p); setPin(p); setPinInput(""); setPinErr(""); setScreen("idle");
  };

  /* ════════════════════ RENDER ══════════════════════ */

  /* PIN gate */
  if (screen === "pin") return (
    <div style={fullPage("#0a061a")}>
      <div style={iconCircle("#ff4ecd")}><ShieldCheck size={24} color="#ff4ecd" /></div>
      <p style={label("#ff4ecd")}>V Powered Brands · Staff Portal</p>
      <h1 style={heading(34)}>Staff Authentication</h1>
      <p style={sub()}>Enter your staff PIN to access ticket validation.</p>
      <div style={{ width: "100%", maxWidth: 290, marginTop: 8 }}>
        <input
          type="password" value={pinInput} placeholder="••••••" autoFocus
          data-testid="input-pin-gate"
          onChange={e => { setPinInput(e.target.value); setPinErr(""); }}
          onKeyDown={e => e.key === "Enter" && submitPin()}
          style={pinField(!!pinErr)}
        />
        {pinErr && <p style={{ fontSize: 12, color: "#f87171", marginBottom: 8 }}>{pinErr}</p>}
        <button onClick={submitPin} data-testid="btn-pin-submit" style={primaryBtn}>Unlock Scanner</button>
      </div>
      <Styles />
    </div>
  );

  /* Result */
  if (screen === "result" && result) {
    const c = COLORS[result.status] ?? COLORS.invalid;
    const name = result.attendee
      ? (`${result.attendee.firstName ?? ""} ${result.attendee.lastName ?? ""}`).trim() || result.attendee.email
      : null;
    return (
      <div style={{ ...fullPage(c.bg), animation: "fadeIn 0.15s ease-out" }}
           onClick={() => { if (timer.current) clearTimeout(timer.current); setResult(null); setScreen("idle"); }}>
        <div style={{ width: 120, height: 120, borderRadius: "50%", background: `${c.accent}15`, border: `2px solid ${c.accent}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24, animation: "popIn 0.2s ease-out" }}>
          <c.Icon size={60} color={c.accent} style={{ filter: `drop-shadow(0 0 18px ${c.accent})` }} />
        </div>
        <p style={{ fontSize: 11, letterSpacing: "0.7em", textTransform: "uppercase", color: c.accent, fontWeight: 700, marginBottom: 14 }}>{c.label}</p>
        {name && <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(26px,8vw,50px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1.1, marginBottom: 10 }}>{name}</h1>}
        {result.ticket && (
          <div style={{ background: `${c.accent}0d`, border: `1px solid ${c.accent}2a`, padding: "12px 24px", margin: "6px 0 20px", maxWidth: 320 }}>
            <p style={{ fontSize: 10, letterSpacing: "0.35em", textTransform: "uppercase", color: c.accent, margin: "0 0 4px" }}>{result.ticket.eventName}</p>
            <p style={{ fontSize: 14, color: "#f5f0e8", margin: 0 }}>{result.ticket.tier} · {result.ticket.quantity} ticket{result.ticket.quantity !== 1 ? "s" : ""}</p>
          </div>
        )}
        {result.status === "used"    && <p style={dim()}>This ticket has already been scanned.</p>}
        {result.status === "invalid" && <p style={dim()}>No matching ticket found.</p>}
        <p style={{ fontSize: 10, color: "rgba(255,255,255,0.12)", marginTop: 24, letterSpacing: "0.2em" }}>Tap to dismiss</p>
        <Styles />
      </div>
    );
  }

  /* Error */
  if (screen === "error") return (
    <div style={fullPage("#0a061a")}>
      <p style={label("#f87171")}>V Powered Brands · Staff Portal</p>
      <h1 style={heading(28)}>Camera Unavailable</h1>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.8, marginBottom: 28, maxWidth: 300 }}>{errMsg}</p>
      <button onClick={startScan} data-testid="btn-scan-again"
        style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "16px 40px", background: "rgba(255,78,205,0.08)", border: "1px solid rgba(255,78,205,0.45)", color: "#ff4ecd", fontSize: 11, fontWeight: 600, letterSpacing: "0.45em", textTransform: "uppercase", cursor: "pointer", marginBottom: 16 }}>
        <ScanLine size={14} /> Scan Again
      </button>
      <button onClick={() => { setShowManual(true); setScreen("idle"); }} style={ghostBtn}>
        <Keyboard size={10} /> Enter token manually
      </button>
      <Styles />
    </div>
  );

  /* Scanning */
  if (screen === "scanning") return (
    <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 100 }}>
      {/* html5-qrcode renders its video inside this div */}
      <div id={QR_ID} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />

      {/* Top bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "max(env(safe-area-inset-top),16px) 20px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "linear-gradient(to bottom,rgba(0,0,0,0.7),transparent)", zIndex: 10 }}>
        <div>
          <p style={{ fontSize: 9, letterSpacing: "0.48em", textTransform: "uppercase", color: "#ff4ecd", margin: "0 0 2px" }}>V Powered Brands</p>
          <p style={{ fontSize: 13, color: "#f5f0e8", margin: 0, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>Ticket Validation</p>
        </div>
        <button onClick={async () => { await stopScanner(); setScreen("idle"); }}
          style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18 }}>
          ×
        </button>
      </div>

      {/* Scan box corners + line */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 5 }}>
        <div style={{ width: 300, height: 300, boxShadow: "0 0 0 9999px rgba(0,0,0,0.52)", borderRadius: 4, position: "relative" }}>
          {([["top","left"],["top","right"],["bottom","left"],["bottom","right"]] as const).map(([v,h]) => (
            <div key={v+h} style={{ position:"absolute", [v]:-2, [h]:-2, width:32, height:32,
              [`border${v[0].toUpperCase()+v.slice(1)}`]:"3px solid #4ade80",
              [`border${h[0].toUpperCase()+h.slice(1)}`]:"3px solid #4ade80",
              borderRadius: v==="top"&&h==="left"?"3px 0 0 0":v==="top"&&h==="right"?"0 3px 0 0":v==="bottom"&&h==="left"?"0 0 0 3px":"0 0 3px 0",
            }} />
          ))}
          <div style={{ position:"absolute", left:4, right:4, height:2, background:"linear-gradient(90deg,transparent,#4ade80,transparent)", boxShadow:"0 0 12px 2px #4ade80", animation:"scanLine 1.8s ease-in-out infinite" }} />
        </div>
      </div>

      {/* Bottom hint */}
      <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"16px 24px max(env(safe-area-inset-bottom),32px)", background:"linear-gradient(to top,rgba(0,0,0,0.65),transparent)", textAlign:"center", zIndex:10 }}>
        <p style={{ fontSize:11, color:"rgba(255,255,255,0.38)", letterSpacing:"0.28em", textTransform:"uppercase", margin:0 }}>
          Hold QR code inside the frame
        </p>
      </div>

      <Styles />
    </div>
  );

  /* Idle */
  return (
    <div style={fullPage("#0a061a")}>
      <div style={iconCircle("#ff4ecd")}><ShieldCheck size={22} color="#ff4ecd" /></div>
      <p style={label("#ff4ecd")}>V Powered Brands · Staff Portal</p>
      <h1 style={heading(34)}>Ticket Validation</h1>
      <p style={sub()}>Scan a guest QR code to validate their entry.</p>

      {/* Manual input (hidden by default) */}
      {showManual && (
        <div style={{ width:"100%", maxWidth:340, marginBottom:24 }}>
          <input type="text" value={manualToken} placeholder="VPB-POWERED--XXXXXXXX"
            data-testid="input-token" autoFocus
            onChange={e => setManualToken(e.target.value.toUpperCase())}
            onKeyDown={e => { if (e.key === "Enter" && manualToken.trim()) { validate(manualToken.trim(), pin); setManualToken(""); setShowManual(false); } }}
            style={{ width:"100%", padding:"14px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,78,205,0.3)", color:"#f5f0e8", fontSize:13, fontFamily:"monospace", letterSpacing:"0.07em", marginBottom:10, outline:"none", boxSizing:"border-box" }}
          />
          <button onClick={() => { if (manualToken.trim()) { validate(manualToken.trim(), pin); setManualToken(""); setShowManual(false); } }}
            data-testid="btn-validate-manual" style={primaryBtn}>
            Validate Ticket
          </button>
        </div>
      )}

      {/* Primary scan button */}
      <button onClick={startScan} data-testid="btn-scan"
        style={{ display:"inline-flex", alignItems:"center", gap:12, padding:"20px 52px", background:"rgba(255,78,205,0.08)", border:"1px solid rgba(255,78,205,0.5)", color:"#ff4ecd", fontSize:11, fontWeight:700, letterSpacing:"0.5em", textTransform:"uppercase", cursor:"pointer", marginBottom:20 }}>
        <ScanLine size={16} /> Scan Ticket
      </button>

      {/* Manual toggle */}
      <button onClick={() => setShowManual(m => !m)} style={ghostBtn}>
        <Keyboard size={10} /> {showManual ? "Hide manual entry" : "Enter token manually"}
      </button>

      {/* Change PIN */}
      <button onClick={() => { clearPin(); setPin(""); setPinInput(""); setScreen("pin"); }}
        style={{ background:"transparent", border:"none", color:"rgba(255,255,255,0.08)", fontSize:10, letterSpacing:"0.25em", textTransform:"uppercase", cursor:"pointer", marginTop:32 }}>
        Change PIN
      </button>
      <Styles />
    </div>
  );
}

/* ── Styles ─────────────────────────────────────────── */
function fullPage(bg: string): React.CSSProperties {
  return { minHeight:"100vh", background:bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"40px 24px", textAlign:"center" };
}
function iconCircle(c: string): React.CSSProperties {
  return { width:52, height:52, borderRadius:"50%", background:`${c}18`, border:`1px solid ${c}40`, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:22 };
}
function label(c: string): React.CSSProperties {
  return { fontSize:9, letterSpacing:"0.5em", textTransform:"uppercase", color:c, marginBottom:12 };
}
function heading(size: number): React.CSSProperties {
  return { fontFamily:"Cormorant Garamond, serif", fontSize:`clamp(${Math.round(size*.65)}px,5vw,${size}px)`, fontWeight:300, color:"#f5f0e8", marginBottom:8 };
}
function sub(): React.CSSProperties {
  return { fontSize:12, color:"rgba(255,255,255,0.28)", lineHeight:1.7, marginBottom:28, maxWidth:300 };
}
function dim(): React.CSSProperties {
  return { fontSize:13, color:"rgba(255,255,255,0.25)", marginBottom:16, lineHeight:1.7 };
}
function pinField(err: boolean): React.CSSProperties {
  return { width:"100%", padding:"16px 12px", background:"rgba(255,255,255,0.05)", border:`1px solid ${err?"rgba(248,113,113,0.5)":"rgba(255,78,205,0.3)"}`, color:"#f5f0e8", fontSize:22, letterSpacing:"0.4em", textAlign:"center", outline:"none", boxSizing:"border-box", marginBottom:10 };
}
const primaryBtn: React.CSSProperties = {
  width:"100%", padding:"14px", background:"linear-gradient(135deg,#ff4ecd,#d066ff)", border:"none", color:"#fff", fontSize:11, fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", cursor:"pointer",
};
const ghostBtn: React.CSSProperties = {
  display:"inline-flex", alignItems:"center", gap:6, background:"transparent", border:"none", color:"rgba(255,255,255,0.18)", fontSize:10, letterSpacing:"0.3em", textTransform:"uppercase", cursor:"pointer", padding:"6px 0",
};

/* ── Keyframes + html5-qrcode chrome suppression ─────── */
function Styles() {
  return (
    <style>{`
      @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
      @keyframes popIn   { from{transform:scale(0.5);opacity:0} to{transform:scale(1);opacity:1} }
      @keyframes pulse   { 0%,100%{opacity:.4} 50%{opacity:1} }
      @keyframes scanLine {
        0%   { top:0;   opacity:0 }
        6%   { opacity:1 }
        94%  { opacity:1 }
        100% { top:296px; opacity:0 }
      }
      /* Hide html5-qrcode's own UI — keep only the video */
      #${QR_ID} > *:not(video) { display:none !important }
      #${QR_ID} video {
        display:block !important; position:absolute !important; inset:0 !important;
        width:100% !important; height:100% !important; object-fit:cover !important;
      }
    `}</style>
  );
}
