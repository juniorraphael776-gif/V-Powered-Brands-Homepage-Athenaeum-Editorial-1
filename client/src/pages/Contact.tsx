import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { PageMeta } from "@/components/PageMeta";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Clock, ArrowRight, Loader2 } from "lucide-react";

const contactReasons = [
  "Economic Development Strategy",
  "Small Business Development",
  "Brand Strategy & Identity",
  "Workforce & Leadership Development",
  "Community Engagement",
  "Event Partnership",
  "General Inquiry",
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", organization: "", reason: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Could not send your message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <PageMeta
        title="Contact Us"
        description="Get in touch with V Powered Brands for economic development consulting, speaking engagements, media inquiries, and partnership opportunities in Boston, MA."
        path="/contact"
      />
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 right-1/3 w-96 h-96 rounded-full bg-purple-900/25 blur-[120px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Let's Connect</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Get in <span className="gold-text italic">Touch</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Whether you're an entrepreneur, a nonprofit leader, a community organization, or simply curious about what we do — we'd love to hear from you.
          </p>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="serif text-2xl md:text-3xl font-light text-[hsl(45,30%,92%)] mb-6">
              Send Us a <span className="gold-text italic">Message</span>
            </h2>

            {submitted ? (
              <div className="card-gradient border border-[hsl(43,74%,55%)]/40 rounded-sm p-10 text-center gold-glow">
                <CheckCircle2 size={48} className="text-gold mx-auto mb-4" />
                <h3 className="serif text-2xl text-[hsl(45,30%,92%)] mb-3">Message Received!</h3>
                <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed">
                  Thank you, {form.name}. We'll reply to your message within 1–2 business days. We're looking forward to connecting.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} data-testid="contact-form" className="flex flex-col gap-5">
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Your Name *</label>
                  <input data-testid="contact-input-name" type="text" required value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                    placeholder="Your full name" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Email Address *</label>
                  <input data-testid="contact-input-email" type="email" required value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                    placeholder="your@email.com" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Organization / Company</label>
                  <input data-testid="contact-input-org" type="text" value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                    placeholder="Your organization or company name" />
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">How Can We Help?</label>
                  <select data-testid="contact-input-reason" value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors">
                    <option value="">Select a topic...</option>
                    {contactReasons.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Your Message *</label>
                  <textarea data-testid="contact-input-message" rows={5} required value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)] resize-none"
                    placeholder="Tell us about your goals, your organization, and how we can help..." />
                </div>

                {error && (
                  <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-sm px-4 py-3">
                    {error}
                  </p>
                )}

                <button data-testid="contact-submit" type="submit" disabled={loading}
                  className="btn-gold w-full py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center justify-center gap-2 mt-1 disabled:opacity-60">
                  {loading ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : <>Send Message <ArrowRight size={16} /></>}
                </button>
              </form>
            )}
          </div>

          <div>
            <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-6">
              Why <span className="gold-text italic">Reach Out?</span>
            </h3>
            <div className="flex flex-col gap-5 mb-10">
              {[
                { title: "Explore Our Services", desc: "Learn whether our economic development, branding, or consulting services are the right fit for your goals." },
                { title: "Partner With Us", desc: "We welcome partnerships with community organizations, funders, government agencies, and aligned businesses." },
                { title: "Attend an Event", desc: "Ask about upcoming events and experiences, or inquire about group ticket packages." },
                { title: "Commission a Resource", desc: "Need a custom guide, workshop, or training curriculum? We can build it for you." },
              ].map((item, i) => (
                <div key={i} className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-5 hover-gold-border transition-all">
                  <h4 className="text-sm font-semibold text-[hsl(45,30%,90%)] mb-1">{item.title}</h4>
                  <p className="text-sm text-[hsl(45,15%,55%)] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-6 flex flex-col gap-4">
              <div className="flex items-center gap-3"><MapPin size={16} className="text-gold" /><span className="text-sm text-[hsl(45,15%,60%)]">Boston, Massachusetts</span></div>
              <div className="flex items-center gap-3"><Mail size={16} className="text-gold" /><span className="text-sm text-[hsl(45,15%,60%)]">Hello@vpoweredbrands.com</span></div>
              <div className="flex items-center gap-3"><Clock size={16} className="text-gold" /><span className="text-sm text-[hsl(45,15%,60%)]">Response within 1–2 business days</span></div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
