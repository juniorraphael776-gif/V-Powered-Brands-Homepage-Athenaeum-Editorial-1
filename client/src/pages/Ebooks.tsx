import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { BookMarked, Download, Star, ArrowRight } from "lucide-react";

const ebooks = [
  {
    title: "The Economic Empowerment Playbook",
    subtitle: "A Practical Guide to Building Sustainable Community Wealth",
    description: "A comprehensive, action-oriented guide for community leaders, nonprofit directors, and economic development professionals. Covers assessment, planning, implementation, and measurement of community economic strategies.",
    pages: "72 pages",
    price: "$27",
    format: "PDF",
    rating: 4.9,
    downloads: "Coming Soon",
    tag: "Flagship",
  },
  {
    title: "Launch Ready: The Small Business Starter Guide",
    subtitle: "Everything You Need to Start Your Business in Boston",
    description: "A step-by-step guide for aspiring entrepreneurs in the Boston area — covering legal structure, business planning, branding, marketing, and accessing local resources and funding.",
    pages: "56 pages",
    price: "$19",
    format: "PDF",
    rating: 4.8,
    downloads: "Coming Soon",
    tag: "New",
  },
  {
    title: "Grant Writing That Wins",
    subtitle: "A Framework for Securing Funding for Your Organization",
    description: "The proven framework used by successful grantees to secure federal, state, and private funding. Includes templates, real examples, funder research strategies, and a full proposal checklist.",
    pages: "48 pages",
    price: "$24",
    format: "PDF",
    rating: 4.9,
    downloads: "Coming Soon",
    tag: "Top Rated",
  },
  {
    title: "Brand Power for Nonprofits",
    subtitle: "How to Build a Brand That Attracts Funding and Trust",
    description: "A nonprofit-specific brand strategy guide. Learn how to position your organization, communicate your impact, and build the brand credibility that funders, partners, and communities respond to.",
    pages: "40 pages",
    price: "$17",
    format: "PDF",
    rating: 4.7,
    downloads: "Coming Soon",
    tag: null,
  },
];

export default function Ebooks() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Digital Resources</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            <span className="gold-text italic">Ebooks</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Practical, premium digital guides for entrepreneurs, nonprofit leaders, and community builders. Expert knowledge, instantly accessible.
          </p>
        </div>
      </section>

      <section className="py-6 px-6 bg-[hsl(270,22%,5%)] border-b border-[hsl(270,15%,14%)]">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-[hsl(45,15%,55%)]">
            Our digital resource library is coming soon. <span className="text-[hsl(43,74%,58%)]">Join our mailing list</span> to be notified when titles launch.
          </p>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-7">
          {ebooks.slice(0, 2).map((book, i) => (
            <div key={i} data-testid={`ebook-card-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-8 transition-all duration-300">
              <div className="flex items-start justify-between mb-5">
                <div className="w-12 h-12 rounded-sm bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/20 flex items-center justify-center">
                  <BookMarked size={20} className="text-gold" />
                </div>
                {book.tag && (
                  <span className={`text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 rounded-sm font-semibold ${
                    book.tag === "Flagship" ? "bg-[hsl(43,74%,55%)] text-[hsl(270,20%,6%)]" :
                    book.tag === "New" ? "bg-green-500/15 border border-green-500/30 text-green-400" :
                    "bg-[hsl(280,40%,40%)]/20 border border-[hsl(280,40%,40%)]/30 text-[hsl(280,60%,75%)]"
                  }`}>{book.tag}</span>
                )}
              </div>
              <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-1">{book.title}</h3>
              <p className="text-xs tracking-wide text-[hsl(43,74%,55%)] mb-4">{book.subtitle}</p>
              <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">{book.description}</p>
              <div className="flex flex-wrap gap-3 mb-6">
                <span className="text-xs text-[hsl(45,15%,50%)] border border-[hsl(270,15%,20%)] px-3 py-1.5 rounded-sm">{book.pages}</span>
                <span className="text-xs text-[hsl(45,15%,50%)] border border-[hsl(270,15%,20%)] px-3 py-1.5 rounded-sm">{book.format}</span>
                <div className="flex items-center gap-1.5 text-xs text-[hsl(45,15%,50%)] border border-[hsl(270,15%,20%)] px-3 py-1.5 rounded-sm">
                  <Star size={10} className="text-gold fill-[hsl(43,74%,58%)]" />{book.rating}
                </div>
              </div>
              <div className="flex items-center justify-between pt-5 border-t border-[hsl(270,15%,18%)]">
                <span className="serif text-3xl gold-text font-light">{book.price}</span>
                <button data-testid={`ebook-notify-${i}`} className="btn-outline-gold px-5 py-2.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                  Notify Me <Download size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Need a <span className="gold-text italic">custom resource</span> for your team?
          </h2>
          <p className="text-sm text-[hsl(45,15%,58%)] mb-8 leading-relaxed">
            We create custom guides, toolkits, and training materials for organizations. Get in touch to discuss your needs.
          </p>
          <Link href="/contact" data-testid="ebooks-contact-link" className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Contact Us <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
