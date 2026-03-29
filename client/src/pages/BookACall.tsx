import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { CheckCircle2, Calendar, Clock, Video, ArrowRight } from "lucide-react";

const callTypes = [
  { name: "Brand Discovery Call", duration: "30 min", description: "A focused conversation to understand your brand goals, challenges, and where we can help most. Perfect for exploring a partnership.", price: "Free", ideal: "New clients exploring our services", highlighted: false },
  { name: "Strategy Session", duration: "60 min", description: "A deep-dive strategy session to tackle a specific brand challenge or opportunity. Come with a goal, leave with a roadmap.", price: "$197", ideal: "Founders with a specific challenge to solve", highlighted: true },
  { name: "Executive Brand Intensive", duration: "90 min", description: "An immersive session covering your full brand landscape — positioning, identity, messaging, and next-step strategy.", price: "$347", ideal: "Established founders ready for transformation", highlighted: false },
];

const benefits = [
  "100% focused on your specific brand goals",
  "Actionable insights you can implement immediately",
  "Access to V Powered's proprietary frameworks",
  "Private, confidential, and judgment-free",
  "Recorded session available upon request",
];

export default function BookACall() {
  const [selectedType, setSelectedType] = useState(1);
  const [formData, setFormData] = useState({ name: "", email: "", business: "", goal: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 right-1/3 w-96 h-96 rounded-full bg-purple-900/25 blur-[120px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">Private Sessions</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Book a <span className="gold-text italic">Call</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            A focused, private conversation designed to bring clarity, direction, and momentum to your brand. Limited spots available each month.
          </p>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
            {callTypes.map((type, i) => (
              <button key={i} data-testid={`call-type-${i}`} onClick={() => setSelectedType(i)}
                className={`text-left rounded-sm p-7 border transition-all duration-300 ${selectedType === i ? "border-[hsl(43,74%,55%)]/60 bg-gradient-to-br from-[hsl(43,74%,50%)]/10 to-[hsl(280,50%,40%)]/10 gold-glow" : "card-gradient border-[hsl(270,15%,16%)] hover-gold-border"}`}>
                {type.highlighted && (
                  <span className="text-[10px] tracking-[0.3em] uppercase bg-[hsl(43,74%,55%)] text-[hsl(270,20%,6%)] px-2.5 py-1 font-semibold rounded-sm inline-block mb-4">
                    Most Popular
                  </span>
                )}
                <div className="flex items-center gap-2 mb-3">
                  <Clock size={13} className="text-gold" />
                  <span className="text-xs tracking-widest uppercase text-[hsl(43,74%,58%)]">{type.duration}</span>
                </div>
                <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-2">{type.name}</h3>
                <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-4">{type.description}</p>
                <div className="flex items-center justify-between">
                  <span className="serif text-2xl gold-text font-light">{type.price}</span>
                  <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${selectedType === i ? "border-[hsl(43,74%,58%)] bg-[hsl(43,74%,58%)]" : "border-[hsl(270,15%,30%)]"}`}>
                    {selectedType === i && <span className="w-1.5 h-1.5 rounded-full bg-[hsl(270,20%,6%)]" />}
                  </span>
                </div>
                <p className="text-xs text-[hsl(45,15%,45%)] mt-3 italic">{type.ideal}</p>
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="serif text-2xl md:text-3xl font-light text-[hsl(45,30%,92%)] mb-6">
                Reserve Your <span className="gold-text italic">Session</span>
              </h2>
              {submitted ? (
                <div className="card-gradient border border-[hsl(43,74%,55%)]/40 rounded-sm p-10 text-center gold-glow">
                  <CheckCircle2 size={48} className="text-gold mx-auto mb-4" />
                  <h3 className="serif text-2xl text-[hsl(45,30%,92%)] mb-3">Request Received!</h3>
                  <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed">
                    Thank you, {formData.name}. We'll reach out to {formData.email} within 24 hours to confirm your session.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} data-testid="book-call-form" className="flex flex-col gap-4">
                  <div>
                    <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Your Name</label>
                    <input data-testid="input-name" type="text" required value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                      placeholder="Your full name" />
                  </div>
                  <div>
                    <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Email Address</label>
                    <input data-testid="input-email" type="email" required value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                      placeholder="your@email.com" />
                  </div>
                  <div>
                    <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">Business / Brand Name</label>
                    <input data-testid="input-business" type="text" value={formData.business}
                      onChange={(e) => setFormData({ ...formData, business: e.target.value })}
                      className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)]"
                      placeholder="Your brand or business name" />
                  </div>
                  <div>
                    <label className="text-xs tracking-widest uppercase text-[hsl(45,15%,55%)] block mb-2">What do you want to achieve?</label>
                    <textarea data-testid="input-goal" rows={4} value={formData.goal}
                      onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                      className="w-full bg-[hsl(270,18%,10%)] border border-[hsl(270,15%,20%)] rounded-sm px-4 py-3 text-sm text-[hsl(45,30%,88%)] focus:outline-none focus:border-[hsl(43,74%,55%)] transition-colors placeholder:text-[hsl(45,15%,35%)] resize-none"
                      placeholder="Tell us about your brand goals for this session..." />
                  </div>
                  <button data-testid="submit-book-call" type="submit"
                    className="btn-gold w-full py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center justify-center gap-2 mt-2">
                    Request My Session <ArrowRight size={16} />
                  </button>
                </form>
              )}
            </div>

            <div>
              <h3 className="serif text-xl font-medium text-[hsl(45,30%,92%)] mb-6">
                What to <span className="gold-text italic">expect</span>
              </h3>
              <ul className="flex flex-col gap-3 mb-10">
                {benefits.map((benefit, i) => (
                  <li key={i} data-testid={`benefit-${i}`} className="flex items-start gap-3 text-sm text-[hsl(45,15%,62%)]">
                    <CheckCircle2 size={15} className="text-gold flex-shrink-0 mt-0.5" />{benefit}
                  </li>
                ))}
              </ul>
              <div className="card-gradient border border-[hsl(270,15%,16%)] rounded-sm p-6 flex flex-col gap-4">
                <div className="flex items-center gap-3"><Video size={16} className="text-gold" /><span className="text-sm text-[hsl(45,15%,60%)]">Sessions held via Zoom or Google Meet</span></div>
                <div className="flex items-center gap-3"><Calendar size={16} className="text-gold" /><span className="text-sm text-[hsl(45,15%,60%)]">We'll confirm your slot within 24 hours</span></div>
                <div className="flex items-center gap-3"><Clock size={16} className="text-gold" /><span className="text-sm text-[hsl(45,15%,60%)]">Limited to 8 sessions per month</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
