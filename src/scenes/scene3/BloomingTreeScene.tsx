import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { content } from '../../config/content';

interface BloomingTreeSceneProps {
  onComplete: () => void;
}

interface CrownHeart {
  nx: number;
  ny: number;
  size: number;
  color: string;
  rotation: number;
  appearAt: number;
  alpha: number;
  highlight: boolean;
}

interface SparkleDot {
  nx: number;
  ny: number;
  size: number;
  phase: number;
  appearAt: number;
}

interface DriftingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  color: string;
}

const DEEP_COLORS = ['#9E1946', '#B81D4E', '#C41E56'];
const MID_COLORS = ['#E5466F', '#EE5A82', '#F47296'];
const LIGHT_COLORS = ['#F98B9D', '#FBD9DC', '#FFE3E8', '#E6B450'];

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function heartPoint(t: number): { x: number; y: number } {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = -(
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t)
  );
  return { x: x / 17, y: (y - 1.5) / 17 };
}

// Dense 680-heart canopy so the heart silhouette is lush, full, and seamless
function generateCrownHearts(count = 680): CrownHeart[] {
  const hearts: CrownHeart[] = [];

  for (let i = 0; i < count; i += 1) {
    const t = seededRandom(i * 11 + 1) * Math.PI * 2;
    // Uniform-ish fill with strong contour definition
    const radial = Math.pow(seededRandom(i * 11 + 2), 0.58);
    const boundary = heartPoint(t);
    const jitterX = (seededRandom(i * 11 + 3) - 0.5) * 0.045;
    const jitterY = (seededRandom(i * 11 + 4) - 0.5) * 0.045;

    const nx = boundary.x * radial + jitterX;
    const ny = boundary.y * radial + jitterY;

    let color: string;
    let size: number;
    let alpha = 0.95;
    let highlight = false;

    if (radial < 0.45 || ny > 0.35) {
      color = DEEP_COLORS[i % DEEP_COLORS.length];
      size = 7.5 + seededRandom(i * 7 + 5) * 6;
    } else if (radial < 0.82) {
      color = MID_COLORS[i % MID_COLORS.length];
      size = 6.5 + seededRandom(i * 7 + 5) * 6;
    } else {
      color = LIGHT_COLORS[i % LIGHT_COLORS.length];
      size = 5 + seededRandom(i * 7 + 5) * 5;
      alpha = 0.96;
      highlight = i % 6 === 0;
    }

    // Bloom outward from where the branches enter the heart
    const distFromBranch = Math.hypot(nx, ny - 0.32);
    const appearAt = Math.min(2800, distFromBranch * 1550 + seededRandom(i * 3) * 650);

    hearts.push({
      nx,
      ny,
      size,
      color,
      rotation: (seededRandom(i * 13 + 7) - 0.5) * 0.55 + nx * 0.25,
      appearAt,
      alpha,
      highlight,
    });
  }

  hearts.sort((a, b) => a.appearAt - b.appearAt);
  return hearts;
}

function generateSparkles(count = 26): SparkleDot[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i / count) * Math.PI * 2 + seededRandom(i * 17) * 0.25;
    const radial = 0.72 + seededRandom(i * 19) * 0.32;
    const b = heartPoint(t);
    return {
      nx: b.x * radial,
      ny: b.y * radial,
      size: 3 + seededRandom(i * 23) * 3.5,
      phase: seededRandom(i * 29) * Math.PI * 2,
      appearAt: 1300 + i * 55,
    };
  });
}

const CROWN_HEARTS = generateCrownHearts(680);
const CROWN_SPARKLES = generateSparkles(26);

function drawCanvasHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  scale: number,
  alpha = 1,
  highlight = false
) {
  if (scale <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;

  const s = size;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.bezierCurveTo(-s * 0.55, s * 0.08, -s * 1.08, -s * 0.36, -s * 0.56, -s * 0.78);
  ctx.bezierCurveTo(-s * 0.24, -s * 1.02, 0, -s * 0.72, 0, -s * 0.46);
  ctx.bezierCurveTo(0, -s * 0.72, s * 0.24, -s * 1.02, s * 0.56, -s * 0.78);
  ctx.bezierCurveTo(s * 1.08, -s * 0.36, s * 0.55, s * 0.08, 0, s * 0.42);
  ctx.closePath();
  ctx.fill();

  if (highlight) {
    ctx.globalAlpha = alpha * 0.42;
    ctx.fillStyle = '#FFF7F2';
    ctx.beginPath();
    ctx.ellipse(-s * 0.34, -s * 0.46, s * 0.16, s * 0.1, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number
) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FFF6D6';
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.quadraticCurveTo(0, 0, 0, size);
  ctx.quadraticCurveTo(0, 0, -size, 0);
  ctx.quadraticCurveTo(0, 0, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a tapered organic quadratic branch from (x0, y0) through (cx, cy) to (x1, y1),
 * growing smoothly with `progress` in [0, 1].
 */
function drawTaperedBranch(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  w0: number,
  w1: number,
  progress: number,
  color: string
) {
  if (progress <= 0.01) return;
  const steps = 18;
  const maxStep = Math.max(1, Math.floor(steps * Math.min(1, progress)));

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';

  let px = x0;
  let py = y0;
  for (let i = 1; i <= maxStep; i += 1) {
    const t = i / steps;
    const inv = 1 - t;
    const nx = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
    const ny = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
    ctx.lineWidth = w0 + (w1 - w0) * t;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    px = nx;
    py = ny;
  }
  ctx.restore();
}

function drawUnifiedTree(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cx: number,
  cy: number,
  radius: number,
  elapsed: number,
  reducedMotion: boolean
) {
  const groundY = height - 24;
  const trunkGrow = reducedMotion ? 1 : Math.min(1, elapsed / 1000);
  const branchGrow = reducedMotion ? 1 : Math.max(0, Math.min(1, (elapsed - 420) / 850));
  const twigGrow = reducedMotion ? 1 : Math.max(0, Math.min(1, (elapsed - 750) / 700));

  // Soft meadow hill
  ctx.save();
  ctx.fillStyle = 'rgba(232, 199, 168, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx, height + 18, Math.max(240, width * 0.45), 76, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Root flare & main organic curved trunk anchored directly into the heart's lower tip
  const trunkTopY = cy + radius * 0.58;
  const trunkBaseW = Math.max(18, radius * 0.14);
  const trunkTopW = Math.max(8, radius * 0.065);

  drawTaperedBranch(
    ctx,
    cx - 2,
    groundY,
    cx + 6,
    (groundY + trunkTopY) * 0.52,
    cx,
    trunkTopY,
    trunkBaseW,
    trunkTopW,
    trunkGrow,
    '#5E3027'
  );

  // Flared roots on the ground
  if (trunkGrow > 0.15) {
    drawTaperedBranch(
      ctx,
      cx - 2,
      groundY - 12,
      cx - 12,
      groundY - 2,
      cx - trunkBaseW * 1.15,
      groundY + 4,
      trunkBaseW * 0.48,
      2,
      trunkGrow,
      '#5E3027'
    );
    drawTaperedBranch(
      ctx,
      cx + 2,
      groundY - 12,
      cx + 12,
      groundY - 2,
      cx + trunkBaseW * 1.15,
      groundY + 4,
      trunkBaseW * 0.48,
      2,
      trunkGrow,
      '#5E3027'
    );
  }

  // Primary curved limbs reaching *into* the heart lobes (never sticking out below!)
  const forkY = cy + radius * 0.72;
  const limbW = Math.max(6, radius * 0.055);

  // Left main limb curving into left lobe
  drawTaperedBranch(
    ctx,
    cx,
    forkY,
    cx - radius * 0.28,
    cy + radius * 0.36,
    cx - radius * 0.46,
    cy - radius * 0.08,
    limbW,
    2.5,
    branchGrow,
    '#6A382E'
  );
  // Right main limb curving into right lobe
  drawTaperedBranch(
    ctx,
    cx,
    forkY - 6,
    cx + radius * 0.28,
    cy + radius * 0.34,
    cx + radius * 0.46,
    cy - radius * 0.1,
    limbW,
    2.5,
    branchGrow,
    '#6A382E'
  );
  // Center-upward limb into heart cleft
  drawTaperedBranch(
    ctx,
    cx,
    trunkTopY + 10,
    cx - 4,
    cy + radius * 0.22,
    cx + 2,
    cy - radius * 0.12,
    limbW * 0.85,
    2,
    branchGrow,
    '#6A382E'
  );

  // Fine secondary twigs inside the canopy
  if (twigGrow > 0) {
    drawTaperedBranch(
      ctx,
      cx - radius * 0.28,
      cy + radius * 0.28,
      cx - radius * 0.42,
      cy + radius * 0.14,
      cx - radius * 0.62,
      cy + radius * 0.02,
      3.5,
      1.2,
      twigGrow,
      '#6A382E'
    );
    drawTaperedBranch(
      ctx,
      cx + radius * 0.28,
      cy + radius * 0.26,
      cx + radius * 0.44,
      cy + radius * 0.12,
      cx + radius * 0.62,
      cy,
      3.5,
      1.2,
      twigGrow,
      '#6A382E'
    );
    drawTaperedBranch(
      ctx,
      cx - radius * 0.36,
      cy + radius * 0.06,
      cx - radius * 0.3,
      cy - radius * 0.15,
      cx - radius * 0.26,
      cy - radius * 0.32,
      3,
      1.2,
      twigGrow,
      '#6A382E'
    );
    drawTaperedBranch(
      ctx,
      cx + radius * 0.36,
      cy + radius * 0.04,
      cx + radius * 0.3,
      cy - radius * 0.15,
      cx + radius * 0.26,
      cy - radius * 0.32,
      3,
      1.2,
      twigGrow,
      '#6A382E'
    );
  }
}

export function BloomingTreeScene({ onComplete }: BloomingTreeSceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const speedRef = useRef(1);
  const [typedLines, setTypedLines] = useState<string[]>(['', '', '']);
  const [doneTyping, setDoneTyping] = useState(false);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const petals: DriftingPetal[] = Array.from({ length: 20 }, (_, i) => ({
      x: seededRandom(i + 101) * (width || 390),
      y: seededRandom(i + 201) * (height || 680),
      vx: -0.35 + seededRandom(i + 301) * 0.7,
      vy: 0.45 + seededRandom(i + 401) * 0.65,
      size: 4 + seededRandom(i + 501) * 3.5,
      angle: seededRandom(i + 601) * Math.PI * 2,
      spin: (seededRandom(i + 701) - 0.5) * 0.03,
      color: MID_COLORS[i % MID_COLORS.length],
    }));

    const startTime = performance.now();
    const bloomDelayMs = shouldReduceMotion ? 0 : 950;
    let rafId = 0;

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const elapsed = (now - startTime) * speedRef.current;
      const crownCenterX = width * 0.5;
      const crownCenterY = height * 0.35;
      const crownRadius = Math.min(width * 0.36, height * 0.23, 162);

      // 1. Soft glowing aura + velvety heart base silhouette
      const auraProgress = shouldReduceMotion
        ? 1
        : Math.max(0, Math.min(1, (elapsed - bloomDelayMs) / 1300));
      if (auraProgress > 0) {
        const grad = ctx.createRadialGradient(
          crownCenterX,
          crownCenterY,
          crownRadius * 0.1,
          crownCenterX,
          crownCenterY,
          crownRadius * 1.25
        );
        grad.addColorStop(0, `rgba(229, 70, 111, ${0.22 * auraProgress})`);
        grad.addColorStop(0.6, `rgba(251, 217, 220, ${0.18 * auraProgress})`);
        grad.addColorStop(1, 'rgba(253, 244, 238, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(crownCenterX, crownCenterY, crownRadius * 1.25, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Unified trunk & organic curved branches anchored into the heart
      drawUnifiedTree(
        ctx,
        width,
        height,
        crownCenterX,
        crownCenterY,
        crownRadius,
        elapsed,
        Boolean(shouldReduceMotion)
      );

      // 3. Soft base heart tint so canopy has zero awkward gaps
      if (auraProgress > 0.1) {
        ctx.save();
        ctx.globalAlpha = 0.22 * auraProgress;
        ctx.fillStyle = '#E5466F';
        ctx.beginPath();
        for (let s = 0; s <= 64; s += 1) {
          const t = (s / 64) * Math.PI * 2;
          const pt = heartPoint(t);
          const px = crownCenterX + pt.x * crownRadius * 0.96;
          const py = crownCenterY + pt.y * crownRadius * 0.96;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 4. Dense 680-heart blossom canopy
      for (let i = 0; i < CROWN_HEARTS.length; i += 1) {
        const h = CROWN_HEARTS[i];
        const age = elapsed - (bloomDelayMs + h.appearAt);
        if (age <= 0) continue;

        const progress = shouldReduceMotion ? 1 : Math.min(1, age / 280);
        const popScale =
          progress < 1
            ? Math.sin(progress * Math.PI * 0.65) * 1.18
            : 1 + Math.sin(now * 0.0022 + i * 0.4) * 0.04;

        const hx = crownCenterX + h.nx * crownRadius;
        const hy = crownCenterY + h.ny * crownRadius;
        drawCanvasHeart(
          ctx,
          hx,
          hy,
          h.size,
          h.rotation,
          h.color,
          popScale,
          h.alpha,
          h.highlight
        );
      }

      // 5. Twinkling starlight sparkles
      if (!shouldReduceMotion) {
        for (let i = 0; i < CROWN_SPARKLES.length; i += 1) {
          const sp = CROWN_SPARKLES[i];
          const age = elapsed - (bloomDelayMs + sp.appearAt);
          if (age <= 0) continue;
          const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.003 + sp.phase));
          const sx = crownCenterX + sp.nx * crownRadius;
          const sy = crownCenterY + sp.ny * crownRadius;
          drawSparkle(ctx, sx, sy, sp.size, twinkle);
        }
      }

      // 6. Drifting petals
      if (elapsed > bloomDelayMs + 600 && !shouldReduceMotion) {
        for (let i = 0; i < petals.length; i += 1) {
          const p = petals[i];
          p.x += p.vx + Math.sin(now * 0.0015 + i) * 0.25;
          p.y += p.vy;
          p.angle += p.spin;
          if (p.y > height + 20) {
            p.y = crownCenterY + crownRadius * 0.15;
            p.x = crownCenterX + (Math.random() - 0.5) * crownRadius * 1.6;
          }
          drawCanvasHeart(ctx, p.x, p.y, p.size, p.angle, p.color, 1, 0.68);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [shouldReduceMotion]);

  // Typewriter for the three lines in the frosted card
  useEffect(() => {
    if (shouldReduceMotion) return;
    const lines = content.treeLines.slice(0, 3);

    let cancelled = false;
    let lineIdx = 0;
    let charIdx = 0;

    const startTimeout = window.setTimeout(() => {
      const tick = () => {
        if (cancelled) return;
        const currentLine = lines[lineIdx] ?? '';
        const targetLineIdx = lineIdx;
        charIdx += 1;
        const targetText = currentLine.slice(0, charIdx);
        setTypedLines((prev) => {
          const next = [...prev];
          next[targetLineIdx] = targetText;
          return next;
        });

        if (charIdx >= currentLine.length) {
          lineIdx += 1;
          charIdx = 0;
          if (lineIdx >= lines.length) {
            setDoneTyping(true);
            return;
          }
          window.setTimeout(tick, Math.round(320 / speedRef.current));
        } else {
          window.setTimeout(tick, Math.round(36 / speedRef.current));
        }
      };
      tick();
    }, 2400);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimeout);
    };
  }, [shouldReduceMotion]);

  const displayedLines = shouldReduceMotion ? content.treeLines.slice(0, 3) : typedLines;
  const isDoneTyping = Boolean(shouldReduceMotion) || doneTyping;

  const handleTap = () => {
    if (isDoneTyping) {
      onComplete();
      return;
    }
    setSpeedMultiplier(3);
  };

  return (
    <div
      onClick={handleTap}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleTap();
      }}
      aria-label="Blooming tree scene. Tap to speed up or continue."
      className="relative flex h-full w-full cursor-pointer flex-col justify-end overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(180deg, #FDF4EE 0%, #FDE2D6 52%, #F7E8C8 100%)',
      }}
    >
      {/* Warm orb of light washing into peach sky */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 0.35, opacity: 0.95 }}
        animate={{ scale: 1.4, opacity: 0.55 }}
        transition={{ duration: shouldReduceMotion ? 0.2 : 2.2, ease: 'easeOut' }}
        className="pointer-events-none absolute top-[18%] left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/25 blur-3xl"
      />

      {/* Unified 60fps Canvas for Tree Trunk, Branches, Dense Heart Canopy & Petals */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Frosted Card at Lower Left */}
      <div className="relative z-10 m-5 mb-8 max-w-sm sm:m-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: shouldReduceMotion ? 0 : 1.5, duration: 0.6 }}
          className="frosted-card p-5 text-ink"
        >
          <div className="space-y-1.5 font-body text-base leading-relaxed sm:text-lg">
            {displayedLines.map((line, idx) => (
              <p key={idx} className="min-h-[1.5rem]">
                {line}
              </p>
            ))}
          </div>

          <p className="mt-3 font-heading text-xs font-medium tracking-[0.18em] text-rose uppercase">
            {isDoneTyping ? 'Tap anywhere to continue' : 'Tap to speed up'}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
