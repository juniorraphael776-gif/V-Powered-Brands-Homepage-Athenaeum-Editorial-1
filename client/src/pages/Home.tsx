import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { PageMeta } from "@/components/PageMeta";
import { Footer } from "@/components/Footer";
import { ParticleField } from "@/components/ParticleField";
import { useEffect, useRef, useState } from "react";
import globeVideo from "@assets/Meshy_AI_video_(4)_1776062547578.mp4";
import bostonVideo from "@assets/ScreenRecording_03-28-2026_20-57-06_1_1774747749267.mp4";
import eventPhoto1 from "@assets/WhatsApp_Image_2026-04-06_at_12.41.37_1775514436536.jpeg";
import eventPhoto2 from "@assets/WhatsApp_Image_2026-04-06_at_12.45.48_1775514436538.jpeg";
import galleryAudience from "@assets/gallery_audience_event.png";
import eventHeroAudience from "@assets/event_hero_audience.png";
import founderSeated from "@assets/IMG_3810_1775827387595.jpeg";
import galleryConference from "@assets/WhatsApp_Image_2026-04-06_at_12.45.48_1775540901243.jpeg";
import christellePhoto from "@assets/WhatsApp_Image_2026-04-07_at_00.13.16_1775537887377.jpeg";
import ninfoPhoto from "@assets/WhatsApp_Image_2026-04-07_at_00.18.09_1775537887378.jpeg";
import olsonPhoto from "@assets/WhatsApp_Image_2026-04-07_at_00.32.03_1775538221257.jpeg";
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

      {/* Violet glow around USA territory — globe phase only */}
      {!bostonVisible && (
        <div className="absolute inset-0 pointer-events-none" style={{
          opacity: bostonLabel ? 0.85 : 0,
          transition: "opacity 1.2s ease",
          background: [
            /* Broad violet halo centered on continental USA */
            "radial-gradient(ellipse 62% 48% at 47% 47%, rgba(120,40,220,0.32) 0%, rgba(90,20,180,0.18) 40%, transparent 72%)",
            /* Secondary inner violet pulse — East Coast / Boston area */
            "radial-gradient(ellipse 22% 28% at 68% 33%, rgba(160,60,255,0.28) 0%, transparent 65%)",
            /* Deep violet edge vignette to make map pop */
            "radial-gradient(ellipse 90% 80% at 50% 50%, transparent 50%, rgba(30,0,60,0.55) 100%)",
          ].join(", "),
        }} />
      )}

      {/* Grid texture */}
      <div className="absolute inset-0 bg-grid opacity-25 pointer-events-none" />

      {/* "Boston" label — map-style pin at East Coast */}
      {!bostonVisible && (
        <div
          className="absolute pointer-events-none select-none"
          style={{
            left: "67%",
            top: "27%",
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
  { icon: GraduationCap, title: "Workforce Development", description: "Skills training, career pathways, and organizational development that equip people for tomorrow's economy." },
  { icon: HeartHandshake, title: "Community Engagement", description: "Authentic, culturally-competent strategies that build coalitions and lasting buy-in." },
];

const ticketTiers = [
  {
    badge: "Entry",
    name: "General Admission",
    subtitle: "Step into the room. Make your presence known.",
    price: "$65",
    sectionLabel: "What's Included",
    perks: [
      { title: "Curated Networking Floor", desc: "Access to our main floor — where top-tier business professionals and creatives collide." },
      { title: "Elevated Atmosphere", desc: "Premium hors d'oeuvres and a crafted welcome cocktail waiting on your arrival." },
      { title: "Panel Access", desc: "Sit front-row to conversations that challenge, inspire, and push you further." },
    ],
    cta: "Claim Your Seat",
  },
  {
    badge: "VIP Experience",
    name: "The VIP Experience",
    subtitle: "For those who don't just attend — they arrive with intention.",
    price: "$125",
    sectionLabel: "All GA Benefits, Plus",
    perks: [
      { title: "Exclusive VIP Seating", desc: "Reserved seating in a dedicated space designed for deeper, high-value conversations." },
      { title: "Premium Drink Tickets", desc: "Two complimentary drinks from the private bar — because your experience should feel like it." },
      { title: "Curated Introductions", desc: "Our team personally connects you with guests aligned to your goals. Not random. Intentional." },
      { title: "Executive Gift Bag", desc: "Leave with more than memories — curated resources and premium goods from our sponsors." },
    ],
    cta: "Secure Your VIP Access",
    featured: true,
  },
];

const testimonials = [
  { name: "Christelle E.", title: "CEO, Christelle Clear Content", quote: "V Powered Brands completely transformed how I approach my business. The strategy sessions were personalized, practical, and gave me the confidence to take real action. I can't recommend them enough.", avatar: christellePhoto },
  { name: "Ninfo L.", title: "CEO, Shammah Healthcare Services", quote: "Starting my home healthcare business felt overwhelming — until I found V Powered Brands. They walked me through every step, from branding to launch. Three months later, I was open for business and thriving.", avatar: ninfoPhoto },
  { name: "Olson R.", title: "Community Leader, Boston", quote: "V Powered Brands helped us connect with our community in ways we never thought possible. Their strategy is grounded, authentic, and built for real impact. Every leader needs a partner like this.", avatar: olsonPhoto },
];

const blogPosts = [
  { category: "Economic Development", title: "What Is Economic Development and Why Does It Matter?", date: "March 2026" },
  { category: "Small Business", title: "5 Things Every Boston Entrepreneur Needs Before Launching", date: "March 2026" },
  { category: "Leadership", title: "How to Build a Brand That Reflects Your Community's Values", date: "April 2026" },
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

/* ── Event countdown ─────────────────────────── */
function EventCountdown() {
  const target = new Date("2026-05-21T18:30:00-04:00").getTime();
  const calc = () => {
    const diff = target - Date.now();
    if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0 };
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff % 86400000) / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  const units = [
    { label: "Days", value: time.d },
    { label: "Hours", value: time.h },
    { label: "Mins", value: time.m },
    { label: "Secs", value: time.s },
  ];
  return (
    <div className="flex gap-3 mb-7">
      {units.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center rounded-sm px-3 py-2 min-w-[58px]"
          style={{ background: "rgba(255,78,205,0.1)", border: "1px solid rgba(255,78,205,0.25)" }}>
          <span className="serif text-2xl font-medium text-white leading-none">
            {String(value).padStart(2, "0")}
          </span>
          <span className="text-[9px] tracking-[0.2em] uppercase mt-1" style={{ color: "rgba(255,78,205,0.8)" }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Event slideshow ──────────────────────────── */
function EventSlideshow() {
  const slides = [
    eventHeroAudience, eventPhoto1, eventPhoto2,
    pixiePhotos.p1, pixiePhotos.p3,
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
  const [particleOpacity, setParticleOpacity] = useState(0);
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);
  const [hoveredSvc, setHoveredSvc] = useState<number | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("is-visible"); }),
      { threshold: 0.10, rootMargin: "0px 0px -50px 0px" }
    );
    document.querySelectorAll(".reveal, .reveal-left, .reveal-scale").forEach(el => io.observe(el));

    const onScroll = () => {
      const heroH = window.innerHeight;
      const scrolled = window.scrollY;
      const progress = Math.min(1, Math.max(0, (scrolled - heroH * 0.65) / (heroH * 0.35)));
      setParticleOpacity(progress);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "#0f0a1f" }}>
      <PageMeta
        title="Economic Development Consulting Boston MA | V Powered Brands"
        description="V Powered Brands — Boston's economic development consulting firm. Strategy, small business development, community engagement, and brand consulting for Boston-area leaders and organizations."
        path="/"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": "https://vpoweredbrands.com/#localbusiness",
            "name": "V Powered Brands",
            "alternateName": "V Powered Brands Economic Development Consulting",
            "url": "https://vpoweredbrands.com",
            "logo": "https://vpoweredbrands.com/apple-touch-icon.png",
            "image": "https://vpoweredbrands.com/og-image.png",
            "description": "Boston-based economic development consulting firm specializing in small business development, community engagement, brand strategy, and workforce development in the Greater Boston area.",
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Boston",
              "addressRegion": "MA",
              "postalCode": "02108",
              "addressCountry": "US"
            },
            "geo": {
              "@type": "GeoCoordinates",
              "latitude": 42.3601,
              "longitude": -71.0589
            },
            "areaServed": [
              { "@type": "City", "name": "Boston", "sameAs": "https://en.wikipedia.org/wiki/Boston" },
              { "@type": "State", "name": "Massachusetts" },
              { "@type": "AdministrativeArea", "name": "Greater Boston Area" },
              { "@type": "AdministrativeArea", "name": "New England" }
            ],
            "hasOfferCatalog": {
              "@type": "OfferCatalog",
              "name": "Consulting Services",
              "itemListElement": [
                { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Economic Development Strategy", "description": "Comprehensive growth strategies for communities, municipalities, and organizations in Boston MA." } },
                { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Small Business Development", "description": "End-to-end small business launch and scale support in the Greater Boston area." } },
                { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Brand Strategy & Identity", "description": "Premium brand consulting for Boston-area businesses and organizations." } },
                { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Community Engagement", "description": "Culturally-competent community engagement strategies for Boston and New England." } },
                { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Workforce Development", "description": "Skills training and career pathway development programs in Massachusetts." } }
              ]
            },
            "knowsAbout": [
              "Economic Development",
              "Small Business Development",
              "Community Engagement",
              "Brand Strategy",
              "Workforce Development",
              "Business Consulting Boston",
              "Economic Empowerment"
            ],
            "founder": {
              "@type": "Person",
              "name": "Vanessa Jean",
              "jobTitle": "Founder & CEO"
            },
            "sameAs": [
              "https://instagram.com/v_poweredbrands",
              "https://www.threads.net/@vjean_powered",
              "https://linkedin.com/in/vanessajean"
            ],
            "priceRange": "$$"
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "V Powered Brands",
            "url": "https://vpoweredbrands.com",
            "logo": "https://vpoweredbrands.com/apple-touch-icon.png"
          }
        ]}
      />
      <ParticleField count={110} opacity={particleOpacity} />
      <Navigation />

      {/* ── HERO ───────────────────────────────── */}
      <section className="relative h-screen overflow-hidden" data-testid="section-hero">
        <CinematicHero>
          {/* Text content — rendered inside CinematicHero's overlay */}
          <div className="max-w-7xl mx-auto px-6 w-full pointer-events-auto">
            <div className="max-w-2xl mx-auto text-center">
              {/* Headline */}
              <h1 className="serif font-light leading-[0.95] mb-7 text-white"
                style={{ fontSize: "clamp(3rem, 6.5vw, 6rem)" }}>
                <span className="block">EMPOWER</span>
                <span className="block">PEOPLE.</span>
                <span className="block gold-text italic">BUILD FUTURES.</span>
              </h1>

              {/* Description */}
              <p className="text-base leading-relaxed mb-9 mx-auto"
                style={{ color: "rgba(255,255,255,0.70)", maxWidth: "500px" }}>
                V Powered Brands helps individuals, organizations, and communities unlock their economic potential — building sustainable pathways from the ground up.
              </p>

              {/* Buttons — single centered row */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/services" data-testid="hero-cta-services"
                  className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2 justify-center">
                  Explore Services <ArrowRight size={14} />
                </Link>
                <Link href="/events" data-testid="hero-cta-movement"
                  className="btn-outline-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2 justify-center">
                  Join the Movement <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </CinematicHero>
      </section>

      {/* ── MARQUEE ─────────────────────────────── */}
      <section className="py-4 overflow-hidden relative" data-testid="section-marquee"
        style={{
          borderTop: "1px solid rgba(255,78,205,0.18)",
          borderBottom: "1px solid rgba(255,78,205,0.18)",
          background: "linear-gradient(90deg, rgba(15,10,31,0.9) 0%, rgba(28,18,56,0.8) 50%, rgba(15,10,31,0.9) 100%)",
        }}>
        {/* Left fade */}
        <div className="absolute left-0 top-0 h-full w-24 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to right, #0f0a1f, transparent)" }} />
        {/* Right fade */}
        <div className="absolute right-0 top-0 h-full w-24 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to left, #0f0a1f, transparent)" }} />
        <div className="flex gap-12 animate-marquee whitespace-nowrap items-center" style={{ "--duration": "32s", "--gap": "48px" } as React.CSSProperties}>
          {marqueeWords.map((word, i) => (
            <span key={i} className="flex items-center gap-12">
              <span className="text-[11px] tracking-[0.45em] uppercase font-medium" style={{ color: "rgba(255,255,255,0.45)" }}>{word}</span>
              <span className="marquee-dot" />
            </span>
          ))}
        </div>
      </section>

      {/* ── VISION ──────────────────────────────── */}
      <section className="py-32 px-6 relative overflow-hidden" id="vision" data-testid="section-vision"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #160b35 55%, #0f0a1f 100%)" }}>
        {/* Ambient orbs */}
        <div className="orb" style={{ width: "600px", height: "600px", background: "rgba(255,78,205,0.07)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", animationDuration: "16s" }} />
        <div className="orb" style={{ width: "400px", height: "400px", background: "rgba(208,102,255,0.06)", top: "20%", right: "-10%", animationDuration: "19s", animationDelay: "-5s" }} />
        <div className="orb" style={{ width: "300px", height: "300px", background: "rgba(255,78,205,0.05)", bottom: "10%", left: "5%", animationDuration: "22s", animationDelay: "-9s" }} />

        <div className="relative max-w-4xl mx-auto text-center">
          <p className="reveal text-xs tracking-[0.55em] uppercase text-[#ff4ecd] mb-5 font-semibold">Who We Are</p>
          <h2 className="reveal reveal-d1 serif font-light text-white mb-10 leading-tight"
            style={{ fontSize: "clamp(2.8rem, 6vw, 5.5rem)" }}>
            Powered by <span className="gold-text italic">Purpose</span>
          </h2>
          {/* Decorative divider */}
          <div className="reveal reveal-d2 flex items-center justify-center gap-4 mb-10">
            <div className="h-px flex-1 max-w-[80px]" style={{ background: "linear-gradient(to right, transparent, rgba(255,78,205,0.5))" }} />
            <div className="w-2 h-2 rounded-full" style={{ background: "#ff4ecd", boxShadow: "0 0 12px rgba(255,78,205,0.8)" }} />
            <div className="h-px flex-1 max-w-[80px]" style={{ background: "linear-gradient(to left, transparent, rgba(255,78,205,0.5))" }} />
          </div>
          <p className="reveal reveal-d2 text-lg leading-relaxed mb-5 max-w-3xl mx-auto" style={{ color: "rgba(255,255,255,0.68)" }}>
            V Powered Brands exists at the intersection of economic strategy, community development, and brand power. We believe that access to opportunity shouldn't be determined by zip code, background, or circumstance.
          </p>
          <p className="reveal reveal-d3 text-lg leading-relaxed mb-5 max-w-3xl mx-auto" style={{ color: "rgba(255,255,255,0.68)" }}>
            Based in Boston and expanding across the USA, we work with entrepreneurs, nonprofits, community organizations, and municipalities to build the economic ecosystems their people deserve.
          </p>
          <p className="reveal reveal-d3 text-lg leading-relaxed mb-14 max-w-3xl mx-auto" style={{ color: "rgba(255,255,255,0.68)" }}>
            Our work is rigorous, culturally-competent, and deeply human — because real impact requires all three.
          </p>
          <div className="reveal reveal-d4">
            <Link href="/vision" data-testid="vision-learn-more"
              className="btn-outline-gold px-9 py-4 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Read Our Vision <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CORE VALUES — floating constellation ─── */}
      <section
        data-testid="section-values"
        style={{
          position: "relative",
          background: "#0a061a",
          height: "88vh",
          minHeight: "580px",
          overflow: "hidden",
        }}
      >
        {/* Ambient glow */}
        <div style={{ position: "absolute", width: "60vw", height: "60vw", borderRadius: "50%", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "radial-gradient(circle, rgba(208,102,255,0.05) 0%, rgba(255,78,205,0.025) 50%, transparent 70%)", pointerEvents: "none" }} />

        {/* Heading — top center */}
        <div style={{ position: "absolute", top: "7%", left: "50%", transform: "translateX(-50%)", textAlign: "center", zIndex: 5, whiteSpace: "nowrap" }}>
          <p style={{ fontSize: "9px", letterSpacing: "0.55em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: "12px" }}>What We Stand For</p>
          <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(38px, 6vw, 72px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1, margin: 0 }}>
            Core{" "}
            <em style={{ background: "linear-gradient(135deg, #ff4ecd, #ff7be5, #d066ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontStyle: "italic" }}>
              Values
            </em>
          </h2>
        </div>

        {/* SVG — connection lines between nodes */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 1 }}>
          <defs>
            {[["#ff4ecd","#d066ff"],["#ff4ecd","#ff7be5"],["#d066ff","#ff7be5"],["#d066ff","#c084fc"],["#ff7be5","#c084fc"],["#ff4ecd","#c084fc"]].map(([c1,c2],gi) => (
              <linearGradient key={gi} id={`vg${gi}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={c1} stopOpacity="0.4" />
                <stop offset="100%" stopColor={c2} stopOpacity="0.4" />
              </linearGradient>
            ))}
          </defs>
          {/* lines: [0→Community x14 y44] [1→Innovation x74 y28] [2→Equity x62 y72] [3→Sustainability x20 y78] */}
          {([[14,44,74,28,0],[14,44,62,72,1],[14,44,20,78,2],[74,28,62,72,3],[74,28,20,78,4],[62,72,20,78,5]] as [number,number,number,number,number][]).map(([x1,y1,x2,y2,gi],li) => (
            <line key={li} x1={x1} y1={y1} x2={x2} y2={y2} stroke={`url(#vg${gi})`} strokeWidth="0.1"
              style={{ animation: `line-pulse-${li % 4} ${3.2 + li * 0.5}s ease-in-out infinite`, animationDelay: `${li * 0.4}s`, opacity: 0.28 }} />
          ))}
        </svg>

        {/* Value nodes */}
        {([
          { title: "Community",     desc: "We center the people most impacted by economic inequity and build from the ground up.",       x: 14, y: 44, color: "#ff4ecd", size: 18, dur: 4.2, delay: "0s",   side: "right" },
          { title: "Innovation",    desc: "Fresh frameworks and bold thinking applied to age-old economic challenges.",                   x: 74, y: 28, color: "#d066ff", size: 14, dur: 5.1, delay: "1.1s", side: "left"  },
          { title: "Equity",        desc: "Economic opportunity should be equally accessible — we actively dismantle barriers.",          x: 62, y: 72, color: "#ff7be5", size: 16, dur: 4.7, delay: "2.2s", side: "left"  },
          { title: "Sustainability", desc: "Every strategy we craft is built to last beyond any single project or funding cycle.",        x: 20, y: 78, color: "#c084fc", size: 13, dur: 5.5, delay: "0.6s", side: "right" },
        ] as { title:string; desc:string; x:number; y:number; color:string; size:number; dur:number; delay:string; side:string }[]).map((v, i) => {
          const isHov = hoveredValue === i;
          const isLeft = v.side === "left";
          return (
            <div key={i} data-testid={`value-${i}`} style={{ position: "absolute", left: `${v.x}%`, top: `${v.y}%`, transform: "translate(-50%,-50%)", zIndex: 4 }}>
              <div style={{ animation: `node-orbit ${v.dur}s ease-in-out infinite`, animationDelay: v.delay }}>
                {/* Pulse ring */}
                <div style={{ position: "absolute", inset: `-${v.size}px`, borderRadius: "50%", border: `1px solid ${v.color}`, animation: `pulse-ring-out ${v.dur * 0.7}s ease-out infinite`, animationDelay: v.delay, pointerEvents: "none" }} />
                {/* Orb */}
                <button
                  onMouseEnter={() => setHoveredValue(i)}
                  onMouseLeave={() => setHoveredValue(null)}
                  style={{
                    width: `${v.size * 2}px`, height: `${v.size * 2}px`, borderRadius: "50%",
                    background: `radial-gradient(circle at 36% 32%, white 0%, ${v.color} 28%, ${v.color}99 65%, ${v.color}33 100%)`,
                    boxShadow: isHov ? `0 0 ${v.size*2.5}px ${v.color}, 0 0 ${v.size*6}px ${v.color}44` : `0 0 ${v.size}px ${v.color}cc, 0 0 ${v.size*2.5}px ${v.color}22`,
                    transform: isHov ? "scale(1.5)" : "scale(1)",
                    transition: "all 0.36s cubic-bezier(0.34,1.56,0.64,1)",
                    border: "none", cursor: "default", display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  <div style={{ width: `${v.size * 0.35}px`, height: `${v.size * 0.35}px`, borderRadius: "50%", background: "rgba(255,255,255,0.95)", boxShadow: "0 0 8px #fff" }} />
                </button>
                {/* Label — always visible, offset to the side */}
                <div style={{
                  position: "absolute", top: "50%", transform: "translateY(-50%)",
                  [isLeft ? "right" : "left"]: `${v.size * 2 + 14}px`,
                  whiteSpace: "nowrap", textAlign: isLeft ? "right" : "left", pointerEvents: "none",
                }}>
                  <p style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(17px, 2.2vw, 26px)", fontWeight: 400, color: isHov ? v.color : "rgba(255,255,255,0.82)", transition: "color 0.3s ease", margin: 0, lineHeight: 1.2 }}>
                    {v.title}
                  </p>
                  {/* Description — fades in on hover below the title */}
                  <p style={{
                    fontSize: "11.5px", color: "rgba(255,255,255,0.48)", lineHeight: 1.75, maxWidth: "190px",
                    marginTop: "6px",
                    opacity: isHov ? 1 : 0,
                    transform: isHov ? "translateY(0)" : "translateY(6px)",
                    transition: "all 0.3s ease",
                    textAlign: isLeft ? "right" : "left",
                  }}>
                    {v.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* ── SERVICES — editorial typographic system ── */}
      <section
        id="services"
        data-testid="section-services"
        style={{
          position: "relative",
          padding: "120px 0 100px",
          background: "linear-gradient(180deg, #0a061a 0%, #110830 50%, #0a061a 100%)",
          overflow: "hidden",
        }}
      >
        {/* Ambient orb */}
        <div style={{ position: "absolute", width: "80vw", height: "80vw", maxWidth: "700px", maxHeight: "700px", borderRadius: "50%", top: "50%", left: "60%", transform: "translate(-50%,-50%)", background: "radial-gradient(circle, rgba(208,102,255,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "0 40px", position: "relative" }}>
          {/* Two-column layout: left = title, right = description preview */}
          <div style={{ display: "flex", gap: "80px", alignItems: "flex-start" }}>

            {/* LEFT — Title block */}
            <div style={{ width: "280px", flexShrink: 0, position: "sticky", top: "120px" }}>
              <p style={{ fontSize: "9px", letterSpacing: "0.55em", textTransform: "uppercase", color: "#ff4ecd", marginBottom: "16px" }}>What We Do</p>
              <h2 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(42px, 5vw, 68px)", fontWeight: 300, color: "#f5f0e8", lineHeight: 1, margin: "0 0 32px" }}>
                Our{" "}
                <em style={{ background: "linear-gradient(135deg, #ff4ecd, #ff7be5, #d066ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontStyle: "italic" }}>
                  Services
                </em>
              </h2>
              {/* Description box — changes on hover */}
              <div style={{ minHeight: "120px" }}>
                <p style={{
                  fontSize: "13px", color: "rgba(255,255,255,0.5)", lineHeight: 1.85,
                  opacity: hoveredSvc !== null ? 1 : 0,
                  transform: hoveredSvc !== null ? "translateY(0)" : "translateY(8px)",
                  transition: "all 0.35s ease",
                }}>
                  {hoveredSvc !== null ? services[hoveredSvc].description : ""}
                </p>
              </div>
              <Link href="/services" data-testid="services-view-all" style={{
                display: "inline-flex", alignItems: "center", gap: "8px", marginTop: "24px",
                fontSize: "9.5px", letterSpacing: "0.3em", textTransform: "uppercase",
                color: "#ff4ecd", textDecoration: "none", opacity: 0.75,
                transition: "opacity 0.2s ease",
              }}>
                Explore the System <ArrowRight size={12} />
              </Link>
            </div>

            {/* RIGHT — Service lines (editorial) */}
            <div style={{ flex: 1, paddingTop: "12px" }}>
              {services.map((svc, i) => {
                const COLORS = ["#ff4ecd", "#d066ff", "#ff7be5", "#c084fc", "#e879f9", "#a78bfa"];
                const OFFSETS = ["0px", "0px", "0px", "0px", "0px", "0px"];
                const isHov = hoveredSvc === i;
                return (
                  <div
                    key={i}
                    data-testid={`service-line-${i}`}
                    onMouseEnter={() => setHoveredSvc(i)}
                    onMouseLeave={() => setHoveredSvc(null)}
                    style={{ cursor: "pointer" }}
                  >
                    {/* Thin separator line */}
                    <div style={{
                      height: "1px",
                      background: isHov
                        ? `linear-gradient(90deg, transparent, ${COLORS[i]}55, transparent)`
                        : "rgba(255,255,255,0.06)",
                      transition: "background 0.4s ease",
                    }} />
                    <Link href="/services" style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "18px",
                      paddingLeft: OFFSETS[i],
                      padding: `20px 0 20px ${OFFSETS[i]}`,
                      textDecoration: "none",
                      transition: "padding-left 0.35s ease",
                    }}>
                      {/* Glowing dot */}
                      <div style={{
                        width: isHov ? "10px" : "6px",
                        height: isHov ? "10px" : "6px",
                        borderRadius: "50%",
                        background: COLORS[i],
                        boxShadow: isHov ? `0 0 16px ${COLORS[i]}, 0 0 32px ${COLORS[i]}44` : `0 0 6px ${COLORS[i]}88`,
                        flexShrink: 0,
                        transition: "all 0.35s cubic-bezier(0.34,1.56,0.64,1)",
                      }} />
                      {/* Number */}
                      <span style={{
                        fontSize: "10px",
                        color: isHov ? COLORS[i] : "rgba(255,255,255,0.2)",
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "0.1em",
                        flexShrink: 0,
                        transition: "color 0.3s ease",
                      }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {/* Service name */}
                      <span style={{
                        fontFamily: "Cormorant Garamond, serif",
                        fontSize: "clamp(22px, 3.5vw, 38px)",
                        fontWeight: 300,
                        color: isHov ? "#ffffff" : "rgba(255,255,255,0.55)",
                        letterSpacing: "-0.01em",
                        lineHeight: 1,
                        transition: "color 0.3s ease",
                      }}>
                        {svc.title}
                      </span>
                      {/* Arrow — visible on hover */}
                      <ArrowRight
                        size={18}
                        style={{
                          marginLeft: "auto",
                          color: COLORS[i],
                          opacity: isHov ? 1 : 0,
                          transform: isHov ? "translateX(0)" : "translateX(-8px)",
                          transition: "all 0.3s ease",
                          flexShrink: 0,
                        }}
                      />
                    </Link>
                  </div>
                );
              })}
              {/* Final separator */}
              <div style={{ height: "1px", background: "rgba(255,255,255,0.06)" }} />
            </div>

          </div>
        </div>
      </section>

      {/* ── DEBUT EVENT ─────────────────────────── */}
      <section className="py-20 px-6" id="events" data-testid="section-event" style={{ background: "#0f0a1f" }}>
        <div className="max-w-6xl mx-auto">
          <div className="rounded-sm overflow-hidden" style={{ border: "1px solid rgba(255,78,205,0.3)", background: "linear-gradient(135deg, rgba(28,18,56,0.9) 0%, rgba(20,10,40,0.95) 100%)", boxShadow: "0 8px 40px rgba(0,0,0,0.5)" }}>
            <div className="grid md:grid-cols-2 md:h-[480px]">
              <div className="p-10 lg:p-14 flex flex-col justify-center overflow-y-auto">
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
                  Powered by Purpose:<span className="italic block" style={{ background: "linear-gradient(135deg, #ff4ecd, #d066ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>The Launch</span>
                </h2>
                <p className="text-sm leading-relaxed mb-6" style={{ color: "rgba(255,255,255,0.6)" }}>
                  Join us for the official launch of V Powered Brands — an electrifying evening of connection, inspiration, and community in the heart of Boston. Expect keynotes, networking, live energy, and the people who are shaping tomorrow.
                </p>
                <div className="flex flex-col gap-3 mb-8">
                  <div className="flex items-center gap-3 text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
                    <MapPin size={14} className="text-[#ff4ecd] flex-shrink-0" />
                    <span>UMass Club — Beacon Street, Boston, MA</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
                    <Ticket size={14} className="text-[#ff4ecd] flex-shrink-0" />
                    <span>Thursday, May 21, 2026 · 6:30 PM · From $65</span>
                  </div>
                </div>
                <EventCountdown />
                <Link href="/tickets" data-testid="event-reserve"
                  className="btn-gold px-7 py-3.5 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2 w-fit">
                  Reserve Your Spot <Ticket size={14} />
                </Link>
              </div>
              <div className="min-h-[300px]" style={{ position: "relative", overflow: "hidden" }}>
                <img
                  src={eventHeroAudience}
                  alt="Event audience"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center center",
                    filter: "brightness(1.2) contrast(1.1)",
                    display: "block",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PROJECTS / PORTFOLIO ─────────────────── */}
      <section className="py-28 px-6 relative overflow-hidden" id="projects" data-testid="section-projects"
        style={{ background: "#0f0a1f" }}>
        <div className="orb" style={{ width: "500px", height: "500px", background: "rgba(255,78,205,0.06)", top: "10%", right: "-100px", animationDuration: "19s" }} />
        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-14">
            <p className="reveal text-xs tracking-[0.45em] uppercase text-[#ff4ecd] mb-4 font-semibold">Our Initiatives</p>
            <h2 className="reveal reveal-d1 serif font-light text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
              Projects & <span className="gold-text italic">Portfolio</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((p, i) => {
              const photos = [
                "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=800&q=80&auto=format&fit=crop",
              ];
              const delays = ["reveal-d1", "reveal-d2", "reveal-d3", "reveal-d4"];
              return (
                <div key={i} data-testid={`project-card-${i}`}
                  className={`reveal reveal-scale ${delays[i]} card-cinematic rounded-sm overflow-hidden group cursor-pointer`}>
                  {/* Photo header */}
                  <div className="relative h-52 overflow-hidden">
                    <img src={photos[i]} alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                      style={{ filter: "brightness(0.72)" }} />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 30%, rgba(15,8,35,0.98) 100%)" }} />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                      <span className="text-xs tracking-[0.4em] text-[#ff4ecd] font-semibold">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 rounded-sm"
                        style={{ background: "rgba(15,10,31,0.75)", border: "1px solid rgba(255,78,205,0.3)", color: "#ff7be5" }}>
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
          <div className="reveal text-center mt-12">
            <Link href="/projects" data-testid="projects-view-all"
              className="btn-outline-gold px-9 py-4 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              View All Projects <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────── */}
      <section className="py-28 px-6 relative overflow-hidden" id="testimonials" data-testid="section-testimonials"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #160b35 55%, #0f0a1f 100%)" }}>
        <div className="orb" style={{ width: "600px", height: "400px", background: "rgba(255,78,205,0.05)", top: "0", left: "50%", transform: "translateX(-50%)", animationDuration: "20s" }} />
        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-14">
            <p className="reveal text-xs tracking-[0.45em] uppercase text-[#ff4ecd] mb-4 font-semibold">Voices of Impact</p>
            <h2 className="reveal reveal-d1 serif font-light text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
              <span className="gold-text italic">Testimonials</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => {
              const delays = ["reveal-d1", "reveal-d2", "reveal-d3"];
              return (
                <div key={i} data-testid={`testimonial-${i}`}
                  className={`reveal reveal-scale ${delays[i]} card-cinematic rounded-sm p-8`}>
                  <Quote size={28} className="text-[#ff4ecd] mb-5" style={{ opacity: 0.5 }} />
                  <p className="text-base leading-relaxed italic mb-7" style={{ color: "rgba(255,255,255,0.68)" }}>"{t.quote}"</p>
                  <div className="flex items-center gap-3 pt-5" style={{ borderTop: "1px solid rgba(255,78,205,0.12)" }}>
                    <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0"
                      style={{ border: "2px solid rgba(255,78,205,0.45)", boxShadow: "0 0 14px rgba(255,78,205,0.25)" }}>
                      <img src={t.avatar} alt={t.name} className="w-full h-full object-cover object-top" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{t.name}</p>
                      <p className="text-xs text-[#ff7be5]">{t.title}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="reveal text-center mt-12">
            <Link href="/testimonials" data-testid="testimonials-view-all"
              className="btn-outline-gold px-9 py-4 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Read All Testimonials <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── BLOG ────────────────────────────────── */}
      <section className="py-28 px-6 relative overflow-hidden" id="blog" data-testid="section-blog"
        style={{ background: "#0f0a1f" }}>
        <div className="orb" style={{ width: "450px", height: "450px", background: "rgba(208,102,255,0.06)", bottom: "-100px", left: "-80px", animationDuration: "17s" }} />
        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-14">
            <p className="reveal text-xs tracking-[0.45em] uppercase text-[#ff4ecd] mb-4 font-semibold">Insights & Ideas</p>
            <h2 className="reveal reveal-d1 serif font-light text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
              The <span className="gold-text italic">Blog</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
            {blogPosts.map((post, i) => {
              const delays = ["reveal-d1", "reveal-d2", "reveal-d3"];
              return (
                <article key={i} data-testid={`blog-post-${i}`}
                  className={`reveal reveal-scale ${delays[i]} card-cinematic rounded-sm p-7 group cursor-pointer`}>
                  <span className="text-[10px] tracking-[0.3em] uppercase px-2.5 py-1 rounded-sm inline-block mb-5"
                    style={{ background: "rgba(255,78,205,0.12)", border: "1px solid rgba(255,78,205,0.28)", color: "#ff7be5" }}>
                    {post.category}
                  </span>
                  <h3 className="serif text-xl font-medium text-white leading-snug mb-4">{post.title}</h3>
                  <div className="flex items-center justify-between pt-4" style={{ borderTop: "1px solid rgba(255,78,205,0.10)" }}>
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.38)" }}>{post.date}</span>
                    <span className="text-xs tracking-widest uppercase text-[#ff7be5] inline-flex items-center gap-2 group-hover:gap-3 transition-all duration-300">
                      Read <ArrowRight size={12} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="reveal text-center">
            <Link href="/blog" data-testid="blog-view-all"
              className="btn-outline-gold px-9 py-4 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
              Read the Blog <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── PHOTO GALLERY ───────────────────────── */}
      <section className="py-20 px-6 relative overflow-hidden" data-testid="section-gallery" style={{ background: "#0f0a1f" }}>
        <div className="orb" style={{ width: "500px", height: "300px", background: "rgba(255,78,205,0.05)", top: "30%", right: "-100px", animationDuration: "22s" }} />
        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-12">
            <p className="reveal text-xs tracking-[0.45em] uppercase text-[#ff4ecd] mb-4 font-semibold">Behind the Scenes</p>
            <h2 className="reveal reveal-d1 serif font-light text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
              In the <span className="gold-text italic">Room</span>
            </h2>
          </div>
          {/* ── Gallery grid ──────────────────────── */}
          <div className="flex flex-col gap-3">

            {/* ROW 1 — Founder full width */}
            <div className="overflow-hidden group relative" style={{ borderRadius: "12px", height: "420px" }}>
              <img src={founderSeated} alt="Founder V Powered Brands" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" style={{ objectPosition: "top" }} />
              <div className="absolute inset-0" style={{ background: "rgba(10,10,30,0.2)", borderRadius: "12px" }} />
            </div>

            {/* ROW 2 — 3 equal professional supporting images */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { src: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80&auto=format&fit=crop", alt: "Business networking event" },
                { src: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&q=80&auto=format&fit=crop", alt: "Professional workshop" },
                { src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&q=80&auto=format&fit=crop", alt: "Business strategy session" },
              ].map((item, i) => (
                <div key={i} className="overflow-hidden group relative" style={{ borderRadius: "12px", height: "210px" }}>
                  <img src={item.src} alt={item.alt} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
                  <div className="absolute inset-0" style={{ background: "rgba(10,10,30,0.5)", borderRadius: "12px" }} />
                </div>
              ))}
            </div>

            {/* ROW 3 — 3 equal professional supporting images */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { src: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80&auto=format&fit=crop", alt: "Executive team meeting" },
                { src: "https://images.unsplash.com/photo-1551818255-e6e10975bc17?w=800&q=80&auto=format&fit=crop", alt: "Community leadership" },
                { src: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80&auto=format&fit=crop", alt: "Conference keynote" },
              ].map((item, i) => (
                <div key={i} className="overflow-hidden group relative" style={{ borderRadius: "12px", height: "210px" }}>
                  <img src={item.src} alt={item.alt} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
                  <div className="absolute inset-0" style={{ background: "rgba(10,10,30,0.5)", borderRadius: "12px" }} />
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* ── TICKET SALES ────────────────────────── */}
      <section className="py-28 px-6 relative overflow-hidden" id="tickets" data-testid="section-tickets"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #160b35 55%, #0f0a1f 100%)" }}>
        <div className="orb" style={{ width: "700px", height: "500px", background: "rgba(255,78,205,0.07)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", animationDuration: "18s" }} />
        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <p className="reveal text-xs tracking-[0.45em] uppercase text-[#ff4ecd] mb-4 font-semibold">Secure Your Seat</p>
            <h2 className="reveal reveal-d1 serif font-light text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
              Choose Your <span className="gold-text italic">Experience</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {ticketTiers.map((tier, i) => {
              const delays = ["reveal-d1", "reveal-d2"];
              return (
              <div key={i} data-testid={`ticket-tier-${i}`}
                className={`reveal reveal-scale ${delays[i]} rounded-sm p-8 flex flex-col transition-all duration-500 ${tier.featured ? "pink-glow" : "card-cinematic"}`}
                style={{
                  border: tier.featured ? "1px solid rgba(255,78,205,0.55)" : "1px solid rgba(255,255,255,0.08)",
                  background: tier.featured
                    ? "linear-gradient(135deg, rgba(255,78,205,0.14), rgba(208,102,255,0.12))"
                    : "rgba(255,255,255,0.03)"
                }}>
                <span className="text-[9px] tracking-[0.35em] uppercase px-2.5 py-1 rounded-sm font-bold inline-block mb-5 self-start"
                  style={{ border: tier.featured ? "1px solid #ff4ecd" : "1px solid rgba(255,255,255,0.2)", color: tier.featured ? "#ff4ecd" : "rgba(255,255,255,0.45)" }}>
                  {tier.badge}
                </span>
                <h3 className="serif text-2xl font-medium text-white mb-2">{tier.name}</h3>
                <p className="text-sm italic mb-5" style={{ color: "rgba(255,255,255,0.45)" }}>{tier.subtitle}</p>
                <div className="mb-6"><span className="serif font-light" style={{ fontSize: "3.5rem", color: tier.featured ? "#ffd77a" : "#ff7be5" }}>${tier.price.replace("$","")}</span></div>
                <p className="text-[9px] tracking-[0.35em] uppercase font-semibold mb-4" style={{ color: tier.featured ? "#ff4ecd" : "rgba(255,255,255,0.3)" }}>{tier.sectionLabel}</p>
                <ul className="flex flex-col gap-4 mb-8">
                  {tier.perks.map((perk, j) => (
                    <li key={j} className="flex items-start gap-3">
                      <span className="mt-[3px] flex-shrink-0" style={{ color: tier.featured ? "#ffd77a" : "#ff4ecd" }}>◆</span>
                      <div>
                        <p className="text-[11px] tracking-[0.15em] uppercase font-bold mb-0.5" style={{ color: "rgba(255,255,255,0.85)" }}>{perk.title}</p>
                        <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{perk.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto">
                  <Link href="/tickets" data-testid={`ticket-reserve-${i}`}
                    className={`w-full py-3.5 text-[11px] rounded-sm tracking-widest uppercase inline-flex items-center justify-center gap-2 ${tier.featured ? "btn-gold" : "btn-outline-gold"}`}>
                    {tier.cta}
                  </Link>
                </div>
              </div>
            );
            })}
          </div>
        </div>
      </section>

      {/* ── CONTACT / BOOK A CALL ───────────────── */}
      <section className="py-28 px-6 relative overflow-hidden" id="contact" data-testid="section-contact"
        style={{ background: "linear-gradient(180deg, #0f0a1f 0%, #1a0f38 100%)" }}>
        <div className="orb" style={{ width: "500px", height: "500px", background: "rgba(255,78,205,0.06)", top: "0", left: "-100px", animationDuration: "20s" }} />
        <div className="orb" style={{ width: "400px", height: "400px", background: "rgba(208,102,255,0.05)", bottom: "0", right: "-80px", animationDuration: "24s", animationDelay: "-8s" }} />
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-start relative">
          <div>
            <p className="reveal text-xs tracking-[0.45em] uppercase text-[#ff4ecd] mb-4 font-semibold">Let's Connect</p>
            <h2 className="reveal reveal-d1 serif font-light text-white mb-6" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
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
