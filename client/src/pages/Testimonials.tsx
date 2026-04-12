import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { PageMeta } from "@/components/PageMeta";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { Star, ArrowRight } from "lucide-react";
import olsonPhoto from "@assets/WhatsApp_Image_2026-04-07_at_00.32.03_1775538221257.jpeg";
import christellePhoto from "@assets/WhatsApp_Image_2026-04-07_at_00.13.16_1775537887377.jpeg";
import ninfoPhoto from "@assets/WhatsApp_Image_2026-04-07_at_00.18.09_1775537887378.jpeg";

const testimonials = [
  { quote: "V Powered Brands completely transformed how I think about growing my business. The strategy sessions were personalized, practical, and gave me the confidence to take real action. I can't recommend them enough.", name: "Christelle E.", title: "CEO, Christelle Clear Content", org: "Boston, MA", service: "Brand Strategy", rating: 5, avatar: christellePhoto },
  { quote: "Starting my home healthcare business felt overwhelming — until I found V Powered Brands. They walked me through every step, from branding to launch. Three months later, I was open for business and thriving.", name: "Ninfo L.", title: "CEO", org: "Shammah Healthcare Services", service: "Small Business Development", rating: 5, avatar: ninfoPhoto },
  { quote: "V Powered Brands helped us connect with our community in ways we never thought possible. Their strategy is grounded, authentic, and built for real impact. Every leader needs a partner like this.", name: "Olson R.", title: "Community Leader", org: "Boston, MA", service: "Community Engagement", rating: 5, avatar: olsonPhoto },
  { quote: "Working with V Powered Brands changed how we engage our community. We went from 15 people showing up to 200. Their approach to authentic engagement is unlike anything I've seen in this field.", name: "James R.", title: "Community Liaison", org: "City of Boston Initiative", service: "Community Engagement", rating: 5, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop&crop=face" },
  { quote: "They don't just consult — they invest in your success. The team at V Powered Brands treated our small business like it was Fortune 500 worthy. That energy and belief made all the difference.", name: "Yvonne S.", title: "Founder & CEO", org: "Retail Small Business, Roxbury", service: "Economic Development Strategy", rating: 5, avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&q=80&auto=format&fit=crop&crop=face" },
  { quote: "The leadership development curriculum they designed for our staff is still one of the best professional development investments we've ever made. The feedback from our team was unanimous — transformative.", name: "Angela K.", title: "HR Director", org: "Mid-Sized Nonprofit Organization", service: "Workforce Development", rating: 5, avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80&auto=format&fit=crop&crop=face" },
];

const stats = [
  { value: "100+", label: "Organizations Served" },
  { value: "$500K+", label: "Funding Secured for Clients" },
  { value: "98%", label: "Client Satisfaction Rate" },
  { value: "5", label: "Service Areas" },
];

export default function Testimonials() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <PageMeta
        title="Testimonials"
        description="Hear from the entrepreneurs, community leaders, and organizations transformed by V Powered Brands' consulting and economic development work."
        path="/testimonials"
      />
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
                <div className="flex items-center gap-3 mb-3">
                  {t.avatar && (
                    <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0"
                      style={{ border: "2px solid rgba(255,78,205,0.45)", boxShadow: "0 0 12px rgba(255,78,205,0.2)" }}>
                      <img src={t.avatar} alt={t.name} className="w-full h-full object-cover object-top" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[hsl(45,30%,88%)]">{t.name}</p>
                    <p className="text-xs text-[hsl(43,74%,55%)] tracking-wide mt-0.5">{t.title}</p>
                    <p className="text-xs text-[hsl(45,15%,45%)]">{t.org}</p>
                  </div>
                </div>
                <span className="text-[10px] tracking-[0.25em] uppercase text-[hsl(45,15%,40%)] block border-t border-[hsl(270,15%,16%)] pt-3">{t.service}</span>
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
