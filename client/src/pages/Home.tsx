import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import {
  Eye, Briefcase, Calendar, FolderOpen, BookOpen,
  MessageSquare, Image, Ticket, BookMarked, PhoneCall,
  ArrowRight, Star, MapPin, Clock, ChevronRight
} from "lucide-react";

const pillars = [
  { icon: Eye, title: "Vision", description: "The foundation of everything we build. A clear vision is the most powerful strategic tool.", href: "/vision", testId: "pillar-vision" },
  { icon: Briefcase, title: "Services", description: "End-to-end brand strategy, identity design, and leadership consulting for founders who play to win.", href: "/services", testId: "pillar-services" },
  { icon: Calendar, title: "Events", description: "Premium gatherings, retreats, and launch experiences designed to elevate your presence.", href: "/events", testId: "pillar-events" },
  { icon: FolderOpen, title: "Projects", description: "A curated showcase of transformative work built with purpose, precision, and power.", href: "/projects", testId: "pillar-projects" },
  { icon: BookOpen, title: "Blog", description: "Insights on identity, wealth-building, spiritual strategy, and the art of scaling with soul.", href: "/blog", testId: "pillar-blog" },
  { icon: MessageSquare, title: "Testimonials", description: "Hear from the founders, leaders, and visionaries whose brands were transformed.", href: "/testimonials", testId: "pillar-testimonials" },
  { icon: Image, title: "Portfolio", description: "A visual archive of brand moments, event experiences, and creative milestones.", href: "/portfolio", testId: "pillar-portfolio" },
];

const offers = [
  { icon: Ticket, title: "Event Tickets", description: "Secure your seat at our next premium event. Intimate, transformative, and built for serious founders.", cta: "Get Tickets", href: "/tickets", testId: "offer-tickets" },
  { icon: BookMarked, title: "Digital Ebooks", description: "Downloadable guides on brand identity, wealth strategy, and leadership presence — written for visionaries.", cta: "Shop Ebooks", href: "/ebooks", testId: "offer-ebooks" },
  { icon: PhoneCall, title: "Book a Call", description: "A private strategy session to map your brand's next chapter. Limited availability each month.", cta: "Reserve Your Spot", href: "/book-a-call", testId: "offer-call" },
];

const testimonials = [
  { quote: "V Powered Brands didn't just rebrand my business — they rearchitected my identity as a leader. The clarity I gained was worth every penny and more.", name: "Danielle R.", title: "CEO & Founder, Boston", rating: 5 },
  { quote: "The Boston Launch Event was unlike anything I've experienced. The energy, the community, and the strategy shared in that room changed the trajectory of my brand.", name: "Simone A.", title: "Creative Director & Speaker", rating: 5 },
  { quote: "Working with V Powered Brands gave me permission to lead boldly. They understand that business is spiritual — and they design accordingly.", name: "Karla M.", title: "Wellness Brand Founder", rating: 5 },
];

