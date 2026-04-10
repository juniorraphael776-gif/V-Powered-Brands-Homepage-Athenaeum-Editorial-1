import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";

/* ── Fixed ticket launch date — 1 week from April 8, 2026 ── */
const LAUNCH_DATE = new Date("2026-04-11T12:00:00-04:00"); /* April 11, 2026 · 12 PM ET — 24h window */

/* ── Countdown hook ── */
function useCountdown(target: Date) {
  const calc = () => Math.max(0, target.getTime() - Date.now());
  const [ms, setMs] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setMs(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  const total = Math.floor(ms / 1000);
  const d     = Math.floor(total / 86400);
  const h     = Math.floor((total % 86400) / 3600);
  const m     = Math.floor((total % 3600) / 60);
  const s     = total % 60;
  const pad   = (n: number) => String(n).padStart(2, "0");
  return { d: pad(d), h: pad(h), m: pad(m), s: pad(s), done: ms === 0 };
}

/* ── Particle dots ── */
function Particles() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 0 }}>
      {Array.from({ length: 28 }).map((_, i) => (
        <div key={i} style={{
          position: "absolute",
          width: i % 3 === 0 ? "2px" : "1px",
          height: i % 3 === 0 ? "2px" : "1px",
          borderRadius: "50%",
          background: i % 4 === 0 ? "#ff4ecd" : i % 4 === 1 ? "#d066ff" : "rgba(255,255,255,0.25)",
          left: `${(i * 37 + 5) % 100}%`,
          top:  `${(i * 23 + 10) % 100}%`,
          animation: `floatDot ${7 + (i % 6)}s ease-in-out infinite`,
          animationDelay: `${(i * 0.4) % 5}s`,
          opacity: 0.6,
        }} />
      ))}
      <style>{`
        @keyframes floatDot {
          0%,100% { transform: translateY(0px) scale(1); opacity: 0.4; }
          50%      { transform: translateY(-22px) scale(1.5); opacity: 0.9; }
        }
      `}</style>
    </div>
  );
}

/* ── Countdown digit block ── */
function Digit({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
      <div style={{
        position: "relative",
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,78,205,0.25)",
        padding: "clamp(18px,4vw,32px) clamp(20px,5vw,44px)",
        minWidth: "clamp(72px,16vw,110px)",
        textAlign: "center",
      }}>
        {/* Glow */}
        <div style={{
          position: "absolute", inset: 0, borderRadius: 0,
          boxShadow: "0 0 40px rgba(255,78,205,0.12) inset, 0 0 60px rgba(208,102,255,0.06)",
          pointerEvents: "none",
        }} />
        <span style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: "clamp(44px,10vw,88px)",
          fontWeight: 300,
          color: "#f5f0e8",
          lineHeight: 1,
          display: "block",
          letterSpacing: "-0.02em",
          textShadow: "0 0 30px rgba(255,78,205,0.5), 0 0 60px rgba(208,102,255,0.3)",
        }}>
          {value}
        </span>
      </div>
      <span style={{
        fontSize: "8px", letterSpacing: "0.45em", textTransform: "uppercase",
        color: "rgba(255,255,255,0.3)", fontWeight: 500,
      }}>
        {label}
      </span>
    </div>
  );
}

/* ── Separator ── */
function Sep() {
  return (
    <div style={{
      alignSelf: "flex-start", paddingTop: "clamp(24px,5vw,48px)",
      fontFamily: "'Cormorant Garamond', serif",
      fontSize: "clamp(32px,7vw,64px)", fontWeight: 300, color: "rgba(255,78,205,0.5)",
      lineHeight: 1,
    }}>
      :
    </div>
  );
}

