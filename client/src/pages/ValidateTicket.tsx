import { useState, useEffect, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, XCircle, AlertTriangle, Loader2, LogIn, ScanLine, Keyboard } from "lucide-react";

type Phase = "idle" | "starting" | "scanning" | "detected" | "verifying" | "result" | "checked-in" | "cam-error" | "manual";
type VerifyStatus = "valid" | "used" | "invalid";

interface VerifyResult {
  status: VerifyStatus;
  message: string;
  ticket?: { id: string; tier: string; quantity: number; eventName: string };
  attendee?: { firstName: string | null; lastName: string | null; email: string };
}

/* ── Helpers ──────────────────────────────────────── */
function extractToken(raw: string): string {
  try {
    const url = new URL(raw);
    const t = url.searchParams.get("token");
    if (t) return t;
  } catch {}
  return raw.trim();
}

function urlToken(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("token");
}

/* Beep using Web Audio API */
function beep() {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx  = new Ctx();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(1400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.18);
    setTimeout(() => ctx.close(), 400);
  } catch {}
}

/* Vibrate (mobile) */
function vibrate() {
  try { navigator.vibrate?.([80, 40, 60]); } catch {}
}

/* ── Staff PIN (sessionStorage) ───────────────────── */
function useStaffPIN() {
  const [pin, setPin] = useState<string | null>(() => {
    try { return sessionStorage.getItem("vpb_staff_pin"); } catch { return null; }
  });
  const save  = (v: string) => { try { sessionStorage.setItem("vpb_staff_pin", v); } catch {} setPin(v); };
  const clear = ()          => { try { sessionStorage.removeItem("vpb_staff_pin"); } catch {} setPin(null); };
  return { pin, save, clear };
}

/* ── Status config ────────────────────────────────── */
const CFG: Record<VerifyStatus, { bg: string; border: string; icon: any; color: string; label: string }> = {
  valid:   { bg: "#0d2b1b", border: "rgba(74,222,128,0.35)",  icon: CheckCircle2,  color: "#4ade80", label: "VALID — ADMIT"   },
  used:    { bg: "#2b1a06", border: "rgba(251,146,60,0.35)",  icon: AlertTriangle, color: "#fb923c", label: "ALREADY USED"   },
  invalid: { bg: "#2b0d0d", border: "rgba(248,113,113,0.35)", icon: XCircle,       color: "#f87171", label: "INVALID TICKET" },
};

/* ════════════════════════════════════════════════════
   MAIN PAGE — single state machine, no sub-components
   ════════════════════════════════════════════════════ */