const portfolioItems = [
  { title: "Boston Brand Summit 2025", category: "Event" },
  { title: "Legacy Identity System", category: "Brand" },
  { title: "Founder's Retreat Series", category: "Experience" },
  { title: "The Wealth Blueprint", category: "Digital Product" },
  { title: "Rise & Lead Campaign", category: "Strategy" },
  { title: "Sovereign Brand Studio", category: "Design" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden hero-gradient" data-testid="section-hero">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full bg-purple-900/20 blur-[100px]" />
          <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-yellow-900/15 blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-purple-950/20 blur-[140px]" />
        </div>
        <div className="relative z-10 text-center max-w-5xl mx-auto px-6 pt-32 pb-20">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6 animate-fade-in font-medium">
            Boston · USA · Est. 2024
          </p>
          <h1 className="serif text-6xl md:text-8xl lg:text-9xl font-light leading-[0.9] mb-8 animate-fade-up text-[hsl(45,30%,92%)]" style={{ animationDelay: "0.1s" }}>
            Build Your
            <span className="block gold-text italic">Legacy.</span>
          </h1>
          <p className="text-base md:text-lg text-[hsl(45,15%,65%)] max-w-2xl mx-auto leading-relaxed mb-12 animate-fade-up font-light tracking-wide" style={{ animationDelay: "0.25s" }}>
            V Powered Brands is a premium platform for female founders and visionary leaders — where identity, spiritual wealth, and strategic power converge to build brands that endure.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up" style={{ animationDelay: "0.4s" }}>
            <Link href="/vision" data-testid="hero-cta-explore" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Explore the Brand
              <ArrowRight size={16} />
            </Link>
            <Link href="/events" data-testid="hero-cta-events" className="btn-outline-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              View Events
              <ChevronRight size={16} />
            </Link>
          </div>
          <div className="flex items-center justify-center gap-8 mt-20 animate-fade-up" style={{ animationDelay: "0.55s" }}>
            {["Leadership", "Wealth", "Identity", "Legacy"].map((word, i) => (
              <span key={i} className="text-xs tracking-[0.3em] uppercase text-[hsl(45,15%,40%)]">{word}</span>
            ))}
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-float">
          <span className="text-[10px] tracking-[0.4em] uppercase text-[hsl(45,15%,40%)]">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-[hsl(43,74%,55%)] to-transparent" />
        </div>
      </section>

      {/* BRAND INTRO */}
      <section className="py-28 px-6" data-testid="section-brand-intro">
        <div className="max-w-5xl mx-auto text-center">
          <div className="section-divider mb-16" />
          <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-6">About the Platform</p>
          <h2 className="serif text-4xl md:text-5xl lg:text-6xl font-light text-[hsl(45,30%,92%)] leading-tight mb-8">
            Where Purpose Becomes
            <span className="gold-text italic block">Brand Power</span>
          </h2>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-3xl mx-auto mb-6">
            V Powered Brands is more than a studio — it is a movement. We architect premium brand identities for women who are redefining leadership in business, culture, and community. From strategy sessions to sold-out events, from digital products to curated experiences, everything we build is rooted in intention.
          </p>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-3xl mx-auto">
            We believe that your brand is your most powerful asset — and we treat it that way. Whether you're launching, scaling, or stepping into a new era of your business, V Powered Brands is the ecosystem designed to hold your vision and amplify it at scale.
          </p>
          <div className="section-divider mt-16" />
        </div>
      </section>

      {/* FEATURED PILLARS */}
      <section className="py-20 px-6 bg-[hsl(270,22%,5%)]" data-testid="section-pillars">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">What We Offer</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              The Pillars of <span className="gold-text italic">V Powered</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.href} data-testid={pillar.testId} className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-7 hover-gold-border group transition-all duration-300">
                  <div className="w-10 h-10 rounded-sm bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/20 flex items-center justify-center mb-5">
                    <Icon size={18} className="text-gold" />
                  </div>
                  <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-3">{pillar.title}</h3>
                  <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed mb-6">{pillar.description}</p>
                  <Link href={pillar.href} className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-[hsl(43,74%,58%)] hover:gap-3 transition-all duration-300 font-medium">
                    Explore <ArrowRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SALES SECTION */}
      <section className="py-28 px-6" data-testid="section-sales">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Start Here</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              Choose Your <span className="gold-text italic">Next Step</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {offers.map((offer, index) => {
              const Icon = offer.icon;
              return (
                <div key={offer.href} data-testid={offer.testId} className={`relative rounded-sm p-8 border transition-all duration-300 group ${index === 1 ? "bg-gradient-to-br from-[hsl(43,74%,50%)]/15 to-[hsl(280,50%,40%)]/15 border-[hsl(43,74%,55%)]/40 purple-glow" : "card-gradient border-[hsl(270,15%,16%)] hover-gold-border"}`}>
                  {index === 1 && (
                    <span className="absolute top-4 right-4 text-[10px] tracking-[0.3em] uppercase bg-[hsl(43,74%,55%)] text-[hsl(270,20%,6%)] px-2.5 py-1 font-semibold rounded-sm">
                      Popular
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-sm bg-[hsl(43,74%,55%)]/15 border border-[hsl(43,74%,55%)]/25 flex items-center justify-center mb-6">
                    <Icon size={22} className="text-gold" />
                  </div>
                  <h3 className="serif text-2xl font-medium text-[hsl(45,30%,92%)] mb-3">{offer.title}</h3>
                  <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-8">{offer.description}</p>
                  <Link href={offer.href} data-testid={`${offer.testId}-cta`} className="btn-gold px-6 py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2 w-full justify-center">
                    {offer.cta}
                    <ArrowRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED EVENT */}
      <section className="py-20 px-6 bg-[hsl(270,22%,5%)]" data-testid="section-featured-event">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Don't Miss It</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              Featured <span className="gold-text italic">Event</span>
            </h2>
          </div>
          <div className="border border-[hsl(43,74%,55%)]/30 rounded-sm overflow-hidden bg-gradient-to-br from-[hsl(270,25%,9%)] to-[hsl(280,30%,11%)]">
            <div className="grid md:grid-cols-2">
              <div className="p-10 lg:p-14 flex flex-col justify-center">
                <span className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Next Event</span>
                <h3 className="serif text-3xl md:text-4xl font-medium text-[hsl(45,30%,92%)] mb-4">The Sovereign Summit</h3>
                <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">
                  A one-day immersive experience for founders and visionary leaders to align strategy with purpose. Network with peers, hear from transformational speakers, and leave with your next chapter mapped.
                </p>
                <div className="flex flex-col gap-3 mb-8">
                  <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,60%)]">
                    <Calendar size={14} className="text-gold flex-shrink-0" />
                    <span>September 20, 2026</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,60%)]">
                    <MapPin size={14} className="text-gold flex-shrink-0" />
                    <span>Boston, Massachusetts</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[hsl(45,15%,60%)]">
                    <Clock size={14} className="text-gold flex-shrink-0" />
                    <span>9:00 AM – 7:00 PM EST</span>
                  </div>
                </div>
                <Link href="/tickets" data-testid="event-buy-tickets" className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2 w-fit">
                  Buy Tickets
                  <Ticket size={14} />
                </Link>
              </div>
              <div className="relative min-h-[300px] md:min-h-0">
                <div className="absolute inset-0 bg-gradient-to-br from-[hsl(280,40%,20%)] to-[hsl(270,25%,10%)]" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-10">
                  <div className="w-24 h-24 rounded-full border-2 border-[hsl(43,74%,55%)]/40 flex items-center justify-center gold-glow">
                    <span className="serif text-4xl gold-text font-light">V</span>
                  </div>
                  <div className="text-center">
                    <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-2">Limited Seats</p>
                    <p className="serif text-xl text-[hsl(45,30%,85%)] font-light">An Elevated Experience</p>
                  </div>
                  <div className="text-center text-[hsl(45,15%,50%)] text-sm">
                    <span className="text-3xl serif font-light text-[hsl(45,30%,92%)]">$297</span>
                    <span className="block text-xs tracking-widest uppercase mt-1">General Admission</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PORTFOLIO / PROOF */}
      <section className="py-28 px-6" data-testid="section-portfolio">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Our Work</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              Brand <span className="gold-text italic">Milestones</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {portfolioItems.map((item, index) => (
              <div key={index} data-testid={`portfolio-item-${index}`} className="group relative rounded-sm overflow-hidden border border-[hsl(270,15%,15%)] hover-gold-border cursor-pointer transition-all duration-500">
                <div className="aspect-square flex flex-col items-center justify-center p-6 text-center"
                  style={{ background: `linear-gradient(135deg, hsl(${270 + index * 8}, ${20 + index * 3}%, ${8 + index * 1.5}%) 0%, hsl(${280 + index * 5}, ${25 + index * 4}%, ${11 + index}%) 100%)` }}>
                  <div className="w-8 h-8 rounded-full border border-[hsl(43,74%,55%)]/30 flex items-center justify-center mb-4">
                    <span className="serif text-base gold-text">{(index + 1).toString().padStart(2, "0")}</span>
                  </div>
                  <span className="text-[10px] tracking-[0.35em] uppercase text-[hsl(43,74%,55%)] mb-2">{item.category}</span>
                  <h4 className="serif text-base md:text-lg font-medium text-[hsl(45,30%,88%)] leading-tight">{item.title}</h4>
                </div>
                <div className="absolute inset-0 bg-[hsl(43,74%,55%)]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/portfolio" data-testid="portfolio-view-all" className="btn-outline-gold px-7 py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              View Full Portfolio <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 px-6 bg-[hsl(270,22%,5%)]" data-testid="section-testimonials">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Voices of Impact</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)]">
              What Our <span className="gold-text italic">Community Says</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, index) => (
              <div key={index} data-testid={`testimonial-card-${index}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-8 flex flex-col justify-between transition-all duration-300">
                <div>
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} size={12} className="text-gold fill-[hsl(43,74%,58%)]" />
                    ))}
                  </div>
                  <p className="text-sm text-[hsl(45,15%,65%)] leading-relaxed italic mb-6">"{t.quote}"</p>
                </div>
                <div className="border-t border-[hsl(270,15%,18%)] pt-5">
                  <p className="text-sm font-semibold text-[hsl(45,30%,88%)] tracking-wide">{t.name}</p>
                  <p className="text-xs text-[hsl(43,74%,55%)] tracking-widest uppercase mt-1">{t.title}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/testimonials" data-testid="testimonials-view-all" className="text-xs tracking-widest uppercase text-[hsl(43,74%,58%)] hover:underline inline-flex items-center gap-2">
              Read All Testimonials <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-32 px-6 relative overflow-hidden" data-testid="section-final-cta">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-purple-900/20 blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-yellow-900/15 blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Your Next Era Starts Now</p>
          <h2 className="serif text-5xl md:text-6xl lg:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Ready to Build
            <span className="gold-text italic block">Something Sovereign?</span>
          </h2>
          <p className="text-base text-[hsl(45,15%,60%)] max-w-xl mx-auto leading-relaxed mb-12">
            Whether you're ready to invest in your brand, attend an event, or simply explore — the first step is one click away.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/book-a-call" data-testid="final-cta-book" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Book a Call
              <PhoneCall size={16} />
            </Link>
            <Link href="/services" data-testid="final-cta-services" className="btn-outline-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Explore Services
              <ArrowRight size={16} />
            </Link>
            <Link href="/tickets" data-testid="final-cta-tickets" className="btn-outline-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              View Tickets
              <Ticket size={16} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
