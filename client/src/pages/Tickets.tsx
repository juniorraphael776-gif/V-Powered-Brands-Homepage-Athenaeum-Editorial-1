import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { Link, useLocation } from "wouter";
import { CheckCircle2, Ticket, MapPin, Clock, Calendar, ArrowRight, Building2, Loader2 } from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { trackEvent } from "@/hooks/useAnalytics";

const EVENT = {
  name: "Powered by Purpose: The Launch",
  date: "Thursday, May 21, 2026",
  time: "6:30 PM — Doors open, networking begins",
  location: "UMass Club — Beacon Street, Boston, MA",
  description:
    "Join us for the official launch of V Powered Brands — an electrifying evening of connection, inspiration, and community in the heart of Boston. This isn't just a launch party. It's the beginning of a movement dedicated to economic empowerment, sustainable communities, and purpose-driven leadership. Expect keynotes, networking, live energy, and the people who are shaping tomorrow.",
  stats: [
    { value: "150+", label: "Guests Expected" },
    { value: "3+",   label: "Keynote Speakers" },
    { value: "1",    label: "Night. One Movement." },
  ],
};

const tiers = [
  {
    name: "General",
    price: "$50",
    perPerson: "/ person — General Admission",
    includes: [
      "General Event Access",
      "Welcome Reception & Networking Mixer",
      "All Keynote Sessions",
      "V Powered Brands Welcome Kit",
    ],
    highlighted: false,
  },
  {
    name: "VIP",
    price: "$100",
    perPerson: "/ person — VIP Experience",
    includes: [
      "Priority Seating",
      "Speaker Meet & Greet",
      "VIP Lounge Access",
      "Exclusive Gift Bag",
      "Post-Event Private Reception",
      "Commemorative Photo Opportunity",
    ],
    highlighted: true,
  },
  {
    name: "Patron",
    price: "$150",
    perPerson: "/ person — Founding Patron",
    includes: [
      "Everything in VIP",
      "Name Listed in Program",
      "Private Roundtable Access",
      "1-on-1 with Founder",
      "Year-Round Digital Access",
      "Founding Patron Recognition",
    ],
    highlighted: false,
  },
];

const TIER_COLORS = ["#ff4ecd", "#d066ff", "#ff7be5"];

/* ─── Pre-launch mode: set to false when payments are ready ─── */
const PRE_LAUNCH = true;