/* ══════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════ */
export default function Launch() {
  const { d, h, m, s, done } = useCountdown(LAUNCH_DATE);
  const [email, setEmail]     = useState("");
  const [status, setStatus]   = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errMsg, setErrMsg]   = useState("");
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = "Tickets Launching Soon — Powered by Purpose";
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  const handleNotify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setErrMsg("");
    try {
      const res  = await fetch("/api/waitlist", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setStatus("done");
    } catch (err: any) {
      setErrMsg(err.message || "Could not save your email. Try again.");
      setStatus("error");
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a061a",
      color: "#f5f0e8",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "clamp(32px,6vw,80px) clamp(20px,5vw,48px)",
      position: "relative",
      overflow: "hidden",
      fontFamily: "'Inter', sans-serif",
    }}>
      <Particles />

      {/* Ambient glow orbs */}
      <div style={{ position: "fixed", width: "60vw", height: "60vw", maxWidth: 600, maxHeight: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(208,102,255,0.07) 0%, transparent 70%)", top: "-10%", right: "-10%", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", width: "50vw", height: "50vw", maxWidth: 500, maxHeight: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,78,205,0.05) 0%, transparent 70%)", bottom: "-10%", left: "-5%",  pointerEvents: "none", zIndex: 0 }} />

      {/* ── Back link ── */}
      <div style={{ position: "fixed", top: 24, left: 28, zIndex: 10 }}>
        <Link href="/tickets" style={{
          display: "flex", alignItems: "center", gap: 6,
          fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase",
          color: "rgba(255,255,255,0.35)", textDecoration: "none",
          transition: "color .2s",
        }}
          onMouseEnter={e => (e.currentTarget.style.color = "#ff4ecd")}
          onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.35)")}
        >
          ← Back
        </Link>
      </div>

      {/* ── VPB wordmark ── */}
      <p style={{
        fontSize: 9, letterSpacing: "0.55em", textTransform: "uppercase",
        color: "#ff4ecd", marginBottom: "clamp(32px,6vw,56px)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(8px)",
        transition: "all 0.7s ease",
        position: "relative", zIndex: 1,
      }}>
        V Powered Brands
      </p>

      {/* ── Main card ── */}
      <div style={{
        position: "relative", zIndex: 1, textAlign: "center", maxWidth: 760, width: "100%",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: "all 0.8s ease 0.1s",
      }}>

        {/* Badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          padding: "5px 16px",
          border: "1px solid rgba(255,78,205,0.35)",
          marginBottom: "clamp(20px,4vw,32px)",
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ff4ecd", boxShadow: "0 0 8px #ff4ecd", display: "block" }} />
          <span style={{ fontSize: 9, letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)" }}>
            Limited access · Early release
          </span>
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: "clamp(38px,9vw,84px)",
          fontWeight: 300,
          lineHeight: 1.0,
          marginBottom: "clamp(10px,2vw,18px)",
          color: "#f5f0e8",
        }}>
          Tickets Launching
          <br />
          <em style={{
            background: "linear-gradient(135deg, #ff4ecd, #ff7be5, #d066ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontStyle: "italic",
          }}>
            Soon
          </em>
        </h1>

        <p style={{
          fontSize: "clamp(13px,2vw,16px)",
          color: "rgba(255,255,255,0.4)",
          marginBottom: "clamp(36px,7vw,60px)",
          letterSpacing: "0.04em",
        }}>
          Be ready. Limited seats available.
        </p>

        {/* ── Countdown ── */}
        {done ? (
          <div style={{
            padding: "28px 40px",
            border: "1px solid rgba(255,78,205,0.4)",
            background: "rgba(255,78,205,0.06)",
            marginBottom: "clamp(36px,7vw,60px)",
          }}>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(24px,5vw,40px)", fontWeight: 300, color: "#ff4ecd" }}>
              Tickets are live — check back now!
            </p>
          </div>
        ) : (
          <div style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: "clamp(8px,2vw,16px)",
            marginBottom: "clamp(14px,3vw,22px)",
            flexWrap: "wrap",
          }}>
            <Digit value={d} label="Days" />
            <Sep />
            <Digit value={h} label="Hours" />
            <Sep />
            <Digit value={m} label="Minutes" />
            <Sep />
            <Digit value={s} label="Seconds" />
          </div>
        )}

        <div style={{ marginBottom: "clamp(44px,8vw,72px)", display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", letterSpacing: "0.25em", textTransform: "uppercase" }}>
            Early access opening shortly
          </p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.18)", letterSpacing: "0.1em" }}>
            We are finalizing payments and security
          </p>
        </div>

        {/* ── Divider ── */}
        <div style={{ width: "clamp(48px,12vw,80px)", height: 1, background: "linear-gradient(90deg,transparent,rgba(255,78,205,0.4),transparent)", margin: "0 auto clamp(36px,7vw,56px)" }} />

        {/* ── Waitlist ── */}
        <div>
          <p style={{
            fontSize: 9, letterSpacing: "0.45em", textTransform: "uppercase",
            color: "rgba(255,255,255,0.25)", marginBottom: 16,
          }}>
            Get notified when tickets go live
          </p>

          {status === "done" ? (
            <div style={{
              padding: "clamp(18px,4vw,28px) clamp(24px,6vw,48px)",
              border: "1px solid rgba(74,222,128,0.3)",
              background: "rgba(74,222,128,0.04)",
              display: "inline-block",
            }}>
              <p style={{ fontSize: 13, color: "#4ade80", letterSpacing: "0.05em" }}>
                ✓ You're on the list — we'll notify you first.
              </p>
            </div>
          ) : (
            <form onSubmit={handleNotify} style={{
              display: "flex",
              gap: "0",
              maxWidth: 440,
              margin: "0 auto",
              flexWrap: "wrap",
              justifyContent: "center",
            }}>
              <input
                ref={inputRef}
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                data-testid="waitlist-email"
                style={{
                  flex: "1 1 220px",
                  padding: "14px 18px",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRight: "none",
                  color: "#f5f0e8",
                  fontSize: 13,
                  outline: "none",
                  minWidth: 0,
                  transition: "border-color .2s",
                }}
                onFocus={e  => { e.target.style.borderColor = "rgba(255,78,205,0.5)"; }}
                onBlur={e   => { e.target.style.borderColor = "rgba(255,255,255,0.12)"; }}
              />
              <button
                type="submit"
                disabled={status === "loading"}
                data-testid="waitlist-submit"
                style={{
                  flex: "0 0 auto",
                  padding: "14px 24px",
                  background: status === "loading" ? "rgba(255,78,205,0.3)" : "linear-gradient(135deg,#ff4ecd,#d066ff)",
                  border: "none",
                  color: "#fff",
                  fontSize: 10,
                  letterSpacing: "0.35em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  cursor: status === "loading" ? "wait" : "pointer",
                  whiteSpace: "nowrap",
                  transition: "opacity .2s",
                }}
                onMouseEnter={e => { if (status !== "loading") (e.currentTarget as HTMLButtonElement).style.opacity = "0.85"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
              >
                {status === "loading" ? "Saving…" : "Notify Me"}
              </button>

              {/* Separate row on mobile */}
              <div style={{ width: "100%", marginTop: status === "error" ? 10 : 0 }}>
                {status === "error" && (
                  <p style={{ fontSize: 11, color: "#f87171", textAlign: "center" }}>{errMsg}</p>
                )}
              </div>
            </form>
          )}
        </div>

        {/* ── Event info footer ── */}
        <div style={{
          marginTop: "clamp(52px,10vw,80px)",
          paddingTop: "clamp(24px,4vw,36px)",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}>
          <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(17px,3.5vw,24px)", fontWeight: 300, color: "rgba(255,255,255,0.6)" }}>
            Powered by Purpose: The Launch
          </p>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", letterSpacing: "0.15em" }}>
            Thursday, May 21, 2026 · 6:30 PM ET · UMass Club, Boston MA
          </p>
        </div>
      </div>

      {/* ── Global CSS ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a061a; }
        ::placeholder { color: rgba(255,255,255,0.2); }
      `}</style>
    </div>
  );
}
