import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Calendar, MapPin, Download, ArrowRight, Ticket, CalendarPlus, Smartphone } from "lucide-react";

interface TicketData {
  ticket: {
    id: string;
    tier: string;
    quantity: number;
    totalPaid: number;
    qrCode: string | null;
    qrCodeData: string | null;
    status: string;
  };
  attendee: {
    firstName: string | null;
    lastName: string | null;
    email: string;
  };
}

function useSessionId(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("session_id");
}

export default function TicketSuccess() {
  const [, navigate] = useLocation();
  const sessionId = useSessionId();

  /* Guard — no session_id means someone landed here directly */
  if (!sessionId || !sessionId.startsWith("cs_")) {
    navigate("/tickets");
    return null;
  }

  const { data, isLoading, isError, error, failureCount } = useQuery<TicketData>({
    queryKey: ["/api/tickets/session", sessionId],
    queryFn: async () => {
      const res = await fetch(`/api/tickets/session/${sessionId}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        /* 402 = payment not completed — don't retry */
        if (res.status === 402 || res.status === 400) {
          navigate("/tickets");
          return Promise.reject(new Error(body.error || "Payment not completed"));
        }
        throw new Error(body.error || "Failed to load ticket");
      }
      return res.json();
    },
    enabled: !!sessionId,
    staleTime: Infinity,
    retry: 4,
    retryDelay: (attempt) => Math.min(1500 * (attempt + 1), 6000),
  });

  return (
    <div style={{ background: "#0a061a", minHeight: "100vh" }}>
      <ParticleField />
      <Navigation />

      <section style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "120px clamp(20px, 5vw, 60px) 60px",
      }}>
        {isLoading && (
          <div style={{ textAlign: "center" }}>
            <div style={{
              width: "48px",
              height: "48px",
              border: "1px solid rgba(255,78,205,0.3)",
              borderTop: "1px solid #ff4ecd",
              borderRadius: "50%",
              margin: "0 auto 24px",
              animation: "spin 1s linear infinite",
            }} />
            <p style={{ fontSize: "11px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)" }}>
              {failureCount > 0 ? `Confirming payment… (${failureCount}/4)` : "Generating your ticket..."}
            </p>
          </div>
        )}

        {isError && (
          <div style={{ textAlign: "center", maxWidth: "480px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "0.4em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: "16px" }}>
              Something went wrong
            </p>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px", marginBottom: "32px", lineHeight: 1.7 }}>
              We couldn't load your ticket. Don't worry — if payment was completed, your ticket will be emailed to you shortly.
            </p>
            <Link href="/tickets" style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              border: "1px solid rgba(255,78,205,0.4)", color: "#ff4ecd",
              padding: "12px 24px", fontSize: "9px", letterSpacing: "0.4em",
              textTransform: "uppercase", textDecoration: "none",
            }}>
              Back to Tickets <ArrowRight size={12} />
            </Link>
          </div>
        )}

        {!isLoading && !isError && data && (
          <div style={{ width: "100%", maxWidth: "640px" }}>
            {/* Success header */}
            <div style={{ textAlign: "center", marginBottom: "52px" }}>
              <div style={{
                width: "72px",
                height: "72px",
                borderRadius: "50%",
                background: "rgba(74,222,128,0.1)",
                border: "1px solid rgba(74,222,128,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
              }}>
                <CheckCircle2 size={32} style={{ color: "#4ade80" }} />
              </div>
              <p style={{ fontSize: "9px", letterSpacing: "0.5em", textTransform: "uppercase", color: "#4ade80", marginBottom: "12px" }}>
                Payment confirmed
              </p>
              <h1 style={{
                fontFamily: "Cormorant Garamond, serif",
                fontSize: "clamp(40px, 7vw, 72px)",
                fontWeight: 300,
                color: "#f5f0e8",
                lineHeight: 0.95,
                marginBottom: "16px",
              }}>
                You're In.
              </h1>
              <p style={{ fontSize: "13.5px", color: "rgba(255,255,255,0.45)", lineHeight: 1.7, maxWidth: "380px", margin: "0 auto" }}>
                Welcome to the movement, {data.attendee.firstName}. A confirmation with your QR code has been sent to{" "}
                <strong style={{ color: "rgba(255,255,255,0.7)" }}>{data.attendee.email}</strong>.
              </p>
            </div>

            {/* Ticket card */}
            <div style={{
              background: "rgba(22,12,42,0.94)",
              border: "1px solid rgba(255,78,205,0.2)",
              padding: "36px",
              marginBottom: "28px",
              boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 80px rgba(255,78,205,0.06)",
            }}>
              {/* Ticket meta */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" }}>
                <div>
                  <p style={{ fontSize: "8px", letterSpacing: "0.5em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: "8px" }}>
                    Your Ticket
                  </p>
                  <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "24px", fontWeight: 400, color: "#f5f0e8", margin: 0 }}>
                    Powered by Purpose: The Launch
                  </h2>
                </div>
                <div style={{
                  background: "rgba(255,78,205,0.1)",
                  border: "1px solid rgba(255,78,205,0.25)",
                  padding: "6px 14px",
                  fontSize: "9px",
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  color: "#ff4ecd",
                  flexShrink: 0,
                }}>
                  {data.ticket.tier}
                </div>
              </div>

              <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", marginBottom: "28px" }}>
                {[
                  { Icon: Calendar, text: "Thursday, May 21, 2026 · 6:30 PM" },
                  { Icon: MapPin, text: "UMass Club — Beacon Street, Boston, MA" },
                  { Icon: Ticket, text: `${data.ticket.quantity} × ${data.ticket.tier} — $${(data.ticket.totalPaid / 100).toFixed(0)} total` },
                ].map(({ Icon, text }, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12.5px", color: "rgba(255,255,255,0.55)" }}>
                    <Icon size={12} style={{ color: "#ff4ecd", flexShrink: 0 }} />
                    {text}
                  </div>
                ))}
              </div>

              {/* Separator with perforation dots */}
              <div style={{ position: "relative", height: "1px", background: "rgba(255,255,255,0.07)", margin: "28px 0" }}>
                <div style={{ position: "absolute", left: "-36px", top: "-6px", width: "12px", height: "12px", borderRadius: "50%", background: "#0a061a", border: "1px solid rgba(255,255,255,0.08)" }} />
                <div style={{ position: "absolute", right: "-36px", top: "-6px", width: "12px", height: "12px", borderRadius: "50%", background: "#0a061a", border: "1px solid rgba(255,255,255,0.08)" }} />
              </div>

              {/* QR Code */}
              {data.ticket.qrCode ? (
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontSize: "8.5px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: "16px" }}>
                    Present this code at the door
                  </p>
                  <img
                    src={data.ticket.qrCode}
                    alt="Ticket QR Code"
                    data-testid="ticket-qr-code"
                    style={{ width: "180px", height: "180px", margin: "0 auto 12px", display: "block" }}
                  />
                  <p style={{ fontSize: "9px", letterSpacing: "0.25em", color: "rgba(255,255,255,0.2)", fontFamily: "monospace" }}>
                    {data.ticket.qrCodeData}
                  </p>
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "24px 0" }}>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>Your QR code will be emailed to you shortly.</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>

              {/* Add to Wallet — primary action */}
              {data.ticket.qrCodeData && (
                <Link
                  href={`/ticket?token=${encodeURIComponent(data.ticket.qrCodeData)}`}
                  data-testid="add-to-wallet"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "14px 28px",
                    background: "linear-gradient(135deg,#ff4ecd,#d066ff)",
                    border: "none",
                    color: "#fff",
                    fontSize: "9px",
                    letterSpacing: "0.35em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                    fontWeight: 700,
                  }}
                >
                  <Smartphone size={11} /> Add to Wallet
                </Link>
              )}

              {/* Add to Calendar — downloads .ics compatible with iPhone & Android */}
              {sessionId && (
                <a
                  href={`/api/tickets/calendar/${sessionId}`}
                  download="powered-by-purpose-2026.ics"
                  data-testid="add-to-calendar"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 24px",
                    background: "linear-gradient(135deg, rgba(255,78,205,0.15), rgba(208,102,255,0.15))",
                    border: "1px solid rgba(255,78,205,0.45)",
                    color: "#ff4ecd",
                    fontSize: "9px",
                    letterSpacing: "0.35em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                    transition: "all 0.2s ease",
                  }}
                >
                  <CalendarPlus size={11} /> Add to Calendar
                </a>
              )}

              {data.ticket.qrCode && (
                <a
                  href={data.ticket.qrCode}
                  download="vpb-ticket-qr.png"
                  data-testid="download-qr"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "12px 20px",
                    border: "1px solid rgba(255,78,205,0.35)",
                    color: "#ff4ecd",
                    fontSize: "9px",
                    letterSpacing: "0.35em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                    transition: "all 0.2s ease",
                  }}
                >
                  <Download size={11} /> Save QR Code
                </a>
              )}

              <Link
                href="/"
                data-testid="back-home"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 20px",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.45)",
                  fontSize: "9px",
                  letterSpacing: "0.35em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                }}
              >
                Back to Home <ArrowRight size={11} />
              </Link>
            </div>
          </div>
        )}
      </section>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <Footer />
    </div>
  );
}
