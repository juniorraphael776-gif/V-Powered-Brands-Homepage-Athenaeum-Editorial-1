import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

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

      <section className="py-32 px-6">
        <div className="max-w-3xl mx-auto text-center">
          {/* Animated orb */}
          <div style={{
            width: "180px", height: "180px", borderRadius: "50%", margin: "0 auto 48px",
            background: "radial-gradient(circle at 38% 36%, rgba(255,255,255,0.18) 0%, rgba(255,78,205,0.55) 35%, rgba(208,102,255,0.4) 65%, rgba(10,6,26,0.3) 100%)",
            boxShadow: "0 0 60px rgba(255,78,205,0.35), 0 0 120px rgba(208,102,255,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center",
            animation: "pulse 3s ease-in-out infinite",
          }}>
            <span style={{
              fontFamily: "Cormorant Garamond, serif",
              fontSize: "13px", letterSpacing: "0.35em", textTransform: "uppercase",
              color: "rgba(255,255,255,0.9)", fontWeight: 300,
            }}>
              Coming<br />Soon
            </span>
          </div>

          <p style={{ fontSize: "11px", letterSpacing: "0.5em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: "20px" }}>
            Portfolio
          </p>
          <h2 style={{
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "clamp(2.4rem, 5vw, 4.5rem)", fontWeight: 300,
            color: "#f5f0e8", lineHeight: 1.1, marginBottom: "24px",
          }}>
            Establishing{" "}
            <em style={{ background: "linear-gradient(135deg, #ff4ecd, #ff7be5, #d066ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Leadership
            </em>
            <span style={{ display: "block" }}>in Boston</span>
          </h2>

          <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.55)", lineHeight: 1.8, maxWidth: "520px", margin: "0 auto 40px" }}>
            Our portfolio of economic development work, brand strategy, and community impact is coming soon. We're just getting started — and Boston will know our name.
          </p>

          <div style={{
            display: "inline-flex", alignItems: "center", gap: "10px",
            padding: "10px 24px",
            border: "1px solid rgba(255,78,205,0.25)",
            borderRadius: "2px",
            background: "rgba(255,78,205,0.06)",
            fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase",
            color: "rgba(255,255,255,0.45)",
          }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#ff4ecd", boxShadow: "0 0 8px #ff4ecd", flexShrink: 0 }} />
            Launching May 2026
          </div>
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
