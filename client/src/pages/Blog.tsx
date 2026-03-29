import { Navigation } from "@/components/Navigation";
import { ParticleField } from "@/components/ParticleField";
import { Footer } from "@/components/Footer";
import { useState, useEffect, useCallback } from "react";
import { ArrowRight, ArrowLeft, X, Clock } from "lucide-react";

/* ── CONTENT ─────────────────────────────────────── */

const ARTICLES = [
  {
    category: "Economic Development",
    date: "March 2026",
    readTime: "6 min",
    title: "Boston Doesn't Build Itself",
    hook: "Every thriving city has a secret.\nBoston's is the people who refused to wait.",
    pullQuote: "Economic development isn't something that happens to a community. It's something a community decides to do.",
    body: [
      "Boston is one of the most economically dynamic cities in the world — universities, biotech, finance, and decades of history layered on a city that never stops reinventing itself. But drive thirty minutes in any direction, and you find a different story.",
      "Small business owners working without resources. Neighborhoods promised investment for decades, still waiting. Entrepreneurs with every skill and none of the capital. Community leaders doing the work of ten people with the budget of one.",
      "This is the gap. Not between rich and poor, exactly — though that gap is real. The gap between the people who know the system and the people the system was never designed to reach.",
      "Economic development, at its core, is the practice of closing that gap. It's the deliberate, strategic work of creating conditions where people can build wealth, find opportunity, and contribute to a community that gives something back.",
      "For too long, that work has been done by institutions and agencies that, despite their best efforts, often miss the people closest to the need. The language is wrong. The access points are too difficult to find. The trust hasn't been built.",
      "That's exactly why V Powered Brands exists — not to add another voice to the conversation, but to build the infrastructure communities actually need: real strategy, real storytelling, real access. Boston doesn't build itself. But we can build it together.",
    ],
  },
  {
    category: "Small Business",
    date: "March 2026",
    readTime: "8 min",
    title: "Most Businesses Fail Before They Open",
    hook: "The worst mistakes don't happen on launch day.\nThey happen in the months before — quietly, without warning.",
    pullQuote: "The legal structure you choose on Day One will affect everything — your taxes, your liability, your ability to raise capital. Most people choose randomly.",
    body: [
      "Every week in Massachusetts, hundreds of people take the leap. They file the paperwork, set up the Instagram, print the business cards. And then — six months later — they close quietly, telling themselves the market wasn't ready.",
      "The market is almost never the problem.",
      "The problem is what nobody told them before they launched: the legal structure chosen without understanding the tax implications. The bank account never separated. The pricing model that felt right but never covered costs. The brand that looked great but didn't actually communicate anything.",
      "Here are five things every Boston entrepreneur needs before launch — none of which have anything to do with your logo.",
      "Know your legal structure. LLC, S-Corp, C-Corp, Sole Proprietor — each has different tax treatment and liability implications. Don't guess. Talk to a professional before you file.",
      "Separate your finances from Day One. A business bank account isn't optional. The moment you mix personal and business funds, you've created a bookkeeping nightmare and exposed yourself to personal liability.",
      "Build your network before you need it. Boston has an extraordinary ecosystem — SCORE mentors, SBDC advisors, CDFIs, MassVentures. Use these resources before you need a loan, not after.",
      "Get your pricing right, not comfortable. Most new business owners underprice because they're afraid. Run the actual math — real costs, target income, market rate — and price accordingly.",
      "Build the brand before the product launches. Your brand is the story you tell about why you exist, who you're for, and why they should trust you. That clarity must come before everything else.",
    ],
  },
  {
    category: "Brand Strategy",
    date: "February 2026",
    readTime: "5 min",
    title: "Your Brand Is Not Your Logo",
    hook: "The most powerful brand asset you have\nis something no designer can give you.",
    pullQuote: "A logo is a symbol. A brand is a belief system. Organizations that confuse the two spend money on design and wonder why nothing changes.",
    body: [
      "Every year, organizations spend thousands on logo redesigns, new color palettes, and website overhauls — and then wonder why nothing actually changed. Why funders still don't get it. Why customers still can't describe what they do.",
      "The problem was never the logo.",
      "Your brand is the set of beliefs, associations, and expectations that exist in the minds of everyone who encounters your organization. It's built through consistency — what you say, how you say it, who you say it to, and what you actually deliver.",
      "For economic development organizations and small businesses alike, a strong brand does three things money can't buy: it communicates your value before you speak, builds trust before you've proven yourself, and attracts alignment — the right clients, the right funders, the right partners.",
      "Start with clarity, not with design. Who are you? Who is this for? What problem does this solve, and why should anyone believe you can solve it? These questions sound simple. They are almost never easy. But they are the foundation.",
      "Once you have that clarity, design becomes easy. The logo, the colors, the language — these are just ways of making the belief visible. They work when the belief is real. They fail when it isn't.",
    ],
  },
  {
    category: "Grant Writing",
    date: "February 2026",
    readTime: "10 min",
    title: "The Grant Nobody Told You About",
    hook: "Millions of dollars sit unclaimed every year in Massachusetts.\nNot because no one qualifies. Because no one knew to apply.",
    pullQuote: "Funders don't give money to need. They give money to confidence — a clear vision, a credible plan, and proof that you understand the problem better than anyone else.",
    body: [
      "The first thing to understand about grant funding: most organizations don't lose because they're unqualified. They lose because they're invisible.",
      "Grant funding in Massachusetts — federal, state, private, and philanthropic — totals billions of dollars annually. A significant portion goes to the same organizations, year after year, not because those organizations are better, but because they found the funding, understood the requirements, and wrote a proposal that communicated their value.",
      "The anatomy of a winning grant proposal is not secret. Funders want to see: a clear problem statement demonstrating deep community knowledge; a specific, measurable program design; a realistic budget; evidence of organizational capacity; and a theory of change connecting your work to outcomes they care about.",
      "What most proposals miss is the opening. The first paragraph of a grant narrative is the most important paragraph you will write. It should tell a story — a specific, real story — that makes the reader feel the problem before they're asked to fund the solution.",
      "The second thing most proposals miss is the budget narrative. Numbers without context are just numbers. Every line should tell a story about why this cost is necessary, how it was calculated, and what it enables.",
      "Grant writing is a learnable skill. It takes practice, research, and deep knowledge of the funder landscape. But for organizations doing important work in Boston and beyond, it is worth learning — and worth doing right.",
    ],
  },
  {
    category: "Workforce Development",
    date: "January 2026",
    readTime: "7 min",
    title: "Who Builds the Builder?",
    hook: "Before you can build an economy,\nyou have to build the people who run it.",
    pullQuote: "Leadership is not a personality trait. It's a set of skills, built deliberately, over time, by people who decided to become something different.",
    body: [
      "We talk a lot about job creation. Less about the conditions that make people ready for those jobs — and even less about what it takes to develop the leaders who build the organizations that create the jobs in the first place.",
      "Workforce development, at its best, is not job training. It's the deliberate cultivation of human potential — the belief that the right support, at the right time, can transform someone's trajectory.",
      "In Greater Boston, the workforce pipeline challenge is not primarily a skills gap. It's an access gap. People with extraordinary talent who never got the mentorship, the network, or the opportunity that would have changed everything.",
      "Effective workforce development programs start with the person, not the job. They build communication, problem-solving, and leadership alongside technical skills. They create real networks, not just résumés. And they follow people forward — not just through the program, but beyond it.",
      "The leaders a community needs are not going to arrive from somewhere else. They are already here — in overlooked neighborhoods, underfunded organizations, and people who haven't yet had someone believe in them.",
      "Building those leaders is the highest-leverage investment any economic development organization can make. It compounds. Every leader developed goes on to develop others. The return is measured not in quarters, but in generations.",
    ],
  },
  {
    category: "Community Engagement",
    date: "January 2026",
    readTime: "9 min",
    title: "Real Community. Not the PR Version.",
    hook: "You can't engage a community you haven't listened to.\nAnd listening is harder than it sounds.",
    pullQuote: "The most common mistake in community engagement is confusing presence with participation. Showing up is not the same as being heard.",
    body: [
      "Every organization claims to be community-centered. Fewer actually are. The difference is measurable — not in the language of a mission statement, but in decisions: who's in the room, whose input shapes the program, who benefits.",
      "Real community engagement is not a strategy. It's a practice — a daily, sustained commitment to building the relationships and trust that make genuine partnership possible.",
      "It starts with listening. Not the performative listening of a focus group where the agenda has already been set. But actual listening — open-ended, curious, willing to be changed by what you hear.",
      "Boston is a city of neighborhoods, each with its own history, its own wounds, and its own wisdom. Mattapan is not Roxbury is not Dorchester is not East Boston. Organizations that treat communities as monolithic — as audiences to be reached rather than partners to be built with — will always fall short.",
      "The most effective community programs are co-designed, not delivered. Community members are not recipients of expertise. They are the experts in their own experience. The organizations that recognize this don't just get better outcomes. They get trusted.",
      "Trust, once built, is the most durable asset in community development. It survives funding gaps, leadership transitions, and the inevitable frustrations of this work. It is the only thing that can't be faked. And the only thing that makes everything else possible.",
    ],
  },
];

