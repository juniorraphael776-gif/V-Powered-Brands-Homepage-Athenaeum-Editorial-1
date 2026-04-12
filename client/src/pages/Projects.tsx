import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { PageMeta } from "@/components/PageMeta";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const projects = [
  { number: "01", title: "Powered by Purpose: The Launch", category: "Flagship Event", description: "Our debut event bringing together entrepreneurs, leaders, and community advocates for an evening of inspiration and connection — the official launch of V Powered Brands in Boston.", status: "In Progress" },
  { number: "02", title: "Boston Entrepreneur Accelerator Program", category: "Small Business", description: "A 12-week cohort-based accelerator for underrepresented small business owners in Boston, providing mentorship, business development resources, and access to funding opportunities.", status: "Planning" },
  { number: "03", title: "Economic Empowerment Resource Hub", category: "Community", description: "A free, accessible online hub connecting Boston residents with economic development resources — from business licensing guides to workforce training programs and local support organizations.", status: "Planning" },
  { number: "04", title: "Community Business Branding Initiative", category: "Brand Strategy", description: "Pro-bono and subsidized brand strategy services for small businesses and nonprofits in under-resourced Boston neighborhoods — helping them compete at a higher level.", status: "Upcoming" },
  { number: "05", title: "Women in Economic Development Network", category: "Community", description: "A growing network for women working in and around economic development, entrepreneurship, and community building — creating space for mentorship, collaboration, and advocacy.", status: "Planning" },
];

const statusColors: Record<string, string> = {
  "In Progress": "bg-green-500/10 border border-green-500/30 text-green-400",
  "Planning": "bg-blue-500/10 border border-blue-500/30 text-blue-400",
  "Upcoming": "bg-[hsl(43,74%,55%)]/15 border border-[hsl(43,74%,55%)]/30 text-[hsl(43,74%,62%)]",
};

export default function Projects() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <PageMeta
        title="Projects"
        description="Community-driven economic development projects and initiatives by V Powered Brands — from small business strategy to neighborhood investment planning."
        path="/projects"
      />
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Our Initiatives</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Our <span className="gold-text italic">Projects</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            From community programs and business accelerators to events and resource hubs — here's a look at the initiatives we're building to move the needle on economic equity.
          </p>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project, i) => (
            <div key={i} data-testid={`project-card-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-8 transition-all duration-300">
              <div className="flex items-start justify-between mb-5">
                <span className="text-xs tracking-[0.4em] gold-text font-medium">{project.number}</span>
                <div className="flex gap-2">
                  <span className="text-[10px] tracking-[0.25em] uppercase text-[hsl(45,15%,50%)] border border-[hsl(270,15%,20%)] px-2.5 py-1 rounded-sm">{project.category}</span>
                  <span className={`text-[10px] tracking-[0.25em] uppercase px-2.5 py-1 rounded-sm ${statusColors[project.status]}`}>{project.status}</span>
                </div>
              </div>
              <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-3">{project.title}</h3>
              <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed">{project.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Want to collaborate on a <span className="gold-text italic">project?</span>
          </h2>
          <p className="text-sm text-[hsl(45,15%,58%)] mb-8 leading-relaxed">We welcome community partners, funders, and collaborators who share our commitment to economic equity.</p>
          <Link href="/contact" data-testid="projects-contact-link" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Let's Talk <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
