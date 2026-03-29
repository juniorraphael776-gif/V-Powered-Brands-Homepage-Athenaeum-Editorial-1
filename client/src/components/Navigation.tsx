import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import logoImg from "@assets/logo_vpowered_nobg.png";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Vision", href: "/vision" },
  { label: "Services", href: "/services" },
  { label: "Events", href: "/events" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Tickets", href: "/tickets" },
  { label: "Contact", href: "/contact" },
];

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <nav
      data-testid="navigation"
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        backdropFilter: isScrolled ? "blur(14px)" : "none",
        WebkitBackdropFilter: isScrolled ? "blur(14px)" : "none",
        background: isScrolled
          ? "rgba(15, 8, 35, 0.72)"
          : "transparent",
        borderBottom: isScrolled
          ? "1px solid rgba(255,78,205,0.15)"
          : "1px solid transparent",
        transition: "all 0.3s ease",
        boxShadow: isScrolled ? "0 4px 32px rgba(0,0,0,0.35)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center cursor-pointer flex-shrink-0" data-testid="nav-logo">
          <img
            src={logoImg}
            alt="V Powered Brands"
            className="object-contain"
            style={{
              height: "72px",
              width: "auto",
              filter: "brightness(1.15) drop-shadow(0 0 10px rgba(255,78,205,0.45))",
            }}
          />
        </Link>

        {/* Desktop links */}
        <div className="hidden xl:flex items-center gap-7">
          {navLinks.map((link) => {
            const active = location === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                data-testid={`nav-link-${link.label.toLowerCase()}`}
                className="relative text-[11px] font-semibold tracking-widest uppercase group"
                style={{
                  color: active ? "#ff4ecd" : "rgba(255,255,255,0.65)",
                  transition: "color 0.25s ease",
                }}
                onMouseEnter={(e) => { if (!active) (e.currentTarget as HTMLElement).style.color = "#ff7be5"; }}
                onMouseLeave={(e) => { if (!active) (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.65)"; }}
              >
                {link.label}
                {/* Active / hover underline */}
                <span
                  className="absolute -bottom-1 left-0 h-px rounded-full"
                  style={{
                    width: active ? "100%" : "0%",
                    background: "linear-gradient(90deg, #ff4ecd, #d066ff)",
                    transition: "width 0.25s ease",
                  }}
                />
              </Link>
            );
          })}
        </div>

        {/* CTA Button */}
        <Link
          href="/contact"
          data-testid="nav-book-call"
          className="hidden xl:inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold tracking-widest uppercase rounded-sm cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #ff4ecd 0%, #d066ff 100%)",
            color: "#fff",
            boxShadow: "0 0 16px rgba(255,78,205,0.35)",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.transform = "scale(1.05)";
            el.style.boxShadow = "0 0 28px rgba(255,78,205,0.6)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.transform = "scale(1)";
            el.style.boxShadow = "0 0 16px rgba(255,78,205,0.35)";
          }}
        >
          Book a Call
        </Link>

        {/* Mobile toggle */}
        <button
          data-testid="nav-mobile-toggle"
          className="xl:hidden p-2"
          style={{ color: "rgba(255,255,255,0.9)" }}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="xl:hidden px-6 py-6 border-t"
          style={{
            background: "rgba(10,8,22,0.97)",
            borderColor: "rgba(255,78,205,0.15)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-testid={`mobile-nav-${link.label.toLowerCase()}`}
                className="text-sm tracking-widest uppercase font-semibold transition-colors"
                style={{ color: location === link.href ? "#ff4ecd" : "rgba(255,255,255,0.7)" }}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              data-testid="mobile-nav-contact"
              className="text-center px-5 py-3 text-xs font-bold rounded-sm tracking-widest uppercase mt-2 block"
              style={{ background: "linear-gradient(135deg, #ff4ecd 0%, #d066ff 100%)", color: "#fff" }}
            >
              Book a Call
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
