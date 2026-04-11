import { useState, useRef, useEffect, useCallback } from "react";
import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, ScanLine, Keyboard } from "lucide-react";

/* ─── Types ────────────────────────────────────────── */
type Screen = "pin" | "idle" | "scanning" | "result" | "error" | "permission";
type Status  = "valid" | "used" | "invalid";

interface Result {
  status: Status;
  attendee?: { firstName: string | null; lastName: string | null; email: string };
  ticket?:   { tier: string; quantity: number; eventName: string };
}

const STATUS_CFG = {
  valid:   { bg: "#041610", color: "#4ade80", label: "ACCESS GRANTED",    Icon: CheckCircle2  },
  used:    { bg: "#1a0e04", color: "#fb923c", label: "ALREADY USED",      Icon: AlertTriangle },
  expired: { bg: "#14100a", color: "#fbbf24", label: "TICKET EXPIRED",    Icon: AlertTriangle },
  invalid: { bg: "#180404", color: "#f87171", label: "INVALID TICKET",    Icon: XCircle       },
};

const QR_ID = "vpb-qr";

/* ─── PIN helpers ──────────────────────────────────── */
const getPin = () => { try { return sessionStorage.getItem("vpb_pin") ?? ""; } catch { return ""; } };
const setStoredPin = (v: string) => { try { sessionStorage.setItem("vpb_pin", v); } catch {} };
const removePin = () => { try { sessionStorage.removeItem("vpb_pin"); } catch {} };

