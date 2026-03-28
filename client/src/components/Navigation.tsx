import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Vision", href: "/vision" },
  { label: "Services", href: "/services" },
  { label: "Events", href: "/events" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Tickets", href: "/tickets" },
  { label: "Ebooks", href: "/ebooks" },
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
          ? "bg-[hsl(270,20%,6%)]/92 border-b border-[hsl(270,15%,18%)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="flex flex-col leading-none cursor-pointer"
          data-testid="nav-logo"
        >
          <span className="text-xl font-bold tracking-widest gold-text serif">V POWERED</span>
          <span className="text-xs tracking-[0.35em] text-[hsl(45,15%,60%)] uppercase">Brands</span>
        </Link>

        <div className="hidden xl:flex items-center gap-5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              data-testid={`nav-link-${link.label.toLowerCase()}`}
              className={`text-[11px] font-medium tracking-widest uppercase transition-all duration-300 ${
                location === link.href
                  ? "text-gold"
                  : "text-[hsl(45,15%,65%)] hover:text-[hsl(43,74%,58%)]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          href="/contact"
          data-testid="nav-contact"
          className="hidden xl:inline-flex btn-gold px-5 py-2 text-xs rounded-sm tracking-widest uppercase cursor-pointer items-center"
        >
          Get in Touch
        </Link>

        <button
          data-testid="nav-mobile-toggle"
          className="xl:hidden text-[hsl(45,30%,92%)] p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="xl:hidden bg-[hsl(270,22%,7%)]/98 border-t border-[hsl(270,15%,18%)] px-6 py-6">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-testid={`mobile-nav-${link.label.toLowerCase()}`}
                className={`text-sm tracking-widest uppercase font-medium transition-colors ${
                  location === link.href ? "text-gold" : "text-[hsl(45,20%,70%)] hover:text-gold"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              data-testid="mobile-nav-contact"
              className="btn-gold text-center px-5 py-3 text-xs rounded-sm tracking-widest uppercase mt-2 block"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
