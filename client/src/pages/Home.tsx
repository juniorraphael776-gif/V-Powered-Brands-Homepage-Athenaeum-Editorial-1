import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useEffect, useRef, useState } from "react";
import globeVideo from "@assets/Meshy_AI_video_(2)_1774756838206.mp4";
import bostonVideo from "@assets/ScreenRecording_03-28-2026_20-57-06_1_1774747749267.mp4";
import eventPhoto1 from "@assets/IMG_3243_1774758344284.jpg";
import eventPhoto2 from "@assets/IMG_3244_1774758344287.jpg";
import {
  ArrowRight, ChevronRight, MapPin, Ticket,
  TrendingUp, Store, Palette, GraduationCap, HeartHandshake, FileText,
  Users, Lightbulb, Scale, Leaf, Star, Quote
} from "lucide-react";

/* ── Cinematic two-video hero ─────────────────── */
function CinematicHero({ children }: { children: React.ReactNode }) {
  const [bostonVisible, setBostonVisible] = useState(false);
  const [bostonLabel, setBostonLabel] = useState(false);
  const globeRef = useRef<HTMLVideoElement>(null);
  const bostonRef = useRef<HTMLVideoElement>(null);

  const switchToBoston = () => {
    setBostonLabel(false);
    setBostonVisible(true);
    if (bostonRef.current) {
      bostonRef.current.play().catch(() => {});
    }
  };

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;

    // Show "Boston" label ~7s in (when globe zooms to East Coast)
    const labelTimer = setTimeout(() => setBostonLabel(true), 7000);
    // Fallback: switch after 14s in case video doesn't fire "ended"
    const fallback = setTimeout(switchToBoston, 14000);

    const handleEnd = () => {
      clearTimeout(fallback);
      switchToBoston();
    };

    globe.addEventListener("ended", handleEnd);
    return () => {
      globe.removeEventListener("ended", handleEnd);
      clearTimeout(fallback);
      clearTimeout(labelTimer);
    };
  }, []);

  return (
    <div className="relative w-full h-full" data-testid="cinematic-hero">
      {/* VIDEO 1 — 3D Globe animation (plays once) */}
      <video
        ref={globeRef}
        src={globeVideo}
        autoPlay
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: bostonVisible ? 0 : 1,
          filter: bostonVisible ? "blur(6px)" : "none",
          transition: "opacity 1.2s ease-in-out, filter 1.2s ease-in-out"
        }}
      />

      {/* VIDEO 2 — Boston drone (fades in, loops) */}
      <video
        ref={bostonRef}
        src={bostonVideo}
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          opacity: bostonVisible ? 1 : 0,
          transition: "opacity 1.2s ease-in-out"
        }}
      />

      {/* Dark gradient overlay — heavier on globe phase for clean look */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          background: bostonVisible
            ? "linear-gradient(105deg, rgba(15,10,31,0.82) 0%, rgba(15,10,31,0.52) 50%, rgba(15,10,31,0.25) 100%)"
            : "linear-gradient(105deg, rgba(15,10,31,0.6) 0%, rgba(15,10,31,0.4) 50%, rgba(15,10,31,0.2) 100%)",
          transition: "background 1.2s ease-in-out"
        }} />

      {/* Pink glow accent */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at 15% 60%, rgba(255,78,205,0.13) 0%, transparent 55%)" }} />

      {/* Grid texture */}
      <div className="absolute inset-0 bg-grid opacity-25 pointer-events-none" />

      {/* "Boston" label — map-style pin at East Coast */}
      {!bostonVisible && (
        <div
          className="absolute pointer-events-none select-none"
          style={{
            left: "62%",
            top: "38%",
            opacity: bostonLabel ? 1 : 0,
            transform: bostonLabel ? "translateY(0px)" : "translateY(6px)",
            transition: "opacity 0.8s ease, transform 0.8s ease",
          }}
        >
          {/* Marker + label in one tight row */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>

            {/* Glowing pin dot */}
            <div style={{ position: "relative", flexShrink: 0, width: "10px", height: "10px" }}>
              <div style={{
                width: "10px", height: "10px", borderRadius: "50%",
                background: "#ff4ecd",
                boxShadow: "0 0 8px 2px rgba(255,78,205,0.85)",
              }} />
              <div className="animate-ping" style={{
                position: "absolute", inset: 0, borderRadius: "50%",
                background: "rgba(255,78,205,0.35)",
              }} />
            </div>

            {/* Thin connector line */}
            <div style={{ width: "12px", height: "1px", background: "rgba(255,78,205,0.55)", flexShrink: 0 }} />

            {/* Label chip */}
            <div style={{
              padding: "3px 8px",
              borderRadius: "3px",
              background: "rgba(12,8,28,0.78)",
              border: "1px solid rgba(255,78,205,0.45)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 0 12px rgba(255,78,205,0.25)",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}>
              <span style={{
                fontFamily: "'Inter', 'Poppins', sans-serif",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.15em",
                color: "#ffffff",
                textShadow: "0 0 8px rgba(255,78,205,0.7)",
                lineHeight: 1,
              }}>
                BOSTON
              </span>
              <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#ff4ecd", flexShrink: 0 }} />
            </div>
          </div>
        </div>
      )}

      {/* TEXT OVERLAY — visible immediately, brightens after Boston appears */}
      <div className="absolute inset-0 flex flex-col justify-center pointer-events-none"
        style={{
          opacity: bostonVisible ? 1 : 0,
          transform: bostonVisible ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 1s ease-in-out 0.3s, transform 1s ease-in-out 0.3s"
        }}>
        {children}
      </div>

      {/* Progress dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        <div className="rounded-full transition-all duration-700"
          style={{ width: !bostonVisible ? "20px" : "6px", height: "6px", background: !bostonVisible ? "#ff4ecd" : "rgba(255,255,255,0.3)" }} />
        <div className="rounded-full transition-all duration-700"
          style={{ width: bostonVisible ? "20px" : "6px", height: "6px", background: bostonVisible ? "#ff4ecd" : "rgba(255,255,255,0.3)" }} />
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-8 right-8 flex flex-col items-center gap-2 z-10"
        style={{ opacity: bostonVisible ? 1 : 0, transition: "opacity 0.8s ease-in-out" }}>
        <span className="text-[10px] tracking-[0.4em] uppercase" style={{ color: "rgba(255,255,255,0.4)" }}>Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-[#ff4ecd] to-transparent" />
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

/* ── Pixieset photo bank ─────────────────────── */
const pix = (hash: string) => `https://images.pixieset.com/64040998/${hash}-large.jpg`;
const pixiePhotos = {
  p1:  pix("1e69173e10a5f35a1d4ee86dc6de2cbc"),
  p2:  pix("fe7c32e9e73ca51778554d4e12d9b5ad"),
  p3:  pix("cd901a6ad69fad0946da99f5c74e4b50"),
  p4:  pix("a7326caae165a9145486e95cd3ae9862"),
  p5:  pix("ad902a4929ce1dceb2626f474571258c"),
  p6:  pix("3f53552d6f7c99966c285851e601506e"),
  p7:  pix("a605f487c45c87550f1d6c74c91670c9"),
  p8:  pix("f7fcebd130b5456028908782f5d6f6bf"),
  p9:  pix("33c348be43985379513448152b808fd0"),
  p10: pix("fe561c8b6058438d4b59a878af03d2b7"),
  p11: pix("37244fd356b7b697593665e21da9da54"),
  p12: pix("f667bf0ff0d1d09007eb07847bbee836"),
  p13: pix("141eb0a330eb1f8d245a551060521794"),
  p14: pix("6e3f5a3324bd22043d6e3dff3fb95898"),
  p15: pix("75dc3ed977cfd6cde92f219dc396bbd2"),
  p16: pix("a7f292e53df27a3de5361bbc94884c0b"),
};

/* ── Event slideshow ──────────────────────────── */
function EventSlideshow() {
  const slides = [
    eventPhoto1, eventPhoto2,
    pixiePhotos.p1, pixiePhotos.p3, pixiePhotos.p7, pixiePhotos.p9,
  ];
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCurrent((c) => (c + 1) % slides.length);
        setFading(false);
      }, 500);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ minHeight: "320px" }}>
      {slides.map((src, i) => (
        <img
          key={i}
          src={src}
          alt={`Event photo ${i + 1}`}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            opacity: i === current ? (fading ? 0 : 1) : 0,
            transition: "opacity 0.6s ease-in-out",
          }}
        />
      ))}
      {/* Dark overlay for consistency with card theme */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(15,10,31,0.55) 0%, transparent 60%)" }} />
      {/* Slide dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className="rounded-full transition-all duration-300"
            style={{
              width: i === current ? "20px" : "6px",
              height: "6px",
              background: i === current ? "#ff4ecd" : "rgba(255,255,255,0.35)",
              border: "none",
              padding: 0,
              cursor: "pointer",
            }}
          />
        ))}
      </div>
      {/* Photo count badge */}
      <div className="absolute top-4 right-4 px-2 py-1 rounded-sm text-[10px] tracking-widest"
        style={{ background: "rgba(15,10,31,0.7)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,78,205,0.2)" }}>
        {current + 1} / {slides.length}
      </div>
    </div>
  );
}

