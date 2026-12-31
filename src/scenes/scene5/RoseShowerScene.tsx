import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '../../components/Button';
import { content } from '../../config/content';

interface RoseShowerSceneProps {
  onComplete: () => void;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

const PETAL_COLORS = ['#E5466F', '#C41E56', '#F47296', '#FBD9DC', '#E88B9E'];

function createPetal(width: number, startY?: number): Petal {
  return {
    x: Math.random() * width,
    y: startY ?? -20 - Math.random() * 140,
    vx: (Math.random() - 0.5) * 28,
    vy: 38 + Math.random() * 44,
    size: 7 + Math.random() * 8,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 2.2,
    swayPhase: Math.random() * Math.PI * 2,
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    alpha: 0.65 + Math.random() * 0.3,
  };
}

function drawPetal(ctx: CanvasRenderingContext2D, p: Petal) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  const s = p.size;
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.8, s * 0.7, 0, s);
  ctx.bezierCurveTo(-s * 0.8, s * 0.7, -s * 0.9, -s * 0.6, 0, -s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Stamps a photorealistic glowing rose image onto the canvas with a soft radial glow.
 */
function drawRealGlowingRose(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  radius: number,
  scale: number,
  rotation: number
) {
  if (scale <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  // Soft warm pink-gold glow halo behind the rose
  const glow = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.18);
  glow.addColorStop(0, 'rgba(255, 240, 232, 0.9)');
  glow.addColorStop(0.55, 'rgba(244, 160, 180, 0.38)');
  glow.addColorStop(1, 'rgba(247, 232, 200, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.18, 0, Math.PI * 2);
  ctx.fill();

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, -radius, -radius, radius * 2, radius * 2);
  } else {
    const fallback = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 0.9);
    fallback.addColorStop(0, '#FBD9DC');
    fallback.addColorStop(0.65, '#F4C2CC');
    fallback.addColorStop(1, '#F7E8C8');
    ctx.fillStyle = fallback;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function RoseShowerScene({ onComplete }: RoseShowerSceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const transitionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const roseTileImgRef = useRef<HTMLImageElement | null>(null);
  const petalsRef = useRef<Petal[]>([]);
  const [petalCountHint, setPetalCountHint] = useState(0);
  const [closing, setClosing] = useState(false);

  // Preload the photorealistic top-down rose for instant 60fps transition
  useEffect(() => {
    const img = new Image();
    img.src = '/media/rose-tile.jpg';
    roseTileImgRef.current = img;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const w = window.innerWidth;
    const h = window.innerHeight;
    petalsRef.current = Array.from({ length: shouldReduceMotion ? 16 : 38 }, () =>
      createPetal(w, Math.random() * h)
    );

    if (shouldReduceMotion) {
      ctx.clearRect(0, 0, w, h);
      for (const p of petalsRef.current) {
        drawPetal(ctx, p);
      }
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const cw = window.innerWidth;
      const ch = window.innerHeight;

      ctx.clearRect(0, 0, cw, ch);

      const petals = petalsRef.current;
      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.swayPhase += dt * 2.1;
        p.x += (p.vx + Math.sin(p.swayPhase) * 22) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        if (p.y > ch + 28) {
          petals[i] = createPetal(cw, -20);
        } else if (p.x < -30) {
          p.x = cw + 20;
        } else if (p.x > cw + 30) {
          p.x = -20;
        }

        drawPetal(ctx, p);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [shouldReduceMotion]);

  // Fast line-by-line real glowing rose pop-up transition matching bg-parchment
  useEffect(() => {
    if (!closing) return;
    if (shouldReduceMotion) {
      const t = window.setTimeout(() => onComplete(), 160);
      return () => window.clearTimeout(t);
    }

    const canvas = transitionCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cellSize = w < 640 ? 68 : 88;
    const cols = Math.ceil(w / cellSize) + 1;
    const rows = Math.ceil(h / cellSize) + 1;
    const totalRoses = cols * rows;

    const totalPopWindow = 640;
    const popDuration = 170;
    const startTime = performance.now();
    let rafId = 0;
    let completed = false;

    const render = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, w, h);

      // Fill completed rows with bg-parchment (#F7E8C8)
      for (let r = 0; r < rows; r += 1) {
        const rowStartIdx = r * cols;
        const rowAppearAt = (rowStartIdx / totalRoses) * totalPopWindow;
        const rowProgress = Math.max(0, Math.min(1, (elapsed - rowAppearAt) / 140));
        if (rowProgress > 0) {
          ctx.fillStyle = `rgba(247, 232, 200, ${0.96 * rowProgress})`;
          ctx.fillRect(0, r * cellSize - cellSize * 0.25, w, cellSize * 1.15);
        }
      }

      // Pop each real glowing rose one-by-one, row by row
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          const appearAt = (idx / totalRoses) * totalPopWindow;
          const age = elapsed - appearAt;
          if (age <= 0) continue;

          const t = Math.min(1, age / popDuration);
          const scale =
            t < 0.7
              ? (t / 0.7) * 1.15
              : 1.15 - ((t - 0.7) / 0.3) * 0.15;

          const cx = c * cellSize + (r % 2 === 1 ? cellSize * 0.35 : 0);
          const cy = r * cellSize + cellSize * 0.35;
          const rot = ((idx * 37) % 60) * (Math.PI / 180);

          drawRealGlowingRose(
            ctx,
            roseTileImgRef.current,
            cx,
            cy,
            cellSize * 0.68,
            scale,
            rot
          );
        }
      }

      if (elapsed >= totalPopWindow + popDuration + 90) {
        if (!completed) {
          completed = true;
          onComplete();
        }
        return;
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [closing, onComplete, shouldReduceMotion]);

  const handleCanvasTap = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || closing) return;
    if ((e.target as HTMLElement).closest('button')) return;

    const x = e.clientX;
    const y = e.clientY;
    for (let i = 0; i < 8; i += 1) {
      const angle = (Math.PI * 2 * i) / 8;
      petalsRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * (40 + Math.random() * 45),
        vy: Math.sin(angle) * 35 + 25,
        size: 7 + Math.random() * 7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 4,
        swayPhase: Math.random() * Math.PI * 2,
        color: PETAL_COLORS[i % PETAL_COLORS.length],
        alpha: 0.9,
      });
    }
    if (petalsRef.current.length > 90) {
      petalsRef.current.splice(0, petalsRef.current.length - 90);
    }
    setPetalCountHint((c) => c + 1);
  };

  return (
    <div
      onPointerDown={handleCanvasTap}
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-6 pt-16 pb-10 text-center text-ink select-none"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <motion.p
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="z-10 font-heading text-xs font-medium tracking-[0.22em] text-rose uppercase"
      >
        {petalCountHint > 0 ? 'More petals for you' : 'Tap anywhere for petals'}
      </motion.p>

      {/* Center Real Glowing Rose & Card */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="frosted-card z-10 flex w-full max-w-sm flex-col items-center px-7 py-8"
      >
        <motion.div
          animate={shouldReduceMotion ? {} : { scale: [1, 1.04, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative mb-4 flex h-32 w-32 items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-rose/25 blur-xl"
          />
          <img
            src="/media/rose-center.jpg"
            alt="Glowing pink rose"
            className="relative h-28 w-28 rounded-full object-cover shadow-[0_0_24px_rgba(229,70,111,0.35)] ring-2 ring-gold/30"
          />
        </motion.div>

        <h1 className="font-script text-4xl text-crimson sm:text-5xl">
          {content.roseMessageTitle}
        </h1>
        <p className="mt-2 font-body text-base leading-relaxed text-ink/85">
          {content.roseMessageSubline}
        </p>
      </motion.div>

      <div className="z-10">
        <Button onClick={() => setClosing(true)} disabled={closing}>
          Walk to the Wall
        </Button>
      </div>

      {closing && (
        <canvas
          ref={transitionCanvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 h-full w-full"
        />
      )}
    </div>
  );
}
