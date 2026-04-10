import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { useLocation } from "wouter";
import { MapPin, Clock, Calendar, ArrowRight, Users } from "lucide-react";
import { trackEvent } from "@/hooks/useAnalytics";

const EVENT = {
  name: "Powered by Purpose: The Launch",
  date: "Thursday, May 21, 2026",
  time: "6:30 PM — Doors open, networking begins",
  location: "UMass Club — 1 Beacon Street, Boston, MA",
  description:
    "Join us for the official launch of V Powered Brands — an electrifying evening of connection, inspiration, and community in the heart of Boston. This isn't just a launch party. It's the beginning of a movement dedicated to economic empowerment, sustainable communities, and purpose-driven leadership.",
  stats: [
    { value: "100+", label: "Guests Expected" },
    { value: "5",    label: "Visionary Leaders" },
    { value: "1",    label: "Night. One Movement." },
  ],
};

export default function Tickets() {
  const [, navigate] = useLocation();

  const handleCTA = () => {
    trackEvent("tickets_cta_click", { page: "/tickets" });
    navigate("/launch");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a061a", color: "#fff", fontFamily: "'Inter', sans-serif" }}>
      <Navigation />
      <ParticleField />

      {/* ── Hero ── */}
      <section style={{
        paddingTop: "clamp(100px,16vw,160px)",
        paddingBottom: "clamp(60px,10vw,100px)",
        textAlign: "center",
        padding: "clamp(100px,16vw,160px) clamp(20px,6vw,80px) clamp(60px,10vw,100px)",
      }}>
        <p style={{
          fontSize: 11, letterSpacing: "0.4em", color: "rgba(255,78,205,0.7)",
          textTransform: "uppercase", marginBottom: 24,
        }}>
          The Event
        </p>

        <h1 style={{
          fontSize: "clamp(32px,6vw,72px)",
          fontWeight: 800,
          lineHeight: 1.1,
          marginBottom: 20,
          background: "linear-gradient(135deg, #fff 30%, #ff4ecd 70%, #d066ff 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}>
          {EVENT.name}
        </h1>

        <p style={{
          fontSize: "clamp(14px,2vw,18px)",
          color: "rgba(255,255,255,0.5)",
          maxWidth: 600,
          margin: "0 auto 48px",
          lineHeight: 1.7,
        }}>
          {EVENT.description}
        </p>

        {/* ── Event details ── */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 20,
          justifyContent: "center",
          marginBottom: 56,
        }}>
          {[
            { icon: <Calendar size={16} />, text: EVENT.date },
            { icon: <Clock size={16} />,    text: EVENT.time },
            { icon: <MapPin size={16} />,   text: EVENT.location },
            { icon: <Users size={16} />,    text: "100+ guests expected" },
          ].map(({ icon, text }) => (
            <div key={text} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 20px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,78,205,0.12)",
              borderRadius: 100,
              fontSize: 13,
              color: "rgba(255,255,255,0.6)",
            }}>
              <span style={{ color: "#ff4ecd" }}>{icon}</span>
              {text}
            </div>
          ))}
        </div>

        {/* ── Stats ── */}
        <div style={{
          display: "flex", gap: 40, justifyContent: "center", flexWrap: "wrap",
          marginBottom: 64,
        }}>
          {EVENT.stats.map(({ value, label }) => (
            <div key={label} style={{ textAlign: "center" }}>
              <div style={{
                fontSize: "clamp(28px,5vw,48px)", fontWeight: 800,
                background: "linear-gradient(135deg, #ff4ecd, #d066ff)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>{value}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", letterSpacing: "0.15em", textTransform: "uppercase" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* ── CTA ── */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <button
            data-testid="tickets-cta"
            onClick={handleCTA}
            style={{
              padding: "18px 48px",
              background: "linear-gradient(135deg, rgba(255,78,205,0.85), rgba(208,102,255,0.85))",
              border: "none",
              color: "#fff",
              fontSize: 12,
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 10,
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 40px rgba(255,78,205,0.35)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
            }}
          >
            Get Notified When Tickets Open <ArrowRight size={16} />
          </button>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", letterSpacing: "0.2em" }}>
            Tickets launching soon — join the waitlist
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
