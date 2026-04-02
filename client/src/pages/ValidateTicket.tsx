import { useState, useEffect, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, XCircle, AlertTriangle, Loader2, LogIn, ScanLine, Keyboard } from "lucide-react";

type Phase = "idle" | "starting" | "scanning" | "verifying" | "result" | "checked-in" | "cam-error" | "manual";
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

/* ── Staff PIN (sessionStorage) ───────────────────── */
function useStaffPIN() {
  const [pin, setPin] = useState<string | null>(() => {
    try { return sessionStorage.getItem("vpb_staff_pin"); } catch { return null; }
  });
  const save = (v: string) => { try { sessionStorage.setItem("vpb_staff_pin", v); } catch {} setPin(v); };
  const clear = () => { try { sessionStorage.removeItem("vpb_staff_pin"); } catch {} setPin(null); };
  return { pin, save, clear };
}

/* ── Status config ────────────────────────────────── */
const CFG: Record<VerifyStatus, { bg: string; border: string; icon: any; color: string; label: string }> = {
  valid:   { bg: "#0d2b1b", border: "rgba(74,222,128,0.35)",  icon: CheckCircle2, color: "#4ade80", label: "VALID — ADMIT"   },
  used:    { bg: "#2b1a06", border: "rgba(251,146,60,0.35)",  icon: AlertTriangle, color: "#fb923c", label: "ALREADY USED"   },
  invalid: { bg: "#2b0d0d", border: "rgba(248,113,113,0.35)", icon: XCircle,      color: "#f87171", label: "INVALID TICKET" },
};

/* ════════════════════════════════════════════════════
   MAIN PAGE — single component, single state machine
   ════════════════════════════════════════════════════ */
