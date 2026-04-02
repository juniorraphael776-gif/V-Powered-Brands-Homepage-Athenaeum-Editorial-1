import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CheckCircle2, XCircle, AlertTriangle, Loader2, LogIn } from "lucide-react";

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
    bg: "#0d2b1b",
    border: "rgba(74,222,128,0.35)",
    icon: CheckCircle2,
    iconColor: "#4ade80",
    label: "VALID — ADMIT",
    labelColor: "#4ade80",
  },
  used: {
    bg: "#2b1a06",
    border: "rgba(251,146,60,0.35)",
    icon: AlertTriangle,
    iconColor: "#fb923c",
    label: "ALREADY USED",
    labelColor: "#fb923c",
  },
  invalid: {
    bg: "#2b0d0d",
    border: "rgba(248,113,113,0.35)",
    icon: XCircle,
    iconColor: "#f87171",
    label: "INVALID TICKET",
    labelColor: "#f87171",
  },
};

function useToken(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("token");
}

/* ── Staff PIN prompt ─────────────────────────────── */
function usePIN() {
  const [pin, setPin] = useState<string | null>(() => {
    try { return sessionStorage.getItem("vpb_staff_pin"); } catch { return null; }
  });

  const savePin = (value: string) => {
    try { sessionStorage.setItem("vpb_staff_pin", value); } catch {}
    setPin(value);
  };

  const clearPin = () => {
    try { sessionStorage.removeItem("vpb_staff_pin"); } catch {}
    setPin(null);
  };

  return { pin, savePin, clearPin };
}

/* ── Animated result display ─────────────────────── */
function ResultScreen({
  result,
  token,
  onCheckedIn,
}: {
  result: VerifyResult;
  token: string;
  onCheckedIn: () => void;
}) {
  const cfg = STATUS_CONFIG[result.status];
  const Icon = cfg.icon;
  const { pin, savePin, clearPin } = usePIN();
  const [showPinInput, setShowPinInput] = useState(false);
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
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Check-in failed");
      }
      return res.json();
    },
    onSuccess: () => {
      onCheckedIn();
    },
    onError: (err: Error) => {
      if (err.message.includes("Unauthorized")) {
        setPinError("Wrong PIN. Try again.");
        clearPin();
        setPinInput("");
        setTimeout(() => pinRef.current?.focus(), 100);
      } else {
        setPinError(err.message);
      }
    },
  });

  const handleCheckin = () => {
    if (pin) {
      checkinMutation.mutate(pin);
    } else {
      setShowPinInput(true);
      setTimeout(() => pinRef.current?.focus(), 100);
    }
  };

  const handlePinSubmit = () => {
    if (!pinInput.trim()) return;
    savePin(pinInput.trim());
    checkinMutation.mutate(pinInput.trim());
  };

  const attendeeName = result.attendee
    ? `${result.attendee.firstName || ""} ${result.attendee.lastName || ""}`.trim() || result.attendee.email
    : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: cfg.bg,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 24px",
      textAlign: "center",
      transition: "background 0.4s ease",
    }}>
      {/* Status icon */}
      <div style={{
        width: "96px",
        height: "96px",
        borderRadius: "50%",
        border: `2px solid ${cfg.iconColor}`,
        background: `${cfg.iconColor}18`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "28px",
        animation: "pulse 2s infinite",
      }}>
        <Icon size={48} color={cfg.iconColor} />
      </div>

      {/* Status label */}
      <p style={{
        fontSize: "11px",
        letterSpacing: "0.6em",
        textTransform: "uppercase",
        color: cfg.labelColor,
        marginBottom: "16px",
        fontWeight: 600,
      }}>
        {cfg.label}
      </p>

      {/* Attendee name */}
      {attendeeName && (
        <h1 style={{
          fontFamily: "Cormorant Garamond, serif",
          fontSize: "clamp(32px, 8vw, 56px)",
          fontWeight: 300,
          color: "#f5f0e8",
          lineHeight: 1.1,
          marginBottom: "12px",
        }}>
          {attendeeName}
        </h1>
      )}

      {/* Event + tier info */}
      {result.ticket && (
        <div style={{
          background: `${cfg.iconColor}10`,
          border: `1px solid ${cfg.border}`,
          padding: "20px 32px",
          marginTop: "20px",
          marginBottom: "32px",
          maxWidth: "380px",
          width: "100%",
        }}>
          <p style={{ fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase", color: cfg.labelColor, marginBottom: "10px" }}>
            {result.ticket.eventName}
          </p>
          <p style={{ fontSize: "18px", color: "#f5f0e8", margin: "0 0 4px" }}>
            {result.ticket.tier} · {result.ticket.quantity} {result.ticket.quantity === 1 ? "ticket" : "tickets"}
          </p>
          {result.attendee?.email && (
            <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", margin: 0 }}>
              {result.attendee.email}
            </p>
          )}
        </div>
      )}

      {/* Check-in button — only for valid tickets */}
      {result.status === "valid" && !showPinInput && (
        <button
          data-testid="btn-checkin"
          onClick={handleCheckin}
          disabled={checkinMutation.isPending}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "16px 40px",
            background: "linear-gradient(135deg, #4ade80, #22c55e)",
            border: "none",
            color: "#0a061a",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.4em",
            textTransform: "uppercase",
            cursor: checkinMutation.isPending ? "not-allowed" : "pointer",
            opacity: checkinMutation.isPending ? 0.7 : 1,
          }}
        >
          {checkinMutation.isPending ? (
            <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Checking in...</>
          ) : (
            <><LogIn size={14} /> Check In</>
          )}
        </button>
      )}

      {/* PIN input */}
      {showPinInput && result.status === "valid" && (
        <div style={{ width: "100%", maxWidth: "320px" }}>
          <p style={{ fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.45)", marginBottom: "12px" }}>
            Enter Staff PIN
          </p>
          <input
            ref={pinRef}
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handlePinSubmit()}
            placeholder="••••••"
            data-testid="input-staff-pin"
            style={{
              width: "100%",
              padding: "14px 16px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "#f5f0e8",
              fontSize: "20px",
              letterSpacing: "0.3em",
              textAlign: "center",
              marginBottom: "12px",
              outline: "none",
            }}
          />
          {pinError && (
            <p style={{ fontSize: "12px", color: "#f87171", marginBottom: "12px" }}>{pinError}</p>
          )}
          <button
            onClick={handlePinSubmit}
            disabled={checkinMutation.isPending}
            data-testid="btn-pin-submit"
            style={{
              width: "100%",
              padding: "14px",
              background: "#4ade80",
              border: "none",
              color: "#0a061a",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.4em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            {checkinMutation.isPending ? "Verifying..." : "Confirm"}
          </button>
        </div>
      )}

      {/* Already used message */}
      {result.status === "used" && (
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginTop: "8px", maxWidth: "320px", lineHeight: 1.7 }}>
          This ticket was already scanned at entry. Please contact staff if this is a mistake.
        </p>
      )}

      {/* Invalid message */}
      {result.status === "invalid" && (
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginTop: "8px", maxWidth: "320px", lineHeight: 1.7 }}>
          This QR code could not be matched to any ticket. Please contact staff for assistance.
        </p>
      )}
    </div>
  );
}

