import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { BookMarked, Download, Star, ArrowRight } from "lucide-react";

const ebooks = [
  { title: "The Wealth Blueprint", subtitle: "A Strategic Guide to Building Wealth Through Brand Positioning", description: "64 pages of actionable strategy on how to turn your personal brand into a wealth-generating machine. Covers positioning, pricing psychology, offer architecture, and passive income through digital products.", pages: "64 pages", price: "$27", format: "PDF & ePub", rating: 4.9, downloads: "2,400+", tag: "Bestseller" },
  { title: "The Sovereign Identity System", subtitle: "Build a Brand That Commands Authority and Generates Trust", description: "A step-by-step framework for building a brand identity that is rooted in your values, speaks to your ideal client, and positions you as the go-to authority in your space.", pages: "48 pages", price: "$37", format: "PDF & ePub", rating: 4.8, downloads: "1,200+", tag: "New" },
  { title: "The Event Launch Playbook", subtitle: "From Concept to Sold-Out in 30 Days", description: "The complete guide to planning, launching, and selling out your first premium event. Covers event design, marketing, ticket pricing, speaker strategy, and post-event monetization.", pages: "72 pages", price: "$47", format: "PDF & ePub", rating: 4.9, downloads: "850+", tag: "Top Rated" },
  { title: "Lead with Presence", subtitle: "The Executive Woman's Guide to Commanding Any Room", description: "A practical guide to developing the executive presence, communication style, and leadership aura that makes people take you seriously — in boardrooms, on stages, and online.", pages: "56 pages", price: "$27", format: "PDF & ePub", rating: 4.7, downloads: "980+", tag: null },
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
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Digital Knowledge</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            <span className="gold-text italic">Ebooks</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Premium digital guides written for founders who take their brand seriously. Instantly downloadable, endlessly actionable.
          </p>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-7">
          {ebooks.map((book, i) => (
            <div key={i} data-testid={`ebook-card-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-8 transition-all duration-300">
              <div className="flex items-start justify-between mb-5">
                <div className="w-12 h-12 rounded-sm bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/20 flex items-center justify-center">
                  <BookMarked size={20} className="text-gold" />
                </div>
                {book.tag && (
                  <span className={`text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 rounded-sm font-semibold ${
                    book.tag === "Bestseller" ? "bg-[hsl(43,74%,55%)] text-[hsl(270,20%,6%)]" :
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
                <div className="flex items-center gap-1.5 text-xs text-[hsl(45,15%,50%)] border border-[hsl(270,15%,20%)] px-3 py-1.5 rounded-sm">
                  <Download size={10} />{book.downloads} downloads
                </div>
              </div>
              <div className="flex items-center justify-between pt-5 border-t border-[hsl(270,15%,18%)]">
                <span className="serif text-3xl gold-text font-light">{book.price}</span>
                <button data-testid={`ebook-buy-${i}`} className="btn-gold px-6 py-2.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                  Get It Now <Download size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Want a <span className="gold-text italic">custom guide</span> for your brand?
          </h2>
          <p className="text-sm text-[hsl(45,15%,58%)] mb-8 leading-relaxed">
            We also create bespoke ebooks and digital products as part of our service packages.
          </p>
          <Link href="/services" data-testid="ebooks-services-link" className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            View Services <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
