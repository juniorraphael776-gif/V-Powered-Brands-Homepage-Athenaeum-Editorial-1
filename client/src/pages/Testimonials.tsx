import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { Star, ArrowRight } from "lucide-react";

const testimonials = [
  { quote: "V Powered Brands helped us see our organization in a completely new light. The brand strategy work they did gave us the confidence to pursue larger grants — and we got them. I can't recommend them enough.", name: "Maria T.", title: "Executive Director", org: "Community Development Nonprofit, Boston", service: "Brand Strategy", rating: 5 },
  { quote: "I had a business idea but didn't know how to turn it into a real business. V Powered Brands walked me through every step — from structuring my business to writing my first pitch. I launched three months later.", name: "Darnell W.", title: "Small Business Owner", org: "Boston, MA", service: "Small Business Development", rating: 5 },
  { quote: "The grant proposal they wrote for us secured $75,000 in state funding. That money is now directly funding jobs in our neighborhood. This is what economic development looks like when it actually works.", name: "Patricia A.", title: "Program Director", org: "Workforce Development Organization", service: "Grant Writing", rating: 5 },
  { quote: "Working with V Powered Brands changed how we engage our community. We went from 15 people showing up to 200. Their approach to authentic engagement is unlike anything I've seen in this field.", name: "James R.", title: "Community Liaison", org: "City of Boston Initiative", service: "Community Engagement", rating: 5 },
  { quote: "They don't just consult — they invest in your success. The team at V Powered Brands treated our small business like it was Fortune 500 worthy. That energy and belief made all the difference.", name: "Yvonne S.", title: "Founder & CEO", org: "Retail Small Business, Roxbury", service: "Economic Development Strategy", rating: 5 },
  { quote: "The leadership development curriculum they designed for our staff is still one of the best professional development investments we've ever made. The feedback from our team was unanimous — transformative.", name: "Angela K.", title: "HR Director", org: "Mid-Sized Nonprofit Organization", service: "Workforce Development", rating: 5 },
];

const stats = [
  { value: "100+", label: "Organizations Served" },
  { value: "$500K+", label: "Funding Secured for Clients" },
  { value: "98%", label: "Client Satisfaction Rate" },
  { value: "6", label: "Service Areas" },
];

export default function Testimonials() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />
      <ParticleField />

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
            Real results. Real people. Real communities changed. Here's what our clients have to say about working with V Powered Brands.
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
                <p className="text-xs text-[hsl(45,15%,45%)] mt-0.5">{t.org}</p>
                <span className="text-[10px] tracking-[0.25em] uppercase text-[hsl(45,15%,40%)] mt-3 block border-t border-[hsl(270,15%,16%)] pt-3">{t.service}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Ready to become our next <span className="gold-text italic">success story?</span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link href="/contact" data-testid="testimonials-contact" className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Contact Us <ArrowRight size={14} />
            </Link>
            <Link href="/services" data-testid="testimonials-services" className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Our Services <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
