import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import {
  ArrowRight, Star, MapPin, Clock, Ticket, ChevronRight,
  Users, Lightbulb, Scale, Leaf,
  TrendingUp, Store, Palette, GraduationCap, HeartHandshake, FileText
} from "lucide-react";

const marqueeWords = [
  "Economic Empowerment", "Community Development", "Brand Strategy",
  "Workforce Solutions", "Sustainable Growth", "Leadership Development",
  "Economic Empowerment", "Community Development", "Brand Strategy",
  "Workforce Solutions", "Sustainable Growth", "Leadership Development",
];

const values = [
  { icon: Users, title: "Community", description: "We center the people who are most impacted by economic inequities, building from the ground up with those who have the most to gain." },
  { icon: Lightbulb, title: "Innovation", description: "We bring fresh frameworks, bold thinking, and modern solutions to age-old economic challenges facing underserved communities." },
  { icon: Scale, title: "Equity", description: "We believe economic opportunity should be accessible to all — our work actively dismantles barriers to wealth-building and upward mobility." },
  { icon: Leaf, title: "Sustainability", description: "Every strategy we craft is built to last — creating systemic change that outlives any single project or funding cycle." },
];

const services = [
  { icon: TrendingUp, title: "Economic Development Strategy", description: "Comprehensive planning and execution for economic growth initiatives at the community, city, and regional level.", href: "/services" },
  { icon: Store, title: "Small Business Development", description: "End-to-end support for entrepreneurs and small business owners — from ideation and launch to scale and sustainability.", href: "/services" },
  { icon: Palette, title: "Brand Strategy & Identity", description: "Premium brand architecture for organizations and founders who want to lead with clarity, authority, and purpose.", href: "/services" },
  { icon: GraduationCap, title: "Workforce & Leadership Development", description: "Training programs, leadership pipelines, and workforce solutions that equip people for the economy of tomorrow.", href: "/services" },
  { icon: HeartHandshake, title: "Community Engagement", description: "Authentic, culturally-competent strategies to engage stakeholders, build coalitions, and create lasting buy-in.", href: "/services" },
  { icon: FileText, title: "Grant Writing & Funding Access", description: "Expert grant writing, funding strategy, and resource navigation to secure capital for organizations and initiatives.", href: "/services" },
];

