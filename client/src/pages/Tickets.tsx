import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { CheckCircle2, Ticket, MapPin, ArrowRight } from "lucide-react";
import { useState } from "react";

const tiers = [
  {
    name: "General",
    price: "$50",
    description: "Full access to the Powered by Purpose: The Launch event. An evening you won't forget.",
    includes: ["General Admission Access", "Welcome Kit", "Networking Session", "Digital Resources Package", "Event Program"],
    highlighted: false,
  },
  {
    name: "VIP",
    price: "$100",
    description: "An elevated experience — priority seating, speaker access, and exclusive spaces all evening.",
    includes: ["Priority Seating", "Speaker Meet & Greet", "VIP Lounge Access", "Exclusive Gift Bag", "Post-Event Reception", "Commemorative Photo Opportunity"],
    highlighted: true,
  },
  {
    name: "Patron",
    price: "$150",
    description: "The ultimate experience. Become a founding patron and supporter of the V Powered Brands movement.",
    includes: ["Everything in VIP", "Name Listed in Program", "Private Roundtable Access", "1-on-1 with Founder", "Year-Round Digital Access", "Founding Patron Recognition"],
    highlighted: false,
  },
];

export default function Tickets() {
  const [selectedTier, setSelectedTier] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", quantity: "1" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 right-1/3 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Powered by Purpose: The Launch</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Get Your <span className="gold-text italic">Tickets</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Join us for our flagship debut event in Boston. Choose the experience level that's right for you and secure your seat today.
          </p>
          <div className="flex items-center justify-center gap-6 mt-8">
            <div className="flex items-center gap-2 text-sm text-[hsl(45,15%,55%)]">
              <MapPin size={13} className="text-gold" /> Boston, Massachusetts
            </div>
            <div className="flex items-center gap-2 text-sm text-[hsl(45,15%,55%)]">
              <Ticket size={13} className="text-gold" /> Limited Seats
            </div>
          </div>
        </div>
      </section>

      {/* TICKET TIERS */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-3">Select Your Tier</p>
            <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)]">Choose Your <span className="gold-text italic">Experience</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {tiers.map((tier, i) => (
              <button key={i} data-testid={`ticket-tier-${i}`} onClick={() => setSelectedTier(i)}
                className={`text-left rounded-sm p-8 border transition-all duration-300 ${
                  selectedTier === i
                    ? "border-[hsl(43,74%,55%)]/60 bg-gradient-to-br from-[hsl(43,74%,50%)]/12 to-[hsl(280,50%,40%)]/12 gold-glow"
                    : tier.highlighted
                    ? "bg-gradient-to-br from-[hsl(43,74%,50%)]/8 to-[hsl(280,50%,40%)]/8 border-[hsl(43,74%,55%)]/30"
                    : "card-gradient border-[hsl(270,15%,16%)] hover-gold-border"
                }`}>
                {tier.highlighted && <span className="text-[10px] tracking-[0.3em] uppercase bg-[hsl(43,74%,55%)] text-[hsl(270,20%,6%)] px-2.5 py-1 font-semibold rounded-sm inline-block mb-4">Most Popular</span>}
                <h3 className="serif text-2xl font-medium text-[hsl(45,30%,92%)] mb-1">{tier.name}</h3>
                <div className="mb-4"><span className="serif text-5xl gold-text font-light">{tier.price}</span></div>
                <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-5">{tier.description}</p>
                <ul className="flex flex-col gap-2.5">
                  {tier.includes.map((item, j) => (
                    <li key={j} className="flex items-center gap-2.5 text-sm text-[hsl(45,15%,62%)]">
                      <CheckCircle2 size={13} className="text-gold flex-shrink-0" />{item}
                    </li>
                  ))}
                </ul>
                <div className={`mt-5 pt-4 border-t border-[hsl(270,15%,18%)] text-xs tracking-widest uppercase font-medium transition-colors ${selectedTier === i ? "text-gold" : "text-[hsl(45,15%,50%)]"}`}>
                  {selectedTier === i ? "✓ Selected" : "Click to Select"}
                </div>
              </button>
            ))}
          </div>

          {/* PURCHASE FORM */}
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="serif text-2xl font-light text-[hsl(45,30%,92%)]">
                Complete Your <span className="gold-text italic">Registration</span>
              </h2>
              {selectedTier !== null && (
                <p className="text-sm text-[hsl(43,74%,58%)] mt-2">
                  Selected: {tiers[selectedTier].name} — {tiers[selectedTier].price}
                </p>
              )}
            </div>

            {submitted ? (
              <div className="card-gradient border border-[hsl(43,74%,55%)]/40 rounded-sm p-10 text-center gold-glow">
                <CheckCircle2 size={48} className="text-gold mx-auto mb-4" />
                <h3 className="serif text-2xl text-[hsl(45,30%,92%)] mb-3">You're Registered!</h3>
                <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed">
                  Thank you, {form.name}! A confirmation has been sent to {form.email}. We can't wait to see you at the event.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} data-testid="ticket-purchase-form" className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-8 flex flex-col gap-5">
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Full Name</label>
                  <input data-testid="ticket-input-name" type="text" required value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                    placeholder="Your full name" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Email Address</label>
                  <input data-testid="ticket-input-email" type="email" required value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                    placeholder="your@email.com" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Phone Number</label>
                  <input data-testid="ticket-input-phone" type="tel" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                    placeholder="(optional)" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Number of Tickets</label>
                  <select data-testid="ticket-input-quantity" value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors">
                    {["1","2","3","4","5"].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <button data-testid="ticket-submit" type="submit"
                  className="btn-gold w-full py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center justify-center gap-2 mt-2">
                  <Ticket size={16} /> Reserve My Seat{selectedTier !== null ? ` — ${tiers[selectedTier].price}` : ""}
                </button>
                <p className="text-xs text-[hsl(45,15%,40%)] text-center">
                  Secure checkout. Confirmation email sent immediately.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
