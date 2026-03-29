import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useEffect, useState } from "react";
import heroVideo from "@assets/ScreenRecording_03-28-2026_20-57-06_1_1774747749267.mp4";
import {
  ArrowRight, ChevronRight, MapPin, Ticket,
  TrendingUp, Store, Palette, GraduationCap, HeartHandshake, FileText,
  Users, Lightbulb, Scale, Leaf, Star, Quote
} from "lucide-react";

/* ── Globe animation phases ───────────────────── */
type Phase = "globe" | "zoom-usa" | "zoom-boston" | "video";

function GlobeHero() {
  const [phase, setPhase] = useState<Phase>("globe");
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("zoom-usa"), 3000);
    const t2 = setTimeout(() => setPhase("zoom-boston"), 6000);
    const t3 = setTimeout(() => { setPhase("video"); setVideoReady(true); }, 9000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const globeScale =
    phase === "globe"       ? "scale-100 opacity-100" :
    phase === "zoom-usa"    ? "scale-[1.6] opacity-100" :
    phase === "zoom-boston" ? "scale-[2.6] opacity-100" :
    "scale-[3] opacity-0";

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none" data-testid="globe-animation">
      {/* Outer glow ring */}
      <div className={`absolute w-[420px] h-[420px] rounded-full transition-all duration-[2000ms] ease-in-out ${
        phase === "video" ? "opacity-0" : "opacity-100"
      }`}
        style={{ background: "radial-gradient(circle, rgba(255,78,205,0.18) 0%, rgba(208,102,255,0.12) 50%, transparent 70%)", transform: "scale(1.25)" }} />

      {/* Globe wrapper — applies zoom transforms */}
      <div className={`relative w-[360px] h-[360px] transition-all duration-[2500ms] ease-in-out ${globeScale}`}
        style={{ transformOrigin: phase === "zoom-usa" ? "55% 45%" : phase === "zoom-boston" ? "60% 38%" : "center" }}>

        {/* Earth sphere */}
        <div className="globe-earth absolute inset-0 overflow-hidden">
          {/* Ocean base handled by .globe-earth CSS */}

          {/* Land masses — simplified CSS continents */}
          {/* North America */}
          <div className="absolute" style={{ top: "18%", left: "10%", width: "22%", height: "28%",
            background: "rgba(62,120,55,0.65)", borderRadius: "35% 55% 60% 40%", filter: "blur(1px)" }} />
          {/* South America */}
          <div className="absolute" style={{ top: "45%", left: "20%", width: "14%", height: "22%",
            background: "rgba(58,110,50,0.6)", borderRadius: "40% 50% 55% 35%", filter: "blur(1px)" }} />
          {/* Europe */}
          <div className="absolute" style={{ top: "16%", left: "44%", width: "10%", height: "14%",
            background: "rgba(68,130,60,0.6)", borderRadius: "50%", filter: "blur(1px)" }} />
          {/* Africa */}
          <div className="absolute" style={{ top: "28%", left: "46%", width: "13%", height: "24%",
            background: "rgba(140,100,40,0.6)", borderRadius: "38% 48% 55% 42%", filter: "blur(1px)" }} />
          {/* Asia */}
          <div className="absolute" style={{ top: "12%", left: "55%", width: "30%", height: "30%",
            background: "rgba(72,125,58,0.65)", borderRadius: "40% 55% 45% 50%", filter: "blur(1.5px)" }} />
          {/* Australia */}
          <div className="absolute" style={{ top: "55%", left: "72%", width: "14%", height: "12%",
            background: "rgba(160,120,50,0.6)", borderRadius: "50%", filter: "blur(1px)" }} />

          {/* Ice caps */}
          <div className="absolute inset-x-0 top-0 h-[10%]"
            style={{ background: "rgba(220,240,255,0.35)", borderRadius: "50%", filter: "blur(3px)" }} />
          <div className="absolute inset-x-0 bottom-0 h-[8%]"
            style={{ background: "rgba(220,240,255,0.25)", borderRadius: "50%", filter: "blur(3px)" }} />

          {/* Atmosphere shimmer */}
          <div className="globe-shimmer absolute inset-0" />
        </div>

        {/* USA highlight overlay */}
        <div className={`absolute inset-0 rounded-full transition-all duration-1000 pointer-events-none ${
          phase === "zoom-usa" || phase === "zoom-boston" ? "opacity-100" : "opacity-0"
        }`}>
          <div className="absolute" style={{ top: "18%", left: "10%", width: "22%", height: "28%",
            background: "rgba(255,78,205,0.3)", borderRadius: "35% 55% 60% 40%", filter: "blur(2px)",
            boxShadow: "0 0 20px rgba(255,78,205,0.5)" }} />
        </div>

        {/* Boston point */}
        <div className={`absolute transition-all duration-700 pointer-events-none ${
          phase === "zoom-boston" || phase === "video" ? "opacity-100" : "opacity-0"
        }`} style={{ top: "24%", left: "21%" }}>
          {/* Pulse rings */}
          <div className="absolute -inset-3 rounded-full bg-pink-500/30 globe-pulse-ring" />
          <div className="absolute -inset-3 rounded-full bg-pink-500/20 globe-pulse-ring" style={{ animationDelay: "0.5s" }} />
          {/* Core dot */}
          <div className="w-3 h-3 rounded-full bg-[#ff4ecd]"
            style={{ boxShadow: "0 0 12px 4px rgba(255,78,205,0.8)", animation: "boston-pulse 1.5s ease-in-out infinite" }} />
          {/* Label */}
          <div className={`absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap transition-opacity duration-500 ${
            phase === "zoom-boston" ? "opacity-100" : "opacity-0"
          }`}>
            <span className="text-[9px] text-white bg-[rgba(255,78,205,0.9)] px-1.5 py-0.5 rounded font-semibold tracking-wide">
              BOSTON
            </span>
          </div>
        </div>
      </div>

      {/* Video fade-in overlay */}
      <div className={`absolute inset-0 rounded-2xl overflow-hidden transition-all duration-[1500ms] ${
        videoReady ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}>
        <video
          src={heroVideo}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Overlay gradient on video */}
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(15,10,31,0.35) 0%, rgba(15,10,31,0.1) 50%, rgba(15,10,31,0.5) 100%)" }} />
        {/* Bottom label */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-center">
          <div className="flex items-center gap-3 justify-center">
            <div className="h-px w-8 bg-[#ff4ecd]/60" />
            <span className="text-[10px] tracking-[0.5em] uppercase text-white/80 font-medium">Boston, MA</span>
            <div className="h-px w-8 bg-[#ff4ecd]/60" />
          </div>
        </div>
        {/* Pink corner glow */}
        <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,78,205,0.3) 0%, transparent 70%)", filter: "blur(20px)" }} />
      </div>

      {/* Phase label */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {(["globe", "zoom-usa", "zoom-boston", "video"] as Phase[]).map((p) => (
          <div key={p} className={`rounded-full transition-all duration-500 ${
            phase === p ? "w-5 h-1.5 bg-[#ff4ecd]" : "w-1.5 h-1.5 bg-white/20"
          }`} />
        ))}
      </div>
    </div>
  );
}

/* ── Page data ────────────────────────────────── */

const marqueeWords = [
  "Economic Empowerment", "Community Development", "Brand Strategy",
  "Workforce Solutions", "Sustainable Growth", "Leadership Development",
  "Economic Empowerment", "Community Development", "Brand Strategy",
  "Workforce Solutions", "Sustainable Growth", "Leadership Development",
];

const values = [
  { icon: Users, title: "Community", description: "We center the people most impacted by economic inequity and build from the ground up." },
  { icon: Lightbulb, title: "Innovation", description: "Fresh frameworks and bold thinking applied to age-old economic challenges." },
  { icon: Scale, title: "Equity", description: "Economic opportunity should be equally accessible — we actively dismantle barriers." },
  { icon: Leaf, title: "Sustainability", description: "Every strategy we craft is built to last beyond any single project or funding cycle." },
];

const services = [
  { icon: TrendingUp, title: "Economic Development Strategy", description: "Comprehensive growth strategies for communities, municipalities, and organizations." },
  { icon: Store, title: "Small Business Development", description: "End-to-end support from ideation to launch — and from launch to scale." },
  { icon: Palette, title: "Brand Strategy & Identity", description: "Premium brand architecture so you lead with clarity and undeniable authority." },
  { icon: GraduationCap, title: "Workforce & Leadership Development", description: "Training and pipelines that equip people for the economy of tomorrow." },
  { icon: HeartHandshake, title: "Community Engagement", description: "Authentic, culturally-competent strategies that build coalitions and lasting buy-in." },
  { icon: FileText, title: "Grant Writing & Funding Access", description: "Expert proposal writing and funding navigation to secure capital for growth." },
];

const ticketTiers = [
  { name: "General", price: "$50", perks: ["Event Access", "Welcome Kit", "Networking Session", "Digital Resources"] },
  { name: "VIP", price: "$100", perks: ["Priority Seating", "Speaker Meet & Greet", "VIP Lounge Access", "Gift Bag", "Post-Event Reception"], featured: true },
  { name: "Patron", price: "$150", perks: ["Everything in VIP", "Name in Program", "Private Roundtable", "1-on-1 with Founder", "Year-Round Access"] },
];

const testimonials = [
  { name: "Maria T.", title: "Executive Director, Nonprofit", quote: "V Powered Brands helped us secure $75K in grants and completely transformed how we communicate our value. Game-changing." },
  { name: "Darnell W.", title: "Small Business Owner, Boston", quote: "I went from idea to launched business in 3 months. The guidance was practical, personalized, and incredibly effective." },
  { name: "Patricia A.", title: "Community Leader", quote: "Their community engagement approach brought 200 people to a meeting where we used to get 15. Authentic and powerful." },
];

const blogPosts = [
  { category: "Economic Development", title: "What Is Economic Development and Why Does It Matter?", date: "March 2026" },
  { category: "Small Business", title: "5 Things Every Boston Entrepreneur Needs Before Launching", date: "March 2026" },
  { category: "Grant Writing", title: "How to Write a Grant Proposal That Actually Wins Funding", date: "Feb 2026" },
];

const projects = [
  { title: "Powered by Purpose: The Launch", category: "Event", description: "Debut flagship event — an evening of inspiration and community in Boston." },
  { title: "Boston Entrepreneur Accelerator", category: "Small Business", description: "12-week cohort for underrepresented founders with mentorship and capital access." },
  { title: "Community Economic Hub", category: "Community", description: "Free online portal connecting Boston residents to economic development resources." },
  { title: "Women in Economic Development Network", category: "Community", description: "A growing network for women building equitable economies." },
];

/* ── Component ────────────────────────────────── */

export default function Home() {
  return (
    <div className="min-h-screen" style={{ background: "#0f0a1f" }}>
      <Navigation />

      {/* ── HERO ───────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden" data-testid="section-hero">
        {/* Full-screen background video */}
        <video
          src={heroVideo}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.45 }}
        />

        {/* Gradient overlays for legibility */}
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(135deg, rgba(15,10,31,0.92) 0%, rgba(15,10,31,0.7) 40%, rgba(15,10,31,0.5) 100%)" }} />
        <div className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse at top left, rgba(255,78,205,0.12) 0%, transparent 55%)" }} />
        <div className="absolute inset-0 bg-grid opacity-50" />

        {/* Pink ambient glow */}
        <div className="absolute bottom-1/4 right-0 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(255,78,205,0.1) 0%, transparent 65%)", filter: "blur(60px)" }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-7rem)]">

            {/* LEFT — Text */}
            <div className="flex flex-col justify-center">
              <div className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
                <span className="text-xs tracking-[0.6em] uppercase text-[#ff4ecd] font-medium mb-6 block">
                  Economic Development · Boston, MA
                </span>
              </div>
              <h1 className="serif font-light leading-[1.0] mb-7 animate-fade-up text-white"
                style={{ fontSize: "clamp(3rem, 6vw, 5.5rem)", animationDelay: "0.15s" }}>
                Empower People.
                <span className="block gold-text italic">Build Futures.</span>
              </h1>
              <p className="text-base leading-relaxed mb-10 animate-fade-up"
                style={{ color: "rgba(255,255,255,0.7)", maxWidth: "480px", animationDelay: "0.3s" }}>
                Unlock economic potential. Build sustainable communities. Create lasting impact.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 animate-fade-up" style={{ animationDelay: "0.45s" }}>
                <Link href="/services" data-testid="hero-cta-services"
                  className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                  Explore Services <ArrowRight size={16} />
                </Link>
                <Link href="/events" data-testid="hero-cta-movement"
                  className="btn-outline-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                  Join the Movement <ChevronRight size={16} />
                </Link>
              </div>
              <div className="flex items-center gap-8 mt-14 animate-fade-up" style={{ animationDelay: "0.6s" }}>
                {["100% Purpose Driven", "Boston Based", "Community Led"].map((tag, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-[#ff4ecd]" />
                    <span className="text-[10px] tracking-[0.3em] uppercase" style={{ color: "rgba(255,255,255,0.45)" }}>{tag}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — Globe animation on top of video */}
            <div className="relative h-[480px] lg:h-[560px] animate-fade-in hidden lg:block" style={{ animationDelay: "0.2s" }}>
              <GlobeHero />
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-float">
          <span className="text-[10px] tracking-[0.4em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-[#ff4ecd] to-transparent" />
        </div>
      </section>

      {/* ── MARQUEE ─────────────────────────────── */}
      <section className="py-5 border-y overflow-hidden" style={{ borderColor: "rgba(255,78,205,0.15)", background: "rgba(28,18,56,0.6)" }} data-testid="section-marquee">
        <div className="flex gap-10 animate-marquee whitespace-nowrap" style={{ "--duration": "35s", "--gap": "40px" } as React.CSSProperties}>
          {marqueeWords.map((word, i) => (
            <span key={i} className="text-xs tracking-[0.4em] uppercase flex items-center gap-10" style={{ color: "rgba(255,255,255,0.4)" }}>
              {word}
              <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: "rgba(255,78,205,0.5)" }} />
            </span>
          ))}
        </div>
      </section>

      {/* ── VISION ──────────────────────────────── */}
      <section className="py-28 px-6 relative" id="vision" data-testid="section-vision"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #1a0f38 50%, #0f0a1f 100%)" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full"
            style={{ background: "radial-gradient(ellipse, rgba(255,78,205,0.06) 0%, transparent 70%)", filter: "blur(40px)" }} />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[#ff4ecd] mb-4 font-medium">Our North Star</p>
          <h2 className="serif text-5xl md:text-6xl font-light text-white mb-8">
            Powered by <span className="gold-text italic">Purpose</span>
          </h2>
          <p className="text-base leading-relaxed mb-5 max-w-3xl mx-auto" style={{ color: "rgba(255,255,255,0.65)" }}>
            V Powered Brands exists at the intersection of economic strategy, community development, and brand power. We believe that access to opportunity shouldn't be determined by zip code, background, or circumstance.
          </p>
          <p className="text-base leading-relaxed mb-5 max-w-3xl mx-auto" style={{ color: "rgba(255,255,255,0.65)" }}>
            Based in Boston and expanding across the USA, we work with entrepreneurs, nonprofits, community organizations, and municipalities to build the economic ecosystems their people deserve.
          </p>
          <p className="text-base leading-relaxed mb-12 max-w-3xl mx-auto" style={{ color: "rgba(255,255,255,0.65)" }}>
            Our work is rigorous, culturally-competent, and deeply human — because real impact requires all three.
          </p>
          <Link href="/vision" data-testid="vision-learn-more"
            className="btn-outline-gold px-8 py-4 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Read Our Vision <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ── VALUES ──────────────────────────────── */}
      <section className="py-24 px-6" data-testid="section-values" style={{ background: "#0f0a1f" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[#ff4ecd] mb-4">What We Stand For</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-white">Core <span className="gold-text italic">Values</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {values.map((val, i) => {
              const Icon = val.icon;
              return (
                <div key={i} data-testid={`value-${i}`}
                  className="card-gradient rounded-sm p-7 hover-gold-border transition-all duration-300 text-center group"
                  style={{ border: "1px solid rgba(255,78,205,0.12)" }}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mb-5 mx-auto transition-all"
                    style={{ background: "rgba(255,78,205,0.1)", border: "1px solid rgba(255,78,205,0.2)" }}>
                    <Icon size={20} className="text-[#ff4ecd]" />
                  </div>
                  <h3 className="serif text-xl font-medium text-white mb-3">{val.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SERVICES ────────────────────────────── */}
      <section className="py-24 px-6" id="services" data-testid="section-services"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #1a0f38 100%)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[#ff4ecd] mb-4">What We Do</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-white">Our <span className="gold-text italic">Services</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {services.map((svc, i) => {
              const Icon = svc.icon;
              return (
                <div key={i} data-testid={`service-card-${i}`}
                  className="card-gradient rounded-sm p-7 hover-gold-border group transition-all duration-300 cursor-pointer"
                  style={{ border: "1px solid rgba(255,78,205,0.12)" }}>
                  <div className="w-10 h-10 rounded-sm flex items-center justify-center mb-5 transition-all group-hover:scale-110"
                    style={{ background: "rgba(255,78,205,0.1)", border: "1px solid rgba(255,78,205,0.2)" }}>
                    <Icon size={18} className="text-[#ff4ecd]" />
                  </div>
                  <h3 className="serif text-lg font-medium text-white mb-3">{svc.title}</h3>
                  <p className="text-sm leading-relaxed mb-5" style={{ color: "rgba(255,255,255,0.55)" }}>{svc.description}</p>
                  <Link href="/services" className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-[#ff7be5] font-medium hover:gap-3 transition-all">
                    Learn More <ArrowRight size={13} />
                  </Link>
                </div>
              );
            })}
          </div>
          <div className="text-center">
            <Link href="/services" data-testid="services-view-all"
              className="btn-outline-gold px-8 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              View All Services <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── DEBUT EVENT ─────────────────────────── */}
      <section className="py-20 px-6" id="events" data-testid="section-event" style={{ background: "#0f0a1f" }}>
        <div className="max-w-6xl mx-auto">
          <div className="rounded-sm overflow-hidden" style={{ border: "1px solid rgba(255,78,205,0.3)", background: "linear-gradient(135deg, rgba(28,18,56,0.9) 0%, rgba(20,10,40,0.95) 100%)" }}>
            <div className="grid md:grid-cols-2">
              <div className="p-10 lg:p-14 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-[10px] tracking-[0.35em] uppercase px-3 py-1 rounded-sm font-semibold"
                    style={{ background: "rgba(255,78,205,0.15)", border: "1px solid rgba(255,78,205,0.3)", color: "#ff7be5" }}>
                    Debut Event
                  </span>
                  <span className="text-[10px] tracking-[0.35em] uppercase px-3 py-1 rounded-sm"
                    style={{ background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.3)", color: "#4ade80" }}>
                    Tickets Available
                  </span>
                </div>
                <h2 className="serif text-3xl md:text-4xl font-medium text-white mb-4">
                  Debut Event —<span className="gold-text italic block">Boston</span>
                </h2>
                <p className="text-sm leading-relaxed mb-6" style={{ color: "rgba(255,255,255,0.6)" }}>
                  Our flagship debut event brings together entrepreneurs, community leaders, and economic development professionals for an unforgettable evening of inspiration, connection, and strategy. This is where the movement begins.
                </p>
                <div className="flex flex-col gap-3 mb-8">
                  <div className="flex items-center gap-3 text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
                    <MapPin size={14} className="text-[#ff4ecd] flex-shrink-0" />
                    <span>Boston, Massachusetts</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
                    <Ticket size={14} className="text-[#ff4ecd] flex-shrink-0" />
                    <span>Summer 2026 · Doors 6:00 PM · From $50</span>
                  </div>
                </div>
                <Link href="/tickets" data-testid="event-reserve"
                  className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2 w-fit">
                  Reserve Your Spot <Ticket size={14} />
                </Link>
              </div>
              <div className="relative min-h-[280px]"
                style={{ background: "linear-gradient(135deg, rgba(255,78,205,0.12) 0%, rgba(208,102,255,0.1) 50%, rgba(28,18,56,0.8) 100%)" }}>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-10">
                  <div className="w-24 h-24 rounded-full border-2 flex items-center justify-center pink-glow"
                    style={{ borderColor: "rgba(255,78,205,0.4)" }}>
                    <span className="serif text-4xl gold-text font-light">V</span>
                  </div>
                  <div className="text-center">
                    <p className="text-xs tracking-[0.5em] uppercase text-[#ff7be5] mb-2">Powered by Purpose</p>
                    <p className="serif text-xl text-white font-light">The Launch · Boston 2026</p>
                  </div>
                  <div className="flex gap-6">
                    {["$50", "$100", "$150"].map((price, i) => (
                      <div key={i} className="text-center">
                        <span className="serif text-2xl font-light text-[#ff7be5]">{price}</span>
                        <span className="block text-[9px] tracking-widest uppercase mt-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>
                          {["General", "VIP", "Patron"][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PROJECTS / PORTFOLIO ─────────────────── */}
      <section className="py-24 px-6" id="projects" data-testid="section-projects"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #1a0f38 100%)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs tracking-[0.4em] uppercase text-[#ff4ecd] mb-4">Our Initiatives</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-white">Projects & <span className="gold-text italic">Portfolio</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((p, i) => (
              <div key={i} data-testid={`project-card-${i}`}
                className="card-gradient rounded-sm p-7 hover-gold-border transition-all duration-300 group cursor-pointer"
                style={{ border: "1px solid rgba(255,78,205,0.12)" }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs tracking-[0.4em] text-[#ff4ecd] font-medium">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 rounded-sm"
                    style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.5)" }}>
                    {p.category}
                  </span>
                </div>
                <h3 className="serif text-xl font-medium text-white mb-2">{p.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>{p.description}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/projects" data-testid="projects-view-all"
              className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              View All Projects <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────── */}
      <section className="py-24 px-6" id="testimonials" data-testid="section-testimonials" style={{ background: "#0f0a1f" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs tracking-[0.4em] uppercase text-[#ff4ecd] mb-4">Voices of Impact</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-white"><span className="gold-text italic">Testimonials</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} data-testid={`testimonial-${i}`}
                className="card-gradient rounded-sm p-7 hover-gold-border transition-all"
                style={{ border: "1px solid rgba(255,78,205,0.12)" }}>
                <Quote size={20} className="text-[#ff4ecd] mb-4 opacity-60" />
                <p className="text-sm leading-relaxed italic mb-6" style={{ color: "rgba(255,255,255,0.65)" }}>"{t.quote}"</p>
                <div className="flex items-center gap-3 pt-5" style={{ borderTop: "1px solid rgba(255,78,205,0.12)" }}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                    style={{ background: "linear-gradient(135deg, #c8009b, #ff4ecd)" }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-[#ff7be5]">{t.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/testimonials" data-testid="testimonials-view-all"
              className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Read All Testimonials <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── BLOG ────────────────────────────────── */}
      <section className="py-24 px-6" id="blog" data-testid="section-blog"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #1a0f38 100%)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs tracking-[0.4em] uppercase text-[#ff4ecd] mb-4">Insights & Ideas</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-white">The <span className="gold-text italic">Blog</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {blogPosts.map((post, i) => (
              <article key={i} data-testid={`blog-post-${i}`}
                className="card-gradient rounded-sm p-6 hover-gold-border transition-all group cursor-pointer"
                style={{ border: "1px solid rgba(255,78,205,0.12)" }}>
                <span className="text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 rounded-sm inline-block mb-4"
                  style={{ background: "rgba(255,78,205,0.1)", border: "1px solid rgba(255,78,205,0.25)", color: "#ff7be5" }}>
                  {post.category}
                </span>
                <h3 className="serif text-lg font-medium text-white leading-snug mb-3">{post.title}</h3>
                <div className="flex items-center justify-between pt-4" style={{ borderTop: "1px solid rgba(255,78,205,0.1)" }}>
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{post.date}</span>
                  <span className="text-xs tracking-widest uppercase text-[#ff7be5] inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                    Read <ArrowRight size={11} />
                  </span>
                </div>
              </article>
            ))}
          </div>
          <div className="text-center">
            <Link href="/blog" data-testid="blog-view-all"
              className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Read the Blog <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── TICKET SALES ────────────────────────── */}
      <section className="py-24 px-6" id="tickets" data-testid="section-tickets" style={{ background: "#0f0a1f" }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] uppercase text-[#ff4ecd] mb-4">Secure Your Seat</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-white">Choose Your <span className="gold-text italic">Experience</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ticketTiers.map((tier, i) => (
              <div key={i} data-testid={`ticket-tier-${i}`}
                className={`rounded-sm p-8 text-center transition-all duration-300 ${tier.featured ? "pink-glow" : "hover-gold-border"}`}
                style={{
                  border: tier.featured ? "1px solid rgba(255,78,205,0.5)" : "1px solid rgba(255,78,205,0.12)",
                  background: tier.featured
                    ? "linear-gradient(135deg, rgba(255,78,205,0.12), rgba(208,102,255,0.1))"
                    : "linear-gradient(135deg, rgba(28,18,56,0.8), rgba(20,12,44,0.9))"
                }}>
                {tier.featured && (
                  <span className="text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 rounded-sm font-bold inline-block mb-4"
                    style={{ background: "#ff4ecd", color: "#0f0a1f" }}>Most Popular</span>
                )}
                <h3 className="serif text-2xl font-medium text-white mb-2">{tier.name}</h3>
                <div className="mb-6"><span className="serif text-5xl font-light text-[#ff7be5]">{tier.price}</span></div>
                <ul className="flex flex-col gap-2.5 mb-8 text-left">
                  {tier.perks.map((perk, j) => (
                    <li key={j} className="text-sm flex items-center gap-2.5" style={{ color: "rgba(255,255,255,0.65)" }}>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ff4ecd] flex-shrink-0" />{perk}
                    </li>
                  ))}
                </ul>
                <Link href="/tickets" data-testid={`ticket-reserve-${i}`}
                  className={`w-full py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center justify-center gap-2 ${tier.featured ? "btn-gold" : "btn-outline-gold"}`}>
                  Reserve <Ticket size={13} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT / BOOK A CALL ───────────────── */}
      <section className="py-24 px-6" id="contact" data-testid="section-contact"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #1a0f38 100%)" }}>
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-start">
          <div>
            <p className="text-xs tracking-[0.4em] uppercase text-[#ff4ecd] mb-4">Let's Connect</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-white mb-6">
              Let's build something
              <span className="gold-text italic block">that matters.</span>
            </h2>
            <p className="text-sm leading-relaxed mb-8" style={{ color: "rgba(255,255,255,0.6)" }}>
              Whether you're a business owner, community leader, or organization ready to grow — we'd love to hear from you and explore how we can help you create real impact.
            </p>
            <Link href="/contact" data-testid="hero-contact-cta"
              className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Get in Touch <ArrowRight size={16} />
            </Link>
          </div>
          <div className="card-gradient rounded-sm p-8" style={{ border: "1px solid rgba(255,78,205,0.15)" }}>
            <h3 className="serif text-xl font-medium text-white mb-6">Book a <span className="gold-text italic">Call</span></h3>
            <form data-testid="contact-form-home" className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
              {[
                { id: "name", label: "Your Name", type: "text", placeholder: "Full name" },
                { id: "email", label: "Email Address", type: "email", placeholder: "your@email.com" },
                { id: "org", label: "Organization", type: "text", placeholder: "Company or org name" },
              ].map((f) => (
                <div key={f.id}>
                  <label className="text-xs tracking-widest uppercase block mb-2" style={{ color: "rgba(255,255,255,0.5)" }}>{f.label}</label>
                  <input data-testid={`contact-${f.id}`} type={f.type} placeholder={f.placeholder}
                    className="w-full rounded-sm px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition-colors"
                    style={{ background: "rgba(15,10,31,0.8)", border: "1px solid rgba(255,78,205,0.2)" }}
                    onFocus={e => { e.currentTarget.style.borderColor = "rgba(255,78,205,0.6)"; }}
                    onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,78,205,0.2)"; }} />
                </div>
              ))}
              <div>
                <label className="text-xs tracking-widest uppercase block mb-2" style={{ color: "rgba(255,255,255,0.5)" }}>Message</label>
                <textarea data-testid="contact-message" rows={4} placeholder="Tell us about your goals..."
                  className="w-full rounded-sm px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition-colors resize-none"
                  style={{ background: "rgba(15,10,31,0.8)", border: "1px solid rgba(255,78,205,0.2)" }}
                  onFocus={e => { e.currentTarget.style.borderColor = "rgba(255,78,205,0.6)"; }}
                  onBlur={e => { e.currentTarget.style.borderColor = "rgba(255,78,205,0.2)"; }} />
              </div>
              <button data-testid="contact-submit" type="submit"
                className="btn-gold w-full py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center justify-center gap-2 mt-1">
                Book a Call <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