const ticketTiers = [
  { name: "General", price: "$50", perks: ["Event Access", "Welcome Kit", "Networking Session", "Digital Resources"] },
  { name: "VIP", price: "$100", perks: ["Priority Seating", "Speaker Meet & Greet", "VIP Lounge Access", "Exclusive Gift Bag", "Post-Event Reception"], featured: true },
  { name: "Patron", price: "$150", perks: ["Everything in VIP", "Name in Program", "Private Roundtable", "1-on-1 with Founder", "Year-Round Access"] },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      {/* HERO */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden hero-gradient" data-testid="section-hero">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-purple-900/20 blur-[120px]" />
          <div className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full bg-yellow-900/15 blur-[140px]" />
          <div className="absolute top-1/2 right-1/3 w-72 h-72 rounded-full bg-pink-900/10 blur-[100px]" />
        </div>
        <div className="relative z-10 text-center max-w-5xl mx-auto px-6 pt-32 pb-20">
          <p className="text-xs tracking-[0.6em] uppercase text-[hsl(43,74%,58%)] mb-8 animate-fade-in font-medium">
            Economic Development Consulting · Boston, MA
          </p>
          <h1 className="serif text-5xl md:text-7xl lg:text-8xl font-light leading-[1.0] mb-8 animate-fade-up text-[hsl(45,30%,92%)]" style={{ animationDelay: "0.1s" }}>
            Empower People.
            <span className="block gold-text italic">Build Futures.</span>
          </h1>
          <p className="text-base md:text-lg text-[hsl(45,15%,65%)] max-w-2xl mx-auto leading-relaxed mb-12 animate-fade-up font-light" style={{ animationDelay: "0.25s" }}>
            V Powered Brands helps individuals, organizations, and communities unlock their economic potential through strategy, innovation, and purpose-driven action.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up" style={{ animationDelay: "0.4s" }}>
            <Link href="/services" data-testid="hero-cta-services" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Our Services
              <ArrowRight size={16} />
            </Link>
            <Link href="/events" data-testid="hero-cta-events" className="btn-outline-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Debut Event
              <ChevronRight size={16} />
            </Link>
          </div>
          <div className="flex items-center justify-center gap-8 mt-20 animate-fade-up" style={{ animationDelay: "0.55s" }}>
            {["Boston", "Purpose-Driven", "Community-Led", "Impact-Focused"].map((word, i) => (
              <span key={i} className="text-xs tracking-[0.3em] uppercase text-[hsl(45,15%,40%)] hidden sm:inline">{word}</span>
            ))}
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-float">
          <span className="text-[10px] tracking-[0.4em] uppercase text-[hsl(45,15%,40%)]">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-[hsl(43,74%,55%)] to-transparent" />
        </div>
      </section>

      {/* SCROLLING MARQUEE */}
      <section className="py-5 border-y border-[hsl(270,15%,14%)] overflow-hidden bg-[hsl(270,22%,5%)]" data-testid="section-marquee">
        <div className="flex gap-10 animate-marquee whitespace-nowrap" style={{ "--duration": "35s", "--gap": "40px" } as React.CSSProperties}>
          {marqueeWords.map((word, i) => (
            <span key={i} className="text-xs tracking-[0.4em] uppercase text-[hsl(45,15%,45%)] flex items-center gap-10">
              {word}
              <span className="w-1.5 h-1.5 rounded-full bg-[hsl(43,74%,55%)]/50 inline-block" />
            </span>
          ))}
        </div>
      </section>

      {/* VALUES */}
      <section className="py-24 px-6" data-testid="section-values">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">What We Stand For</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              Our Core <span className="gold-text italic">Values</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((val, i) => {
              const Icon = val.icon;
              return (
                <div key={i} data-testid={`value-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-7 hover-gold-border transition-all duration-300 text-center group">
                  <div className="w-12 h-12 rounded-full bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/20 flex items-center justify-center mb-5 mx-auto group-hover:border-[hsl(43,74%,55%)]/50 transition-all">
                    <Icon size={20} className="text-gold" />
                  </div>
                  <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-3">{val.title}</h3>
                  <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed">{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT / WHO WE ARE */}
      <section className="py-24 px-6 bg-[hsl(270,22%,5%)]" data-testid="section-about">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Who We Are</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)] leading-tight mb-6">
              Powered by Purpose,
              <span className="gold-text italic block">Built for People</span>
            </h2>
            <p className="text-sm text-[hsl(45,15%,60%)] leading-relaxed mb-4">
              V Powered Brands is an economic development consulting firm rooted in the belief that every person, every community, and every organization deserves access to the tools, strategy, and support needed to thrive economically.
            </p>
            <p className="text-sm text-[hsl(45,15%,60%)] leading-relaxed mb-4">
              We work at the intersection of entrepreneurship, community development, and brand strategy — helping small businesses launch and scale, organizations grow their capacity, and communities build the economic ecosystems they deserve.
            </p>
            <p className="text-sm text-[hsl(45,15%,60%)] leading-relaxed mb-8">
              Based in Boston and expanding across the USA, our approach is rigorous, culturally-competent, and deeply human. We don't just write reports — we build futures.
            </p>
            <Link href="/vision" data-testid="about-learn-more" className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Our Vision <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-5">
            {[
              { value: "100%", label: "Purpose Driven" },
              { value: "∞", label: "Impact Potential" },
              { value: "6+", label: "Service Areas" },
              { value: "Boston", label: "Headquartered" },
            ].map((stat, i) => (
              <div key={i} data-testid={`stat-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-7 text-center hover-gold-border transition-all">
                <span className="serif text-4xl md:text-5xl gold-text font-light block mb-2">{stat.value}</span>
                <span className="text-xs tracking-widest uppercase text-[hsl(45,15%,50%)]">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES PREVIEW */}
      <section className="py-24 px-6" data-testid="section-services-preview">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">What We Do</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              Our <span className="gold-text italic">Services</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            {services.map((svc, i) => {
              const Icon = svc.icon;
              return (
                <div key={i} data-testid={`service-preview-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-7 hover-gold-border group transition-all duration-300">
                  <div className="w-10 h-10 rounded-sm bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/20 flex items-center justify-center mb-5">
                    <Icon size={18} className="text-gold" />
                  </div>
                  <h3 className="serif text-lg font-medium text-[hsl(45,30%,92%)] mb-3">{svc.title}</h3>
                  <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed mb-5">{svc.description}</p>
                  <Link href={svc.href} className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-[hsl(43,74%,58%)] font-medium hover:gap-3 transition-all">
                    Learn More <ArrowRight size={13} />
                  </Link>
                </div>
              );
            })}
          </div>
          <div className="text-center">
            <Link href="/services" data-testid="services-view-all" className="btn-outline-gold px-8 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              View All Services <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED EVENT */}
      <section className="py-20 px-6 bg-[hsl(270,22%,5%)]" data-testid="section-event">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Debut Event</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              Powered by Purpose: <span className="gold-text italic">The Launch</span>
            </h2>
          </div>
          <div className="border border-[hsl(43,74%,55%)]/30 rounded-sm overflow-hidden bg-gradient-to-br from-[hsl(270,25%,9%)] to-[hsl(280,30%,11%)]">
            <div className="grid md:grid-cols-2">
              <div className="p-10 lg:p-14 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-[10px] tracking-[0.35em] uppercase bg-[hsl(43,74%,55%)]/15 border border-[hsl(43,74%,55%)]/30 text-[hsl(43,74%,62%)] px-3 py-1 rounded-sm">Flagship Event</span>
                  <span className="text-[10px] tracking-[0.35em] uppercase bg-green-500/10 border border-green-500/30 text-green-400 px-3 py-1 rounded-sm">Tickets Available</span>
                </div>
                <h3 className="serif text-2xl md:text-3xl font-medium text-[hsl(45,30%,92%)] mb-4">
                  Powered by Purpose: The Launch
                </h3>
                <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">
                  Our debut event brings together entrepreneurs, community leaders, and economic development professionals for an unforgettable evening of inspiration, connection, and strategy. This is where the movement begins.
                </p>
                <div className="flex flex-col gap-3 mb-8">
                  <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,60%)]">
                    <MapPin size={14} className="text-gold flex-shrink-0" />
                    <span>Boston, Massachusetts</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,60%)]">
                    <Clock size={14} className="text-gold flex-shrink-0" />
                    <span>Evening · Doors open at 6:00 PM</span>
                  </div>
                </div>
                <Link href="/tickets" data-testid="event-reserve-spot" className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2 w-fit">
                  Reserve Your Spot
                  <Ticket size={14} />
                </Link>
              </div>
              <div className="relative min-h-[280px] md:min-h-0">
                <div className="absolute inset-0 bg-gradient-to-br from-[hsl(280,40%,20%)] to-[hsl(270,25%,10%)]" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-10">
                  <div className="w-20 h-20 rounded-full border-2 border-[hsl(43,74%,55%)]/40 flex items-center justify-center gold-glow">
                    <span className="serif text-3xl gold-text font-light">V</span>
                  </div>
                  <div className="text-center">
                    <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-2">The Launch Event</p>
                    <p className="serif text-lg text-[hsl(45,30%,85%)] font-light">A Movement Begins in Boston</p>
                  </div>
                  <p className="text-xs text-[hsl(45,15%,45%)] text-center max-w-xs leading-relaxed">
                    Tickets starting at $50 · Limited seats available
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TICKET PREVIEW */}
      <section className="py-24 px-6" data-testid="section-tickets">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Secure Your Seat</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              Choose Your <span className="gold-text italic">Experience</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {ticketTiers.map((tier, i) => (
              <div key={i} data-testid={`ticket-tier-home-${i}`}
                className={`rounded-sm p-8 border text-center transition-all duration-300 ${tier.featured ? "bg-gradient-to-br from-[hsl(43,74%,50%)]/12 to-[hsl(280,50%,40%)]/12 border-[hsl(43,74%,55%)]/40 gold-glow" : "card-gradient border-[hsl(270,15%,16%)] hover-gold-border"}`}>
                {tier.featured && (
                  <span className="text-[10px] tracking-[0.3em] uppercase bg-[hsl(43,74%,55%)] text-[hsl(270,20%,6%)] px-2.5 py-1 font-semibold rounded-sm inline-block mb-4">Most Popular</span>
                )}
                <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-2">{tier.name}</h3>
                <div className="mb-5">
                  <span className="serif text-5xl gold-text font-light">{tier.price}</span>
                </div>
                <ul className="flex flex-col gap-2 mb-7 text-left">
                  {tier.perks.map((perk, j) => (
                    <li key={j} className="text-sm text-[hsl(45,15%,60%)] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[hsl(43,74%,55%)] flex-shrink-0" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <Link href="/tickets" data-testid={`ticket-home-cta-${i}`} className={`w-full py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center justify-center gap-2 ${tier.featured ? "btn-gold" : "btn-outline-gold"}`}>
                  Get Tickets
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="py-28 px-6 bg-[hsl(270,22%,5%)] relative overflow-hidden" data-testid="section-contact-cta">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-purple-900/20 blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-yellow-900/15 blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Let's Connect</p>
          <h2 className="serif text-4xl md:text-5xl lg:text-6xl font-light text-[hsl(45,30%,92%)] leading-tight mb-6">
            Let's build something
            <span className="gold-text italic block">that matters.</span>
          </h2>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed mb-10">
            Whether you're a business owner, community leader, or organization ready to grow — we're here to help you make it happen.
          </p>
          <Link href="/contact" data-testid="contact-cta-button" className="btn-gold px-10 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Contact Us <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
