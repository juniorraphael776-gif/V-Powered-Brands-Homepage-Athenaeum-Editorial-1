import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { Star, ArrowRight } from "lucide-react";

const testimonials = [
  { quote: "V Powered Brands didn't just rebrand my business — they rearchitected my identity as a leader. The clarity I gained was worth every penny and more. My brand now feels like the truest version of who I am.", name: "Danielle R.", title: "CEO & Founder", location: "Boston, MA", service: "Brand Identity & Strategy", rating: 5 },
  { quote: "The Boston Launch Event was unlike anything I've experienced in the entrepreneurship space. The energy, the community, and the strategy shared in that room changed the trajectory of my brand permanently.", name: "Simone A.", title: "Creative Director & Speaker", location: "New York, NY", service: "Events", rating: 5 },
  { quote: "Working with V Powered Brands gave me permission to lead boldly. They understand that business is spiritual — and they design accordingly. My brand now reflects my values perfectly.", name: "Karla M.", title: "Wellness Brand Founder", location: "Atlanta, GA", service: "Brand Strategy", rating: 5 },
  { quote: "I was stuck in a cycle of underpricing and overdelivering. After one strategy session with V Powered Brands, I raised my rates by 40% and booked three new clients in the same month.", name: "Priya S.", title: "Executive Coach", location: "Chicago, IL", service: "Executive Brand Consulting", rating: 5 },
  { quote: "The ebook we co-created generated $48K in its first month. Not just a product — it became the entry point for an entirely new revenue stream. I never thought passive income could feel this aligned.", name: "Amara T.", title: "Business Strategist", location: "Miami, FL", service: "Digital Products", rating: 5 },
  { quote: "Every detail of our event was curated with intention. Guests kept saying it felt like the most premium event they'd ever attended. V Powered Brands truly elevated what I thought was possible.", name: "Christine L.", title: "Event Host & Speaker", location: "Boston, MA", service: "Event Production", rating: 5 },
];

const stats = [
  { value: "200+", label: "Brands Elevated" },
  { value: "98%", label: "Client Satisfaction" },
  { value: "$2M+", label: "Revenue Generated for Clients" },
  { value: "15+", label: "Events Produced" },
];

export default function Testimonials() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-purple-900/20 blur-[120px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Voices of Impact</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            <span className="gold-text italic">Testimonials</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Real words from real founders. Every story here is proof of what becomes possible when you invest in your brand with intention.
          </p>
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <div key={i} data-testid={`stat-${i}`} className="text-center">
              <span className="serif text-4xl md:text-5xl gold-text font-light block mb-2">{stat.value}</span>
              <span className="text-xs tracking-widest uppercase text-[hsl(45,15%,50%)]">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div key={i} data-testid={`testimonial-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-8 flex flex-col justify-between transition-all duration-300">
              <div>
                <div className="flex gap-1 mb-5">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={12} className="text-gold fill-[hsl(43,74%,58%)]" />
                  ))}
                </div>
                <p className="text-sm text-[hsl(45,15%,65%)] leading-relaxed italic mb-6">"{t.quote}"</p>
              </div>
              <div className="border-t border-[hsl(270,15%,18%)] pt-5">
                <p className="text-sm font-semibold text-[hsl(45,30%,88%)]">{t.name}</p>
                <p className="text-xs text-[hsl(43,74%,55%)] tracking-wide mt-1">{t.title}</p>
                <p className="text-xs text-[hsl(45,15%,45%)] mt-0.5">{t.location}</p>
                <span className="text-[10px] tracking-[0.25em] uppercase text-[hsl(45,15%,40%)] mt-3 block border-t border-[hsl(270,15%,16%)] pt-3">{t.service}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Ready to write your own <span className="gold-text italic">success story?</span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link href="/book-a-call" data-testid="testimonials-book-call" className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Book a Call <ArrowRight size={14} />
            </Link>
            <Link href="/services" data-testid="testimonials-services" className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Explore Services <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
