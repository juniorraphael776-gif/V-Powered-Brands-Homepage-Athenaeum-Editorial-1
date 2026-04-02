import { useState, useEffect, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  CheckCircle2, XCircle, AlertTriangle, Loader2,
  LogIn, ScanLine, Keyboard, X,
} from "lucide-react";

/* ── Types ────────────────────────────────────────── */
type Phase =
  | "idle" | "starting" | "scanning" | "detected"
  | "verifying" | "result" | "checked-in"
  | "cam-error" | "manual";

type VerifyStatus = "valid" | "used" | "invalid";

interface VerifyResult {
  status:   VerifyStatus;
  message:  string;
  ticket?:  { id: string; tier: string; quantity: number; eventName: string };
  attendee?: { firstName: string | null; lastName: string | null; email: string };
}

/* ── Tiny helpers ─────────────────────────────────── */
function extractToken(raw: string): string {
  try {
    const url = new URL(raw);
    const t = url.searchParams.get("token");
    if (t) return t;
  } catch {}
  return raw.trim();
}

function getUrlToken(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("token");
}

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
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
    setTimeout(() => ctx.close(), 500);
  } catch {}
}

function vibrate() {
  try { navigator.vibrate?.([80, 40, 60]); } catch {}
}

/* ── Staff PIN (sessionStorage) ───────────────────── */
function useStaffPIN() {
  const [pin, setPin] = useState<string | null>(() => {
    try { return sessionStorage.getItem("vpb_staff_pin"); } catch { return null; }
  });
  const save  = (v: string) => { try { sessionStorage.setItem("vpb_staff_pin", v); }  catch {} setPin(v); };
  const clear = ()          => { try { sessionStorage.removeItem("vpb_staff_pin"); }   catch {} setPin(null); };
  return { pin, save, clear };
}

/* ── Result screen config ─────────────────────────── */
const CFG: Record<VerifyStatus, { bg: string; border: string; icon: any; color: string; label: string }> = {
  valid:   { bg: "#0d2b1b", border: "rgba(74,222,128,0.35)",  icon: CheckCircle2,  color: "#4ade80", label: "VALID — ADMIT"   },
  used:    { bg: "#2b1a06", border: "rgba(251,146,60,0.35)",  icon: AlertTriangle, color: "#fb923c", label: "ALREADY USED"   },
  invalid: { bg: "#2b0d0d", border: "rgba(248,113,113,0.35)", icon: XCircle,       color: "#f87171", label: "INVALID TICKET" },
};

/* ════════════════════════════════════════════════════
   PAGE — single state machine, ZXing scanner
   ════════════════════════════════════════════════════ */
