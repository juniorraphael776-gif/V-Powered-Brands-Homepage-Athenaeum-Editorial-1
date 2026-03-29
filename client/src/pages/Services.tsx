import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ParticleField } from "@/components/ParticleField";
import { ArrowRight, X, CheckCircle2 } from "lucide-react";

/* ── Service nodes — fully asymmetric ─────────────────────────── */
const NODES = [
  {
    id: 0, x: 19, y: 24, size: 22, color: "#ff4ecd",
    shortName: "Strategy",
    title: "Economic Development Strategy",
    description:
      "We design comprehensive economic growth strategies for communities, municipalities, and organizations. From neighborhood revitalization plans to regional economic master plans, we provide the analysis, planning, and implementation support needed to drive lasting change.",
    includes: [
      "Economic Analysis & Research",
      "Strategic Planning & Roadmapping",
      "Stakeholder Engagement",
      "Implementation Support",
      "Impact Measurement & Reporting",
    ],
    dur: 4.2, delay: "0s",
  },
  {
    id: 1, x: 64, y: 17, size: 15, color: "#d066ff",
    shortName: "Small Business",
    title: "Small Business Development",
    description:
      "End-to-end support for entrepreneurs and small business owners at every stage. We help you go from idea to launch, and from launch to scale — with practical, personalized guidance rooted in real-world business expertise.",
    includes: [
      "Business Plan Development",
      "Market Research & Competitive Analysis",
      "Launch Strategy & Operations",
      "Revenue Model Design",
      "Growth & Scaling Support",
    ],
    dur: 5.1, delay: "1.2s",
  },
  {
    id: 2, x: 83, y: 51, size: 17, color: "#ff7be5",
    shortName: "Brand",
    title: "Brand Strategy & Identity",
    description:
      "Premium brand architecture for businesses, nonprofits, and organizations that want to communicate their value with clarity and authority. We build brand systems that attract the right clients, funders, and partners.",
    includes: [
      "Brand Positioning & Messaging",
      "Visual Identity Development",
      "Brand Voice & Communications",
      "Digital Brand Strategy",
      "Launch & Rollout Support",
    ],
    dur: 3.8, delay: "2.1s",
  },
  {
    id: 3, x: 41, y: 66, size: 16, color: "#c084fc",
    shortName: "Workforce",
    title: "Workforce & Leadership",
    description:
      "Training programs, leadership pipelines, and workforce development solutions that equip individuals and teams for the economy of tomorrow. We design curricula and experiences that produce measurable skill growth and career advancement.",
    includes: [
      "Leadership Training Programs",
      "Workforce Skills Curricula",
      "Career Pathway Development",
      "Organizational Capacity Building",
      "Executive Coaching & Mentorship",
    ],
    dur: 4.7, delay: "0.8s",
  },
  {
    id: 4, x: 16, y: 79, size: 13, color: "#e879f9",
    shortName: "Community",
    title: "Community Engagement",
    description:
      "Authentic, culturally-competent community engagement strategies that build trust, create coalition, and generate the kind of grassroots momentum that makes economic development stick.",
    includes: [
      "Stakeholder Mapping & Outreach",
      "Community Listening Sessions",
      "Coalition Building",
      "Culturally-Competent Communications",
      "Partnership Development",
    ],
    dur: 5.5, delay: "1.7s",
  },
  {
    id: 5, x: 71, y: 84, size: 14, color: "#a78bfa",
    shortName: "Grants",
    title: "Grant Writing & Funding Access",
    description:
      "Expert grant writing, funding strategy, and resource navigation to help organizations secure the capital they need to grow. We've helped clients access federal, state, local, and private funding — and we know what funders are looking for.",
    includes: [
      "Grant Research & Identification",
      "Proposal Writing & Editing",
      "Federal & State Funding Navigation",
      "Funder Relationship Strategy",
      "Reporting & Compliance Support",
    ],
    dur: 4.3, delay: "2.6s",
  },
];

const CONNECTIONS: [number, number][] = [
  [0, 1], [0, 3], [0, 4],
  [1, 2], [1, 5],
  [2, 3],
  [3, 4], [3, 5],
  [2, 5], [4, 5],
];

