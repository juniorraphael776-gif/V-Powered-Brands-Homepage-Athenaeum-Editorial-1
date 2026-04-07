import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, ChevronDown } from "lucide-react";
import logoImg from "@assets/logo_vpowered_nobg.png";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Vision", href: "/vision" },
  { label: "Services", href: "/services" },
  { label: "Events", href: "/events" },
  { label: "Blog", href: "/blog" },
  {
    label: "Portfolio & Projects",
    href: "/portfolio",
    children: [
      { label: "Portfolio", href: "/portfolio" },
      { label: "Projects", href: "/projects" },
    ],
  },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
];

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [mobilePortfolioOpen, setMobilePortfolioOpen] = useState(false);
  const [location] = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setPortfolioOpen(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPortfolioOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isPortfolioActive = location === "/portfolio" || location === "/projects";

  return (
    <nav
      data-testid="navigation"
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        backdropFilter: isScrolled ? "blur(14px)" : "none",
        WebkitBackdropFilter: isScrolled ? "blur(14px)" : "none",
        background: isScrolled ? "rgba(15, 8, 35, 0.72)" : "transparent",
        borderBottom: isScrolled ? "1px solid rgba(255,78,205,0.15)" : "1px solid transparent",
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
            if (link.children) {
              return (
                <div
                  key={link.href}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setPortfolioOpen(true)}
                  onMouseLeave={() => setPortfolioOpen(false)}
                >
                  <Link
                    href={link.href}
                    data-testid="nav-link-portfolio"
                    className="relative text-[11px] font-semibold tracking-widest uppercase flex items-center gap-1"
                    style={{
                      color: isPortfolioActive ? "#ff4ecd" : "rgba(255,255,255,0.65)",
                      transition: "color 0.25s ease",
                    }}
                    onMouseEnter={(e) => { if (!isPortfolioActive) (e.currentTarget as HTMLElement).style.color = "#ff7be5"; }}
                    onMouseLeave={(e) => { if (!isPortfolioActive) (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.65)"; }}
                  >
                    {link.label}
                    <ChevronDown
                      size={11}
                      style={{
                        transform: portfolioOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.25s ease",
                        opacity: 0.7,
                      }}
                    />
                    {/* Active underline */}
                    <span
                      className="absolute -bottom-1 left-0 h-px rounded-full"
                      style={{
                        width: isPortfolioActive ? "100%" : "0%",
                        background: "linear-gradient(90deg, #ff4ecd, #d066ff)",
                        transition: "width 0.25s ease",
                      }}
                    />
                  </Link>

                  {/* Dropdown panel */}
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 14px)",
                      left: "50%",
                      minWidth: "160px",
                      background: "rgba(12,8,28,0.97)",
                      border: "1px solid rgba(255,78,205,0.2)",
                      borderRadius: "4px",
                      backdropFilter: "blur(20px)",
                      boxShadow: "0 16px 48px rgba(0,0,0,0.5), 0 0 32px rgba(255,78,205,0.08)",
                      padding: "8px 0",
                      opacity: portfolioOpen ? 1 : 0,
                      pointerEvents: portfolioOpen ? "auto" : "none",
                      transform: portfolioOpen
                        ? "translateX(-50%) translateY(0px)"
                        : "translateX(-50%) translateY(-6px)",
                      transition: "opacity 0.2s ease, transform 0.2s ease",
                    }}
                  >
                    {/* Arrow pointer */}
                    <div style={{
                      position: "absolute", top: "-5px", left: "50%", transform: "translateX(-50%)",
                      width: "10px", height: "10px",
                      background: "rgba(12,8,28,0.97)",
                      border: "1px solid rgba(255,78,205,0.2)",
                      borderBottom: "none", borderRight: "none",
                      rotate: "45deg",
                    }} />

                    {link.children.map((child) => {
                      const childActive = location === child.href;
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          data-testid={`nav-link-${child.label.toLowerCase()}`}
                          className="block px-5 py-2.5 text-[11px] font-semibold tracking-widest uppercase transition-all duration-200"
                          style={{
                            color: childActive ? "#ff4ecd" : "rgba(255,255,255,0.6)",
                            background: childActive ? "rgba(255,78,205,0.08)" : "transparent",
                            borderLeft: childActive ? "2px solid #ff4ecd" : "2px solid transparent",
                          }}
                          onMouseEnter={(e) => {
                            const el = e.currentTarget as HTMLElement;
                            el.style.color = "#ff7be5";
                            el.style.background = "rgba(255,78,205,0.06)";
                          }}
                          onMouseLeave={(e) => {
                            const el = e.currentTarget as HTMLElement;
                            el.style.color = childActive ? "#ff4ecd" : "rgba(255,255,255,0.6)";
                            el.style.background = childActive ? "rgba(255,78,205,0.08)" : "transparent";
                          }}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            }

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
            {navLinks.map((link) => {
              if (link.children) {
                return (
                  <div key={link.href}>
                    {/* Portfolio row — tappable + expandable */}
                    <div className="flex items-center justify-between">
                      <Link
                        href={link.href}
                        data-testid="mobile-nav-portfolio"
                        className="text-sm tracking-widest uppercase font-semibold transition-colors"
                        style={{ color: isPortfolioActive ? "#ff4ecd" : "rgba(255,255,255,0.7)" }}
                      >
                        {link.label}
                      </Link>
                      <button
                        onClick={() => setMobilePortfolioOpen(!mobilePortfolioOpen)}
                        style={{
                          background: "none", border: "none", cursor: "pointer", padding: "2px 6px",
                          color: "rgba(255,78,205,0.7)",
                        }}
                        data-testid="mobile-portfolio-toggle"
                      >
                        <ChevronDown
                          size={14}
                          style={{
                            transform: mobilePortfolioOpen ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.25s ease",
                          }}
                        />
                      </button>
                    </div>

                    {/* Projects sub-item */}
                    {mobilePortfolioOpen && (
                      <div
                        className="mt-3 flex flex-col gap-3"
                        style={{
                          paddingLeft: "16px",
                          borderLeft: "1px solid rgba(255,78,205,0.25)",
                          marginLeft: "4px",
                        }}
                      >
                        {link.children.filter(c => c.href !== "/portfolio").map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            data-testid={`mobile-nav-${child.label.toLowerCase()}`}
                            className="text-xs tracking-widest uppercase font-semibold transition-colors"
                            style={{ color: location === child.href ? "#ff4ecd" : "rgba(255,255,255,0.5)" }}
                          >
                            → {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-testid={`mobile-nav-${link.label.toLowerCase()}`}
                  className="text-sm tracking-widest uppercase font-semibold transition-colors"
                  style={{ color: location === link.href ? "#ff4ecd" : "rgba(255,255,255,0.7)" }}
                >
                  {link.label}
                </Link>
              );
            })}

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
