import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ArrowRight, Eye, Star, Compass, Zap } from "lucide-react";

const values = [
  { icon: Eye, title: "Clarity of Purpose", description: "We believe every great brand starts with a clear, unwavering vision. Before strategy, before design — purpose must lead." },
  { icon: Star, title: "Excellence Without Compromise", description: "We hold an uncompromising standard of quality across every touchpoint — from identity systems to event experiences." },
  { icon: Compass, title: "Spiritual Strategy", description: "We integrate intentionality and inner alignment with business strategy. Success built from the inside out is the most sustainable kind." },
  { icon: Zap, title: "Scalable Impact", description: "V Powered Brands is designed to scale — from Boston to every corner of the USA and beyond. We build for legacy." },
];

export default function Vision() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-24 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-purple-900/20 blur-[120px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Our North Star</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            The <span className="gold-text italic">Vision</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            To be the most transformative brand platform for female founders in America — a space where identity, wealth, and leadership converge to create legacies that outlast any single moment.
          </p>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
            <div>
              <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">Why We Exist</p>
              <h2 className="serif text-4xl md:text-5xl font-light text-[hsl(45,30%,92%)] mb-6 leading-tight">
                Born from the belief that women <span className="gold-text italic">deserve sovereign brands</span>
              </h2>
              <p className="text-sm text-[hsl(45,15%,60%)] leading-relaxed mb-4">
                V Powered Brands was created because we saw an industry that underestimated the vision, depth, and ambition of female founders. We saw women building extraordinary things — and then shrinking themselves to fit the market.
              </p>
              <p className="text-sm text-[hsl(45,15%,60%)] leading-relaxed mb-8">
                We exist to reverse that. To help you build a brand identity that is as powerful, purposeful, and expansive as you are. One that leads markets, commands rooms, and generates wealth — on your terms.
              </p>
              <Link href="/services" data-testid="vision-explore-services" className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                Explore Services <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {values.map((val, i) => {
                const Icon = val.icon;
                return (
                  <div key={i} data-testid={`vision-value-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-6 hover-gold-border transition-all duration-300 flex gap-5">
                    <div className="w-10 h-10 rounded-sm bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/20 flex items-center justify-center flex-shrink-0">
                      <Icon size={16} className="text-gold" />
                    </div>
                    <div>
                      <h3 className="serif text-lg font-medium text-[hsl(45,30%,92%)] mb-2">{val.title}</h3>
                      <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed">{val.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-[hsl(43,74%,55%)]/25 rounded-sm p-12 text-center bg-gradient-to-br from-[hsl(270,25%,9%)] to-[hsl(280,30%,11%)]">
            <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-4">The Mission</p>
            <blockquote className="serif text-2xl md:text-3xl font-light text-[hsl(45,30%,92%)] leading-relaxed max-w-3xl mx-auto italic">
              "To empower visionary women to build brands that command authority, generate wealth, and create lasting cultural impact — across every stage of their journey."
            </blockquote>
            <span className="text-xs tracking-[0.3em] uppercase text-[hsl(43,74%,55%)] mt-6 block">— V Powered Brands</span>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