export default function ValidateTicket() {
  const [phase, setPhase]       = useState<Phase>(() => urlToken() ? "verifying" : "idle");
  const [token, setToken]       = useState<string | null>(urlToken);
  const [result, setResult]     = useState<VerifyResult | null>(null);
  const [camError, setCamError] = useState("");
  const [manualVal, setManualVal] = useState("");
  const [checkedName, setName]  = useState("");
  const [showPin, setShowPin]   = useState(false);
  const [pinVal, setPinVal]     = useState("");
  const [pinErr, setPinErr]     = useState("");

  /* Scanner refs — immune to React re-renders */
  const qrRef       = useRef<any>(null);
  const running     = useRef(false);
  const didScan     = useRef(false);
  const pinInputRef = useRef<HTMLInputElement>(null);

  const { pin, save: savePin, clear: clearPin } = useStaffPIN();

  /* ── Verify ticket ──────────────────────────────── */
  const verify = useCallback(async (tk: string) => {
    setPhase("verifying");
    setToken(tk);
    try {
      const res  = await fetch(`/api/tickets/verify/${encodeURIComponent(tk)}`);
      const data: VerifyResult = res.status === 404
        ? { status: "invalid", message: "Ticket not found" }
        : await res.json();
      setResult(data);
      setPhase("result");
    } catch {
      setResult({ status: "invalid", message: "Network error" });
      setPhase("result");
    }
  }, []);

  /* Auto-verify URL token on mount */
  useEffect(() => {
    const t = urlToken();
    if (t) verify(t);
  }, []); // eslint-disable-line

  /* ── Destroy scanner instance fully ─────────────── */
  const destroyScanner = useCallback(async () => {
    running.current = false;
    const inst = qrRef.current;
    qrRef.current = null;
    if (!inst) return;
    try { await inst.stop(); }  catch {}
    try { inst.clear(); }       catch {}   // clear() removes injected video/canvas from div
  }, []);

  /* ── Stop camera (user-initiated) ───────────────── */
  const stopCamera = useCallback(async () => {
    await destroyScanner();
    setPhase(p => (p === "scanning" || p === "detected" || p === "starting") ? "idle" : p);
  }, [destroyScanner]);

  /* ── Start camera ───────────────────────────────── */
  const startCamera = useCallback(async () => {
    if (running.current) return;          // guard: only one instance at a time
    setCamError("");
    didScan.current = false;
    setPhase("starting");

    /* Teardown any leftover instance before creating a new one */
    await destroyScanner();

    /* 300 ms breathing room — iOS Safari needs a tick after user gesture */
    await new Promise(r => setTimeout(r, 300));

    try {
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");

      const qr = new Html5Qrcode("vpb-qr-reader", {
        verbose: false,
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE], // QR only — 3× faster
      } as any);

      qrRef.current   = qr;
      running.current = true;
      setPhase("scanning");

      /* ── Two-tier camera start for maximum compatibility ──
         Tier 1: environment (back) camera — preferred for scanning
         Tier 2: any camera — fallback if back camera is locked/busy    */
      const scanConfig = {
        fps: 15,
        qrbox:       { width: 250, height: 250 },
        aspectRatio: 1.0,
        disableFlip: false,
      };

      const onSuccess = (decoded: string) => {
        if (didScan.current || !running.current) return;
        didScan.current = true;
        beep();
        vibrate();
        setPhase("detected");
        const tk = extractToken(decoded);
        /* 500 ms flash window, then stop + verify */
        setTimeout(() => destroyScanner().finally(() => verify(tk)), 500);
      };

      try {
        /* Tier 1 — back camera (simple facingMode, no advanced constraints) */
        await qr.start({ facingMode: "environment" }, scanConfig, onSuccess, () => {});
      } catch (tier1err: any) {
        const t1 = (tier1err?.name || tier1err?.message || String(tier1err)).toLowerCase();
        /* If constraint-related or overconstrained, retry with no facing preference */
        if (t1.includes("constraint") || t1.includes("overconstr") || t1.includes("notsupported")) {
          await qr.start({ facingMode: "user" }, scanConfig, onSuccess, () => {});
        } else {
          throw tier1err;   // propagate real errors (permission, device busy, etc.)
        }
      }
    } catch (err: any) {
      running.current = false;
      try { qrRef.current?.clear(); } catch {}
      qrRef.current = null;

      /* iOS Safari: err.name is always set; err.message may be empty */
      const name = (err?.name  || "").toLowerCase();
      const msg  = (err?.message || err?.toString() || "").toLowerCase();
      const full = name + " " + msg;

      if (full.includes("notallowed") || full.includes("permission") || full.includes("denied")) {
        setCamError("Camera access denied. In your browser settings, allow camera access for this site, then tap Scan again.");
      } else if (full.includes("notfound") || full.includes("no device") || full.includes("no camera")) {
        setCamError("No camera found on this device.");
      } else if (full.includes("notreadable") || full.includes("trackstart") || full.includes("could not start")) {
        setCamError("Camera is in use by another app. Close other camera apps and try again.");
      } else if (full.includes("https") || full.includes("secure") || full.includes("insecure")) {
        setCamError("Camera requires HTTPS. Use the published app URL — or enter the token manually below.");
      } else if (full.includes("play") || full.includes("interrupted") || full.includes("abort")) {
        /* Safari autoplay race — silent retry on next tap */
        setPhase("idle"); return;
      } else {
        /* Catch-all: show name + message so the exact error is visible */
        setCamError(`Camera unavailable${err?.name ? ` (${err.name})` : ""}. Try again or enter the token manually.`);
      }
      setPhase("cam-error");
    }
  }, [destroyScanner, verify]);

  /* Cleanup on unmount */
  useEffect(() => () => { destroyScanner(); }, [destroyScanner]);

  /* ── Check-in mutation ──────────────────────────── */
  const checkin = useMutation({
    mutationFn: async (staffPin: string) => {
      const res = await fetch(`/api/tickets/checkin/${encodeURIComponent(token!)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-staff-pin": staffPin },
        credentials: "include",
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Failed"); }
      return res.json();
    },
    onSuccess: (data) => {
      const name = `${data.attendee?.firstName || ""} ${data.attendee?.lastName || ""}`.trim() || "Guest";
      setName(name);
      setPhase("checked-in");
      setTimeout(reset, 4000);
    },
    onError: (err: Error) => {
      if (err.message.toLowerCase().includes("unauthorized") || err.message.toLowerCase().includes("pin")) {
        clearPin(); setPinErr("Wrong PIN — try again."); setPinVal("");
        setTimeout(() => pinInputRef.current?.focus(), 80);
      } else { setPinErr(err.message); }
    },
  });

  const handleCheckin = () => {
    if (pin) { checkin.mutate(pin); }
    else { setShowPin(true); setTimeout(() => pinInputRef.current?.focus(), 80); }
  };
  const submitPin = () => {
    if (!pinVal.trim()) return;
    savePin(pinVal.trim());
    checkin.mutate(pinVal.trim());
  };

  /* ── Reset to idle scanner ──────────────────────── */
  const reset = useCallback(() => {
    setPhase("idle");
    setToken(null);
    setResult(null);
    setShowPin(false);
    setPinVal("");
    setPinErr("");
    setManualVal("");
    if (typeof window !== "undefined") window.history.replaceState({}, "", "/validate");
  }, []);

  /* ═══════════════════ RENDER ════════════════════ */

  /* ── Checked-in flash ── */
  if (phase === "checked-in") {
    return (
      <div style={{ minHeight: "100vh", background: "#052a14", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "40px 24px" }}>
        <div style={{ width: 120, height: 120, borderRadius: "50%", background: "rgba(74,222,128,0.15)", border: "2px solid #4ade80", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28 }}>
          <CheckCircle2 size={60} color="#4ade80" />
        </div>
        <p style={{ fontSize: "11px", letterSpacing: "0.6em", textTransform: "uppercase", color: "#4ade80", marginBottom: 12 }}>Checked In</p>
        <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(32px,9vw,60px)", fontWeight: 300, color: "#f5f0e8", margin: "0 0 10px" }}>{checkedName}</h1>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginBottom: 24 }}>Welcome to Powered by Purpose.</p>
        <p style={{ fontSize: "10px", letterSpacing: "0.3em", color: "rgba(255,255,255,0.18)" }}>Returning to scanner in 4 s…</p>
      </div>
    );
  }

  /* ── Verifying spinner ── */
  if (phase === "verifying") {
    return (
      <div style={{ minHeight: "100vh", background: "#0a061a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Loader2 size={44} color="#ff4ecd" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ fontSize: "11px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>Verifying ticket…</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  /* ── Result screen ── */
  if (phase === "result" && result) {
    const cfg = CFG[result.status];
    const Icon = cfg.icon;
    const attendeeName = result.attendee
      ? (`${result.attendee.firstName || ""} ${result.attendee.lastName || ""}`).trim() || result.attendee.email
      : null;

    return (
      <div style={{ minHeight: "100vh", background: cfg.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" }}>
        <div style={{ width: 96, height: 96, borderRadius: "50%", background: `${cfg.color}18`, border: `2px solid ${cfg.color}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
          <Icon size={48} color={cfg.color} />
        </div>
        <p style={{ fontSize: "11px", letterSpacing: "0.6em", textTransform: "uppercase", color: cfg.color, marginBottom: 12, fontWeight: 600 }}>{cfg.label}</p>

        {attendeeName && (
          <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(28px,8vw,52px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1.1, marginBottom: 8 }}>{attendeeName}</h1>
        )}

        {result.ticket && (
          <div style={{ background: `${cfg.color}10`, border: `1px solid ${cfg.border}`, padding: "16px 28px", margin: "12px 0 24px", maxWidth: 360, width: "100%" }}>
            <p style={{ fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", color: cfg.color, margin: "0 0 6px" }}>{result.ticket.eventName}</p>
            <p style={{ fontSize: "16px", color: "#f5f0e8", margin: "0 0 4px" }}>{result.ticket.tier} · {result.ticket.quantity} {result.ticket.quantity === 1 ? "ticket" : "tickets"}</p>
            {result.attendee?.email && <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", margin: 0 }}>{result.attendee.email}</p>}
          </div>
        )}

        {result.status === "used"    && <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", maxWidth: 300, lineHeight: 1.7, marginBottom: 24 }}>This ticket was already scanned at entry.</p>}
        {result.status === "invalid" && <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", maxWidth: 300, lineHeight: 1.7, marginBottom: 24 }}>This QR code could not be matched to any ticket.</p>}

        {result.status === "valid" && !showPin && (
          <button onClick={handleCheckin} disabled={checkin.isPending} data-testid="btn-checkin"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "15px 36px", background: "linear-gradient(135deg,#4ade80,#22c55e)", border: "none", color: "#0a061a", fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: checkin.isPending ? "not-allowed" : "pointer", opacity: checkin.isPending ? 0.7 : 1, marginBottom: 12 }}>
            {checkin.isPending ? <><Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> Checking in…</> : <><LogIn size={13} /> Check In</>}
          </button>
        )}

        {showPin && result.status === "valid" && (
          <div style={{ width: "100%", maxWidth: 280, marginBottom: 16 }}>
            <p style={{ fontSize: "10px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginBottom: 10 }}>Staff PIN</p>
            <input ref={pinInputRef} type="password" value={pinVal} onChange={e => setPinVal(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submitPin()} placeholder="••••••" data-testid="input-staff-pin"
              style={{ width: "100%", padding: "13px 14px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.15)", color: "#f5f0e8", fontSize: "20px", letterSpacing: "0.4em", textAlign: "center", marginBottom: 8, outline: "none", boxSizing: "border-box" }} />
            {pinErr && <p style={{ fontSize: "12px", color: "#f87171", marginBottom: 8 }}>{pinErr}</p>}
            <button onClick={submitPin} disabled={checkin.isPending} data-testid="btn-pin-submit"
              style={{ width: "100%", padding: 13, background: "#4ade80", border: "none", color: "#0a061a", fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer" }}>
              {checkin.isPending ? "Verifying…" : "Confirm"}
            </button>
          </div>
        )}

        <button onClick={reset} data-testid="btn-scan-again"
          style={{ marginTop: 8, padding: "10px 22px", background: "transparent", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.35)", fontSize: "10px", letterSpacing: "0.35em", textTransform: "uppercase", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8 }}>
          <ScanLine size={11} /> Scan Next
        </button>

        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  /* ── Scanner / idle / manual / cam-error ── */
  const isActive   = phase === "scanning" || phase === "detected";
  const isStarting = phase === "starting";
  const isDetected = phase === "detected";

  return (
    <div style={{ minHeight: "100vh", background: "#0a061a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "36px 20px", textAlign: "center" }}>
      <p style={{ fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: 16 }}>V Powered Brands · Staff Portal</p>
      <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(22px,5vw,40px)", fontWeight: 300, color: "#f5f0e8", marginBottom: 6 }}>Ticket Validation</h1>
      <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", marginBottom: 28, lineHeight: 1.7 }}>
        {phase === "manual" ? "Enter the ticket token manually." : "Scan a guest QR code to validate entry."}
      </p>

      {/* ══ Scanner viewport — ALWAYS MOUNTED in DOM ══
          Visibility toggled via display:none only.
          This prevents the play()-interrupted crash.   */}
      <div style={{
        position: "relative",
        width: 300, height: 300,
        marginBottom: 20,
        display: (isActive || isStarting) ? "block" : "none",
      }}>
        {/* html5-qrcode injects video here — never unmount this div */}
        <div
          id="vpb-qr-reader"
          style={{ width: 300, height: 300, overflow: "hidden", borderRadius: 8, background: "#000" }}
        />

        {/* Corner brackets aligned to qrbox (250×250 centred in 300×300 → 25px inset) */}
        {isActive && (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {/* TL */}<div style={{ position:"absolute", top:25, left:25, width:30, height:30, borderTop:"3px solid #4ade80", borderLeft:"3px solid #4ade80", borderRadius:"3px 0 0 0" }} />
            {/* TR */}<div style={{ position:"absolute", top:25, right:25, width:30, height:30, borderTop:"3px solid #4ade80", borderRight:"3px solid #4ade80", borderRadius:"0 3px 0 0" }} />
            {/* BL */}<div style={{ position:"absolute", bottom:25, left:25, width:30, height:30, borderBottom:"3px solid #4ade80", borderLeft:"3px solid #4ade80", borderRadius:"0 0 0 3px" }} />
            {/* BR */}<div style={{ position:"absolute", bottom:25, right:25, width:30, height:30, borderBottom:"3px solid #4ade80", borderRight:"3px solid #4ade80", borderRadius:"0 0 3px 0" }} />
            {/* Animated scan line */}
            <div style={{ position:"absolute", left:26, right:26, height:2, background:"linear-gradient(90deg,transparent,#4ade80,transparent)", boxShadow:"0 0 10px #4ade80", animation:"scanLine 1.8s ease-in-out infinite" }} />
          </div>
        )}

        {/* Green flash on detection */}
        {isDetected && (
          <div style={{ position:"absolute", inset:0, background:"rgba(74,222,128,0.25)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", animation:"flashIn 0.15s ease-out" }}>
            <CheckCircle2 size={64} color="#4ade80" style={{ filter:"drop-shadow(0 0 16px #4ade80)" }} />
          </div>
        )}

        {/* Starting overlay */}
        {isStarting && (
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.75)", display:"flex", alignItems:"center", justifyContent:"center", borderRadius:8 }}>
            <Loader2 size={36} color="#4ade80" style={{ animation:"spin 1s linear infinite" }} />
          </div>
        )}
      </div>

      {/* Hint text while scanning */}
      {isActive && !isDetected && (
        <p style={{ fontSize:"11px", color:"rgba(255,255,255,0.35)", letterSpacing:"0.2em", marginBottom:20 }}>
          Hold QR code inside the frame
        </p>
      )}
      {isDetected && (
        <p style={{ fontSize:"11px", color:"#4ade80", letterSpacing:"0.3em", marginBottom:20, fontWeight:600 }}>
          QR CODE DETECTED
        </p>
      )}

      {/* Camera error + retry */}
      {phase === "cam-error" && (
        <div style={{ maxWidth:340, marginBottom:20, display:"flex", flexDirection:"column", gap:12 }}>
          <div style={{ background:"rgba(248,113,113,0.07)", border:"1px solid rgba(248,113,113,0.22)", padding:"16px 20px", fontSize:"13px", color:"#f87171", lineHeight:1.7, textAlign:"left", borderRadius:4 }}>
            {camError}
          </div>
          <button onClick={startCamera} data-testid="btn-retry-cam"
            style={{ padding:"12px 24px", background:"linear-gradient(135deg,rgba(255,78,205,0.12),rgba(208,102,255,0.12))", border:"1px solid rgba(255,78,205,0.4)", color:"#ff4ecd", fontSize:"11px", fontWeight:600, letterSpacing:"0.4em", textTransform:"uppercase", cursor:"pointer", borderRadius:3, display:"inline-flex", alignItems:"center", gap:8, alignSelf:"center" }}>
            <ScanLine size={13} /> Try Again
          </button>
        </div>
      )}

      {/* Manual input */}
      {phase === "manual" && (
        <div style={{ width:"100%", maxWidth:380, marginBottom:20 }}>
          <input type="text" value={manualVal} onChange={e => setManualVal(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === "Enter" && manualVal.trim() && verify(manualVal.trim())}
            placeholder="VPB-POWERED--XXXXXXXX" data-testid="input-token" autoFocus
            style={{ width:"100%", padding:"14px 16px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,78,205,0.3)", color:"#f5f0e8", fontSize:"13px", fontFamily:"monospace", letterSpacing:"0.08em", marginBottom:10, outline:"none", boxSizing:"border-box", borderRadius:3 }} />
          <button onClick={() => manualVal.trim() && verify(manualVal.trim())} data-testid="btn-validate"
            style={{ width:"100%", padding:14, background:"linear-gradient(135deg,#ff4ecd,#d066ff)", border:"none", color:"#fff", fontSize:"11px", fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", cursor:"pointer", borderRadius:3 }}>
            Validate Ticket
          </button>
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
        {!isActive && !isStarting && phase !== "manual" && (
          <button onClick={startCamera} data-testid="btn-scan"
            style={{ display:"inline-flex", alignItems:"center", gap:10, padding:"15px 38px", background:"linear-gradient(135deg,rgba(255,78,205,0.12),rgba(208,102,255,0.12))", border:"1px solid rgba(255,78,205,0.5)", color:"#ff4ecd", fontSize:"11px", fontWeight:600, letterSpacing:"0.4em", textTransform:"uppercase", cursor:"pointer", borderRadius:3 }}>
            <ScanLine size={14} /> Scan Ticket
          </button>
        )}

        {isActive && (
          <button onClick={stopCamera} data-testid="btn-stop"
            style={{ padding:"10px 22px", background:"transparent", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.35)", fontSize:"10px", letterSpacing:"0.3em", textTransform:"uppercase", cursor:"pointer", borderRadius:3 }}>
            Stop Camera
          </button>
        )}

        <button onClick={() => setPhase(p => p === "manual" ? "idle" : "manual")}
          style={{ display:"inline-flex", alignItems:"center", gap:6, background:"transparent", border:"none", color:"rgba(255,255,255,0.25)", fontSize:"10px", letterSpacing:"0.3em", textTransform:"uppercase", cursor:"pointer", padding:"6px 0" }}>
          <Keyboard size={10} /> {phase === "manual" ? "← Back to scanner" : "Enter token manually"}
        </button>
      </div>

      <style>{`
        @keyframes spin     { to { transform: rotate(360deg); } }
        @keyframes flashIn  { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scanLine {
          0%   { top: 26px;  opacity: 0; }
          6%   { opacity: 1; }
          94%  { opacity: 1; }
          100% { top: 274px; opacity: 0; }
        }
        /* Override html5-qrcode internal styles */
        #vpb-qr-reader video          { width: 100% !important; height: 100% !important; object-fit: cover !important; }
        #vpb-qr-reader canvas         { width: 100% !important; height: 100% !important; }
        #vpb-qr-reader img            { display: none !important; }
        #vpb-qr-reader > div > select { display: none !important; }
        #vpb-qr-reader > div > button { display: none !important; }
        #vpb-qr-reader span           { display: none !important; }
      `}</style>
    </div>
  );
}
