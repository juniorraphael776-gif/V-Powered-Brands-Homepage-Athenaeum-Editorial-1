import { Link } from "wouter";
import { Instagram, Linkedin, Mail } from "lucide-react";
import { SiThreads } from "react-icons/si";

const footerLinks = [
  { label: "Vision", href: "/vision" },
  { label: "Services", href: "/services" },
  { label: "Events", href: "/events" },
  { label: "Blog", href: "/blog" },
  { label: "Portfolio & Projects", href: "/portfolio" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
];

const socials = [
  { Icon: Instagram, id: "instagram", href: "https://www.instagram.com/v_poweredbrands?igsh=MTE0YnB1dDBwMzBwbg==", external: true },
  { Icon: SiThreads, id: "threads",   href: "https://www.threads.com/@vjean_powered?igshid=NTc4MTIwNjQ2YQ==", external: true },
  { Icon: Linkedin,  id: "linkedin",  href: "https://www.linkedin.com/in/vanessajean", external: true },
  { Icon: Mail,      id: "email",     href: "/contact", external: false },
];

export function Footer() {
  return (
    <footer style={{ background: "#080514", borderTop: "1px solid rgba(255,78,205,0.15)" }}>
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div>
            <div className="mb-4">
              <span className="text-2xl font-bold gold-text serif tracking-widest">V POWERED</span>
              <span className="block text-xs tracking-[0.35em] uppercase mt-1" style={{ color: "rgba(255,255,255,0.45)" }}>Brands</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs mb-6" style={{ color: "rgba(255,255,255,0.5)" }}>
              An economic development consulting firm based in Boston — empowering individuals, organizations, and communities to unlock their full economic potential.
            </p>
            <div className="flex gap-4">
              {socials.map(({ Icon, id, href, external }) => (
                external ? (
                  <a
                    key={id}
                    href={href}
                    data-testid={`footer-${id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                    onMouseEnter={e => { e.currentTarget.style.color = "#ff4ecd"; }}
                    onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.4)"; }}
                  >
                    <Icon size={18} />
                  </a>
                ) : (
                  <Link
                    key={id}
                    href={href}
                    data-testid={`footer-${id}`}
                    className="transition-colors"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                    onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => { e.currentTarget.style.color = "#ff4ecd"; }}
                    onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => { e.currentTarget.style.color = "rgba(255,255,255,0.4)"; }}
                  >
                    <Icon size={18} />
                  </Link>
                )
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase mb-5 font-medium text-[#ff4ecd]">Navigation</h4>
            <div className="grid grid-cols-2 gap-y-3 gap-x-4">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  data-testid={`footer-link-${link.label.toLowerCase()}`}
                  className="text-sm tracking-wide transition-colors"
                  style={{ color: "rgba(255,255,255,0.5)" }}
                  onMouseEnter={e => { (e.target as HTMLElement).style.color = "#ff7be5"; }}
                  onMouseLeave={e => { (e.target as HTMLElement).style.color = "rgba(255,255,255,0.5)"; }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase mb-5 font-medium text-[#ff4ecd]">Boston, Massachusetts</h4>
            <p className="text-sm leading-relaxed mb-5" style={{ color: "rgba(255,255,255,0.5)" }}>
              Building equitable economies and stronger communities — one organization, one neighborhood, one future at a time.
            </p>
            <Link
              href="/contact"
              data-testid="footer-cta"
              className="btn-outline-gold inline-flex px-5 py-2.5 text-xs rounded-sm tracking-widest uppercase"
            >
              Get in Touch
            </Link>
          </div>
        </div>

        <div className="section-divider mb-8" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs tracking-wide" style={{ color: "rgba(255,255,255,0.35)" }}>
            © 2026 V Powered Brands. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 justify-center">
            {[
              { label: "Privacy Policy",   href: "/privacy" },
              { label: "Terms of Use",     href: "/terms" },
              { label: "Data & Compliance", href: "/data-compliance" },
              { label: "IP Policy",        href: "/ip-policy" },
            ].map(link => (
              <Link
                key={link.href}
                href={link.href}
                data-testid={`footer-legal-${link.href.replace("/", "")}`}
                className="text-xs tracking-wide transition-colors"
                style={{ color: "rgba(255,255,255,0.3)" }}
                onMouseEnter={e => { (e.target as HTMLElement).style.color = "#ff4ecd"; }}
                onMouseLeave={e => { (e.target as HTMLElement).style.color = "rgba(255,255,255,0.3)"; }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
