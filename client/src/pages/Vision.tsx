import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { PageMeta } from "@/components/PageMeta";
import { Footer } from "@/components/Footer";
import { ParticleField } from "@/components/ParticleField";
import { ArrowRight, Target, Globe, Users, Zap } from "lucide-react";

const pillars = [
  { icon: Target, title: "Our Mission", description: "To provide high-quality, accessible economic development consulting that empowers individuals, small businesses, and communities to achieve lasting financial growth and self-sufficiency." },
  { icon: Users, title: "Our Purpose", description: "We exist for the people who have been left behind by traditional economic systems — to level the playing field and create genuine pathways to wealth-building and upward mobility." },
  { icon: Globe, title: "Our Ambition", description: "To become the most trusted economic development firm in New England, and to expand our model of impact-driven consulting across the United States." },
  { icon: Zap, title: "Our Approach", description: "Strategy without action is fiction. We combine rigorous analysis with on-the-ground implementation to create measurable, sustainable economic outcomes for everyone we serve." },
];

export default function Vision() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <PageMeta
        title="Our Vision & Mission"
        description="Learn about V Powered Brands' mission to empower people and build futures through strategic economic development consulting in Boston, MA."
        path="/vision"
      />
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-24 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-purple-900/20 blur-[120px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Our North Star</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Our <span className="gold-text italic">Vision</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            A world where economic opportunity is not a privilege of geography or circumstance, but a right — equally accessible to every person, community, and organization.
          </p>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 mb-24">
          {pillars.map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <div key={i} data-testid={`vision-pillar-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-8 hover-gold-border transition-all duration-300">
                <div className="w-10 h-10 rounded-sm bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/20 flex items-center justify-center mb-5">
                  <Icon size={18} className="text-gold" />
                </div>
                <h3 className="serif text-2xl font-medium text-[hsl(45,30%,92%)] mb-3">{pillar.title}</h3>
                <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed">{pillar.description}</p>
              </div>
            );
          })}
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="section-divider mb-16" />
          <div className="text-center mb-14">
            <p className="text-xs tracking-[0.4em] uppercase text-[hsl(43,74%,58%)] mb-4">The Bigger Picture</p>
            <h2 className="serif text-3xl md:text-4xl font-light text-[hsl(45,30%,92%)] mb-8">
              Boston First. <span className="gold-text italic">Then the USA.</span>
            </h2>
            <p className="text-sm text-[hsl(45,15%,60%)] leading-relaxed mb-4 max-w-3xl mx-auto">
              V Powered Brands was born in Boston — a city of history, innovation, and immense economic inequality. We began here intentionally, grounding our work in the communities that need it most.
            </p>
            <p className="text-sm text-[hsl(45,15%,60%)] leading-relaxed mb-4 max-w-3xl mx-auto">
              Our long-term vision is to replicate this model across the United States — building regional hubs that bring our community-centered, equity-driven approach to cities and towns from coast to coast.
            </p>
            <p className="text-sm text-[hsl(45,15%,60%)] leading-relaxed mb-10 max-w-3xl mx-auto">
              Every contract we win, every community we serve, and every entrepreneur we support brings us one step closer to a more equitable national economy.
            </p>
            <Link href="/services" data-testid="vision-services-link" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              See How We Work <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-4xl mx-auto">
          <div className="border border-[hsl(43,74%,55%)]/25 rounded-sm p-12 text-center bg-gradient-to-br from-[hsl(270,25%,9%)] to-[hsl(280,30%,11%)]">
            <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-4">Our Guiding Belief</p>
            <blockquote className="serif text-2xl md:text-3xl font-light text-[hsl(45,30%,92%)] leading-relaxed max-w-3xl mx-auto italic">
              "Economic power, when shared equitably, doesn't diminish — it multiplies. The more people we lift, the stronger every community becomes."
            </blockquote>
            <span className="text-xs tracking-[0.3em] uppercase text-[hsl(43,74%,55%)] mt-6 block">— V Powered Brands</span>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
