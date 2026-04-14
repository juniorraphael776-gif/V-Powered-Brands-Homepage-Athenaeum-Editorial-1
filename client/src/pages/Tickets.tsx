import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { MapPin, Clock, Calendar, Users, Check, ArrowRight, Loader2, Star } from "lucide-react";
import { trackEvent } from "@/hooks/useAnalytics";

const EVENT = {
  name: "Powered by Purpose: The Launch",
  date: "Thursday, May 21, 2026",
  time: "6:30 PM — Doors open, networking begins",
  location: "UMass Club — 1 Beacon Street, Boston, MA",
};

const TIERS = [
  {
    id: "General",
    name: "General Admission",
    subtitle: "Step into the room. Make your presence known.",
    price: 65,
    badge: null,
    perksHeader: "What's Included",
    perks: [
      { title: "Curated Networking Floor", desc: "Access to our main floor — where top-tier business professionals and creatives collide." },
      { title: "Elevated Atmosphere", desc: "Premium hors d'oeuvres and a crafted welcome cocktail waiting on your arrival." },
      { title: "Panel Access", desc: "Sit front-row to conversations that challenge, inspire, and push you further." },
    ],
    cta: "Claim Your Seat",
    highlighted: false,
  },
  {
    id: "VIP",
    name: "VIP — Exclusive Access",
    subtitle: "For those who don't just attend — they arrive with intention.",
    price: 125,
    badge: "Most Popular",
    perksHeader: "All GA Benefits, Plus",
    perks: [
      { title: "Exclusive VIP Seating", desc: "Reserved seating in a dedicated space designed for deeper, high-value conversations." },
      { title: "Premium Drink Tickets", desc: "Two complimentary drinks from the private bar — because your experience should feel like it." },
      { title: "Curated Introductions", desc: "Our team personally connects you with guests aligned to your goals. Not random. Intentional." },
      { title: "Executive Gift Bag", desc: "Leave with more than memories — curated resources and premium goods from our sponsors." },
    ],
    cta: "Secure Your VIP Access",
    highlighted: true,
  },
];

function TierCard({ tier }: { tier: typeof TIERS[0] }) {
  const [qty, setQty]       = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");

  const checkout = async () => {
    setLoading(true);
    setError("");
    trackEvent("checkout_start", { tier: tier.id, quantity: qty });
    try {
      const res  = await fetch("/api/tickets/checkout", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ tier: tier.id, quantity: qty }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); setLoading(false); return; }
      window.location.href = data.url;
    } catch {
      setError("Network error — please try again.");
      setLoading(false);
    }
  };

  const pink   = "#ff4ecd";
  const violet = "#d066ff";
  const border = tier.highlighted
    ? "1px solid rgba(255,78,205,0.45)"
    : "1px solid rgba(255,255,255,0.08)";

  return (
    <div
      data-testid={`ticket-card-${tier.id.toLowerCase()}`}
      style={{
        background:    tier.highlighted ? "rgba(255,78,205,0.05)" : "rgba(255,255,255,0.02)",
        border,
        padding:       "36px 32px",
        display:       "flex",
        flexDirection: "column",
        gap:           "24px",
        position:      "relative",
        flex:          "1 1 300px",
        maxWidth:      "460px",
        boxShadow:     tier.highlighted ? "0 0 60px rgba(255,78,205,0.08)" : "none",
        transition:    "transform .2s",
      }}
    >
      {tier.badge && (
        <div style={{
          position:    "absolute",
          top:         "-14px",
          left:        "50%",
          transform:   "translateX(-50%)",
          background:  `linear-gradient(90deg,${pink},${violet})`,
          padding:     "4px 20px",
          fontSize:    10,
          letterSpacing: "0.3em",
          textTransform: "uppercase",
          color:       "#fff",
          fontWeight:  700,
          whiteSpace:  "nowrap",
        }}>
          <Star size={9} style={{ marginRight: 6, display: "inline", verticalAlign: "middle" }} />
          {tier.badge}
        </div>
      )}

      <div>
        <p style={{ fontSize: 10, letterSpacing: "0.35em", textTransform: "uppercase", color: pink, marginBottom: 8 }}>
          {tier.name}
        </p>
        <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(40px,6vw,56px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1, margin: 0 }}>
          ${tier.price}
        </p>
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 4 }}>per ticket · USD</p>
        {tier.subtitle && (
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 10, fontStyle: "italic", lineHeight: 1.5 }}>{tier.subtitle}</p>
        )}
      </div>

      <div>
        <p style={{ fontSize: 9, letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.25)", marginBottom: 14 }}>{tier.perksHeader}</p>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          {tier.perks.map(p => (
            <li key={p.title} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <Check size={13} style={{ color: tier.highlighted ? pink : "rgba(255,255,255,0.3)", flexShrink: 0, marginTop: 3 }} />
              <div>
                <p style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 700, color: "rgba(255,255,255,0.85)", margin: 0, marginBottom: 3 }}>{p.title}</p>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", margin: 0, lineHeight: 1.55 }}>{p.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Quantity selector */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <p style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", margin: 0 }}>Qty</p>
        {[1, 2, 3, 4].map(n => (
          <button
            key={n}
            data-testid={`qty-${tier.id.toLowerCase()}-${n}`}
            onClick={() => setQty(n)}
            style={{
              width: 34, height: 34,
              background:  qty === n ? (tier.highlighted ? pink : "rgba(255,255,255,0.12)") : "rgba(255,255,255,0.04)",
              border:      qty === n ? `1px solid ${tier.highlighted ? pink : "rgba(255,255,255,0.3)"}` : "1px solid rgba(255,255,255,0.07)",
              color:       qty === n ? "#fff" : "rgba(255,255,255,0.4)",
              fontSize:    13,
              fontWeight:  qty === n ? 700 : 400,
              cursor:      "pointer",
              transition:  "all .15s",
            }}
          >{n}</button>
        ))}
      </div>

      {error && (
        <p style={{ fontSize: 12, color: "#f87171", margin: 0 }}>{error}</p>
      )}

      <button
        data-testid={`btn-checkout-${tier.id.toLowerCase()}`}
        onClick={checkout}
        disabled={loading}
        style={{
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          gap:             10,
          padding:         "16px 28px",
          background:      loading
            ? "rgba(255,78,205,0.2)"
            : tier.highlighted
              ? `linear-gradient(135deg,${pink},${violet})`
              : "rgba(255,255,255,0.06)",
          border:          tier.highlighted ? "none" : "1px solid rgba(255,255,255,0.15)",
          color:           "#fff",
          fontSize:        11,
          letterSpacing:   "0.3em",
          textTransform:   "uppercase",
          fontWeight:      700,
          cursor:          loading ? "not-allowed" : "pointer",
          transition:      "all .2s",
          width:           "100%",
        }}
      >
        {loading ? (
          <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Processing…</>
        ) : (
          <>{tier.cta} <ArrowRight size={13} /></>
        )}
      </button>

      <p style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", textAlign: "center", margin: 0 }}>
        Secure checkout · Powered by Stripe
      </p>
    </div>
  );
}

