import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { PageMeta } from "@/components/PageMeta";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { Calendar, MapPin, Clock, Ticket, Users, ArrowRight } from "lucide-react";

const events = [
  {
    title: "Powered by Purpose: The Launch",
    date: "Thursday, May 21, 2026",
    time: "6:30 PM — Doors open, networking begins",
    location: "UMass Club — Beacon Street, Boston, MA",
    description: "Join us for the official launch of V Powered Brands — an electrifying evening of connection, inspiration, and community in the heart of Boston. This isn't just a launch party. It's the beginning of a movement dedicated to economic empowerment, sustainable communities, and purpose-driven leadership. Expect keynotes, networking, live energy, and the people who are shaping tomorrow.",
    price: "From $65",
    category: "Flagship Launch",
    status: "Open",
    spots: "Limited seats",
    highlights: ["Keynote Speakers", "Welcome Reception & Networking Mixer", "All Keynote Sessions", "V Powered Brands Welcome Kit", "VIP Experience Available"],
  },
  {
    title: "Small Business Strategy Workshop",
    date: "Q3 2026",
    time: "9:00 AM – 1:00 PM",
    location: "Boston, Massachusetts",
    description: "A hands-on, half-day workshop for early-stage entrepreneurs and small business owners. Walk away with a clear action plan, new connections, and the tools to move your business forward with confidence.",
    price: "TBA",
    category: "Workshop",
    status: "Coming Soon",
    spots: "Limited to 30 participants",
    highlights: ["Business Plan Deep-Dive", "Marketing Strategy", "Funding Navigation", "Peer Roundtables"],
  },
];

export default function Events() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <PageMeta
        title="Events & The Launch"
        description="Join V Powered Brands at Powered by Purpose: The Launch — May 21, 2026, UMass Club, 1 Beacon Street, Boston MA. An evening celebrating economic empowerment."
        path="/events"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Event",
          "name": "Powered by Purpose: The Launch",
          "startDate": "2026-05-21T18:30:00-04:00",
          "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
          "eventStatus": "https://schema.org/EventScheduled",
          "location": {
            "@type": "Place",
            "name": "UMass Club",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "1 Beacon Street",
              "addressLocality": "Boston",
              "addressRegion": "MA",
              "postalCode": "02108",
              "addressCountry": "US"
            }
          },
          "description": "Join V Powered Brands for an evening of inspiration and community at the official launch of a movement built to empower people and build futures.",
          "image": "https://vpoweredbrands.com/og-image.png",
          "organizer": {
            "@type": "Organization",
            "name": "V Powered Brands",
            "url": "https://vpoweredbrands.com"
          },
          "offers": {
            "@type": "Offer",
            "url": "https://vpoweredbrands.com/tickets",
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock"
          }
        }}
      />
      <Navigation />
      <ParticleField />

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
            From flagship launches to community workshops, our events are designed to educate, inspire, and connect the people who are building the future of their communities.
          </p>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-8">
          {events.map((event, i) => (
            <div key={i} data-testid={`event-card-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm overflow-hidden transition-all duration-300">
              <div className="p-8 md:p-10">
                <div className="flex flex-wrap items-center gap-3 mb-5">
                  <span className="text-[10px] tracking-[0.35em] uppercase bg-[hsl(43,74%,55%)]/15 border border-[hsl(43,74%,55%)]/30 text-[hsl(43,74%,62%)] px-3 py-1 rounded-sm">
                    {event.category}
                  </span>
                  <span className={`text-[10px] tracking-[0.35em] uppercase px-3 py-1 rounded-sm ${
                    event.status === "Open"
                      ? "bg-green-500/10 border border-green-500/30 text-green-400"
                      : "bg-[hsl(270,15%,18%)] border border-[hsl(270,15%,22%)] text-[hsl(45,15%,50%)]"
                  }`}>{event.status}</span>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h2 className="serif text-2xl md:text-3xl font-medium text-[hsl(45,30%,92%)] mb-4">{event.title}</h2>
                    <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">{event.description}</p>
                    <div className="flex flex-col gap-2.5 mb-6">
                      <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,58%)]"><Calendar size={13} className="text-gold" /><span>{event.date}</span></div>
                      <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,58%)]"><Clock size={13} className="text-gold" /><span>{event.time}</span></div>
                      <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,58%)]"><MapPin size={13} className="text-gold" /><span>{event.location}</span></div>
                      <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,58%)]"><Users size={13} className="text-gold" /><span>{event.spots}</span></div>
                    </div>
                    {event.status === "Open" ? (
                      <Link href="/tickets" data-testid={`event-ticket-${i}`} className="btn-gold px-6 py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                        <Ticket size={13} /> Reserve Your Spot
                      </Link>
                    ) : (
                      <button data-testid={`event-notify-${i}`} className="btn-outline-gold px-6 py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                        Notify Me When Available
                      </button>
                    )}
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.3em] uppercase text-[hsl(43,74%,58%)] mb-4">Event Highlights</p>
                    <ul className="flex flex-col gap-3">
                      {event.highlights.map((h, j) => (
                        <li key={j} className="flex items-center gap-3 text-sm text-[hsl(45,15%,62%)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[hsl(43,74%,55%)] flex-shrink-0" />{h}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 pt-5 border-t border-[hsl(270,15%,18%)]">
                      <span className="serif text-xl gold-text font-light">{event.price}</span>
                      <span className="text-xs text-[hsl(45,15%,50%)] tracking-widest uppercase block mt-1">per person</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Want to partner on an <span className="gold-text italic">event?</span>
          </h2>
          <p className="text-sm text-[hsl(45,15%,58%)] mb-8">We welcome community partners, sponsors, and collaborators. Let's build something meaningful together.</p>
          <Link href="/contact" data-testid="events-contact-link" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Get in Touch <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
