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
    const onScroll = () => setIsScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 nav-blur ${
        isScrolled
          ? "border-b"
          : "bg-transparent"
      }`}
      style={isScrolled ? { background: "rgba(15,10,31,0.92)", borderColor: "rgba(255,78,205,0.15)" } : {}}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center cursor-pointer" data-testid="nav-logo">
          <img
            src={logoImg}
            alt="V Powered Brands"
            className="object-contain"
            style={{ height: "52px", width: "auto" }}
          />
        </Link>

        <div className="hidden xl:flex items-center gap-5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              data-testid={`nav-link-${link.label.toLowerCase()}`}
              className={`text-[11px] font-medium tracking-widest uppercase transition-all duration-300 ${
                location === link.href
                  ? "text-[#ff4ecd]"
                  : "hover:text-[#ff7be5]"
              }`}
              style={{ color: location === link.href ? "#ff4ecd" : "rgba(255,255,255,0.6)" }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          href="/contact"
          data-testid="nav-book-call"
          className="hidden xl:inline-flex btn-gold px-5 py-2 text-xs rounded-sm tracking-widest uppercase cursor-pointer items-center"
        >
          Book a Call
        </Link>

        <button
          data-testid="nav-mobile-toggle"
          className="xl:hidden p-2"
          style={{ color: "rgba(255,255,255,0.9)" }}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="xl:hidden border-t px-6 py-6"
          style={{ background: "rgba(15,10,31,0.98)", borderColor: "rgba(255,78,205,0.15)" }}>
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-testid={`mobile-nav-${link.label.toLowerCase()}`}
                className="text-sm tracking-widest uppercase font-medium transition-colors"
                style={{ color: location === link.href ? "#ff4ecd" : "rgba(255,255,255,0.7)" }}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              data-testid="mobile-nav-contact"
              className="btn-gold text-center px-5 py-3 text-xs rounded-sm tracking-widest uppercase mt-2 block"
            >
              Book a Call
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
