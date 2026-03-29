import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const portfolioItems = [
  { title: "Powered by Purpose: The Launch", category: "Event", description: "Flagship debut event — an evening of inspiration, community, and connection in Boston." },
  { title: "Boston Entrepreneur Brand Overhaul", category: "Brand Strategy", description: "Complete brand repositioning for a Roxbury-based small business seeking new market reach." },
  { title: "Community Economic Needs Assessment", category: "Research", description: "In-depth economic analysis and report for a Boston neighborhood revitalization initiative." },
  { title: "Small Business Workshop Series", category: "Education", description: "8-week curriculum development and facilitation for early-stage entrepreneurs." },
  { title: "Nonprofit Grant Campaign", category: "Grant Writing", description: "$75K in secured state and federal funding for a Boston workforce development organization." },
  { title: "Leadership Development Curriculum", category: "Workforce", description: "Custom 6-module leadership training program designed for nonprofit management teams." },
  { title: "Community Engagement Strategy", category: "Engagement", description: "Stakeholder engagement plan that increased community participation by over 1,000%." },
  { title: "Entrepreneur Resource Guide", category: "Content", description: "A comprehensive guide to Boston-area small business resources — downloaded 1,200+ times." },
  { title: "Brand Identity for Community Coalition", category: "Brand", description: "Visual identity, messaging, and communication strategy for a multi-org neighborhood coalition." },
];

const categories = ["All", "Event", "Brand Strategy", "Research", "Education", "Grant Writing", "Workforce", "Engagement", "Content"];

export default function Portfolio() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/3 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Our Work in Action</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            <span className="gold-text italic">Portfolio</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            A showcase of initiatives, branding work, events, and community programs built to drive real economic impact in Boston and beyond.
          </p>
        </div>
      </section>

      <section className="py-8 px-6 border-b border-[hsl(270,15%,14%)]">
        <div className="max-w-6xl mx-auto flex gap-3 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button key={cat} data-testid={`portfolio-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              className={`text-xs tracking-widest uppercase px-4 py-2 rounded-sm whitespace-nowrap transition-all ${cat === "All" ? "btn-gold" : "border border-[hsl(270,15%,20%)] text-[hsl(45,15%,55%)] hover:border-[hsl(43,74%,55%)] hover:text-gold"}`}>
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {portfolioItems.map((item, i) => (
            <div key={i} data-testid={`portfolio-card-${i}`} className="group relative rounded-sm overflow-hidden border border-[hsl(270,15%,15%)] hover-gold-border transition-all duration-300">
              <div className="aspect-[4/3] flex flex-col items-end justify-end p-6 relative"
                style={{ background: `linear-gradient(135deg, hsl(${268 + i * 6}, ${18 + i * 2}%, ${7 + i}%) 0%, hsl(${278 + i * 4}, ${22 + i * 2}%, ${10 + i}%) 100%)` }}>
                <div className="absolute inset-0 flex items-center justify-center opacity-15">
                  <span className="serif text-9xl font-light gold-text">{(i + 1).toString().padStart(2, "0")}</span>
                </div>
                <span className="relative z-10 text-[10px] tracking-[0.35em] uppercase bg-[hsl(43,74%,55%)]/20 border border-[hsl(43,74%,55%)]/35 text-[hsl(43,74%,62%)] px-2.5 py-1 rounded-sm">
                  {item.category}
                </span>
              </div>
              <div className="p-6 card-gradient">
                <h3 className="serif text-lg font-medium text-[hsl(45,30%,92%)] mb-2">{item.title}</h3>
                <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Ready to add your story to our <span className="gold-text italic">portfolio?</span>
          </h2>
          <Link href="/contact" data-testid="portfolio-contact-link" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2 mt-6">
            Get in Touch <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
