import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CheckCircle2, XCircle, AlertTriangle, Loader2, LogIn, ScanLine, KeyboardIcon } from "lucide-react";

type VerifyStatus = "valid" | "used" | "invalid";

interface VerifyResult {
  status: VerifyStatus;
  message: string;
  ticket?: { id: string; tier: string; quantity: number; eventName: string };
  attendee?: { firstName: string | null; lastName: string | null; email: string };
}

const STATUS_CONFIG: Record<VerifyStatus, {
  bg: string; border: string; icon: typeof CheckCircle2;
  iconColor: string; label: string; labelColor: string;
}> = {
  valid: {
    bg: "#0d2b1b", border: "rgba(74,222,128,0.35)", icon: CheckCircle2,
    iconColor: "#4ade80", label: "VALID — ADMIT", labelColor: "#4ade80",
  },
  used: {
    bg: "#2b1a06", border: "rgba(251,146,60,0.35)", icon: AlertTriangle,
    iconColor: "#fb923c", label: "ALREADY USED", labelColor: "#fb923c",
  },
  invalid: {
    bg: "#2b0d0d", border: "rgba(248,113,113,0.35)", icon: XCircle,
    iconColor: "#f87171", label: "INVALID TICKET", labelColor: "#f87171",
  },
};

/* ── Token extraction ─────────────────────────────── */
function extractToken(scanned: string): string {
  try {
    const url = new URL(scanned);
    const token = url.searchParams.get("token");
    if (token) return token;
  } catch {}
  return scanned.trim();
}

function useUrlToken(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("token");
}

/* ── Staff PIN ────────────────────────────────────── */
function useStaffPIN() {
  const [pin, setPin] = useState<string | null>(() => {
    try { return sessionStorage.getItem("vpb_staff_pin"); } catch { return null; }
  });
  const savePin = (v: string) => {
    try { sessionStorage.setItem("vpb_staff_pin", v); } catch {}
    setPin(v);
  };
  const clearPin = () => {
    try { sessionStorage.removeItem("vpb_staff_pin"); } catch {}
    setPin(null);
  };
  return { pin, savePin, clearPin };
}

