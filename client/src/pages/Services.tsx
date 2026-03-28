import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const services = [
  {
    number: "01",
    title: "Brand Identity & Strategy",
    description: "A complete brand architecture system — from positioning and messaging to visual identity and brand voice. Built for founders who want to lead, not follow.",
    includes: ["Brand Positioning & Messaging", "Visual Identity System", "Brand Voice & Tone Guide", "Competitive Analysis", "30-Day Launch Plan"],
    cta: "Inquire",
  },
  {
    number: "02",
    title: "Executive Brand Consulting",
    description: "Private consulting for established founders ready to elevate their personal brand, step into new markets, or reposition their business for scale.",
    includes: ["1-on-1 Strategy Sessions", "Brand Audit & Roadmap", "Leadership Presence Coaching", "Content Strategy", "Media & PR Guidance"],
    cta: "Book a Consult",
  },
  {
    number: "03",
    title: "Event Production & Curation",
    description: "From intimate brand dinners to large-scale summits, we design experiences that leave lasting impressions and build unshakeable community.",
    includes: ["Event Concept & Design", "Speaker Curation", "Brand Partnerships", "On-Site Production", "Post-Event Strategy"],
    cta: "Plan Your Event",
  },
  {
    number: "04",
    title: "Digital Products & Content",
    description: "We help you monetize your expertise with premium digital products — ebooks, courses, templates, and guides designed to generate passive income.",
    includes: ["Ebook Writing & Design", "Course Structure & Production", "Monetization Strategy", "Sales Funnel Setup", "Launch Campaign"],
    cta: "Create Your Product",
  },
];

export default function Services() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 left-1/3 w-96 h-96 rounded-full bg-purple-900/20 blur-[120px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">What We Do</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Our <span className="gold-text italic">Services</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Strategic, high-touch services designed for female founders who are serious about building brands that generate wealth, command authority, and create legacy.
          </p>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-8">
          {services.map((service, i) => (
            <div key={i} data-testid={`service-card-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-8 md:p-10 transition-all duration-300">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <span className="text-xs tracking-[0.4em] gold-text font-medium">{service.number}</span>
                  <h2 className="serif text-2xl md:text-3xl font-medium text-[hsl(45,30%,92%)] mt-3 mb-4">{service.title}</h2>
                  <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">{service.description}</p>
                  <Link href="/book-a-call" data-testid={`service-cta-${i}`} className="btn-gold px-6 py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                    {service.cta} <ArrowRight size={14} />
                  </Link>
                </div>
                <div>
                  <p className="text-xs tracking-[0.3em] uppercase text-[hsl(43,74%,58%)] mb-4">What's Included</p>
                  <ul className="flex flex-col gap-3">
                    {service.includes.map((item, j) => (
                      <li key={j} className="flex items-center gap-3 text-sm text-[hsl(45,15%,62%)]">
                        <CheckCircle2 size={14} className="text-gold flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl md:text-4xl font-light text-[hsl(45,30%,92%)] mb-4">
            Not sure where to <span className="gold-text italic">start?</span>
          </h2>
          <p className="text-sm text-[hsl(45,15%,58%)] mb-8 leading-relaxed">
            Book a discovery call and we'll find the right path for where you are in your brand journey.
          </p>
          <Link href="/book-a-call" data-testid="services-book-call" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Book a Free Discovery Call <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