export default function Tickets() {
  return (
    <div style={{ minHeight: "100vh", background: "#0a061a", color: "#fff", fontFamily: "'Inter', sans-serif" }}>
      <Navigation />
      <ParticleField />

      {/* ── Hero ── */}
      <section style={{
        paddingTop:    "clamp(120px,16vw,180px)",
        paddingBottom: "clamp(40px,6vw,60px)",
        padding:       "clamp(120px,16vw,180px) clamp(20px,6vw,80px) clamp(40px,6vw,60px)",
        textAlign:     "center",
      }}>
        <p style={{ fontSize: 10, letterSpacing: "0.5em", color: "rgba(255,78,205,0.7)", textTransform: "uppercase", marginBottom: 20 }}>
          Tickets
        </p>
        <h1 style={{
          fontSize:               "clamp(32px,6vw,72px)",
          fontWeight:             800,
          lineHeight:             1.05,
          marginBottom:           16,
          background:             "linear-gradient(135deg,#fff 30%,#ff4ecd 70%,#d066ff 100%)",
          WebkitBackgroundClip:   "text",
          WebkitTextFillColor:    "transparent",
          backgroundClip:         "text",
        }}>
          {EVENT.name}
        </h1>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", marginBottom: 56 }}>
          {[
            { icon: <Calendar size={14} />, text: EVENT.date },
            { icon: <Clock    size={14} />, text: "6:30 PM ET — Doors open" },
            { icon: <MapPin   size={14} />, text: EVENT.location },
            { icon: <Users    size={14} />, text: "100+ guests expected" },
          ].map(({ icon, text }) => (
            <div key={text} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "9px 18px",
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,78,205,0.1)",
              borderRadius: 100,
              fontSize: 12.5,
              color: "rgba(255,255,255,0.55)",
            }}>
              <span style={{ color: "#ff4ecd" }}>{icon}</span>
              {text}
            </div>
          ))}
        </div>

        {/* ── Tier cards ── */}
        <div style={{
          display:         "flex",
          gap:             24,
          justifyContent:  "center",
          alignItems:      "flex-start",
          flexWrap:        "wrap",
          maxWidth:        980,
          margin:          "0 auto",
          paddingTop:      8,
        }}>
          {TIERS.map(tier => <TierCard key={tier.id} tier={tier} />)}
        </div>

        {/* Secure badge */}
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginTop: 32, letterSpacing: "0.1em" }}>
          🔒 All transactions secured by Stripe · No data stored on our end
        </p>
      </section>

      <Footer />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