/* ── QR Scanner component ─────────────────────────── */
function QRScanner({ onScan }: { onScan: (token: string) => void }) {
  const [isScanning, setIsScanning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const scannerRef = useRef<any>(null);
  const scannedRef = useRef(false);

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {}
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  const startScanner = async () => {
    setCameraError(null);
    setIsStarting(true);
    scannedRef.current = false;
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const qr = new Html5Qrcode("vpb-qr-reader");
      scannerRef.current = qr;

      await qr.start(
        { facingMode: "environment" },
        {
          fps: 15,
          qrbox: { width: 230, height: 230 },
          aspectRatio: 1.0,
          disableFlip: false,
        },
        (decodedText: string) => {
          if (scannedRef.current) return;
          scannedRef.current = true;
          const token = extractToken(decodedText);
          stopScanner().then(() => onScan(token));
        },
        () => {} // ignore individual frame failures
      );
      setIsScanning(true);
    } catch (err: any) {
      const msg = err?.message || String(err);
      if (msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("denied")) {
        setCameraError("Camera access denied. Please allow camera permissions and try again.");
      } else if (msg.toLowerCase().includes("https") || msg.toLowerCase().includes("secure")) {
        setCameraError("Camera requires HTTPS. Use the published app URL or enter the token manually.");
      } else {
        setCameraError("Could not start camera. Try entering the token manually.");
      }
    } finally {
      setIsStarting(false);
    }
  };

  useEffect(() => {
    return () => { stopScanner(); };
  }, []);

  // Manual fallback form
  if (showManual) {
    return (
      <div style={{ width: "100%", maxWidth: "400px" }}>
        <p style={{ fontSize: "10px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginBottom: "16px", textAlign: "center" }}>
          Enter Ticket Token Manually
        </p>
        <input
          type="text"
          value={manualToken}
          onChange={(e) => setManualToken(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === "Enter" && manualToken.trim() && onScan(manualToken.trim())}
          placeholder="VPB-POWERED--XXXXXXXX"
          data-testid="input-token"
          autoFocus
          style={{
            width: "100%", padding: "14px 16px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,78,205,0.3)",
            color: "#f5f0e8", fontSize: "13px",
            fontFamily: "monospace", letterSpacing: "0.08em",
            marginBottom: "12px", outline: "none", boxSizing: "border-box",
          }}
        />
        <button
          onClick={() => manualToken.trim() && onScan(manualToken.trim())}
          data-testid="btn-validate"
          style={{
            width: "100%", padding: "14px",
            background: "linear-gradient(135deg, #ff4ecd, #d066ff)",
            border: "none", color: "#fff",
            fontSize: "10px", fontWeight: 700,
            letterSpacing: "0.4em", textTransform: "uppercase",
            cursor: "pointer", marginBottom: "16px",
          }}
        >
          Validate Ticket
        </button>
        <button
          onClick={() => setShowManual(false)}
          style={{
            width: "100%", padding: "12px",
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.4)",
            fontSize: "10px", letterSpacing: "0.3em",
            textTransform: "uppercase", cursor: "pointer",
          }}
        >
          ← Back to Scanner
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", maxWidth: "380px", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}>
      {/* Scanner viewport */}
      {isScanning && (
        <div style={{ position: "relative", width: "300px", height: "300px" }}>
          {/* html5-qrcode renders video here */}
          <div
            id="vpb-qr-reader"
            style={{ width: "300px", height: "300px", overflow: "hidden", borderRadius: "4px" }}
          />

          {/* Corner bracket overlay */}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {/* Top-left */}
            <div style={{ position: "absolute", top: 35, left: 35, width: 32, height: 32,
              borderTop: "3px solid #4ade80", borderLeft: "3px solid #4ade80" }} />
            {/* Top-right */}
            <div style={{ position: "absolute", top: 35, right: 35, width: 32, height: 32,
              borderTop: "3px solid #4ade80", borderRight: "3px solid #4ade80" }} />
            {/* Bottom-left */}
            <div style={{ position: "absolute", bottom: 35, left: 35, width: 32, height: 32,
              borderBottom: "3px solid #4ade80", borderLeft: "3px solid #4ade80" }} />
            {/* Bottom-right */}
            <div style={{ position: "absolute", bottom: 35, right: 35, width: 32, height: 32,
              borderBottom: "3px solid #4ade80", borderRight: "3px solid #4ade80" }} />
            {/* Animated scan line */}
            <div className="vpb-scan-line" style={{
              position: "absolute",
              left: "36px", right: "36px",
              height: "2px",
              background: "linear-gradient(90deg, transparent, #4ade80, transparent)",
              boxShadow: "0 0 8px #4ade80",
              animation: "vpbScan 2s ease-in-out infinite",
            }} />
          </div>
        </div>
      )}

      {!isScanning && (
        <div id="vpb-qr-reader" style={{ display: "none" }} />
      )}

      {/* Camera error */}
      {cameraError && (
        <div style={{
          background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)",
          padding: "14px 20px", maxWidth: "340px",
          fontSize: "12px", color: "#f87171", lineHeight: 1.6, textAlign: "center",
        }}>
          {cameraError}
        </div>
      )}

      {/* Hint text */}
      {isScanning && (
        <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", letterSpacing: "0.2em", textAlign: "center" }}>
          Point at a ticket QR code
        </p>
      )}

      {/* Buttons */}
      {!isScanning ? (
        <button
          onClick={startScanner}
          disabled={isStarting}
          data-testid="btn-scan"
          style={{
            display: "inline-flex", alignItems: "center", gap: "10px",
            padding: "16px 40px",
            background: "linear-gradient(135deg, rgba(255,78,205,0.15), rgba(208,102,255,0.15))",
            border: "1px solid rgba(255,78,205,0.5)",
            color: "#ff4ecd", fontSize: "11px", fontWeight: 600,
            letterSpacing: "0.4em", textTransform: "uppercase",
            cursor: isStarting ? "not-allowed" : "pointer",
            opacity: isStarting ? 0.7 : 1,
          }}
        >
          {isStarting
            ? <><Loader2 size={14} style={{ animation: "vpbSpin 1s linear infinite" }} /> Starting...</>
            : <><ScanLine size={14} /> Scan Ticket</>
          }
        </button>
      ) : (
        <button
          onClick={stopScanner}
          data-testid="btn-stop-scan"
          style={{
            padding: "10px 24px",
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "rgba(255,255,255,0.4)",
            fontSize: "10px", letterSpacing: "0.3em",
            textTransform: "uppercase", cursor: "pointer",
          }}
        >
          Stop Camera
        </button>
      )}

      {/* Manual fallback link */}
      {!isScanning && (
        <button
          onClick={() => setShowManual(true)}
          style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            background: "transparent", border: "none",
            color: "rgba(255,255,255,0.3)", fontSize: "10px",
            letterSpacing: "0.3em", textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          <KeyboardIcon size={10} /> Enter token manually
        </button>
      )}
    </div>
  );
}

/* ── Result screen ────────────────────────────────── */
function ResultScreen({
  result, token, onReset, onCheckedIn,
}: {
  result: VerifyResult; token: string; onReset: () => void; onCheckedIn: (name: string) => void;
}) {
  const cfg = STATUS_CONFIG[result.status];
  const Icon = cfg.icon;
  const { pin, savePin, clearPin } = useStaffPIN();
  const [showPin, setShowPin] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const pinRef = useRef<HTMLInputElement>(null);

  const checkinMutation = useMutation({
    mutationFn: async (staffPin: string) => {
      const res = await fetch(`/api/tickets/checkin/${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-staff-pin": staffPin },
        credentials: "include",
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Failed"); }
      return res.json();
    },
    onSuccess: (data) => {
      const name = `${data.attendee?.firstName || ""} ${data.attendee?.lastName || ""}`.trim() || "Guest";
      onCheckedIn(name);
    },
    onError: (err: Error) => {
      if (err.message.includes("Unauthorized") || err.message.includes("PIN")) {
        clearPin(); setPinError("Wrong PIN. Try again."); setPinInput("");
        setTimeout(() => pinRef.current?.focus(), 100);
      } else {
        setPinError(err.message);
      }
    },
  });

  const handleCheckin = () => {
    if (pin) { checkinMutation.mutate(pin); }
    else { setShowPin(true); setTimeout(() => pinRef.current?.focus(), 100); }
  };

  const attendeeName = result.attendee
    ? `${result.attendee.firstName || ""} ${result.attendee.lastName || ""}`.trim() || result.attendee.email
    : null;

  return (
    <div style={{
      minHeight: "100vh", background: cfg.bg,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "40px 24px", textAlign: "center",
      transition: "background 0.3s ease",
    }}>
      {/* Icon */}
      <div style={{
        width: 96, height: 96, borderRadius: "50%",
        background: `${cfg.iconColor}18`, border: `2px solid ${cfg.iconColor}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 28,
      }}>
        <Icon size={48} color={cfg.iconColor} />
      </div>

      {/* Label */}
      <p style={{ fontSize: "11px", letterSpacing: "0.6em", textTransform: "uppercase", color: cfg.labelColor, marginBottom: 16, fontWeight: 600 }}>
        {cfg.label}
      </p>

      {/* Name */}
      {attendeeName && (
        <h1 style={{
          fontFamily: "Cormorant Garamond, serif",
          fontSize: "clamp(28px, 8vw, 52px)", fontWeight: 300,
          color: "#f5f0e8", lineHeight: 1.1, marginBottom: 12,
        }}>
          {attendeeName}
        </h1>
      )}

      {/* Ticket info */}
      {result.ticket && (
        <div style={{
          background: `${cfg.iconColor}10`, border: `1px solid ${cfg.border}`,
          padding: "18px 28px", marginTop: 16, marginBottom: 28, maxWidth: 360, width: "100%",
        }}>
          <p style={{ fontSize: "10px", letterSpacing: "0.3em", textTransform: "uppercase", color: cfg.labelColor, margin: "0 0 8px" }}>
            {result.ticket.eventName}
          </p>
          <p style={{ fontSize: "17px", color: "#f5f0e8", margin: "0 0 4px" }}>
            {result.ticket.tier} · {result.ticket.quantity} {result.ticket.quantity === 1 ? "ticket" : "tickets"}
          </p>
          {result.attendee?.email && (
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", margin: 0 }}>
              {result.attendee.email}
            </p>
          )}
        </div>
      )}

      {/* Check-in button */}
      {result.status === "valid" && !showPin && (
        <button
          onClick={handleCheckin}
          disabled={checkinMutation.isPending}
          data-testid="btn-checkin"
          style={{
            display: "inline-flex", alignItems: "center", gap: 10,
            padding: "16px 40px",
            background: "linear-gradient(135deg, #4ade80, #22c55e)",
            border: "none", color: "#0a061a",
            fontSize: "11px", fontWeight: 700,
            letterSpacing: "0.4em", textTransform: "uppercase",
            cursor: checkinMutation.isPending ? "not-allowed" : "pointer",
            opacity: checkinMutation.isPending ? 0.7 : 1,
            marginBottom: 12,
          }}
        >
          {checkinMutation.isPending
            ? <><Loader2 size={14} style={{ animation: "vpbSpin 1s linear infinite" }} /> Checking in...</>
            : <><LogIn size={14} /> Check In</>
          }
        </button>
      )}

      {/* PIN input */}
      {showPin && result.status === "valid" && (
        <div style={{ width: "100%", maxWidth: 300, marginBottom: 16 }}>
          <p style={{ fontSize: "10px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginBottom: 12 }}>
            Staff PIN
          </p>
          <input
            ref={pinRef}
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && pinInput.trim() && (savePin(pinInput.trim()), checkinMutation.mutate(pinInput.trim()))}
            placeholder="••••••"
            data-testid="input-staff-pin"
            style={{
              width: "100%", padding: "14px 16px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "#f5f0e8", fontSize: "22px",
              letterSpacing: "0.4em", textAlign: "center",
              marginBottom: 8, outline: "none", boxSizing: "border-box",
            }}
          />
          {pinError && <p style={{ fontSize: "12px", color: "#f87171", marginBottom: 10 }}>{pinError}</p>}
          <button
            onClick={() => { if (pinInput.trim()) { savePin(pinInput.trim()); checkinMutation.mutate(pinInput.trim()); } }}
            disabled={checkinMutation.isPending}
            data-testid="btn-pin-submit"
            style={{
              width: "100%", padding: 14, background: "#4ade80",
              border: "none", color: "#0a061a", fontSize: "11px",
              fontWeight: 700, letterSpacing: "0.4em", textTransform: "uppercase", cursor: "pointer",
            }}
          >
            {checkinMutation.isPending ? "Verifying..." : "Confirm"}
          </button>
        </div>
      )}

      {/* Context message */}
      {result.status === "used" && (
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", maxWidth: 300, lineHeight: 1.7 }}>
          This ticket was already scanned at entry.
        </p>
      )}
      {result.status === "invalid" && (
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", maxWidth: 300, lineHeight: 1.7 }}>
          This QR code could not be matched to any ticket.
        </p>
      )}

      {/* Scan again */}
      <button
        onClick={onReset}
        data-testid="btn-scan-again"
        style={{
          marginTop: 24, padding: "10px 24px",
          background: "transparent", border: "1px solid rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.35)", fontSize: "10px",
          letterSpacing: "0.35em", textTransform: "uppercase", cursor: "pointer",
          display: "inline-flex", alignItems: "center", gap: 8,
        }}
      >
        <ScanLine size={11} /> Scan Next Ticket
      </button>
    </div>
  );
}

/* ── Checked-in flash ─────────────────────────────── */
function CheckedInFlash({ name, onReset }: { name: string; onReset: () => void }) {
  useEffect(() => {
    const t = setTimeout(onReset, 4000);
    return () => clearTimeout(t);
  }, [onReset]);

  return (
    <div style={{
      minHeight: "100vh", background: "#052a14",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      textAlign: "center", padding: "40px 24px",
    }}>
      <div style={{
        width: 120, height: 120, borderRadius: "50%",
        background: "rgba(74,222,128,0.12)", border: "2px solid #4ade80",
        display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28,
      }}>
        <CheckCircle2 size={60} color="#4ade80" />
      </div>
      <p style={{ fontSize: "11px", letterSpacing: "0.6em", textTransform: "uppercase", color: "#4ade80", marginBottom: 12 }}>
        Checked In
      </p>
      <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(36px, 9vw, 60px)", fontWeight: 300, color: "#f5f0e8", margin: "0 0 12px" }}>
        {name}
      </h1>
      <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginBottom: 32 }}>
        Welcome to Powered by Purpose.
      </p>
      <p style={{ fontSize: "10px", letterSpacing: "0.3em", color: "rgba(255,255,255,0.2)" }}>
        Next scan in 4 seconds...
      </p>
    </div>
  );
}

/* ── Main page ────────────────────────────────────── */
export default function ValidateTicket() {
  const urlToken = useUrlToken();
  const [token, setToken] = useState<string | null>(urlToken);
  const [checkedInName, setCheckedInName] = useState<string | null>(null);

  const handleReset = () => {
    setToken(null);
    setCheckedInName(null);
    // Clear URL params without reload
    if (typeof window !== "undefined" && window.history.pushState) {
      window.history.pushState({}, "", "/validate");
    }
  };

  const { data, isLoading, isError } = useQuery<VerifyResult>({
    queryKey: ["/api/tickets/verify", token],
    queryFn: async () => {
      const res = await fetch(`/api/tickets/verify/${encodeURIComponent(token!)}`);
      if (res.status === 404) return { status: "invalid" as const, message: "Ticket not found" };
      if (!res.ok) return { status: "invalid" as const, message: "Server error" };
      return res.json();
    },
    enabled: !!token,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  // Checked-in flash screen
  if (checkedInName) {
    return <CheckedInFlash name={checkedInName} onReset={handleReset} />;
  }

  // Loading after scan
  if (token && isLoading) {
    return (
      <div style={{
        minHeight: "100vh", background: "#0a061a",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 16,
      }}>
        <Loader2 size={44} color="#ff4ecd" style={{ animation: "vpbSpin 1s linear infinite" }} />
        <p style={{ fontSize: "11px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>
          Verifying ticket...
        </p>
        <style>{`@keyframes vpbSpin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Result screen
  if (token && (data || isError)) {
    const result: VerifyResult = data ?? { status: "invalid", message: "Could not verify" };
    return (
      <>
        <ResultScreen
          result={result}
          token={token}
          onReset={handleReset}
          onCheckedIn={(name) => setCheckedInName(name)}
        />
        <style>{`@keyframes vpbSpin { to { transform: rotate(360deg); } }`}</style>
      </>
    );
  }

  // Scanner / landing screen
  return (
    <div style={{
      minHeight: "100vh", background: "#0a061a",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "40px 24px", textAlign: "center",
    }}>
      <p style={{ fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: 20 }}>
        V Powered Brands · Staff Portal
      </p>
      <h1 style={{
        fontFamily: "Cormorant Garamond, serif",
        fontSize: "clamp(28px, 7vw, 48px)", fontWeight: 300,
        color: "#f5f0e8", marginBottom: 8,
      }}>
        Ticket Validation
      </h1>
      <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginBottom: 40, lineHeight: 1.7 }}>
        Scan a guest QR code to validate entry.
      </p>

      <QRScanner onScan={(scannedToken) => setToken(scannedToken)} />

      <style>{`
        @keyframes vpbSpin { to { transform: rotate(360deg); } }
        @keyframes vpbScan {
          0%   { top: 36px;  opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { top: 264px; opacity: 0; }
        }
        #vpb-qr-reader video {
          border-radius: 4px;
          object-fit: cover;
        }
        #vpb-qr-reader img { display: none !important; }
        #vpb-qr-reader > div:last-child { display: none !important; }
      `}</style>
    </div>
  );
}