/* ─── Beep ─────────────────────────────────────────── */
function beep(ok: boolean) {
  try {
    const C = window.AudioContext || (window as any).webkitAudioContext;
    if (!C) return;
    const ctx = new C(), o = ctx.createOscillator(), g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination); o.type = "sine";
    o.frequency.setValueAtTime(ok ? 1400 : 440, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(ok ? 900 : 220, ctx.currentTime + 0.2);
    g.gain.setValueAtTime(0.3, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    o.start(); o.stop(ctx.currentTime + 0.3);
    setTimeout(() => ctx.close(), 800);
  } catch {}
}

/* ═══════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════ */
export default function ValidateTicket() {
  const [screen, setScreen]     = useState<Screen>(() => getPin() ? "idle" : "pin");
  const [pin, setPin]           = useState(getPin);
  const [pinInput, setPinInput] = useState("");
  const [pinErr, setPinErr]     = useState("");
  const [result, setResult]     = useState<Result | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [manualTok, setManualTok]   = useState("");

  const scanner  = useRef<any>(null);   /* Html5Qrcode instance */
  const scanned  = useRef(false);       /* double-scan guard    */
  const autoBack = useRef<any>(null);

  /* ─── Stop scanner + force-release camera track ─── */
  const stopScanner = useCallback(async () => {
    try {
      if (scanner.current) {
        const s = scanner.current; scanner.current = null;
        try { await s.stop();  } catch {}
        try { await s.clear(); } catch {}
      }
    } catch {}
    /* Force-stop the MediaStream so iOS releases the hardware */
    try {
      const vid = document.getElementById(QR_ID)?.querySelector("video") as HTMLVideoElement | null;
      if (vid?.srcObject) {
        (vid.srcObject as MediaStream).getTracks().forEach(t => t.stop());
        vid.srcObject = null;
      }
    } catch {}
    /* Wipe DOM so next Html5Qrcode(id) won't throw "already occupied" */
    try { const el = document.getElementById(QR_ID); if (el) el.innerHTML = ""; } catch {}
  }, []);

  useEffect(() => () => {
    stopScanner();
    if (autoBack.current) clearTimeout(autoBack.current);
  }, [stopScanner]);

  /* ─── Validate token ──────────────────────────────── */
  const validate = useCallback(async (token: string, staffPin: string) => {
    try {
      const res = await fetch("/api/tickets/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-staff-pin": staffPin },
        credentials: "include",
        body: JSON.stringify({ token }),
      });
      if (res.status === 401) {
        removePin(); setPin(""); setScreen("pin"); setPinErr("PIN incorrect. Re-enter.");
        return;
      }
      const data: Result = await res.json();
      beep(data.status === "valid");
      try { navigator.vibrate?.(data.status === "valid" ? [60, 30, 60] : [300]); } catch {}
      setResult(data);
      setScreen("result");
      autoBack.current = setTimeout(() => { setResult(null); setScreen("idle"); }, 2000);
    } catch {
      beep(false);
      setResult({ status: "invalid" });
      setScreen("result");
      autoBack.current = setTimeout(() => { setResult(null); setScreen("idle"); }, 2000);
    }
  }, []);

  /* ─── Request camera permission explicitly (iOS requires this) ── */
  const requestCameraPermission = useCallback(async (): Promise<boolean> => {
    if (!navigator.mediaDevices?.getUserMedia) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      stream.getTracks().forEach(t => t.stop()); /* release immediately */
      return true;
    } catch (err: any) {
      /* NotAllowedError = user denied; NotFoundError = no camera */
      return false;
    }
  }, []);

  /* ─── Start scanner ───────────────────────────────── */
  const startScan = useCallback(async () => {
    if (scanner.current) return;   /* only ONE instance */
    scanned.current = false;

    /* Step 1: check / request permission */
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      setScreen("permission");
      return;
    }

    setScreen("scanning");
    await stopScanner();
    await new Promise<void>(r => setTimeout(r, 400));   /* iOS camera release */

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      scanner.current = new Html5Qrcode(QR_ID, { verbose: false });

      await scanner.current.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 250 },
        async (decoded: string) => {
          if (scanned.current) return;   /* no double scan */
          scanned.current = true;
          await stopScanner();
          const token = (() => {
            try { const u = new URL(decoded); const t = u.searchParams.get("token"); if (t) return t; } catch {}
            return decoded.trim();
          })();
          await validate(token, getPin());
        },
        () => {},   /* per-frame error — ignore */
      );
    } catch {
      await stopScanner();
      setScreen("error");
    }
  }, [validate, stopScanner, requestCameraPermission]);

  /* ─── PIN submit ──────────────────────────────────── */
  const submitPin = () => {
    const p = pinInput.trim();
    if (!p) { setPinErr("Please enter your staff PIN."); return; }
    setStoredPin(p); setPin(p); setPinInput(""); setPinErr(""); setScreen("idle");
  };

  /* ═══════════════ RENDER ══════════════════════════ */

  /* PIN */
  if (screen === "pin") return (
    <div style={page("#0a061a")}>
      <div style={circle("#ff4ecd")}><ShieldCheck size={22} color="#ff4ecd" /></div>
      <p style={eyebrow("#ff4ecd")}>V Powered Brands · Staff Portal</p>
      <h1 style={serif(32)}>Staff Authentication</h1>
      <p style={body()}>Enter your staff PIN to access ticket validation.</p>
      <div style={{ width: "100%", maxWidth: 280, marginTop: 8 }}>
        <input type="password" value={pinInput} placeholder="••••••" autoFocus
          data-testid="input-pin-gate"
          style={pinStyle(!!pinErr)}
          onChange={e => { setPinInput(e.target.value); setPinErr(""); }}
          onKeyDown={e => e.key === "Enter" && submitPin()}
        />
        {pinErr && <p style={{ fontSize: 12, color: "#f87171", marginBottom: 8 }}>{pinErr}</p>}
        <button onClick={submitPin} data-testid="btn-pin-submit" style={primaryBtn}>Unlock Scanner</button>
      </div>
      <CSS />
    </div>
  );

  /* Result */
  if (screen === "result" && result) {
    const cfg  = STATUS_CFG[result.status] ?? STATUS_CFG.invalid;
    const name = result.attendee
      ? (`${result.attendee.firstName ?? ""} ${result.attendee.lastName ?? ""}`).trim() || result.attendee.email
      : null;
    return (
      <div style={{ ...page(cfg.bg), animation: "fadeIn .15s ease-out" }}
        onClick={() => { if (autoBack.current) clearTimeout(autoBack.current); setResult(null); setScreen("idle"); }}>
        <div style={{ width: 120, height: 120, borderRadius: "50%", background: `${cfg.color}15`, border: `2px solid ${cfg.color}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24, animation: "popIn .2s ease-out" }}>
          <cfg.Icon size={58} color={cfg.color} style={{ filter: `drop-shadow(0 0 18px ${cfg.color})` }} />
        </div>
        <p style={{ fontSize: 11, letterSpacing: "0.7em", textTransform: "uppercase", color: cfg.color, fontWeight: 700, marginBottom: 14 }}>{cfg.label}</p>
        {name && <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(26px,8vw,50px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1.1, marginBottom: 10 }}>{name}</h1>}
        {result.ticket && (
          <div style={{ background: `${cfg.color}0d`, border: `1px solid ${cfg.color}28`, padding: "12px 24px", margin: "6px 0 18px", maxWidth: 300 }}>
            <p style={{ fontSize: 10, letterSpacing: "0.35em", textTransform: "uppercase", color: cfg.color, margin: "0 0 4px" }}>{result.ticket.eventName}</p>
            <p style={{ fontSize: 14, color: "#f5f0e8", margin: 0 }}>{result.ticket.tier} · {result.ticket.quantity} ticket{result.ticket.quantity !== 1 ? "s" : ""}</p>
          </div>
        )}
        {result.status === "used"    && <p style={muted()}>This ticket has already been scanned.</p>}
        {result.status === "invalid" && <p style={muted()}>No matching ticket found.</p>}
        <p style={{ fontSize: 10, color: "rgba(255,255,255,0.1)", marginTop: 20, letterSpacing: "0.2em" }}>Tap to dismiss</p>
        <CSS />
      </div>
    );
  }

  /* Permission denied */
  if (screen === "permission") return (
    <div style={page("#0a061a")}>
      <div style={{ width: 60, height: 60, borderRadius: "50%", background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.35)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24, fontSize: 26 }}>📷</div>
      <p style={eyebrow("#fbbf24")}>Accès caméra requis</p>
      <h1 style={serif(26)}>Autoriser la caméra</h1>

      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", padding: "20px 24px", maxWidth: 320, textAlign: "left", marginBottom: 28, lineHeight: 1.9 }}>
        <p style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "#fbbf24", margin: "0 0 12px" }}>Sur iPhone / Safari</p>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", margin: "0 0 6px" }}>1. Ouvre <strong style={{ color: "#f5f0e8" }}>Réglages</strong> de l'iPhone</p>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", margin: "0 0 6px" }}>2. Appuie sur <strong style={{ color: "#f5f0e8" }}>Safari</strong> → <strong style={{ color: "#f5f0e8" }}>Caméra</strong></p>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", margin: "0 0 6px" }}>3. Sélectionne <strong style={{ color: "#f5f0e8" }}>Autoriser</strong></p>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", margin: 0 }}>4. Reviens ici et clique <strong style={{ color: "#f5f0e8" }}>Réessayer</strong></p>
      </div>

      <button onClick={startScan} data-testid="btn-scan-again"
        style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "16px 40px", background: "rgba(255,78,205,0.08)", border: "1px solid rgba(255,78,205,0.45)", color: "#ff4ecd", fontSize: 11, fontWeight: 600, letterSpacing: "0.45em", textTransform: "uppercase", cursor: "pointer", marginBottom: 20 }}>
        <ScanLine size={14} /> Réessayer
      </button>

      <p style={{ fontSize: 10, color: "rgba(255,255,255,0.15)", marginBottom: 16 }}>— ou —</p>
      <button onClick={() => { setShowManual(true); setScreen("idle"); }}
        style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", cursor: "pointer", padding: "10px 24px" }}>
        <Keyboard size={11} /> Entrer le token manuellement
      </button>
      <CSS />
    </div>
  );

  /* Error (hardware/other) */
  if (screen === "error") return (
    <div style={page("#0a061a")}>
      <p style={eyebrow("#f87171")}>V Powered Brands</p>
      <h1 style={serif(28)}>Caméra indisponible</h1>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.8, marginBottom: 28, maxWidth: 280 }}>
        Impossible d'accéder à la caméra. Utilise l'entrée manuelle ou réessaie.
      </p>
      <button onClick={startScan} data-testid="btn-scan-again"
        style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "16px 40px", background: "rgba(255,78,205,0.08)", border: "1px solid rgba(255,78,205,0.45)", color: "#ff4ecd", fontSize: 11, fontWeight: 600, letterSpacing: "0.45em", textTransform: "uppercase", cursor: "pointer", marginBottom: 20 }}>
        <ScanLine size={14} /> Réessayer
      </button>
      <button onClick={() => { setShowManual(true); setScreen("idle"); }}
        style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", cursor: "pointer", padding: "10px 24px" }}>
        <Keyboard size={11} /> Entrer le token manuellement
      </button>
      <CSS />
    </div>
  );

  /* Scanning */
  if (screen === "scanning") return (
    <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 100 }}>
      {/* html5-qrcode injects video here */}
      <div id={QR_ID} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />

      {/* Scan box overlay */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 5 }}>
        <div style={{ width: 250, height: 250, boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)", borderRadius: 4, position: "relative" }}>
          {(["top","bottom"] as const).flatMap(v => (["left","right"] as const).map(h => (
            <div key={v+h} style={{ position: "absolute", [v]: -2, [h]: -2, width: 30, height: 30,
              [`border${v[0].toUpperCase()+v.slice(1)}`]: "3px solid #4ade80",
              [`border${h[0].toUpperCase()+h.slice(1)}`]: "3px solid #4ade80",
              borderRadius: v==="top"&&h==="left"?"3px 0 0 0":v==="top"?"0 3px 0 0":h==="left"?"0 0 0 3px":"0 0 3px 0",
            }} />
          )))}
          <div style={{ position: "absolute", left: 4, right: 4, height: 2, background: "linear-gradient(90deg,transparent,#4ade80,transparent)", boxShadow: "0 0 10px 2px #4ade80", animation: "scan 1.8s ease-in-out infinite" }} />
        </div>
      </div>

      {/* Top bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "max(env(safe-area-inset-top),16px) 20px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "linear-gradient(to bottom,rgba(0,0,0,0.7),transparent)", zIndex: 10 }}>
        <div>
          <p style={{ fontSize: 9, letterSpacing: "0.48em", textTransform: "uppercase", color: "#ff4ecd", margin: "0 0 2px" }}>V Powered Brands</p>
          <p style={{ fontSize: 13, color: "#f5f0e8", margin: 0, fontFamily: "Cormorant Garamond, serif", fontWeight: 300 }}>Ticket Validation</p>
        </div>
        <button onClick={async () => { await stopScanner(); setScreen("idle"); }}
          style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)", color: "#fff", cursor: "pointer", fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
          ×
        </button>
      </div>

      {/* Bottom hint */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 24px max(env(safe-area-inset-bottom),32px)", background: "linear-gradient(to top,rgba(0,0,0,0.65),transparent)", textAlign: "center", zIndex: 10 }}>
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.38)", letterSpacing: "0.28em", textTransform: "uppercase", margin: 0 }}>Hold QR code inside the frame</p>
      </div>
      <CSS />
    </div>
  );

  /* Idle */
  return (
    <div style={page("#0a061a")}>
      <div style={circle("#ff4ecd")}><ShieldCheck size={22} color="#ff4ecd" /></div>
      <p style={eyebrow("#ff4ecd")}>V Powered Brands · Staff Portal</p>
      <h1 style={serif(32)}>Ticket Validation</h1>
      <p style={body()}>{showManual ? "Enter the ticket token manually." : "Scan a guest QR code to validate entry."}</p>

      {showManual && (
        <div style={{ width: "100%", maxWidth: 320, marginBottom: 24 }}>
          <input type="text" value={manualTok} placeholder="VPB-POWERED--XXXXXXXX"
            data-testid="input-token" autoFocus
            onChange={e => setManualTok(e.target.value.toUpperCase())}
            onKeyDown={e => { if (e.key === "Enter" && manualTok.trim()) { validate(manualTok.trim(), pin); setManualTok(""); setShowManual(false); } }}
            style={{ width: "100%", padding: 14, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,78,205,0.3)", color: "#f5f0e8", fontSize: 13, fontFamily: "monospace", letterSpacing: "0.07em", marginBottom: 10, outline: "none", boxSizing: "border-box" }}
          />
          <button onClick={() => { if (manualTok.trim()) { validate(manualTok.trim(), pin); setManualTok(""); setShowManual(false); } }}
            data-testid="btn-validate-manual" style={primaryBtn}>Validate Ticket</button>
        </div>
      )}

      <button onClick={startScan} data-testid="btn-scan"
        style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "20px 52px", background: "rgba(255,78,205,0.08)", border: "1px solid rgba(255,78,205,0.5)", color: "#ff4ecd", fontSize: 11, fontWeight: 700, letterSpacing: "0.5em", textTransform: "uppercase", cursor: "pointer", marginBottom: 20 }}>
        <ScanLine size={16} /> Scan Ticket
      </button>

      <button onClick={() => setShowManual(s => !s)}
        style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: "rgba(255,255,255,0.18)", fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase", cursor: "pointer", padding: "6px 0", marginBottom: 4 }}>
        <Keyboard size={10} /> {showManual ? "Hide manual entry" : "Enter token manually"}
      </button>

      <button onClick={() => { removePin(); setPin(""); setPinInput(""); setScreen("pin"); }}
        style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.08)", fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", cursor: "pointer", marginTop: 32 }}>
        Change PIN
      </button>
      <CSS />
    </div>
  );
}

/* ─── Style helpers ────────────────────────────────── */
const page    = (bg: string): React.CSSProperties => ({ minHeight: "100vh", background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" });
const circle  = (c: string):  React.CSSProperties => ({ width: 52, height: 52, borderRadius: "50%", background: `${c}18`, border: `1px solid ${c}40`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 22 });
const eyebrow = (c: string):  React.CSSProperties => ({ fontSize: 9, letterSpacing: "0.5em", textTransform: "uppercase", color: c, marginBottom: 12 });
const serif   = (s: number):  React.CSSProperties => ({ fontFamily: "Cormorant Garamond, serif", fontSize: `clamp(${Math.round(s*.65)}px,5vw,${s}px)`, fontWeight: 300, color: "#f5f0e8", marginBottom: 8 });
const body    = ():           React.CSSProperties => ({ fontSize: 12, color: "rgba(255,255,255,0.28)", lineHeight: 1.7, marginBottom: 28, maxWidth: 300 });
const muted   = ():           React.CSSProperties => ({ fontSize: 13, color: "rgba(255,255,255,0.25)", marginBottom: 16, lineHeight: 1.7 });
const pinStyle = (err: boolean): React.CSSProperties => ({ width: "100%", padding: "16px 12px", background: "rgba(255,255,255,0.05)", border: `1px solid ${err ? "rgba(248,113,113,0.5)" : "rgba(255,78,205,0.3)"}`, color: "#f5f0e8", fontSize: 22, letterSpacing: "0.4em", textAlign: "center", outline: "none", boxSizing: "border-box", marginBottom: 10 });
const primaryBtn: React.CSSProperties = { width: "100%", padding: "14px", background: "linear-gradient(135deg,#ff4ecd,#d066ff)", border: "none", color: "#fff", fontSize: 11, fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer" };

/* ─── Keyframes + html5-qrcode chrome removal ──────── */
function CSS() {
  return (
    <style>{`
      @keyframes fadeIn { from{opacity:0} to{opacity:1} }
      @keyframes popIn  { from{transform:scale(.5);opacity:0} to{transform:scale(1);opacity:1} }
      @keyframes scan   {
        0%  { top:0;     opacity:0 }
        6%  { opacity:1 }
        94% { opacity:1 }
        100%{ top:246px; opacity:0 }
      }
      #${QR_ID} > *:not(video) { display:none !important }
      #${QR_ID} video {
        display:block !important; position:absolute !important; inset:0 !important;
        width:100% !important; height:100% !important; object-fit:cover !important;
      }
    `}</style>
  );
}
