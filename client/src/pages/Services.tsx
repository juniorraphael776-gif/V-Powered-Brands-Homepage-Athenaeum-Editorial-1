import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { ArrowRight, CheckCircle2, TrendingUp, Store, Palette, GraduationCap, HeartHandshake, FileText } from "lucide-react";

const services = [
  {
    number: "01",
    icon: TrendingUp,
    title: "Economic Development Strategy",
    description: "We design comprehensive economic growth strategies for communities, municipalities, and organizations. From neighborhood revitalization plans to regional economic master plans, we provide the analysis, planning, and implementation support needed to drive lasting change.",
    includes: ["Economic Analysis & Research", "Strategic Planning & Roadmapping", "Stakeholder Engagement", "Implementation Support", "Impact Measurement & Reporting"],
  },
  {
    number: "02",
    icon: Store,
    title: "Small Business Development",
    description: "End-to-end support for entrepreneurs and small business owners at every stage. We help you go from idea to launch, and from launch to scale — with practical, personalized guidance rooted in real-world business expertise.",
    includes: ["Business Plan Development", "Market Research & Competitive Analysis", "Launch Strategy & Operations", "Revenue Model Design", "Growth & Scaling Support"],
  },
  {
    number: "03",
    icon: Palette,
    title: "Brand Strategy & Identity",
    description: "Premium brand architecture for businesses, nonprofits, and organizations that want to communicate their value with clarity and authority. We build brand systems that attract the right clients, funders, and partners.",
    includes: ["Brand Positioning & Messaging", "Visual Identity Development", "Brand Voice & Communications", "Digital Brand Strategy", "Launch & Rollout Support"],
  },
  {
    number: "04",
    icon: GraduationCap,
    title: "Workforce & Leadership Development",
    description: "Training programs, leadership pipelines, and workforce development solutions that equip individuals and teams for the economy of tomorrow. We design curricula and experiences that produce measurable skill growth and career advancement.",
    includes: ["Leadership Training Programs", "Workforce Skills Curricula", "Career Pathway Development", "Organizational Capacity Building", "Executive Coaching & Mentorship"],
  },
  {
    number: "05",
    icon: HeartHandshake,
    title: "Community Engagement",
    description: "Authentic, culturally-competent community engagement strategies that build trust, create coalition, and generate the kind of grassroots momentum that makes economic development stick.",
    includes: ["Stakeholder Mapping & Outreach", "Community Listening Sessions", "Coalition Building", "Culturally-Competent Communications", "Partnership Development"],
  },
  {
    number: "06",
    icon: FileText,
    title: "Grant Writing & Funding Access",
    description: "Expert grant writing, funding strategy, and resource navigation to help organizations secure the capital they need to grow. We've helped clients access federal, state, local, and private funding — and we know what funders are looking for.",
    includes: ["Grant Research & Identification", "Proposal Writing & Editing", "Federal & State Funding Navigation", "Funder Relationship Strategy", "Reporting & Compliance Support"],
  },
];

export default function Services() {
  return (
    <div className="min-h-screen bg-[hsl(270,20%,6%)]">
      <Navigation />
      <ParticleField />

      <section className="relative pt-40 pb-20 px-6 hero-gradient">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 left-1/3 w-96 h-96 rounded-full bg-purple-900/20 blur-[120px]" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <p className="text-xs tracking-[0.5em] uppercase text-[hsl(43,74%,58%)] mb-6">What We Do</p>
          <h1 className="serif text-6xl md:text-7xl font-light text-[hsl(45,30%,92%)] leading-[0.95] mb-8">
            Our <span className="gold-text italic">Services</span>
          </h1>
          <p className="text-base text-[hsl(45,15%,60%)] leading-relaxed max-w-2xl mx-auto">
            Six strategic service areas designed to empower organizations, entrepreneurs, and communities to grow economically, operate sustainably, and create lasting impact.
          </p>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-8">
          {services.map((service, i) => {
            const Icon = service.icon;
            return (
              <div key={i} data-testid={`service-card-${i}`} className="card-gradient border border-[hsl(270,15%,16%)] hover-gold-border rounded-sm p-8 md:p-10 transition-all duration-300">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-xs tracking-[0.4em] gold-text font-medium">{service.number}</span>
                      <div className="w-8 h-8 rounded-sm bg-[hsl(43,74%,55%)]/10 border border-[hsl(43,74%,55%)]/20 flex items-center justify-center">
                        <Icon size={14} className="text-gold" />
                      </div>
                    </div>
                    <h2 className="serif text-2xl md:text-3xl font-medium text-[hsl(45,30%,92%)] mb-4">{service.title}</h2>
                    <p className="text-sm text-[hsl(45,15%,58%)] leading-relaxed mb-6">{service.description}</p>
                    <Link href="/contact" data-testid={`service-cta-${i}`} className="btn-gold px-6 py-3 text-xs rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
                      Get Started <ArrowRight size={14} />
                    </Link>
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.3em] uppercase text-[hsl(43,74%,58%)] mb-4">What's Included</p>
                    <ul className="flex flex-col gap-3">
                      {service.includes.map((item, j) => (
                        <li key={j} className="flex items-center gap-3 text-sm text-[hsl(45,15%,62%)]">
                          <CheckCircle2 size={14} className="text-gold flex-shrink-0" />{item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-16 px-6 bg-[hsl(270,22%,5%)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="serif text-3xl md:text-4xl font-light text-[hsl(45,30%,92%)] mb-4">
            Ready to get <span className="gold-text italic">started?</span>
          </h2>
          <p className="text-sm text-[hsl(45,15%,58%)] mb-8 leading-relaxed">
            Reach out and let's talk about what your organization or community needs to thrive.
          </p>
          <Link href="/contact" data-testid="services-contact-link" className="btn-gold px-8 py-4 text-sm rounded-sm tracking-widest uppercase inline-flex items-center gap-2">
            Contact Us <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