/* ── Component ────────────────────────────────── */

export default function Home() {
  return (
    <div className="min-h-screen" style={{ background: "#0f0a1f" }}>
      <Navigation />

      {/* ── HERO ───────────────────────────────── */}
      <section className="relative h-screen overflow-hidden" data-testid="section-hero">
        <CinematicHero>
          {/* Text content — rendered inside CinematicHero's overlay */}
          <div className="max-w-7xl mx-auto px-6 w-full pointer-events-auto">
            <div className="max-w-2xl">
              {/* Eyebrow */}
              <span className="text-xs tracking-[0.55em] uppercase font-semibold mb-5 block" style={{ color: "#ff4ecd" }}>
                Economic Development Consulting
              </span>

              {/* Headline */}
              <h1 className="serif font-light leading-[0.95] mb-7 text-white"
                style={{ fontSize: "clamp(3rem, 6.5vw, 6rem)" }}>
                <span className="block">EMPOWER</span>
                <span className="block">PEOPLE.</span>
                <span className="block gold-text italic">BUILD FUTURES.</span>
              </h1>

              {/* Description */}
              <p className="text-base leading-relaxed mb-9"
                style={{ color: "rgba(255,255,255,0.70)", maxWidth: "500px" }}>
                V Powered Brands helps individuals, organizations, and communities unlock their economic potential — building sustainable pathways from the ground up.
              </p>

              {/* Buttons — 2 rows of 2 */}
              <div className="flex flex-col gap-3">
                {/* Row 1 */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/services" data-testid="hero-cta-services"
                    className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                    Explore Services <ArrowRight size={14} />
                  </Link>
                  <Link href="/vision" data-testid="hero-cta-vision"
                    className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                    Notre Vision <ChevronRight size={14} />
                  </Link>
                </div>
                {/* Row 2 */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/events" data-testid="hero-cta-movement"
                    className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                    Join the Movement <ChevronRight size={14} />
                  </Link>
                  <Link href="/tickets" data-testid="hero-cta-tickets"
                    className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                    <Ticket size={14} /> Event Ticket
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </CinematicHero>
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
              <div className="relative min-h-[320px] md:min-h-[380px]">
                <EventSlideshow />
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
            {projects.map((p, i) => {
              const photos = [pixiePhotos.p2, pixiePhotos.p6, pixiePhotos.p11, pixiePhotos.p14];
              return (
                <div key={i} data-testid={`project-card-${i}`}
                  className="rounded-sm overflow-hidden hover-gold-border transition-all duration-300 group cursor-pointer"
                  style={{ border: "1px solid rgba(255,78,205,0.12)", background: "#1c1238" }}>
                  {/* Photo header */}
                  <div className="relative h-44 overflow-hidden">
                    <img src={photos[i]} alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      style={{ filter: "brightness(0.75)" }} />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 40%, rgba(28,18,56,0.95) 100%)" }} />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                      <span className="text-xs tracking-[0.4em] text-[#ff4ecd] font-semibold">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 rounded-sm"
                        style={{ background: "rgba(15,10,31,0.7)", border: "1px solid rgba(255,78,205,0.25)", color: "#ff7be5" }}>
                        {p.category}
                      </span>
                    </div>
                  </div>
                  {/* Content */}
                  <div className="p-6">
                    <h3 className="serif text-xl font-medium text-white mb-2">{p.title}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>{p.description}</p>
                  </div>
                </div>
              );
            })}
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
                  {(() => {
                    const avatarPhotos = [pixiePhotos.p5, pixiePhotos.p12, pixiePhotos.p16];
                    return (
                      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0"
                        style={{ border: "2px solid rgba(255,78,205,0.4)" }}>
                        <img src={avatarPhotos[i]} alt={t.name}
                          className="w-full h-full object-cover" />
                      </div>
                    );
                  })()}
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

      {/* ── PHOTO GALLERY ───────────────────────── */}
      <section className="py-20 px-6" data-testid="section-gallery" style={{ background: "#0f0a1f" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.4em] uppercase text-[#ff4ecd] mb-4">Behind the Scenes</p>
            <h2 className="serif text-4xl md:text-5xl font-light text-white">In the <span className="gold-text italic">Room</span></h2>
          </div>
          {/* Masonry-style 3-col grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Large left */}
            <div className="col-span-2 row-span-2 rounded-sm overflow-hidden group" style={{ height: "380px" }}>
              <img src={pixiePhotos.p4} alt="Event" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            {/* Top right 2 */}
            <div className="rounded-sm overflow-hidden group" style={{ height: "185px" }}>
              <img src={pixiePhotos.p8} alt="Event" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="rounded-sm overflow-hidden group" style={{ height: "185px" }}>
              <img src={pixiePhotos.p10} alt="Event" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            {/* Bottom right 2 */}
            <div className="rounded-sm overflow-hidden group" style={{ height: "185px" }}>
              <img src={pixiePhotos.p13} alt="Event" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="rounded-sm overflow-hidden group" style={{ height: "185px" }}>
              <img src={pixiePhotos.p15} alt="Event" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
          </div>
          {/* Second row — 4 equal */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
            {[pixiePhotos.p1, pixiePhotos.p7, pixiePhotos.p9, pixiePhotos.p16].map((src, i) => (
              <div key={i} className="rounded-sm overflow-hidden group" style={{ height: "160px" }}>
                <img src={src} alt={`Gallery ${i}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
            ))}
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