export default function ValidateTicket() {
  const [phase, setPhase]         = useState<Phase>(() => getUrlToken() ? "verifying" : "idle");
  const [token, setToken]         = useState<string | null>(getUrlToken);
  const [result, setResult]       = useState<VerifyResult | null>(null);
  const [camError, setCamError]   = useState("");
  const [manualVal, setManualVal] = useState("");
  const [checkedName, setName]    = useState("");
  const [showPin, setShowPin]     = useState(false);
  const [pinVal, setPinVal]       = useState("");
  const [pinErr, setPinErr]       = useState("");

  /* ZXing refs */
  const readerRef   = useRef<any>(null);     // BrowserMultiFormatReader instance
  const videoRef    = useRef<HTMLVideoElement>(null);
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
        ? { status: "invalid", message: "Not found" }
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
    const t = getUrlToken();
    if (t) verify(t);
  }, []); // eslint-disable-line

  /* ── Stop / reset ZXing ─────────────────────────── */
  const stopCamera = useCallback(async () => {
    running.current = false;
    try { readerRef.current?.reset(); } catch {}
  }, []);

  /* ── Start camera ───────────────────────────────── */
  const startCamera = useCallback(async () => {
    if (running.current) return;
    running.current  = true;
    didScan.current  = false;
    setCamError("");
    setPhase("starting");

    /* Stop any leftover stream first */
    try { readerRef.current?.reset(); } catch {}

    /* 250 ms breathing room after user gesture — iOS Safari strict timing */
    await new Promise<void>(r => setTimeout(r, 250));
    if (!running.current) return; // user cancelled during wait

    try {
      const { BrowserMultiFormatReader } = await import("@zxing/browser");

      /* Reuse instance across scans — ZXing recommends one instance per app */
      if (!readerRef.current) {
        readerRef.current = new BrowserMultiFormatReader();
      }
      const reader = readerRef.current;

      setPhase("scanning");

      /* ── Camera constraints — simple facingMode, no advanced props ──
         iOS Safari rejects advanced constraints (focusMode, etc.) silently.
         We just request the environment camera and let the OS pick best config. */
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: "environment" },
          width:      { ideal: 1280 },
          height:     { ideal: 720 },
        },
      };

      /* decodeFromConstraints fires callback every frame.
         It returns a Promise that resolves only when reset() is called.
         We do NOT await it — results come via callback; errors via .catch() */
      reader
        .decodeFromConstraints(constraints, videoRef.current!, (result, err) => {
          /* Per-frame errors (NotFoundException etc.) are completely normal — ignore */
          if (err || !result || !running.current || didScan.current) return;

          /* ✅ QR code found! */
          didScan.current = true;
          beep();
          vibrate();
          setPhase("detected");

          const tk = extractToken(result.getText());
          /* 500 ms green flash, then stop and verify */
          setTimeout(() => {
            running.current = false;
            try { reader.reset(); } catch {}
            verify(tk);
          }, 500);
        })
        .catch((err: any) => {
          if (!running.current) return; // already stopped, ignore
          running.current = false;

          const name = (err?.name    || "").toLowerCase();
          const msg  = (err?.message || err?.toString() || "").toLowerCase();
          const full = name + " " + msg;

          if (full.includes("notallowed") || full.includes("permission") || full.includes("denied")) {
            setCamError("Camera access denied. Allow camera access in your browser settings, then tap Try Again.");
          } else if (full.includes("notfound") || full.includes("no device") || full.includes("no camera")) {
            setCamError("No camera found on this device.");
          } else if (full.includes("notreadable") || full.includes("trackstart") || full.includes("could not start")) {
            setCamError("Camera is in use by another app. Close other camera apps and tap Try Again.");
          } else if (full.includes("https") || full.includes("secure") || full.includes("insecure")) {
            setCamError("Camera requires HTTPS. Open the published app URL, or enter the token manually.");
          } else if (full.includes("play") || full.includes("interrupted") || full.includes("abort")) {
            /* Safari autoplay race — silent reset, user taps Scan again */
            setPhase("idle"); return;
          } else {
            setCamError(`Camera unavailable${err?.name ? ` (${err.name})` : ""}. Try again or enter the token manually.`);
          }
          setPhase("cam-error");
        });

    } catch (err: any) {
      /* Synchronous import/init error */
      running.current = false;
      setCamError("Failed to initialise scanner. Please refresh the page.");
      setPhase("cam-error");
    }
  }, [verify]);

  /* Cleanup on unmount */
  useEffect(() => () => { stopCamera(); }, [stopCamera]);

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
    if (pin) checkin.mutate(pin);
    else { setShowPin(true); setTimeout(() => pinInputRef.current?.focus(), 80); }
  };
  const submitPin = () => {
    if (!pinVal.trim()) return;
    savePin(pinVal.trim());
    checkin.mutate(pinVal.trim());
  };

  /* ── Reset to idle ──────────────────────────────── */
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

  /* ═══════════════════════════════════ RENDER ═════════════════════════════════ */

  const isActive   = phase === "scanning" || phase === "detected";
  const isDetected = phase === "detected";
  const isStarting = phase === "starting";

  /* ── Checked-in flash ── */
  if (phase === "checked-in") {
    return (
      <Screen bg="#052a14">
        <Circle color="#4ade80"><CheckCircle2 size={60} color="#4ade80" /></Circle>
        <Label color="#4ade80">Checked In</Label>
        <BigName>{checkedName}</BigName>
        <Sub>Welcome to Powered by Purpose.</Sub>
        <Tiny>Returning to scanner in 4 s…</Tiny>
      </Screen>
    );
  }

  /* ── Verifying ── */
  if (phase === "verifying") {
    return (
      <Screen bg="#0a061a">
        <Loader2 size={44} color="#ff4ecd" style={{ animation: "spin 1s linear infinite" }} />
        <Label color="rgba(255,255,255,0.35)">Verifying ticket…</Label>
        <GlobalStyles />
      </Screen>
    );
  }

  /* ── Result ── */
  if (phase === "result" && result) {
    const cfg = CFG[result.status];
    const Icon = cfg.icon;
    const attendeeName = result.attendee
      ? (`${result.attendee.firstName || ""} ${result.attendee.lastName || ""}`).trim() || result.attendee.email
      : null;
    return (
      <Screen bg={cfg.bg}>
        <Circle color={cfg.color}><Icon size={48} color={cfg.color} /></Circle>
        <Label color={cfg.color} bold>{cfg.label}</Label>
        {attendeeName && <BigName>{attendeeName}</BigName>}

        {result.ticket && (
          <InfoBox color={cfg.color} border={cfg.border}>
            <p style={{ fontSize:"10px", letterSpacing:"0.3em", textTransform:"uppercase", color:cfg.color, margin:"0 0 6px" }}>{result.ticket.eventName}</p>
            <p style={{ fontSize:"16px", color:"#f5f0e8", margin:"0 0 4px" }}>{result.ticket.tier} · {result.ticket.quantity} {result.ticket.quantity===1?"ticket":"tickets"}</p>
            {result.attendee?.email && <p style={{ fontSize:"11px", color:"rgba(255,255,255,0.3)", margin:0 }}>{result.attendee.email}</p>}
          </InfoBox>
        )}

        {result.status === "used"    && <Sub>This ticket was already scanned at entry.</Sub>}
        {result.status === "invalid" && <Sub>This QR code could not be matched to any ticket.</Sub>}

        {result.status === "valid" && !showPin && (
          <Btn onClick={handleCheckin} disabled={checkin.isPending}
            style={{ background:"linear-gradient(135deg,#4ade80,#22c55e)", color:"#0a061a" }}>
            {checkin.isPending ? <><Spin /> Checking in…</> : <><LogIn size={13} /> Check In</>}
          </Btn>
        )}

        {showPin && result.status === "valid" && (
          <div style={{ width:"100%", maxWidth:280, marginBottom:12 }}>
            <p style={{ fontSize:"10px", letterSpacing:"0.35em", textTransform:"uppercase", color:"rgba(255,255,255,0.4)", marginBottom:10 }}>Staff PIN</p>
            <input ref={pinInputRef} type="password" value={pinVal} onChange={e=>setPinVal(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&submitPin()} placeholder="••••••" data-testid="input-staff-pin"
              style={{ width:"100%", padding:"13px 14px", background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.15)", color:"#f5f0e8", fontSize:"20px", letterSpacing:"0.4em", textAlign:"center", marginBottom:8, outline:"none", boxSizing:"border-box" }} />
            {pinErr && <p style={{ fontSize:"12px", color:"#f87171", marginBottom:8 }}>{pinErr}</p>}
            <Btn onClick={submitPin} disabled={checkin.isPending}
              style={{ background:"#4ade80", color:"#0a061a", width:"100%", justifyContent:"center" }}>
              {checkin.isPending ? "Verifying…" : "Confirm"}
            </Btn>
          </div>
        )}

        <GhostBtn onClick={reset} data-testid="btn-scan-again">
          <ScanLine size={11} /> Scan Next
        </GhostBtn>
        <GlobalStyles />
      </Screen>
    );
  }

  /* ── Main scanner / idle / error ── */
  return (
    <div style={{ minHeight:"100vh", background:"#0a061a", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"36px 20px", textAlign:"center" }}>

      {/* ══ FULL-SCREEN SCANNER OVERLAY ══
          Rendered as a fixed layer so the video truly fills the viewport.
          The video element must stay mounted while scanning (never unmount mid-stream). */}
      {(isActive || isStarting) && (
        <div style={{ position:"fixed", inset:0, background:"#000", zIndex:100, overflow:"hidden" }}>
          {/* Camera feed */}
          <video
            ref={videoRef}
            style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }}
            muted
            playsInline
            autoPlay
          />

          {/* Dark vignette overlay with transparent scan box (box-shadow donut trick) */}
          {!isDetected && (
            <div style={{ position:"absolute", inset:0, pointerEvents:"none", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <div style={{
                width:260, height:260,
                boxShadow:"0 0 0 9999px rgba(0,0,0,0.58)",
                borderRadius:4,
                position:"relative",
              }}>
                {/* Corner brackets */}
                <div style={{ position:"absolute", top:-2,   left:-2,   width:32, height:32, borderTop:"3px solid #4ade80", borderLeft:"3px solid #4ade80",  borderRadius:"3px 0 0 0" }} />
                <div style={{ position:"absolute", top:-2,   right:-2,  width:32, height:32, borderTop:"3px solid #4ade80", borderRight:"3px solid #4ade80", borderRadius:"0 3px 0 0" }} />
                <div style={{ position:"absolute", bottom:-2, left:-2,  width:32, height:32, borderBottom:"3px solid #4ade80", borderLeft:"3px solid #4ade80",  borderRadius:"0 0 0 3px" }} />
                <div style={{ position:"absolute", bottom:-2, right:-2, width:32, height:32, borderBottom:"3px solid #4ade80", borderRight:"3px solid #4ade80", borderRadius:"0 0 3px 0" }} />
                {/* Scan line */}
                <div style={{
                  position:"absolute", left:0, right:0, height:2,
                  background:"linear-gradient(90deg,transparent,#4ade80,transparent)",
                  boxShadow:"0 0 12px #4ade80",
                  animation:"scanLine 1.8s ease-in-out infinite",
                }} />
              </div>
            </div>
          )}

          {/* Green detection flash */}
          {isDetected && (
            <div style={{ position:"absolute", inset:0, background:"rgba(74,222,128,0.22)", display:"flex", alignItems:"center", justifyContent:"center", animation:"flashIn 0.12s ease-out" }}>
              <div style={{ width:140, height:140, borderRadius:"50%", background:"rgba(74,222,128,0.15)", border:"3px solid #4ade80", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <CheckCircle2 size={72} color="#4ade80" style={{ filter:"drop-shadow(0 0 20px #4ade80)" }} />
              </div>
            </div>
          )}

          {/* Starting spinner overlay */}
          {isStarting && (
            <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <Loader2 size={40} color="#4ade80" style={{ animation:"spin 1s linear infinite" }} />
            </div>
          )}

          {/* Top bar */}
          <div style={{ position:"absolute", top:0, left:0, right:0, padding:"env(safe-area-inset-top, 16px) 20px 16px", paddingTop:"max(env(safe-area-inset-top), 16px)", display:"flex", alignItems:"center", justifyContent:"space-between", background:"linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)" }}>
            <div>
              <p style={{ fontSize:"9px", letterSpacing:"0.5em", textTransform:"uppercase", color:"#ff4ecd", margin:"0 0 2px" }}>V Powered Brands</p>
              <p style={{ fontSize:"13px", color:"#f5f0e8", margin:0, fontFamily:"Cormorant Garamond, serif", fontWeight:300 }}>Ticket Validation</p>
            </div>
            <button onClick={stopCamera} data-testid="btn-stop"
              style={{ width:36, height:36, borderRadius:"50%", background:"rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.2)", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <X size={16} />
            </button>
          </div>

          {/* Bottom hint */}
          {!isDetected && !isStarting && (
            <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"16px 24px max(env(safe-area-inset-bottom), 32px)", background:"linear-gradient(to top, rgba(0,0,0,0.7), transparent)", textAlign:"center" }}>
              <p style={{ fontSize:"11px", color:"rgba(255,255,255,0.5)", letterSpacing:"0.25em", textTransform:"uppercase", margin:0 }}>
                Hold QR code inside the frame
              </p>
            </div>
          )}
          {isDetected && (
            <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"16px 24px max(env(safe-area-inset-bottom), 32px)", textAlign:"center" }}>
              <p style={{ fontSize:"12px", color:"#4ade80", letterSpacing:"0.4em", fontWeight:600, margin:0 }}>QR CODE DETECTED</p>
            </div>
          )}
        </div>
      )}

      {/* ── Idle / error / manual — standard page content ── */}
      {!isActive && !isStarting && (
        <>
          <p style={{ fontSize:"9px", letterSpacing:"0.5em", textTransform:"uppercase", color:"#ff4ecd", marginBottom:16 }}>V Powered Brands · Staff Portal</p>
          <h1 style={{ fontFamily:"Cormorant Garamond, serif", fontSize:"clamp(22px,5vw,40px)", fontWeight:300, color:"#f5f0e8", marginBottom:6 }}>Ticket Validation</h1>
          <p style={{ fontSize:"12px", color:"rgba(255,255,255,0.3)", marginBottom:32, lineHeight:1.7 }}>
            {phase === "manual" ? "Enter the ticket token manually." : "Scan a guest QR code to validate entry."}
          </p>

          {/* Camera error */}
          {phase === "cam-error" && (
            <div style={{ maxWidth:340, marginBottom:24, display:"flex", flexDirection:"column", gap:12 }}>
              <div style={{ background:"rgba(248,113,113,0.07)", border:"1px solid rgba(248,113,113,0.22)", padding:"16px 20px", fontSize:"13px", color:"#f87171", lineHeight:1.7, textAlign:"left", borderRadius:4 }}>
                {camError}
              </div>
              <button onClick={startCamera} data-testid="btn-retry-cam"
                style={{ padding:"12px 24px", background:"linear-gradient(135deg,rgba(255,78,205,0.12),rgba(208,102,255,0.12))", border:"1px solid rgba(255,78,205,0.4)", color:"#ff4ecd", fontSize:"11px", fontWeight:600, letterSpacing:"0.4em", textTransform:"uppercase", cursor:"pointer", borderRadius:3, display:"inline-flex", alignItems:"center", gap:8, alignSelf:"center" }}>
                <ScanLine size={13} /> Try Again
              </button>
            </div>
          )}

          {/* Manual token input */}
          {phase === "manual" && (
            <div style={{ width:"100%", maxWidth:380, marginBottom:24 }}>
              <input type="text" value={manualVal} onChange={e=>setManualVal(e.target.value.toUpperCase())}
                onKeyDown={e=>e.key==="Enter"&&manualVal.trim()&&verify(manualVal.trim())}
                placeholder="VPB-POWERED--XXXXXXXX" data-testid="input-token" autoFocus
                style={{ width:"100%", padding:"14px 16px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,78,205,0.3)", color:"#f5f0e8", fontSize:"13px", fontFamily:"monospace", letterSpacing:"0.08em", marginBottom:10, outline:"none", boxSizing:"border-box", borderRadius:3 }} />
              <button onClick={()=>manualVal.trim()&&verify(manualVal.trim())} data-testid="btn-validate"
                style={{ width:"100%", padding:14, background:"linear-gradient(135deg,#ff4ecd,#d066ff)", border:"none", color:"#fff", fontSize:"11px", fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", cursor:"pointer", borderRadius:3 }}>
                Validate Ticket
              </button>
            </div>
          )}

          {/* Scan button */}
          {phase !== "manual" && (
            <button onClick={startCamera} data-testid="btn-scan"
              style={{ display:"inline-flex", alignItems:"center", gap:10, padding:"16px 40px", background:"linear-gradient(135deg,rgba(255,78,205,0.12),rgba(208,102,255,0.12))", border:"1px solid rgba(255,78,205,0.5)", color:"#ff4ecd", fontSize:"11px", fontWeight:600, letterSpacing:"0.4em", textTransform:"uppercase", cursor:"pointer", borderRadius:3, marginBottom:16 }}>
              <ScanLine size={14} /> Scan Ticket
            </button>
          )}

          {/* Manual toggle */}
          <button onClick={()=>setPhase(p=>p==="manual"?"idle":"manual")}
            style={{ display:"inline-flex", alignItems:"center", gap:6, background:"transparent", border:"none", color:"rgba(255,255,255,0.25)", fontSize:"10px", letterSpacing:"0.3em", textTransform:"uppercase", cursor:"pointer", padding:"6px 0" }}>
            <Keyboard size={10} /> {phase === "manual" ? "← Back to scanner" : "Enter token manually"}
          </button>
        </>
      )}

      {/* Hidden video — always in DOM so ZXing can attach before overlay renders */}
      <video ref={videoRef} style={{ display:"none" }} muted playsInline autoPlay />

      <GlobalStyles />
    </div>
  );
}

/* ── Shared micro-components ──────────────────────── */
function GlobalStyles() {
  return (
    <style>{`
      @keyframes spin    { to { transform: rotate(360deg); } }
      @keyframes flashIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes scanLine {
        0%   { top: 0px;   opacity: 0; }
        6%   { opacity: 1; }
        94%  { opacity: 1; }
        100% { top: 258px; opacity: 0; }
      }
    `}</style>
  );
}

function Screen({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <div style={{ minHeight:"100vh", background:bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"40px 24px", textAlign:"center" }}>
      {children}
    </div>
  );
}

function Circle({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <div style={{ width:96, height:96, borderRadius:"50%", background:`${color}18`, border:`2px solid ${color}`, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:24 }}>
      {children}
    </div>
  );
}

function Label({ color, bold, children }: { color: string; bold?: boolean; children: React.ReactNode }) {
  return (
    <p style={{ fontSize:"11px", letterSpacing:"0.6em", textTransform:"uppercase", color, marginBottom:12, fontWeight: bold ? 600 : 400 }}>
      {children}
    </p>
  );
}

function BigName({ children }: { children: React.ReactNode }) {
  return (
    <h1 style={{ fontFamily:"Cormorant Garamond, serif", fontSize:"clamp(28px,8vw,52px)", fontWeight:300, color:"#f5f0e8", lineHeight:1.1, marginBottom:8 }}>
      {children}
    </h1>
  );
}

function Sub({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize:"13px", color:"rgba(255,255,255,0.35)", maxWidth:300, lineHeight:1.7, marginBottom:24 }}>{children}</p>;
}

function Tiny({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize:"10px", letterSpacing:"0.3em", color:"rgba(255,255,255,0.18)" }}>{children}</p>;
}

function InfoBox({ color, border, children }: { color: string; border: string; children: React.ReactNode }) {
  return (
    <div style={{ background:`${color}10`, border:`1px solid ${border}`, padding:"16px 28px", margin:"12px 0 24px", maxWidth:360, width:"100%" }}>
      {children}
    </div>
  );
}

function Btn({ onClick, disabled, style, children }: {
  onClick: () => void; disabled?: boolean;
  style?: React.CSSProperties; children: React.ReactNode;
}) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"15px 36px", border:"none", fontSize:"11px", fontWeight:700, letterSpacing:"0.4em", textTransform:"uppercase", cursor:disabled?"not-allowed":"pointer", opacity:disabled?0.7:1, marginBottom:12, borderRadius:3, ...style }}>
      {children}
    </button>
  );
}

function GhostBtn({ onClick, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button onClick={onClick} {...rest}
      style={{ marginTop:8, padding:"10px 22px", background:"transparent", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.35)", fontSize:"10px", letterSpacing:"0.35em", textTransform:"uppercase", cursor:"pointer", display:"inline-flex", alignItems:"center", gap:8, borderRadius:3 }}>
      {children}
    </button>
  );
}

function Spin() {
  return <Loader2 size={13} style={{ animation:"spin 1s linear infinite" }} />;
}