export default function ValidateTicket() {
  const [phase, setPhase]         = useState<Phase>(() => urlToken() ? "verifying" : "idle");
  const [token, setToken]         = useState<string | null>(urlToken);
  const [result, setResult]       = useState<VerifyResult | null>(null);
  const [camError, setCamError]   = useState("");
  const [manualVal, setManualVal] = useState("");
  const [checkedName, setName]    = useState("");
  const [showPin, setShowPin]     = useState(false);
  const [pinVal, setPinVal]       = useState("");
  const [pinErr, setPinErr]       = useState("");

  /* Scanner refs — never touched by React state */
  const qrRef       = useRef<any>(null);   // Html5Qrcode instance
  const running     = useRef(false);        // guard: prevent double-start
  const didScan     = useRef(false);        // guard: fire onScan once
  const pinInputRef = useRef<HTMLInputElement>(null);

  const { pin, save: savePin, clear: clearPin } = useStaffPIN();

  /* ── Verify ticket ──────────────────────────────── */
  const verify = useCallback(async (tk: string) => {
    setPhase("verifying");
    setToken(tk);
    try {
      const res = await fetch(`/api/tickets/verify/${encodeURIComponent(tk)}`);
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

  /* Auto-verify token from URL on mount */
  useEffect(() => {
    const t = urlToken();
    if (t) verify(t);
  }, []); // eslint-disable-line

  /* ── Stop camera ────────────────────────────────── */
  const stopCamera = useCallback(async () => {
    if (!running.current) return;
    running.current = false;
    const inst = qrRef.current;
    qrRef.current = null;
    if (inst) {
      try { await inst.stop(); } catch {}
      // Do NOT call inst.clear() — it removes DOM children and causes re-mount crashes
    }
  }, []);

  /* ── Start camera ───────────────────────────────── */
  const startCamera = useCallback(async () => {
    if (running.current) return;           // already running — bail
    setCamError("");
    didScan.current = false;
    setPhase("starting");

    try {
      const { Html5Qrcode } = await import("html5-qrcode");

      // Destroy any stale instance without touching the DOM
      if (qrRef.current) {
        try { await qrRef.current.stop(); } catch {}
        qrRef.current = null;
      }

      const qr = new Html5Qrcode("vpb-qr-reader", { verbose: false } as any);
      qrRef.current = qr;
      running.current = true;
      setPhase("scanning");

      await qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 }, aspectRatio: 1.0 },
        (decoded: string) => {
          if (didScan.current || !running.current) return;
          didScan.current = true;
          const tk = extractToken(decoded);
          // Stop camera then verify — do not await in callback (Safari freeze)
          stopCamera().finally(() => verify(tk));
        },
        () => {} // per-frame failures are normal — ignore
      );
    } catch (err: any) {
      running.current = false;
      qrRef.current = null;
      const msg = (err?.message || String(err)).toLowerCase();
      if (msg.includes("play") || msg.includes("interrupted") || msg.includes("abort")) {
        // Safari/Chrome race: video played then interrupted — just retry silently
        setPhase("idle");
      } else if (msg.includes("permission") || msg.includes("denied") || msg.includes("notallowed")) {
        setCamError("Camera access denied. Please grant camera permission in your browser settings, then tap Scan again.");
        setPhase("cam-error");
      } else if (msg.includes("https") || msg.includes("secure") || msg.includes("insecure")) {
        setCamError("Camera requires a secure connection (HTTPS). Open the published app URL, or use the manual input below.");
        setPhase("cam-error");
      } else if (msg.includes("not found") || msg.includes("device")) {
        setCamError("No camera detected on this device.");
        setPhase("cam-error");
      } else {
        setCamError(`Camera unavailable: ${err?.message || "unknown error"}`);
        setPhase("cam-error");
      }
    }
  }, [stopCamera, verify]);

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
      // Auto-return to scanner after 4 s
      setTimeout(reset, 4000);
    },
    onError: (err: Error) => {
      if (err.message.toLowerCase().includes("unauthorized") || err.message.toLowerCase().includes("pin")) {
        clearPin(); setPinErr("Wrong PIN — try again."); setPinVal("");
        setTimeout(() => pinInputRef.current?.focus(), 80);
      } else {
        setPinErr(err.message);
      }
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

  /* ── Reset to scanner ───────────────────────────── */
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

  /* ════════════════ RENDER ════════════════ */

  /* Checked-in flash */
  if (phase === "checked-in") {
    return (
      <div style={{ minHeight: "100vh", background: "#052a14", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "40px 24px" }}>
        <div style={{ width: 120, height: 120, borderRadius: "50%", background: "rgba(74,222,128,0.12)", border: "2px solid #4ade80", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28 }}>
          <CheckCircle2 size={60} color="#4ade80" />
        </div>
        <p style={{ fontSize: "11px", letterSpacing: "0.6em", textTransform: "uppercase", color: "#4ade80", marginBottom: 12 }}>Checked In</p>
        <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(32px,9vw,60px)", fontWeight: 300, color: "#f5f0e8", margin: "0 0 10px" }}>{checkedName}</h1>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginBottom: 24 }}>Welcome to Powered by Purpose.</p>
        <p style={{ fontSize: "10px", letterSpacing: "0.3em", color: "rgba(255,255,255,0.18)" }}>Returning to scanner in 4 s…</p>
      </div>
    );
  }

  /* Verifying spinner */
  if (phase === "verifying") {
    return (
      <div style={{ minHeight: "100vh", background: "#0a061a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Loader2 size={44} color="#ff4ecd" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ fontSize: "11px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>Verifying ticket…</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  /* Result screen */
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

        {attendeeName && <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(28px,8vw,52px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1.1, marginBottom: 8 }}>{attendeeName}</h1>}

        {result.ticket && (
          <div style={{ background: `${cfg.color}10`, border: `1px solid ${cfg.border}`, padding: "16px 28px", margin: "12px 0 24px", maxWidth: 360, width: "100%" }}>
            <p style={{ fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", color: cfg.color, margin: "0 0 6px" }}>{result.ticket.eventName}</p>
            <p style={{ fontSize: "16px", color: "#f5f0e8", margin: "0 0 4px" }}>{result.ticket.tier} · {result.ticket.quantity} {result.ticket.quantity === 1 ? "ticket" : "tickets"}</p>
            {result.attendee?.email && <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", margin: 0 }}>{result.attendee.email}</p>}
          </div>
        )}

        {result.status === "used"    && <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", maxWidth: 300, lineHeight: 1.7, marginBottom: 24 }}>This ticket was already scanned at entry.</p>}
        {result.status === "invalid" && <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", maxWidth: 300, lineHeight: 1.7, marginBottom: 24 }}>This QR code could not be matched to any ticket.</p>}

        {/* Check-in button */}
        {result.status === "valid" && !showPin && (
          <button onClick={handleCheckin} disabled={checkin.isPending} data-testid="btn-checkin"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "15px 36px", background: "linear-gradient(135deg,#4ade80,#22c55e)", border: "none", color: "#0a061a", fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: checkin.isPending ? "not-allowed" : "pointer", opacity: checkin.isPending ? 0.7 : 1, marginBottom: 12 }}>
            {checkin.isPending ? <><Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> Checking in…</> : <><LogIn size={13} /> Check In</>}
          </button>
        )}

        {/* PIN entry */}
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

  /* ── Scanner / idle / manual / cam-error screens ── */
  const isActive  = phase === "scanning";
  const isStarting = phase === "starting";

  return (
    <div style={{ minHeight: "100vh", background: "#0a061a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "36px 24px", textAlign: "center" }}>
      <p style={{ fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: 16 }}>V Powered Brands · Staff Portal</p>
      <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(24px,6vw,42px)", fontWeight: 300, color: "#f5f0e8", marginBottom: 6 }}>Ticket Validation</h1>
      <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", marginBottom: 32, lineHeight: 1.7 }}>
        {phase === "manual" ? "Enter the ticket token manually." : "Scan a guest QR code to validate entry."}
      </p>

      {/* ── Scanner box — ALWAYS mounted, visibility toggled ── */}
      <div style={{
        position: "relative", width: 300, height: 300, marginBottom: 20,
        display: (isActive || isStarting) ? "block" : "none",
      }}>
        {/* html5-qrcode renders video inside this div — NEVER unmount it */}
        <div id="vpb-qr-reader" style={{ width: 300, height: 300, overflow: "hidden", borderRadius: 6, background: "#000" }} />

        {/* Corner brackets + scan line overlay */}
        {isActive && (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {/* TL */ }<div style={{ position: "absolute", top: 38, left: 38, width: 28, height: 28, borderTop: "3px solid #4ade80", borderLeft: "3px solid #4ade80" }} />
            {/* TR */ }<div style={{ position: "absolute", top: 38, right: 38, width: 28, height: 28, borderTop: "3px solid #4ade80", borderRight: "3px solid #4ade80" }} />
            {/* BL */ }<div style={{ position: "absolute", bottom: 38, left: 38, width: 28, height: 28, borderBottom: "3px solid #4ade80", borderLeft: "3px solid #4ade80" }} />
            {/* BR */ }<div style={{ position: "absolute", bottom: 38, right: 38, width: 28, height: 28, borderBottom: "3px solid #4ade80", borderRight: "3px solid #4ade80" }} />
            <div style={{ position: "absolute", left: 39, right: 39, height: 2, background: "linear-gradient(90deg,transparent,#4ade80,transparent)", boxShadow: "0 0 10px #4ade80", animation: "scanLine 2s ease-in-out infinite" }} />
          </div>
        )}

        {isStarting && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6 }}>
            <Loader2 size={36} color="#4ade80" style={{ animation: "spin 1s linear infinite" }} />
          </div>
        )}
      </div>

      {/* Hint while scanning */}
      {isActive && <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", letterSpacing: "0.2em", marginBottom: 20 }}>Point camera at a ticket QR code</p>}

      {/* Camera error message */}
      {phase === "cam-error" && (
        <div style={{ background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.25)", padding: "16px 20px", maxWidth: 340, marginBottom: 20, fontSize: "13px", color: "#f87171", lineHeight: 1.7, textAlign: "left" }}>
          {camError}
        </div>
      )}

      {/* Manual input */}
      {phase === "manual" && (
        <div style={{ width: "100%", maxWidth: 380, marginBottom: 20 }}>
          <input type="text" value={manualVal} onChange={e => setManualVal(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === "Enter" && manualVal.trim() && verify(manualVal.trim())}
            placeholder="VPB-POWERED--XXXXXXXX" data-testid="input-token" autoFocus
            style={{ width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,78,205,0.3)", color: "#f5f0e8", fontSize: "13px", fontFamily: "monospace", letterSpacing: "0.08em", marginBottom: 10, outline: "none", boxSizing: "border-box" }} />
          <button onClick={() => manualVal.trim() && verify(manualVal.trim())} data-testid="btn-validate"
            style={{ width: "100%", padding: 14, background: "linear-gradient(135deg,#ff4ecd,#d066ff)", border: "none", color: "#fff", fontSize: "11px", fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer" }}>
            Validate Ticket
          </button>
        </div>
      )}

      {/* Primary action buttons */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        {!isActive && !isStarting && phase !== "manual" && (
          <button onClick={startCamera} data-testid="btn-scan"
            style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "15px 36px", background: "linear-gradient(135deg,rgba(255,78,205,0.12),rgba(208,102,255,0.12))", border: "1px solid rgba(255,78,205,0.5)", color: "#ff4ecd", fontSize: "11px", fontWeight: 600, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer" }}>
            <ScanLine size={14} /> Scan Ticket
          </button>
        )}

        {isActive && (
          <button onClick={stopCamera} data-testid="btn-stop"
            style={{ padding: "10px 22px", background: "transparent", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.4)", fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", cursor: "pointer" }}>
            Stop Camera
          </button>
        )}

        {/* Toggle manual input */}
        <button
          onClick={() => setPhase(p => p === "manual" ? "idle" : "manual")}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: "rgba(255,255,255,0.28)", fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", cursor: "pointer", padding: "6px 0" }}>
          <Keyboard size={10} /> {phase === "manual" ? "Back to scanner" : "Enter token manually"}
        </button>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes scanLine {
          0%   { top: 40px;  opacity: 0; }
          8%   { opacity: 1; }
          92%  { opacity: 1; }
          100% { top: 262px; opacity: 0; }
        }
        #vpb-qr-reader video  { width: 100% !important; height: 100% !important; object-fit: cover; }
        #vpb-qr-reader canvas { width: 100% !important; height: 100% !important; }
        #vpb-qr-reader img    { display: none !important; }
        #vpb-qr-reader > div > div:last-child { display: none !important; }
      `}</style>
    </div>
  );
}