/* ── Component ─────────────────────────────────────────────────── */
export default function Services() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [appeared, setAppeared] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAppeared(true), 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    document.body.style.overflow = selected !== null ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [selected]);

  const sel = selected !== null ? NODES[selected] : null;

  return (
    <div style={{ background: "#0a061a", minHeight: "100vh" }}>
      <ParticleField />
      <Navigation />

      {/* ── Page header ──────────────────────────────────── */}
      <section
        style={{
          paddingTop: "130px",
          paddingBottom: "12px",
          textAlign: "center",
          position: "relative",
          zIndex: 2,
        }}
      >
        <p
          style={{
            fontSize: "9px",
            letterSpacing: "0.55em",
            textTransform: "uppercase",
            color: "#ff4ecd",
            marginBottom: "18px",
            opacity: appeared ? 1 : 0,
            transform: appeared ? "none" : "translateY(8px)",
            transition: "all 0.8s ease",
          }}
        >
          What We Do
        </p>
        <h1
          style={{
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "clamp(52px, 9vw, 96px)",
            fontWeight: 300,
            color: "#f5f0e8",
            lineHeight: 0.95,
            marginBottom: "20px",
            opacity: appeared ? 1 : 0,
            transform: appeared ? "none" : "translateY(16px)",
            transition: "all 0.9s ease 0.1s",
          }}
        >
          The{" "}
          <em
            style={{
              background: "linear-gradient(135deg, #ff4ecd 0%, #ff7be5 50%, #d066ff 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontStyle: "italic",
            }}
          >
            Network
          </em>
        </h1>
        <p
          style={{
            color: "rgba(255,255,255,0.38)",
            fontSize: "12px",
            letterSpacing: "0.18em",
            opacity: appeared ? 1 : 0,
            transition: "all 1s ease 0.25s",
          }}
        >
          Six interconnected disciplines — one living system
        </p>
        <p
          style={{
            marginTop: "14px",
            color: "rgba(255,78,205,0.5)",
            fontSize: "10px",
            letterSpacing: "0.35em",
            textTransform: "uppercase",
            animation: "constellation-hint 3s ease-in-out infinite",
            opacity: appeared ? 1 : 0,
            transition: "opacity 1.2s ease 0.5s",
          }}
        >
          ↓ click a node to explore
        </p>
      </section>

      {/* ── Constellation ────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          width: "100%",
          height: "85vh",
          minHeight: "560px",
          overflow: "hidden",
          zIndex: 2,
        }}
      >
        {/* Ambient center glow */}
        <div
          style={{
            position: "absolute",
            left: "45%",
            top: "48%",
            transform: "translate(-50%, -50%)",
            width: "55vw",
            height: "55vw",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(208,102,255,0.06) 0%, rgba(255,78,205,0.03) 45%, transparent 70%)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />

        {/* SVG — connection lines */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            zIndex: 1,
            overflow: "visible",
          }}
        >
          <defs>
            {CONNECTIONS.map(([a, b]) => {
              const na = NODES[a], nb = NODES[b];
              return (
                <linearGradient
                  key={`grad-${a}-${b}`}
                  id={`grad-${a}-${b}`}
                  x1={na.x} y1={na.y}
                  x2={nb.x} y2={nb.y}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor={na.color} stopOpacity="0.55" />
                  <stop offset="100%" stopColor={nb.color} stopOpacity="0.55" />
                </linearGradient>
              );
            })}
          </defs>

          {CONNECTIONS.map(([a, b], i) => {
            const na = NODES[a], nb = NODES[b];
            const isActive = hovered === a || hovered === b;
            return (
              <g key={`conn-${a}-${b}`}>
                <line
                  x1={na.x} y1={na.y}
                  x2={nb.x} y2={nb.y}
                  stroke={`url(#grad-${a}-${b})`}
                  strokeWidth={isActive ? "0.28" : "0.1"}
                  strokeDasharray={isActive ? "none" : "0.8 1.2"}
                  style={{
                    opacity: isActive ? 0.8 : 0.3,
                    transition: "all 0.45s ease",
                    animation: !isActive ? `line-pulse-${i % 4} ${3 + (i % 3) * 0.6}s ease-in-out infinite` : "none",
                    animationDelay: `${i * 0.35}s`,
                  }}
                />
                {/* Flowing light dot on active connections */}
                {isActive && (
                  <circle r="0.4" fill={na.color} opacity="0.9">
                    <animateMotion
                      dur={`${1.4 + (i % 4) * 0.3}s`}
                      repeatCount="indefinite"
                      path={`M${na.x},${na.y} L${nb.x},${nb.y}`}
                    />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {/* Nodes */}
        {NODES.map((node) => {
          const isHov = hovered === node.id;
          const isSel = selected === node.id;
          const labelBelow = node.y < 58;
          const labelRight = node.x < 20;
          const labelLeft = node.x > 75;

          return (
            <div
              key={node.id}
              style={{
                position: "absolute",
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: "translate(-50%, -50%)",
                zIndex: 3,
                opacity: appeared ? 1 : 0,
                transition: `opacity 1s ease ${0.3 + node.id * 0.12}s`,
              }}
            >
              {/* Floating wrapper */}
              <div
                style={{
                  animation: `node-orbit ${node.dur}s ease-in-out infinite`,
                  animationDelay: node.delay,
                }}
              >
                {/* Outer pulse ring */}
                <div
                  style={{
                    position: "absolute",
                    inset: `-${node.size * 1.1}px`,
                    borderRadius: "50%",
                    border: `1px solid ${node.color}`,
                    animation: `pulse-ring-out ${node.dur * 0.75}s ease-out infinite`,
                    animationDelay: node.delay,
                    pointerEvents: "none",
                  }}
                />
                {/* Secondary ring on hover */}
                {(isHov || isSel) && (
                  <div
                    style={{
                      position: "absolute",
                      inset: `-${node.size * 2}px`,
                      borderRadius: "50%",
                      border: `1px solid ${node.color}44`,
                      animation: `pulse-ring-out 1.1s ease-out infinite`,
                      pointerEvents: "none",
                    }}
                  />
                )}

                {/* The node itself */}
                <button
                  onClick={() => setSelected(isSel ? null : node.id)}
                  onMouseEnter={() => setHovered(node.id)}
                  onMouseLeave={() => setHovered(null)}
                  data-testid={`constellation-node-${node.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: `${node.size * 2}px`,
                    height: `${node.size * 2}px`,
                    borderRadius: "50%",
                    background: `radial-gradient(circle at 38% 32%, white 0%, ${node.color} 30%, ${node.color}99 65%, ${node.color}44 100%)`,
                    boxShadow: isHov || isSel
                      ? `0 0 ${node.size * 2.5}px ${node.color}, 0 0 ${node.size * 5}px ${node.color}55, 0 0 ${node.size * 9}px ${node.color}22`
                      : `0 0 ${node.size}px ${node.color}cc, 0 0 ${node.size * 2.5}px ${node.color}33`,
                    transform: isHov
                      ? "scale(1.5)"
                      : isSel
                      ? "scale(1.25)"
                      : "scale(1)",
                    transition:
                      "transform 0.38s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.35s ease",
                    cursor: "pointer",
                    border: "none",
                    outline: "none",
                  }}
                >
                  {/* White bright core */}
                  <div
                    style={{
                      width: `${node.size * 0.38}px`,
                      height: `${node.size * 0.38}px`,
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.98)",
                      boxShadow: "0 0 8px #fff, 0 0 20px #fff4",
                    }}
                  />
                </button>

                {/* Service label — appears on hover */}
                <div
                  style={{
                    position: "absolute",
                    left: labelRight
                      ? "calc(100% + 16px)"
                      : labelLeft
                      ? "auto"
                      : "50%",
                    right: labelLeft ? "calc(100% + 16px)" : "auto",
                    [labelBelow ? "top" : "bottom"]:
                      labelRight || labelLeft ? "50%" : "calc(100% + 16px)",
                    transform:
                      labelRight || labelLeft
                        ? "translateY(-50%)"
                        : "translateX(-50%)",
                    whiteSpace: "nowrap",
                    padding: "5px 13px",
                    background: "rgba(10,6,26,0.96)",
                    border: `1px solid ${node.color}33`,
                    backdropFilter: "blur(20px)",
                    WebkitBackdropFilter: "blur(20px)",
                    color: node.color,
                    fontSize: "9px",
                    letterSpacing: "0.22em",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    boxShadow: `0 0 24px ${node.color}18`,
                    pointerEvents: "none",
                    opacity: isHov ? 1 : 0,
                    transition: "opacity 0.22s ease",
                  }}
                >
                  {node.shortName}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section
        style={{
          padding: "80px 24px",
          textAlign: "center",
          position: "relative",
          zIndex: 2,
        }}
      >
        <h2
          style={{
            fontFamily: "Cormorant Garamond, serif",
            fontSize: "clamp(30px, 5vw, 52px)",
            fontWeight: 300,
            color: "#f5f0e8",
            marginBottom: "16px",
            lineHeight: 1.1,
          }}
        >
          Ready to activate{" "}
          <em
            style={{
              background: "linear-gradient(135deg, #ff4ecd, #d066ff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontStyle: "italic",
            }}
          >
            your potential?
          </em>
        </h2>
        <p
          style={{
            color: "rgba(255,255,255,0.38)",
            fontSize: "13px",
            marginBottom: "40px",
          }}
        >
          Reach out and let's build something extraordinary together.
        </p>
        <Link
          href="/contact"
          data-testid="services-contact-link"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "14px 40px",
            background: "linear-gradient(135deg, rgba(255,78,205,0.14), rgba(208,102,255,0.08))",
            border: "1px solid rgba(255,78,205,0.32)",
            color: "#ff4ecd",
            fontSize: "10px",
            letterSpacing: "0.32em",
            textTransform: "uppercase",
            textDecoration: "none",
          }}
        >
          Contact Us <ArrowRight size={13} />
        </Link>
      </section>

      {/* ── Glassmorphism detail panel ────────────────────── */}
      {sel && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            background: "rgba(10,6,26,0.7)",
            backdropFilter: "blur(22px)",
            WebkitBackdropFilter: "blur(22px)",
            animation: "bg-fade-in 0.3s ease forwards",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "620px",
              width: "100%",
              background: "rgba(22,12,42,0.96)",
              border: `1px solid ${sel.color}28`,
              padding: "clamp(32px, 5vw, 52px)",
              position: "relative",
              boxShadow: `0 0 120px ${sel.color}14, 0 60px 120px rgba(0,0,0,0.95)`,
              backdropFilter: "blur(60px)",
              WebkitBackdropFilter: "blur(60px)",
              animation: "panel-emerge 0.42s cubic-bezier(0.34,1.56,0.64,1) forwards",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            {/* Close button */}
            <button
              onClick={() => setSelected(null)}
              data-testid="panel-close"
              style={{
                position: "absolute",
                top: "18px",
                right: "18px",
                background: "none",
                border: "none",
                color: "rgba(255,255,255,0.25)",
                cursor: "pointer",
                transition: "color 0.2s ease",
                padding: "4px",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.7)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.25)"; }}
            >
              <X size={18} />
            </button>

            {/* Node + separator */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "30px",
              }}
            >
              <div
                style={{
                  width: "11px",
                  height: "11px",
                  borderRadius: "50%",
                  background: sel.color,
                  boxShadow: `0 0 18px ${sel.color}, 0 0 40px ${sel.color}55`,
                  flexShrink: 0,
                }}
              />
              <div
                style={{
                  height: "1px",
                  flex: 1,
                  background: `linear-gradient(90deg, ${sel.color}55, transparent)`,
                }}
              />
            </div>

            {/* Title */}
            <h2
              style={{
                fontFamily: "Cormorant Garamond, serif",
                fontSize: "clamp(26px, 4.5vw, 40px)",
                fontWeight: 300,
                color: "#f5f0e8",
                lineHeight: 1.08,
                marginBottom: "20px",
              }}
            >
              {sel.title}
            </h2>

            {/* Description */}
            <p
              style={{
                fontSize: "13.5px",
                color: "rgba(255,255,255,0.55)",
                lineHeight: 1.9,
                marginBottom: "34px",
              }}
            >
              {sel.description}
            </p>

            {/* Includes */}
            <div style={{ marginBottom: "38px" }}>
              <p
                style={{
                  fontSize: "8.5px",
                  letterSpacing: "0.48em",
                  textTransform: "uppercase",
                  color: sel.color,
                  marginBottom: "14px",
                  opacity: 0.75,
                }}
              >
                What's Included
              </p>
              <ul
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                }}
              >
                {sel.includes.map((item, i) => (
                  <li
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      fontSize: "12.5px",
                      color: "rgba(255,255,255,0.48)",
                    }}
                  >
                    <CheckCircle2
                      size={11}
                      style={{ color: sel.color, flexShrink: 0 }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA */}
            <Link
              href="/contact"
              data-testid="panel-cta"
              onClick={() => setSelected(null)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "9px",
                padding: "12px 30px",
                background: `linear-gradient(135deg, ${sel.color}1a, ${sel.color}0a)`,
                border: `1px solid ${sel.color}3a`,
                color: sel.color,
                fontSize: "9.5px",
                letterSpacing: "0.28em",
                textTransform: "uppercase",
                textDecoration: "none",
                transition: "all 0.3s ease",
              }}
            >
              Begin Your Journey <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
