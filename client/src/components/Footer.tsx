import { Link } from "wouter";
import { Instagram, Twitter, Linkedin, Mail } from "lucide-react";

const footerLinks = [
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

export function Footer() {
  return (
    <footer className="bg-[hsl(270,22%,4%)] border-t border-[hsl(270,15%,14%)]">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div>
            <div className="mb-4">
              <span className="text-2xl font-bold gold-text serif tracking-widest">V POWERED</span>
              <span className="block text-xs tracking-[0.35em] text-[hsl(45,15%,55%)] uppercase mt-1">Brands</span>
            </div>
            <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed max-w-xs">
              An economic development consulting firm based in Boston, empowering individuals, organizations, and communities to unlock their full potential.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="#" data-testid="footer-instagram" className="text-[hsl(45,15%,50%)] hover:text-gold transition-colors"><Instagram size={18} /></a>
              <a href="#" data-testid="footer-twitter" className="text-[hsl(45,15%,50%)] hover:text-gold transition-colors"><Twitter size={18} /></a>
              <a href="#" data-testid="footer-linkedin" className="text-[hsl(45,15%,50%)] hover:text-gold transition-colors"><Linkedin size={18} /></a>
              <a href="#" data-testid="footer-email" className="text-[hsl(45,15%,50%)] hover:text-gold transition-colors"><Mail size={18} /></a>
            </div>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase text-[hsl(43,74%,58%)] mb-5 font-medium">Navigation</h4>
            <div className="grid grid-cols-2 gap-y-3 gap-x-4">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  data-testid={`footer-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                  className="text-sm text-[hsl(45,15%,55%)] hover:text-[hsl(43,74%,58%)] transition-colors tracking-wide"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase text-[hsl(43,74%,58%)] mb-5 font-medium">Boston, Massachusetts</h4>
            <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed mb-4">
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
          <p className="text-xs text-[hsl(45,15%,40%)] tracking-wide">
            © 2026 V Powered Brands. All rights reserved.
          </p>
          <p className="text-xs text-[hsl(45,15%,40%)] tracking-widest uppercase">
            Empower · Build · Transform
          </p>
        </div>
      </div>
    </footer>
  );
}
