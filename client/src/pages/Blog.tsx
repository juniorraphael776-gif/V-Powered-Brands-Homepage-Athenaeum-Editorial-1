import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { ArrowRight, Clock } from "lucide-react";

const posts = [
  { category: "Economic Development", title: "What Is Economic Development and Why Does It Matter for Your Community?", excerpt: "A plain-language breakdown of economic development — what it is, who it's for, and why investing in it creates the kind of change communities actually feel.", readTime: "6 min read", date: "March 2026" },
  { category: "Small Business", title: "5 Things Every Boston Small Business Owner Needs to Know Before They Launch", excerpt: "From licensing and legal structure to brand positioning and funding — the essential checklist for new entrepreneurs in the Greater Boston area.", readTime: "8 min read", date: "March 2026" },
  { category: "Brand Strategy", title: "Why Your Organization's Brand Is Its Most Underused Strategic Asset", excerpt: "A strong brand doesn't just look good — it communicates your value, builds trust, and attracts the right partners, clients, and funders. Here's how to use it.", readTime: "5 min read", date: "February 2026" },
  { category: "Grant Writing", title: "How to Write a Grant Proposal That Actually Gets Funded", excerpt: "The anatomy of a winning grant proposal — what funders are really looking for, and the most common mistakes that send applications straight to the rejection pile.", readTime: "10 min read", date: "February 2026" },
  { category: "Workforce Development", title: "Building the Leaders Your Community Needs: A Framework for Workforce Development", excerpt: "Economic growth doesn't happen without people. Here's a practical framework for building leadership pipelines and workforce programs that create lasting impact.", readTime: "7 min read", date: "January 2026" },
  { category: "Community Engagement", title: "Community Engagement Done Right: Moving Beyond Checkbox Participation", excerpt: "Authentic community engagement is more than a meeting or a survey. This article breaks down what real engagement looks like and why it changes everything.", readTime: "9 min read", date: "January 2026" },
];

const categories = ["All", "Economic Development", "Small Business", "Brand Strategy", "Grant Writing", "Workforce Development", "Community Engagement"];

export default function Blog() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute bottom-1/3 right-1/3 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Insights & Ideas</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            The <span className="gold-text italic">Blog</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Practical insights, strategic frameworks, and honest conversations about economic development, entrepreneurship, and community building.
          </p>
        </div>
      </section>

      <section className="py-8 px-6 border-b border-[hsl(270,15%,14%)]">
        <div className="max-w-6xl mx-auto flex gap-3 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button key={cat} data-testid={`blog-category-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              className={`text-xs tracking-widest uppercase px-4 py-2 rounded-sm whitespace-nowrap transition-all duration-200 ${cat === "All" ? "btn-gold" : "border border-[hsl(270,15%,20%)] text-[hsl(45,15%,55%)] hover:border-[hsl(43,74%,55%)] hover:text-gold"}`}>
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <article key={i} data-testid={`blog-post-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-7 transition-all duration-300 flex flex-col">
              <div className="mb-5">
                <span className="text-[10px] tracking-[0.3em] uppercase bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/25 text-[hsl(43,74%,62%)] px-2.5 py-1 rounded-sm">{post.category}</span>
              </div>
              <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] leading-snug mb-3">{post.title}</h3>
              <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed mb-6 flex-1">{post.excerpt}</p>
              <div className="flex items-center justify-between pt-4 border-t border-[hsl(270,15%,18%)]">
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[hsl(45,15%,45%)]">{post.date}</span>
                  <div className="flex items-center gap-1.5 text-xs text-[hsl(45,15%,45%)]">
                    <Clock size={11} />{post.readTime}
                  </div>
                </div>
                <button data-testid={`blog-read-${i}`} className="text-xs tracking-widest uppercase text-[hsl(43,74%,58%)] inline-flex items-center gap-1.5 transition-all hover:gap-2.5">
                  Read <ArrowRight size={11} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
