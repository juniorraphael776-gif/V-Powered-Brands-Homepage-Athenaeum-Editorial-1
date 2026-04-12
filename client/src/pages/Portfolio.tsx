import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { PageMeta } from "@/components/PageMeta";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const portfolioItems = [
  { title: "Powered by Purpose: The Launch", category: "Event", description: "Flagship debut event — an evening of inspiration, community, and connection in Boston.", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80&auto=format&fit=crop" },
  { title: "Boston Entrepreneur Brand Overhaul", category: "Brand Strategy", description: "Complete brand repositioning for a Roxbury-based small business seeking new market reach.", image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80&auto=format&fit=crop" },
  { title: "Community Economic Needs Assessment", category: "Research", description: "In-depth economic analysis and report for a Boston neighborhood revitalization initiative.", image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80&auto=format&fit=crop" },
  { title: "Small Business Workshop Series", category: "Education", description: "8-week curriculum development and facilitation for early-stage entrepreneurs.", image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80&auto=format&fit=crop" },
  { title: "Leadership Development Curriculum", category: "Workforce", description: "Custom 6-module leadership training program designed for nonprofit management teams.", image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80&auto=format&fit=crop" },
  { title: "Community Engagement Strategy", category: "Engagement", description: "Stakeholder engagement plan that increased community participation by over 1,000%.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80&auto=format&fit=crop" },
  { title: "Brand Identity for Community Coalition", category: "Brand", description: "Visual identity, messaging, and communication strategy for a multi-org neighborhood coalition.", image: "https://images.unsplash.com/photo-1558403194-611308249627?w=800&q=80&auto=format&fit=crop" },
];

const categories = ["All", "Event", "Brand Strategy", "Research", "Education", "Workforce", "Engagement", "Brand"];

export default function Portfolio() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <PageMeta
        title="Portfolio"
        description="Explore the community initiatives, small business campaigns, and economic development projects led by V Powered Brands across Boston and New England."
        path="/portfolio"
      />
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/3 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Our Work in Action</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            <span className="gold-text italic">Portfolio & Projects</span>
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
              <div className="aspect-[4/3] flex flex-col items-end justify-end p-6 relative overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(15,10,31,0.3) 0%, rgba(15,10,31,0.75) 100%)" }} />
                <span className="relative z-10 text-[10px] tracking-[0.35em] uppercase bg-[hsl(43,74%,55%)]/25 border border-[hsl(43,74%,55%)]/45 text-[hsl(43,74%,70%)] px-2.5 py-1 rounded-sm backdrop-blur-sm">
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