export default function Tickets() {
  const [, navigate] = useLocation();
  const [selectedTier, setSelectedTier] = useState<number>(0);
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", quantity: "1", organization: "",
  });
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const tierName = tiers[selectedTier].name;
      trackEvent("checkout_start", { page: "/tickets", tier: tierName });
      const res = await fetch("/api/tickets/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone || undefined,
          organization: form.organization || undefined,
          tier: tierName,
          quantity: parseInt(form.quantity, 10),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      return data as { url: string; sessionId: string };
    },
    onSuccess: (data) => {
      window.location.href = data.url;
    },
    onError: (err: Error) => {
      setCheckoutError(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (PRE_LAUNCH) {
      navigate("/launch");
      return;
    }
    setCheckoutError(null);
    checkoutMutation.mutate();
  };

  const sel = tiers[selectedTier];
  const selColor = TIER_COLORS[selectedTier];

  return (
    <div style={{ background: "#0a061a", minHeight: "100vh" }}>
      <ParticleField />
      <Navigation />

      {/* ── Hero ──────────────────────────────────── */}
      <section style={{ position: "relative", paddingTop: "130px", paddingBottom: "80px", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: "70vw", height: "70vw", maxWidth: "600px", maxHeight: "600px", borderRadius: "50%", top: "50%", left: "30%", transform: "translate(-50%,-50%)", background: "radial-gradient(circle, rgba(255,78,205,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 40px", position: "relative" }}>
          {/* Badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "5px 14px", border: "1px solid rgba(255,78,205,0.35)", marginBottom: "28px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 8px #4ade80" }} />
            <span style={{ fontSize: "9px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.6)" }}>
              Debut Event — Boston, MA
            </span>
          </div>

          <div style={{ display: "flex", gap: "80px", alignItems: "flex-start", flexWrap: "wrap" }}>

            {/* LEFT — Event info */}
            <div style={{ flex: "1 1 380px", minWidth: "300px" }}>
              <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(52px, 9vw, 88px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 0.92, marginBottom: "32px" }}>
                Powered<br />
                <em style={{ background: "linear-gradient(135deg, #ff4ecd, #ff7be5, #d066ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontStyle: "italic" }}>by Purpose</em>
                <br />
                <span style={{ fontSize: "0.45em", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.5)", fontFamily: "Montserrat, sans-serif", fontStyle: "normal" }}>
                  The Launch
                </span>
              </h1>

              {/* Event details */}
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "32px" }}>
                {[
                  { Icon: Calendar, text: EVENT.date },
                  { Icon: Clock,    text: EVENT.time },
                  { Icon: MapPin,   text: EVENT.location },
                  { Icon: Ticket,   text: "Tickets from $50 – $150 — Limited seats" },
                ].map(({ Icon, text }, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(255,78,205,0.08)", border: "1px solid rgba(255,78,205,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={13} style={{ color: "#ff4ecd" }} />
                    </div>
                    <span style={{ fontSize: "13.5px", color: "rgba(255,255,255,0.65)", lineHeight: 1.5 }}>{text}</span>
                  </div>
                ))}
              </div>

              <p style={{ fontSize: "13.5px", color: "rgba(255,255,255,0.5)", lineHeight: 1.9, marginBottom: "40px", maxWidth: "480px" }}>
                {EVENT.description}
              </p>

              {/* Stats */}
              <div style={{ display: "flex", gap: "40px", flexWrap: "wrap" }}>
                {EVENT.stats.map((s, i) => (
                  <div key={i}>
                    <div style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 300, background: "linear-gradient(135deg, #ff4ecd, #d066ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1 }}>
                      {s.value}
                    </div>
                    <div style={{ fontSize: "9px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.38)", marginTop: "4px" }}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — Ticket selection + form */}
            <div style={{ flex: "1 1 420px", minWidth: "320px" }}>
              {/* Ticket purchase panel */}
              <div style={{
                background: "rgba(22,12,42,0.94)",
                border: `1px solid ${selColor}28`,
                padding: "36px",
                backdropFilter: "blur(40px)",
                WebkitBackdropFilter: "blur(40px)",
                boxShadow: `0 0 80px ${selColor}10, 0 40px 80px rgba(0,0,0,0.8)`,
                transition: "border-color 0.4s ease, box-shadow 0.4s ease",
              }}>
                {/* Panel header */}
                <p style={{ fontSize: "8px", letterSpacing: "0.5em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>
                  Official Ticket Purchase
                </p>
                <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(20px, 2.5vw, 28px)", fontWeight: 500, color: "#f5f0e8", lineHeight: 1.1, marginBottom: "4px" }}>
                  Powered by Purpose: The Launch
                </h2>
                <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "24px" }}>
                  Thu, May 21, 2026 · 6:30 PM · UMass Club, Boston
                </p>

                {/* Tier selector */}
                <div style={{ display: "flex", gap: "8px", marginBottom: "28px" }}>
                  {tiers.map((tier, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { setSelectedTier(i); trackEvent("ticket_click", { page: "/tickets", tier: tiers[i].name }); }}
                      data-testid={`ticket-tier-${i}`}
                      style={{
                        flex: 1,
                        padding: "12px 8px",
                        border: `1px solid ${selectedTier === i ? TIER_COLORS[i] : "rgba(255,255,255,0.12)"}`,
                        background: selectedTier === i ? `${TIER_COLORS[i]}14` : "transparent",
                        cursor: "pointer",
                        textAlign: "center",
                        transition: "all 0.3s ease",
                      }}
                    >
                      <div style={{ fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase", color: selectedTier === i ? TIER_COLORS[i] : "rgba(255,255,255,0.45)", fontWeight: 600, marginBottom: "2px" }}>
                        {tier.name}
                      </div>
                      <div style={{ fontSize: "13px", color: selectedTier === i ? "#fff" : "rgba(255,255,255,0.55)", fontWeight: 300 }}>
                        {tier.price}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Price + includes */}
                {sel && (
                  <div style={{ marginBottom: "24px" }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginBottom: "4px" }}>
                      <span style={{ fontSize: "14px", color: selColor }}>$</span>
                      <span style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "52px", fontWeight: 300, color: "#fff", lineHeight: 1 }}>
                        {sel.price.replace("$", "")}
                      </span>
                    </div>
                    <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "16px" }}>{sel.perPerson}</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {sel.includes.map((item, j) => (
                        <div key={j} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "rgba(255,255,255,0.55)" }}>
                          <CheckCircle2 size={11} style={{ color: selColor, flexShrink: 0 }} />
                          {item}
                        </div>
                      ))}
                    </div>
                    <div style={{ height: "1px", background: "rgba(255,255,255,0.08)", margin: "20px 0" }} />
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} data-testid="ticket-purchase-form" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    {/* First + Last name row */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <label style={{ fontSize: "8.5px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", display: "block", marginBottom: "6px" }}>
                          First Name
                        </label>
                        <input
                          data-testid="ticket-input-first-name"
                          type="text" required
                          value={form.firstName}
                          onChange={e => setForm({ ...form, firstName: e.target.value })}
                          placeholder="Jane"
                          style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", padding: "10px 12px", fontSize: "12px", color: "#f5f0e8", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s ease" }}
                          onFocus={e => { e.target.style.borderColor = selColor || "#ff4ecd"; }}
                          onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: "8.5px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", display: "block", marginBottom: "6px" }}>
                          Last Name
                        </label>
                        <input
                          data-testid="ticket-input-last-name"
                          type="text" required
                          value={form.lastName}
                          onChange={e => setForm({ ...form, lastName: e.target.value })}
                          placeholder="Doe"
                          style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", padding: "10px 12px", fontSize: "12px", color: "#f5f0e8", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s ease" }}
                          onFocus={e => { e.target.style.borderColor = selColor || "#ff4ecd"; }}
                          onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: "8.5px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", display: "block", marginBottom: "6px" }}>
                        Email Address
                      </label>
                      <input
                        data-testid="ticket-input-email"
                        type="email" required
                        value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        placeholder="jane@example.com"
                        style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", padding: "10px 12px", fontSize: "12px", color: "#f5f0e8", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s ease" }}
                        onFocus={e => { e.target.style.borderColor = selColor || "#ff4ecd"; }}
                        onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: "8.5px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", display: "block", marginBottom: "6px" }}>
                        Phone Number
                      </label>
                      <input
                        data-testid="ticket-input-phone"
                        type="tel"
                        value={form.phone}
                        onChange={e => setForm({ ...form, phone: e.target.value })}
                        placeholder="+1 (617) 000-0000"
                        style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", padding: "10px 12px", fontSize: "12px", color: "#f5f0e8", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s ease" }}
                        onFocus={e => { e.target.style.borderColor = selColor || "#ff4ecd"; }}
                        onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <label style={{ fontSize: "8.5px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", display: "block", marginBottom: "6px" }}>
                          Quantity
                        </label>
                        <select
                          data-testid="ticket-input-quantity"
                          value={form.quantity}
                          onChange={e => setForm({ ...form, quantity: e.target.value })}
                          style={{ width: "100%", background: "rgba(15,8,31,0.95)", border: "1px solid rgba(255,255,255,0.1)", padding: "10px 12px", fontSize: "12px", color: "#f5f0e8", outline: "none", boxSizing: "border-box" }}
                        >
                          {["1","2","3","4","5"].map(n => <option key={n} value={n}>{n} Ticket{n !== "1" ? "s" : ""}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: "8.5px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", display: "block", marginBottom: "6px" }}>
                          Organization <span style={{ opacity: 0.5 }}>(Optional)</span>
                        </label>
                        <input
                          data-testid="ticket-input-org"
                          type="text"
                          value={form.organization}
                          onChange={e => setForm({ ...form, organization: e.target.value })}
                          placeholder="Company / Org"
                          style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", padding: "10px 12px", fontSize: "12px", color: "#f5f0e8", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s ease" }}
                          onFocus={e => { e.target.style.borderColor = selColor || "#ff4ecd"; }}
                          onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                        />
                      </div>
                    </div>

                    {checkoutError && (
                      <p style={{ fontSize: "11px", color: "#ff4ecd", background: "rgba(255,78,205,0.08)", border: "1px solid rgba(255,78,205,0.2)", padding: "10px 14px", lineHeight: 1.5 }}>
                        {checkoutError}
                      </p>
                    )}

                    <button
                      data-testid="ticket-submit"
                      type="submit"
                      disabled={!PRE_LAUNCH && checkoutMutation.isPending}
                      style={{
                        width: "100%",
                        padding: "15px",
                        background: (!PRE_LAUNCH && checkoutMutation.isPending)
                          ? "rgba(255,78,205,0.3)"
                          : `linear-gradient(135deg, ${selColor || "#ff4ecd"}cc, ${selColor || "#ff4ecd"}88)`,
                        border: "none",
                        color: "#fff",
                        fontSize: "11px",
                        letterSpacing: "0.3em",
                        textTransform: "uppercase",
                        cursor: (!PRE_LAUNCH && checkoutMutation.isPending) ? "not-allowed" : "pointer",
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                        marginTop: "6px",
                        transition: "all 0.2s ease, transform 0.15s ease, box-shadow 0.15s ease",
                        boxShadow: `0 0 0 rgba(255,78,205,0)`,
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                        (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 8px 32px rgba(255,78,205,0.3)`;
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                        (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 0 0 rgba(255,78,205,0)`;
                      }}
                    >
                      {!PRE_LAUNCH && checkoutMutation.isPending ? (
                        <>Redirecting to checkout...</>
                      ) : (
                        <>Reserve My Ticket <ArrowRight size={14} /></>
                      )}
                    </button>

                    <p style={{ fontSize: "10px", color: "rgba(255,255,255,0.28)", textAlign: "center", display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                      {PRE_LAUNCH ? (
                        <span style={{ color: "rgba(255,78,205,0.5)", letterSpacing: "0.2em" }}>
                          Tickets not live yet — join the waitlist
                        </span>
                      ) : (
                        <>
                          <span>🔒 Secure checkout</span>
                          <span>· Instant confirmation</span>
                          <span>· Refundable 14 days prior</span>
                        </>
                      )}
                    </p>
                  </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