/* ── Checked-in success flash ─────────────────────── */
function CheckedInScreen({ name }: { name: string }) {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#052a14",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      padding: "40px 24px",
    }}>
      <div style={{
        width: "120px",
        height: "120px",
        borderRadius: "50%",
        background: "rgba(74,222,128,0.15)",
        border: "2px solid #4ade80",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "32px",
      }}>
        <CheckCircle2 size={60} color="#4ade80" />
      </div>
      <p style={{ fontSize: "11px", letterSpacing: "0.6em", textTransform: "uppercase", color: "#4ade80", marginBottom: "12px" }}>
        Checked In
      </p>
      <h1 style={{
        fontFamily: "Cormorant Garamond, serif",
        fontSize: "clamp(36px, 9vw, 64px)",
        fontWeight: 300,
        color: "#f5f0e8",
        margin: "0 0 12px",
      }}>
        {name}
      </h1>
      <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)" }}>Welcome to Powered by Purpose.</p>
    </div>
  );
}

/* ── Manual token input ───────────────────────────── */
function ManualInput({ onSubmit }: { onSubmit: (token: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a061a",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 24px",
    }}>
      <p style={{ fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: "24px" }}>
        V Powered Brands · Door Check
      </p>
      <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "32px", fontWeight: 300, color: "#f5f0e8", marginBottom: "8px" }}>
        Ticket Validation
      </h1>
      <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginBottom: "40px" }}>
        Scan a QR code or enter the ticket token manually.
      </p>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value.toUpperCase())}
        onKeyDown={(e) => e.key === "Enter" && value.trim() && onSubmit(value.trim())}
        placeholder="VPB-POWERED--XXXXXXXX-XXXXXXXX"
        data-testid="input-token"
        autoFocus
        style={{
          width: "100%",
          maxWidth: "440px",
          padding: "16px 20px",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,78,205,0.3)",
          color: "#f5f0e8",
          fontSize: "13px",
          fontFamily: "monospace",
          letterSpacing: "0.1em",
          marginBottom: "16px",
          outline: "none",
        }}
      />
      <button
        onClick={() => value.trim() && onSubmit(value.trim())}
        data-testid="btn-validate"
        style={{
          padding: "14px 32px",
          background: "linear-gradient(135deg, #ff4ecd, #d066ff)",
          border: "none",
          color: "#fff",
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.4em",
          textTransform: "uppercase",
          cursor: "pointer",
          width: "100%",
          maxWidth: "440px",
        }}
      >
        Validate Ticket
      </button>
    </div>
  );
}

/* ── Main page ────────────────────────────────────── */
export default function ValidateTicket() {
  const urlToken = useToken();
  const [manualToken, setManualToken] = useState<string | null>(null);
  const [checkedInName, setCheckedInName] = useState<string | null>(null);

  const token = urlToken || manualToken;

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
    refetchOnWindowFocus: false,
  });

  if (checkedInName) {
    return <CheckedInScreen name={checkedInName} />;
  }

  if (!token) {
    return <ManualInput onSubmit={setManualToken} />;
  }

  if (isLoading) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "#0a061a",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
      }}>
        <Loader2 size={40} color="#ff4ecd" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ fontSize: "11px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>
          Verifying ticket...
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ResultScreen
        result={{ status: "invalid", message: "Could not verify ticket" }}
        token={token}
        onCheckedIn={() => {}}
      />
    );
  }

  return (
    <>
      <ResultScreen
        result={data}
        token={token}
        onCheckedIn={() => {
          const name = data.attendee
            ? `${data.attendee.firstName || ""} ${data.attendee.lastName || ""}`.trim()
            : "Guest";
          setCheckedInName(name);
        }}
      />
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </>
  );
}
