import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { Calendar, MapPin, CheckCircle2, Ticket, ArrowRight } from "lucide-react";

const ticketTiers = [
  {
    event: "The Ritual Series — Boston",
    date: "July 12, 2026",
    location: "Boston, MA",
    tiers: [
      { name: "General Admission", price: "$97", description: "Access to the full evening event, curated networking, and guided brand alignment exercise.", includes: ["Evening Event Access", "Networking Session", "Brand Alignment Exercise", "Welcome Gift"], available: true, highlighted: false },
    ],
  },
  {
    event: "The Sovereign Summit",
    date: "September 20, 2026",
    location: "Boston, MA",
    tiers: [
      { name: "General Admission", price: "$297", description: "Full-day summit access including all keynotes, panels, and networking sessions.", includes: ["Full Day Access", "All Keynote Sessions", "Panel Discussions", "Networking Lunch", "Event Materials"], available: true, highlighted: false },
      { name: "VIP Experience", price: "$597", description: "Everything in General plus exclusive VIP lounge access, speaker meet & greet, and priority seating.", includes: ["Everything in General", "VIP Lounge Access", "Speaker Meet & Greet", "Priority Front Row Seating", "VIP Gift Bag", "Post-Event Dinner"], available: true, highlighted: true },
    ],
  },
  {
    event: "V Powered Founders Retreat",
    date: "November 8–10, 2026",
    location: "Cape Cod, MA",
    tiers: [
      { name: "Full Retreat", price: "$1,497", description: "Three-day luxury retreat experience including accommodation, meals, and all sessions.", includes: ["3 Days / 2 Nights Accommodation", "All Meals Included", "Strategy Sessions", "Speaker Panels", "Guided Workshops", "Sisterhood Ceremonies"], available: false, highlighted: false },
    ],
  },
];

export default function Tickets() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 right-1/3 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Secure Your Seat</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Event <span className="gold-text italic">Tickets</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Every V Powered event is an investment in your brand, your network, and your next chapter. Choose your experience below.
          </p>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-14">
          {ticketTiers.map((event, i) => (
            <div key={i} data-testid={`ticket-event-${i}`}>
              <div className="mb-6">
                <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-2">Event {(i + 1).toString().padStart(2, "0")}</p>
                <h2 className="serif text-2xl md:text-3xl font-medium text-[hsl(45,30%,92%)] mb-2">{event.event}</h2>
                <div className="flex gap-5">
                  <div className="flex items-center gap-2 text-sm text-[hsl(45,15%,55%)]"><Calendar size={12} className="text-gold" />{event.date}</div>
                  <div className="flex items-center gap-2 text-sm text-[hsl(45,15%,55%)]"><MapPin size={12} className="text-gold" />{event.location}</div>
                </div>
              </div>
              <div className={`grid gap-5 ${event.tiers.length > 1 ? "md:grid-cols-2" : "md:grid-cols-1 max-w-md"}`}>
                {event.tiers.map((tier, j) => (
                  <div key={j} data-testid={`ticket-tier-${i}-${j}`}
                    className={`rounded-sm p-8 border transition-all duration-300 ${tier.highlighted ? "bg-gradient-to-br from-[hsl(43,74%,50%)]/12 to-[hsl(280,50%,40%)]/12 border-[hsl(43,74%,55%)]/40 gold-glow" : "card-gradient border-[hsl(270,15%,16%)] hover-gold-border"}`}>
                    {tier.highlighted && (
                      <span className="text-[10px] tracking-[0.3em] uppercase bg-[hsl(43,74%,55%)] text-[hsl(270,20%,6%)] px-3 py-1 font-semibold rounded-sm inline-block mb-4">Best Value</span>
                    )}
                    <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-1">{tier.name}</h3>
                    <div className="mb-4"><span className="serif text-4xl gold-text font-light">{tier.price}</span></div>
                    <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">{tier.description}</p>
                    <ul className="flex flex-col gap-2.5 mb-8">
                      {tier.includes.map((item, k) => (
                        <li key={k} className="flex items-center gap-3 text-sm text-[hsl(45,15%,62%)]">
                          <CheckCircle2 size={13} className="text-gold flex-shrink-0" />{item}
                        </li>
                      ))}
                    </ul>
                    <button data-testid={`ticket-buy-${i}-${j}`} disabled={!tier.available}
                      className={`w-full py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center justify-center gap-2 ${tier.available ? "btn-gold" : "border border-[hsl(270,15%,22%)] text-[hsl(45,15%,40%)] cursor-not-allowed"}`}>
                      {tier.available ? <><Ticket size={14} /> Buy Ticket</> : "Sold Out / Coming Soon"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Questions about an <span className="gold-text italic">event?</span>
          </h2>
          <p className="text-sm text-[hsl(45,15%,58%)] mb-8">Book a call and we'll help you choose the experience that's right for you.</p>
          <Link href="/book-a-call" data-testid="tickets-book-call" className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Book a Call <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
