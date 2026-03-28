import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const portfolioItems = [
  { title: "Boston Brand Summit 2025", category: "Event", description: "Sold-out flagship event featuring 8 speakers and 350 attendees." },
  { title: "Legacy Identity System", category: "Brand", description: "Full brand architecture for a multi-figure wellness founder." },
  { title: "Founder's Retreat Series", category: "Experience", description: "Luxury weekend retreat for 20 elite founders in Cape Cod." },
  { title: "The Wealth Blueprint", category: "Digital", description: "64-page strategic ebook. 2,400+ downloads in first week." },
  { title: "Rise & Lead Campaign", category: "Marketing", description: "12K followers and 50 discovery calls in 30 days." },
  { title: "Sovereign Brand Studio", category: "Identity", description: "Full studio-level identity system launched in 60 days." },
  { title: "The Ritual Series", category: "Event", description: "Intimate monthly gatherings for female entrepreneurs in Boston." },
  { title: "Executive Presence Workshop", category: "Education", description: "A premium workshop on leadership presence for 75 founders." },
  { title: "Inner Circle Community Launch", category: "Community", description: "Launch strategy for a paid membership community of 500+." },
];

const categories = ["All", "Event", "Brand", "Experience", "Digital", "Marketing", "Identity", "Education", "Community"];

export default function Portfolio() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/3 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Our Creative Archive</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            <span className="gold-text italic">Portfolio</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            A visual archive of brand moments, event experiences, and creative milestones. Each project is a testament to what's possible when vision meets execution.
          </p>
        </div>
      </section>

      <section className="py-8 px-6 border-b border-[hsl(270,15%,14%)]">
        <div className="max-w-6xl mx-auto flex gap-3 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button key={cat} data-testid={`portfolio-filter-${cat.toLowerCase()}`}
              className={`text-xs tracking-widest uppercase px-4 py-2 rounded-sm whitespace-nowrap transition-all ${cat === "All" ? "btn-gold" : "border border-[hsl(270,15%,20%)] text-[hsl(45,15%,55%)] hover:border-[hsl(43,74%,55%)] hover:text-gold"}`}>
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {portfolioItems.map((item, i) => (
            <div key={i} data-testid={`portfolio-card-${i}`} className="group relative rounded-sm overflow-hidden border border-[hsl(270,15%,15%)] hover-gold-border transition-all duration-400">
              <div className="aspect-[4/3] flex flex-col items-end justify-end p-6 relative"
                style={{ background: `linear-gradient(135deg, hsl(${268 + i * 7}, ${18 + i * 2}%, ${7 + i}%) 0%, hsl(${278 + i * 4}, ${22 + i * 3}%, ${10 + i * 1.5}%) 100%)` }}>
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                  <span className="serif text-8xl font-light gold-text">{(i + 1).toString().padStart(2, "0")}</span>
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
            Let's create your next <span className="gold-text italic">milestone.</span>
          </h2>
          <Link href="/book-a-call" data-testid="portfolio-book-call" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2 mt-6">
            Book a Call <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
