import { useEffect, useRef } from "react";

interface Props {
  count?: number;
  opacity?: number;
}

const PALETTE = [
  [255, 78, 205],   // #ff4ecd — hot pink
  [208, 102, 255],  // #d066ff — violet
  [255, 123, 229],  // #ff7be5 — soft pink
  [220, 130, 255],  // mid violet
  [255, 200, 240],  // pale pink-white
];

export function ParticleField({ count = 110, opacity = 1 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const opacityRef = useRef(opacity);

  useEffect(() => {
    opacityRef.current = opacity;
  }, [opacity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = window.innerWidth;
    let H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;

    type P = {
      x: number; y: number;
      vx: number; vy: number;
      size: number;
      baseOpacity: number;
      color: number[];
      phase: number;
      phaseSpeed: number;
    };

    const particles: P[] = Array.from({ length: count }, () => {
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        size: Math.random() * 1.9 + 0.4,
        baseOpacity: Math.random() * 0.45 + 0.15,
        color,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: Math.random() * 0.018 + 0.006,
      };
    });

    const mouse = { x: -9999, y: -9999 };

    const onMove = (e: MouseEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    const onResize = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W; canvas.height = H;
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", onResize);

    let frame = 0;
    let rafId: number;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);

      const globalAlpha = opacityRef.current;
      if (globalAlpha <= 0) { rafId = requestAnimationFrame(draw); return; }

      // ── Connection lines ─────────────────────
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 140) {
            const alpha = (1 - d / 140) * 0.22 * globalAlpha;
            const r = (a.color[0] + b.color[0]) >> 1;
            const g = (a.color[1] + b.color[1]) >> 1;
            const bl = (a.color[2] + b.color[2]) >> 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${r},${g},${bl},${alpha})`;
            ctx.lineWidth = 0.55;
            ctx.stroke();
          }
        }
      }

      // ── Particles ────────────────────────────
      particles.forEach((p) => {
        // Mouse repulsion
        const mdx = p.x - mouse.x, mdy = p.y - mouse.y;
        const md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 110 && md > 0) {
          const f = ((110 - md) / 110) * 0.0014;
          p.vx += (mdx / md) * f;
          p.vy += (mdy / md) * f;
        }

        // Dampen + random drift
        p.vx *= 0.996;
        p.vy *= 0.996;
        p.vx += (Math.random() - 0.5) * 0.003;
        p.vy += (Math.random() - 0.5) * 0.003;

        // Cap speed
        const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (spd > 0.7) { p.vx = (p.vx / spd) * 0.7; p.vy = (p.vy / spd) * 0.7; }

        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.phaseSpeed;

        // Wrap edges
        if (p.x < -4) p.x = W + 4;
        else if (p.x > W + 4) p.x = -4;
        if (p.y < -4) p.y = H + 4;
        else if (p.y > H + 4) p.y = -4;

        const pulse = Math.sin(p.phase) * 0.18;
        const alpha = Math.max(0.04, Math.min(0.88, (p.baseOpacity + pulse) * globalAlpha));
        const [r, g, b] = p.color;

        // Glow halo
        if (p.size > 1.1) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 6);
          grad.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.55})`);
          grad.addColorStop(0.4, `rgba(${r},${g},${b},${alpha * 0.15})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 6, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }

        // Core dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fill();

        // Bright sparkle center for larger dots
        if (p.size > 1.5) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,220,255,${alpha * 0.75})`;
          ctx.fill();
        }
      });

      rafId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 10,
        mixBlendMode: "screen",
        opacity: opacity,
        transition: "opacity 1.2s ease",
      }}
    />
  );
}