const ACCENT = ["#ff4ecd", "#d066ff", "#ff7be5", "#a78bfa", "#ff4ecd", "#d066ff"];

/* ── CHAPTER INDEX — one full-viewport section per article ── */

function ChapterIndex({ onOpen }: { onOpen: (i: number) => void }) {
  return (
    <div style={{ paddingTop: "80px" }}>
      {ARTICLES.map((a, i) => (
        <ChapterRow key={i} index={i} article={a} accent={ACCENT[i]} onOpen={() => onOpen(i)} />
      ))}
    </div>
  );
}

function ChapterRow({ index, article, accent, onOpen }: {
  index: number;
  article: typeof ARTICLES[0];
  accent: string;
  onOpen: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      data-testid={`chapter-${index}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        minHeight: "90vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px clamp(24px, 6vw, 100px)",
        overflow: "hidden",
        cursor: "default",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        transition: "background 0.6s ease",
        background: hovered ? `${accent}05` : "transparent",
      }}
    >
      {/* Ghost chapter number */}
      <div style={{
        position: "absolute",
        right: "clamp(16px, 4vw, 60px)",
        top: "50%",
        transform: "translateY(-50%)",
        fontFamily: "Cormorant Garamond, serif",
        fontSize: "clamp(160px, 25vw, 320px)",
        fontWeight: 700,
        color: accent,
        opacity: hovered ? 0.06 : 0.03,
        lineHeight: 1,
        userSelect: "none",
        pointerEvents: "none",
        transition: "opacity 0.5s ease",
      }}>
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Accent line */}
      <div style={{
        width: hovered ? "60px" : "30px",
        height: "1px",
        background: accent,
        marginBottom: "28px",
        transition: "width 0.5s ease",
        boxShadow: `0 0 12px ${accent}`,
      }} />

      {/* Category + meta */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
        <span style={{
          fontSize: "9px",
          letterSpacing: "0.45em",
          textTransform: "uppercase",
          color: accent,
          fontWeight: 600,
        }}>
          {article.category}
        </span>
        <span style={{ width: "3px", height: "3px", borderRadius: "50%", background: "rgba(255,255,255,0.25)" }} />
        <span style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)" }}>
          {article.date}
        </span>
        <span style={{ width: "3px", height: "3px", borderRadius: "50%", background: "rgba(255,255,255,0.25)" }} />
        <span style={{ fontSize: "9px", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", display: "flex", alignItems: "center", gap: "5px" }}>
          <Clock size={9} /> {article.readTime}
        </span>
      </div>

      {/* Title */}
      <h2 style={{
        fontFamily: "Cormorant Garamond, serif",
        fontSize: "clamp(36px, 7vw, 96px)",
        fontWeight: 300,
        color: hovered ? "#ffffff" : "rgba(255,255,255,0.82)",
        lineHeight: 0.95,
        letterSpacing: "-0.02em",
        maxWidth: "820px",
        marginBottom: "24px",
        transition: "color 0.4s ease",
      }}>
        {article.title}
      </h2>

      {/* Hook */}
      <p style={{
        fontFamily: "Cormorant Garamond, serif",
        fontSize: "clamp(16px, 2.2vw, 24px)",
        fontStyle: "italic",
        fontWeight: 300,
        color: "rgba(255,255,255,0.42)",
        lineHeight: 1.5,
        maxWidth: "580px",
        marginBottom: "40px",
        whiteSpace: "pre-line",
        transition: "color 0.4s ease",
      }}>
        {article.hook}
      </p>

      {/* CTA */}
      <button
        data-testid={`chapter-read-${index}`}
        onClick={onOpen}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          background: "none",
          border: `1px solid ${hovered ? accent : "rgba(255,255,255,0.15)"}`,
          color: hovered ? accent : "rgba(255,255,255,0.45)",
          padding: "12px 24px",
          fontSize: "9px",
          letterSpacing: "0.4em",
          textTransform: "uppercase",
          cursor: "pointer",
          width: "fit-content",
          transition: "all 0.35s ease",
          boxShadow: hovered ? `0 0 30px ${accent}25` : "none",
        }}
      >
        Read This Chapter
        <ArrowRight size={12} style={{
          transform: hovered ? "translateX(4px)" : "translateX(0)",
          transition: "transform 0.3s ease",
        }} />
      </button>
    </article>
  );
}

/* ── READER OVERLAY ───────────────────────────────── */

function Reader({ index, onClose, onNav }: {
  index: number;
  onClose: () => void;
  onNav: (dir: 1 | -1) => void;
}) {
  const a = ARTICLES[index];
  const accent = ACCENT[index];
  const hasPrev = index > 0;
  const hasNext = index < ARTICLES.length - 1;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && hasNext) onNav(1);
      if (e.key === "ArrowLeft" && hasPrev) onNav(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, hasPrev, hasNext, onClose, onNav]);

  return (
    <div
      data-testid="reader-overlay"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "#060311",
        overflowY: "auto",
        animation: "readerSlideIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards",
      }}
    >
      {/* Top bar */}
      <div style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "20px clamp(20px, 5vw, 80px)",
        background: "rgba(6,3,17,0.92)",
        backdropFilter: "blur(20px)",
        borderBottom: `1px solid ${accent}20`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ fontSize: "8px", letterSpacing: "0.5em", textTransform: "uppercase", color: accent }}>
            {a.category}
          </span>
          <span style={{ width: "3px", height: "3px", borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
          <span style={{ fontSize: "8px", letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)" }}>
            {a.readTime} read
          </span>
        </div>
        <button
          data-testid="reader-close"
          onClick={onClose}
          style={{
            background: "none",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.5)",
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = accent; (e.currentTarget as HTMLButtonElement).style.color = accent; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.12)"; (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.5)"; }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Article body */}
      <div style={{
        maxWidth: "720px",
        margin: "0 auto",
        padding: "80px clamp(20px, 5vw, 60px) 80px",
        position: "relative",
      }}>
        {/* Ghost chapter number */}
        <div style={{
          position: "absolute",
          top: "40px",
          right: "0",
          fontFamily: "Cormorant Garamond, serif",
          fontSize: "clamp(80px, 14vw, 180px)",
          fontWeight: 700,
          color: accent,
          opacity: 0.04,
          lineHeight: 1,
          userSelect: "none",
          pointerEvents: "none",
        }}>
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Chapter label */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "40px",
        }}>
          <div style={{ width: "40px", height: "1px", background: accent, boxShadow: `0 0 8px ${accent}` }} />
          <span style={{ fontSize: "9px", letterSpacing: "0.45em", textTransform: "uppercase", color: accent }}>
            Chapter {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        {/* Title */}
        <h1 style={{
          fontFamily: "Cormorant Garamond, serif",
          fontSize: "clamp(40px, 7vw, 80px)",
          fontWeight: 300,
          color: "#f5f0e8",
          lineHeight: 0.95,
          letterSpacing: "-0.02em",
          marginBottom: "36px",
        }}>
          {a.title}
        </h1>

        {/* Hook / opening */}
        <p style={{
          fontFamily: "Cormorant Garamond, serif",
          fontSize: "clamp(20px, 3vw, 28px)",
          fontStyle: "italic",
          fontWeight: 300,
          color: "rgba(255,255,255,0.52)",
          lineHeight: 1.55,
          marginBottom: "56px",
          paddingLeft: "24px",
          borderLeft: `2px solid ${accent}50`,
          whiteSpace: "pre-line",
        }}>
          {a.hook}
        </p>

        {/* Body paragraphs */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
          {a.body.map((para, j) => {
            const isPullQuotePosition = j === Math.floor(a.body.length / 2);
            return (
              <div key={j}>
                {isPullQuotePosition && (
                  <blockquote style={{
                    margin: "52px 0",
                    padding: "36px 40px",
                    borderLeft: `3px solid ${accent}`,
                    background: `${accent}06`,
                    fontFamily: "Cormorant Garamond, serif",
                    fontSize: "clamp(18px, 2.5vw, 24px)",
                    fontStyle: "italic",
                    fontWeight: 400,
                    color: "rgba(255,255,255,0.75)",
                    lineHeight: 1.6,
                  }}>
                    "{a.pullQuote}"
                  </blockquote>
                )}
                <p style={{
                  fontSize: "clamp(15px, 1.6vw, 17px)",
                  color: "rgba(255,255,255,0.62)",
                  lineHeight: 1.95,
                  marginBottom: "28px",
                  letterSpacing: "0.01em",
                }}>
                  {para}
                </p>
              </div>
            );
          })}
        </div>

        {/* Date */}
        <div style={{ height: "1px", background: "rgba(255,255,255,0.07)", margin: "60px 0 40px" }} />
        <p style={{ fontSize: "10px", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.22)" }}>
          Published {a.date} · V Powered Brands · Boston, MA
        </p>
      </div>

      {/* Bottom navigation */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        justifyContent: "space-between",
        padding: "32px clamp(20px, 5vw, 80px)",
        maxWidth: "100%",
      }}>
        <button
          data-testid="reader-prev"
          onClick={() => onNav(-1)}
          disabled={!hasPrev}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "none",
            border: "none",
            color: hasPrev ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.12)",
            fontSize: "9px",
            letterSpacing: "0.4em",
            textTransform: "uppercase",
            cursor: hasPrev ? "pointer" : "default",
            transition: "color 0.2s ease",
            padding: 0,
          }}
          onMouseEnter={e => { if (hasPrev) (e.currentTarget as HTMLButtonElement).style.color = accent; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = hasPrev ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.12)"; }}
        >
          <ArrowLeft size={12} /> Previous
        </button>

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {ARTICLES.map((_, i) => (
            <div key={i} style={{
              width: i === index ? "24px" : "6px",
              height: "2px",
              background: i === index ? accent : "rgba(255,255,255,0.15)",
              transition: "all 0.3s ease",
              borderRadius: "2px",
            }} />
          ))}
        </div>

        <button
          data-testid="reader-next"
          onClick={() => onNav(1)}
          disabled={!hasNext}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "none",
            border: "none",
            color: hasNext ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.12)",
            fontSize: "9px",
            letterSpacing: "0.4em",
            textTransform: "uppercase",
            cursor: hasNext ? "pointer" : "default",
            transition: "color 0.2s ease",
            padding: 0,
          }}
          onMouseEnter={e => { if (hasNext) (e.currentTarget as HTMLButtonElement).style.color = ACCENT[index + 1] || accent; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = hasNext ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.12)"; }}
        >
          Next <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
}

/* ── PAGE ─────────────────────────────────────────── */

export default function Blog() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const handleNav = useCallback((dir: 1 | -1) => {
    setOpenIndex(prev => {
      if (prev === null) return null;
      const next = prev + dir;
      if (next < 0 || next >= ARTICLES.length) return prev;
      return next;
    });
  }, []);

  const handleClose = useCallback(() => {
    setOpenIndex(null);
  }, []);

  // Scroll lock when reader is open
  useEffect(() => {
    document.body.style.overflow = openIndex !== null ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [openIndex]);

  return (
    <div style={{ background: "#0a061a", minHeight: "100vh" }}>
      <ParticleField />
      <Navigation />

      {/* Masthead */}
      <header style={{
        position: "relative",
        paddingTop: "160px",
        paddingBottom: "80px",
        paddingLeft: "clamp(24px, 6vw, 100px)",
        paddingRight: "clamp(24px, 6vw, 100px)",
        overflow: "hidden",
      }}>
        {/* Giant background word */}
        <div style={{
          position: "absolute",
          bottom: "0",
          right: "clamp(16px, 4vw, 60px)",
          fontFamily: "Cormorant Garamond, serif",
          fontSize: "clamp(100px, 18vw, 240px)",
          fontWeight: 700,
          color: "rgba(255,78,205,0.04)",
          lineHeight: 1,
          userSelect: "none",
          pointerEvents: "none",
          letterSpacing: "-0.04em",
        }}>
          JOURNAL
        </div>

        <p style={{
          fontSize: "9px",
          letterSpacing: "0.55em",
          textTransform: "uppercase",
          color: "rgba(255,78,205,0.7)",
          marginBottom: "20px",
        }}>
          V Powered Brands — Boston, MA
        </p>
        <h1 style={{
          fontFamily: "Cormorant Garamond, serif",
          fontSize: "clamp(52px, 10vw, 120px)",
          fontWeight: 300,
          color: "#f5f0e8",
          lineHeight: 0.9,
          letterSpacing: "-0.03em",
          maxWidth: "700px",
          marginBottom: "28px",
        }}>
          The<br />
          <em style={{
            background: "linear-gradient(135deg, #ff4ecd, #d066ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            Chapters
          </em>
        </h1>
        <p style={{
          fontSize: "13.5px",
          color: "rgba(255,255,255,0.4)",
          lineHeight: 1.8,
          maxWidth: "480px",
        }}>
          Perspectives on economic development, entrepreneurship,<br />
          and the work of building something that matters.
        </p>
      </header>

      {/* Chapters */}
      <ChapterIndex onOpen={(i) => setOpenIndex(i)} />

      <Footer />

      {/* Reader */}
      {openIndex !== null && (
        <Reader index={openIndex} onClose={handleClose} onNav={handleNav} />
      )}
    </div>
  );
}
