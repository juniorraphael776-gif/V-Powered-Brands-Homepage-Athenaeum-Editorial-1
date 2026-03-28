import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ArrowRight, Clock } from "lucide-react";

const posts = [
  {
    category: "Brand Strategy",
    title: "Why Your Brand Identity is Your Most Valuable Business Asset",
    excerpt: "Most founders invest heavily in marketing, but neglect the foundation that makes marketing work — brand identity. Here's why it matters more than you think.",
    readTime: "6 min read",
    date: "March 15, 2026",
  },
  {
    category: "Wealth Building",
    title: "The Spiritual Side of Financial Strategy: Aligning Money with Mission",
    excerpt: "Wealth-building doesn't have to feel transactional. Here's how to build financial structures that are rooted in your values and designed for long-term abundance.",
    readTime: "8 min read",
    date: "March 8, 2026",
  },
  {
    category: "Leadership",
    title: "How to Step Into a Room and Command It: A Framework for Female Founders",
    excerpt: "Executive presence is learnable. We break down the key elements of commanding authority in any room — from pitch meetings to panel stages.",
    readTime: "5 min read",
    date: "March 1, 2026",
  },
  {
    category: "Events",
    title: "What We Learned from Selling Out Our Boston Summit in 72 Hours",
    excerpt: "A behind-the-scenes look at how we built an event that sold 350 tickets in three days — the strategy, the systems, and the community behind it.",
    readTime: "10 min read",
    date: "February 22, 2026",
  },
  {
    category: "Identity",
    title: "Sovereign Identity: What It Means to Own Your Brand at Every Level",
    excerpt: "A sovereign brand isn't just a logo system. It's a full articulation of who you are, what you believe, and why that matters in the marketplace.",
    readTime: "7 min read",
    date: "February 15, 2026",
  },
  {
    category: "Growth",
    title: "Scaling with Soul: How to Grow Your Brand Without Losing Its Essence",
    excerpt: "As your brand grows, the risk of dilution grows with it. Here's how to scale strategically while keeping your identity sharp, authentic, and powerful.",
    readTime: "9 min read",
    date: "February 8, 2026",
  },
];

const categories = ["All", "Brand Strategy", "Wealth Building", "Leadership", "Events", "Identity", "Growth"];

export default function Blog() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute bottom-1/3 right-1/3 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Insights & Strategy</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            The <span className="gold-text italic">Blog</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Strategic insights on identity, wealth-building, leadership presence, and the art of scaling with soul. For founders who think differently.
          </p>
        </div>
      </section>

      <section className="py-8 px-6 border-b border-[hsl(270,15%,14%)]">
        <div className="max-w-6xl mx-auto flex gap-3 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              data-testid={`blog-category-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              className={`text-xs tracking-widest uppercase px-4 py-2 rounded-sm whitespace-nowrap transition-all duration-200 ${
                cat === "All"
                  ? "btn-gold"
                  : "border border-[hsl(270,15%,20%)] text-[hsl(45,15%,55%)] hover:border-[hsl(43,74%,55%)] hover:text-gold"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <article
              key={i}
              data-testid={`blog-post-${i}`}
              className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-7 transition-all duration-300 flex flex-col"
            >
              <div className="flex items-center gap-3 mb-5">
                <span className="text-[10px] tracking-[0.3em] uppercase bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/25 text-[hsl(43,74%,62%)] px-2.5 py-1 rounded-sm">
                  {post.category}
                </span>
              </div>
              <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] leading-snug mb-3">{post.title}</h3>
              <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed mb-6 flex-1">{post.excerpt}</p>
              <div className="flex items-center justify-between pt-4 border-t border-[hsl(270,15%,18%)]">
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[hsl(45,15%,45%)]">{post.date}</span>
                  <div className="flex items-center gap-1.5 text-xs text-[hsl(45,15%,45%)]">
                    <Clock size={11} />
                    {post.readTime}
                  </div>
                </div>
                <button data-testid={`blog-read-${i}`} className="text-xs tracking-widest uppercase text-[hsl(43,74%,58%)] hover:gap-2 inline-flex items-center gap-1.5 transition-all">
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
