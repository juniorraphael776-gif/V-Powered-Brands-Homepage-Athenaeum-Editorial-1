import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Calendar, MapPin, Clock, Ticket, Users } from "lucide-react";

const events = [
  {
    title: "The Ritual Series — Boston",
    date: "July 12, 2026",
    time: "6:00 PM – 9:00 PM EST",
    location: "Boston, Massachusetts",
    description: "An intimate evening gathering for female entrepreneurs to connect, share, and invest in each other's growth. Curated conversations, networking, and a guided brand alignment exercise.",
    price: "$97",
    category: "Networking",
    status: "Open",
    spots: "Limited to 40 attendees",
  },
  {
    title: "The Sovereign Summit",
    date: "September 20, 2026",
    time: "9:00 AM – 7:00 PM EST",
    location: "Boston, Massachusetts",
    description: "A one-day immersive experience for founders and visionary leaders to align strategy with purpose. Network with peers, hear from transformational speakers, and leave with your next chapter mapped.",
    price: "$297",
    category: "Summit",
    status: "Open",
    spots: "Limited to 150 attendees",
  },
  {
    title: "V Powered Founders Retreat",
    date: "November 8–10, 2026",
    time: "Full Weekend",
    location: "Cape Cod, Massachusetts",
    description: "A luxury weekend retreat for serious founders to rest, reflect, and realign. Three days of strategy, sisterhood, and spiritual renewal in an intimate, curated setting.",
    price: "$1,497",
    category: "Retreat",
    status: "Coming Soon",
    spots: "Limited to 20 attendees",
  },
];

export default function Events() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 right-1/3 w-80 h-80 rounded-full bg-purple-900/25 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Upcoming Experiences</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            <span className="gold-text italic">Events</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Premium gatherings designed to elevate your presence, deepen your network, and activate the next version of your brand. Every event is an investment in your growth.
          </p>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-8">
          {events.map((event, i) => (
            <div key={i} data-testid={`event-card-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm overflow-hidden transition-all duration-300">
              <div className="grid md:grid-cols-3">
                <div className="md:col-span-2 p-8 md:p-10">
                  <div className="flex items-center gap-3 mb-5">
                    <span className="text-[10px] tracking-[0.35em] uppercase bg-[hsl(43,74%,55%)]/15 border border-[hsl(43,74%,55%)]/30 text-[hsl(43,74%,62%)] px-3 py-1 rounded-sm">
                      {event.category}
                    </span>
                    <span className={`text-[10px] tracking-[0.35em] uppercase px-3 py-1 rounded-sm ${
                      event.status === "Open"
                        ? "bg-green-500/10 border border-green-500/30 text-green-400"
                        : "bg-[hsl(270,15%,18%)] border border-[hsl(270,15%,22%)] text-[hsl(45,15%,50%)]"
                    }`}>
                      {event.status}
                    </span>
                  </div>
                  <h2 className="serif text-2xl md:text-3xl font-medium text-[hsl(45,30%,92%)] mb-4">{event.title}</h2>
                  <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">{event.description}</p>
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,58%)]">
                      <Calendar size={13} className="text-gold" /><span>{event.date}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,58%)]">
                      <Clock size={13} className="text-gold" /><span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,58%)]">
                      <MapPin size={13} className="text-gold" /><span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,58%)]">
                      <Users size={13} className="text-gold" /><span>{event.spots}</span>
                    </div>
                  </div>
                </div>
                <div className="border-t md:border-t-0 md:border-l border-[hsl(270,15%,16%)] flex flex-col items-center justify-center p-8 gap-5 bg-[hsl(270,22%,7%)]">
                  <div className="text-center">
                    <span className="serif text-4xl font-light gold-text">{event.price}</span>
                    <span className="block text-xs text-[hsl(45,15%,50%)] tracking-widest uppercase mt-1">Per Person</span>
                  </div>
                  <Link
                    href="/tickets"
                    data-testid={`event-ticket-${i}`}
                    className={`px-6 py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2 w-full justify-center ${
                      event.status === "Open" ? "btn-gold" : "border border-[hsl(270,15%,22%)] text-[hsl(45,15%,40%)] pointer-events-none opacity-60"
                    }`}
                  >
                    {event.status === "Open" ? <><Ticket size={13} /> Get Tickets</> : "Notify Me"}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
