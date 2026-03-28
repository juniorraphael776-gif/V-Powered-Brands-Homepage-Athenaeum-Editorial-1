import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const projects = [
  { number: "01", title: "Boston Brand Summit 2025", category: "Event Production", description: "A sold-out, full-day summit bringing together over 200 female founders for strategy, community, and brand elevation. Featured 8 speakers, a live panel, and a networking gala.", outcome: "350+ Attendees · 8 Speakers · $85K Revenue" },
  { number: "02", title: "Legacy Identity System", category: "Brand Strategy", description: "A full brand identity overhaul for a multi-figure wellness founder — including positioning, visual system, messaging architecture, and a digital launch campaign.", outcome: "300% Increase in Inquiries Post-Launch" },
  { number: "03", title: "The Wealth Blueprint Ebook", category: "Digital Product", description: "A 64-page strategic guide on building wealth through brand positioning. Designed, written, and launched within 30 days. Became a bestseller within its first week.", outcome: "2,400+ Downloads · $48K in Sales" },
  { number: "04", title: "Founder's Retreat Series", category: "Experience Design", description: "An ongoing luxury retreat series for high-achieving founders. Each retreat is capped at 20 participants and includes strategy sessions, speaker panels, and curated rest.", outcome: "100% Sell-Out Rate · Waitlist of 150+" },
  { number: "05", title: "Rise & Lead Campaign", category: "Marketing", description: "A multi-platform content and visibility campaign for a leadership coach transitioning from corporate to entrepreneurship. Full brand, content, and launch strategy.", outcome: "12K New Followers · 50 Discovery Calls Booked" },
  { number: "06", title: "Sovereign Brand Studio", category: "Brand Identity", description: "A complete studio-level brand identity for a creative consulting firm — from brand name and logo to full visual system, stationery, and website design direction.", outcome: "Launched in 60 Days · Featured in Industry Press" },
];

export default function Projects() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full bg-purple-900/20 blur-[100px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">What We've Built</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Our <span className="gold-text italic">Projects</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            A curated collection of transformative work — from brand identities and digital products to flagship events and strategy campaigns.
          </p>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project, i) => (
            <div key={i} data-testid={`project-card-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-8 transition-all duration-300">
              <div className="flex items-start justify-between mb-5">
                <span className="text-xs tracking-[0.4em] gold-text font-medium">{project.number}</span>
                <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(45,15%,50%)] border border-[hsl(270,15%,20%)] px-2.5 py-1 rounded-sm">
                  {project.category}
                </span>
              </div>
              <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-3">{project.title}</h3>
              <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">{project.description}</p>
              <div className="border-t border-[hsl(270,15%,18%)] pt-4">
                <p className="text-xs tracking-wide text-[hsl(43,74%,58%)] font-medium">{project.outcome}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl font-light text-[hsl(45,30%,92%)] mb-4">
            Ready to become our next <span className="gold-text italic">success story?</span>
          </h2>
          <p className="text-sm text-[hsl(45,15%,58%)] mb-8 leading-relaxed">
            Every great project starts with a single conversation. Let's talk about yours.
          </p>
          <Link href="/book-a-call" data-testid="projects-book-call" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Book a Discovery Call <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
