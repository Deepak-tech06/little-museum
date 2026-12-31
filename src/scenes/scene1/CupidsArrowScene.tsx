import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { content } from '../../config/content';

interface CupidsArrowSceneProps {
  onComplete: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface BurstHeart {
  id: number;
  dx: number;
  dy: number;
  scale: number;
  rotate: number;
  color: string;
}

const VIEW_W = 390;
const VIEW_H = 720;
const HEART_CENTER: Point = { x: 215, y: 185 };
const HEART_RADIUS = 52;
const BOW_POS: Point = { x: 96, y: 515 };
const MAX_PULL = 110;

const BURST_COLORS = ['#E5466F', '#C41E56', '#F47296', '#D9A441', '#FBD9DC'];

function createBurstHearts(): BurstHeart[] {
  return Array.from({ length: 22 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 22 + (i % 3) * 0.15;
    const dist = 65 + (i % 4) * 34;
    return {
      id: i,
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist - 18,
      scale: 0.65 + (i % 3) * 0.28,
      rotate: ((i * 47) % 90) - 45,
      color: BURST_COLORS[i % BURST_COLORS.length],
    };
  });
}

const BURST_HEARTS = createBurstHearts();

export function CupidsArrowScene({ onComplete }: CupidsArrowSceneProps) {
  const shouldReduceMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [pullOffset, setPullOffset] = useState<Point>({ x: 0, y: 0 });
  const [misses, setMisses] = useState(0);
  const [status, setStatus] = useState<'ready' | 'flying' | 'missed' | 'hit'>('ready');
  const [arrowPos, setArrowPos] = useState<Point>(BOW_POS);
  const [arrowAngle, setArrowAngle] = useState(-48);
  const [showIdleHint, setShowIdleHint] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  // Idle hint after 8 seconds
  useEffect(() => {
    if (status === 'hit') return;
    const timer = window.setTimeout(() => setShowIdleHint(true), 8000);
    return () => window.clearTimeout(timer);
  }, [status, misses]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const toSvgCoords = useCallback((clientX: number, clientY: number): Point => {
    const svg = svgRef.current;
    if (!svg) return BOW_POS;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * VIEW_W;
    const y = ((clientY - rect.top) / rect.height) * VIEW_H;
    return { x, y };
  }, []);

  const computeLaunchVelocity = useCallback(
    (pull: Point, forceAssist: boolean): Point => {
      if (forceAssist) {
        // Aim assist guarantees a graceful arc into HEART_CENTER
        const dx = HEART_CENTER.x - BOW_POS.x;
        const dy = HEART_CENTER.y - BOW_POS.y;
        const t = 0.68;
        const gravity = 460;
        return {
          x: dx / t,
          y: (dy - 0.5 * gravity * t * t) / t,
        };
      }
      // Pull vector points back from bow; launch is opposite
      const power = Math.hypot(pull.x, pull.y);
      const speedScale = 6.2;
      return {
        x: -pull.x * speedScale * (power > 20 ? 1 : 1.5),
        y: -pull.y * speedScale * (power > 20 ? 1 : 1.5),
      };
    },
    []
  );

  const triggerHit = useCallback(() => {
    setStatus('hit');
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.([40, 30, 80]);
    }
    window.setTimeout(() => {
      setTransitioning(true);
      window.setTimeout(() => {
        onComplete();
      }, shouldReduceMotion ? 250 : 650);
    }, 2200);
  }, [onComplete, shouldReduceMotion]);

  const launchArrow = useCallback(
    (pull: Point, forceAssist = false) => {
      if (status === 'flying' || status === 'hit') return;
      setStatus('flying');
      setShowIdleHint(false);

      const useAssist = forceAssist || misses >= 2;
      const v0 = computeLaunchVelocity(pull, useAssist);
      const gravity = 460;
      const startTime = performance.now();

      const step = (now: number) => {
        const dt = (now - startTime) / 1000;
        const x = BOW_POS.x + v0.x * dt;
        const y = BOW_POS.y + v0.y * dt + 0.5 * gravity * dt * dt;
        const vx = v0.x;
        const vy = v0.y + gravity * dt;
        const angle = (Math.atan2(vy, vx) * 180) / Math.PI;

        setArrowPos({ x, y });
        setArrowAngle(angle);

        const distToHeart = Math.hypot(x - HEART_CENTER.x, y - HEART_CENTER.y);
        if (distToHeart <= HEART_RADIUS) {
          setArrowPos({ x: HEART_CENTER.x - 8, y: HEART_CENTER.y + 6 });
          triggerHit();
          return;
        }

        if (x > VIEW_W + 60 || x < -60 || y > VIEW_H + 60 || dt > 2.2) {
          setStatus('missed');
          setMisses((m) => m + 1);
          setPullOffset({ x: 0, y: 0 });
          setArrowPos(BOW_POS);
          setArrowAngle(-48);
          window.setTimeout(() => {
            setStatus((prev) => (prev === 'missed' ? 'ready' : prev));
          }, 420);
          return;
        }

        animFrameRef.current = requestAnimationFrame(step);
      };

      animFrameRef.current = requestAnimationFrame(step);
    },
    [computeLaunchVelocity, misses, status, triggerHit]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (status !== 'ready' && status !== 'missed') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setShowIdleHint(false);
    const pt = toSvgCoords(e.clientX, e.clientY);
    const dx = Math.max(-MAX_PULL, Math.min(20, pt.x - BOW_POS.x));
    const dy = Math.max(-40, Math.min(MAX_PULL, pt.y - BOW_POS.y));
    setPullOffset({ x: dx, y: dy });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    let dx = pt.x - BOW_POS.x;
    let dy = pt.y - BOW_POS.y;
    const len = Math.hypot(dx, dy);
    if (len > MAX_PULL) {
      dx = (dx / len) * MAX_PULL;
      dy = (dy / len) * MAX_PULL;
    }
    setPullOffset({ x: dx, y: dy });
    if (len > 8) {
      const aimAngle = (Math.atan2(-dy, -dx) * 180) / Math.PI;
      setArrowAngle(aimAngle);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const pullMag = Math.hypot(pullOffset.x, pullOffset.y);
    if (pullMag < 18) {
      // Tap without drag: treat as accessible tap-to-shoot if they tapped near bow/heart
      setPullOffset({ x: 0, y: 0 });
      return;
    }
    launchArrow(pullOffset, false);
  };

  // Bow string control point
  const pullDistance = Math.hypot(pullOffset.x, pullOffset.y);
  const stringMidX = isDragging ? BOW_POS.x - 18 + pullOffset.x * 0.55 : BOW_POS.x - 18;
  const stringMidY = isDragging ? BOW_POS.y + 18 + pullOffset.y * 0.55 : BOW_POS.y + 18;

  // Dotted aim preview points
  const previewVel = computeLaunchVelocity(pullOffset, misses >= 2);
  const aimDots = isDragging && pullDistance >= 18
    ? Array.from({ length: 7 }, (_, i) => {
        const t = (i + 1) * 0.08;
        return {
          x: BOW_POS.x + previewVel.x * t,
          y: BOW_POS.y + previewVel.y * t + 0.5 * 460 * t * t,
          opacity: 0.7 - i * 0.08,
        };
      })
    : [];

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-cream select-none">
      {/* Pulsing pink glow */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduceMotion
            ? { opacity: 0.55 }
            : { scale: [1, 1.12, 1], opacity: [0.45, 0.72, 0.45] }
        }
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-[18%] left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-rose/20 blur-3xl"
      />

      {/* Opening line */}
      <motion.p
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: status === 'hit' ? 0 : 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 mt-10 px-6 text-center font-body text-lg tracking-wide text-ink/80 sm:text-xl"
      >
        {content.openingLine}
      </motion.p>

      {/* Interactive SVG Stage */}
      <div className="relative z-10 flex w-full max-w-[440px] flex-1 items-center justify-center">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-full max-h-[78dvh] w-full touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label="Cupid's bow and glossy heart target"
        >
          <defs>
            <radialGradient id="heartGloss" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FF9BB8" />
              <stop offset="45%" stopColor="#E5466F" />
              <stop offset="100%" stopColor="#A51445" />
            </radialGradient>
            <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#E5466F" floodOpacity="0.28" />
            </filter>
          </defs>

          {/* Glossy Heart Target */}
          {status !== 'hit' && (
            <motion.g
              animate={
                shouldReduceMotion
                  ? {}
                  : { scale: [1, 1.04, 1], y: [0, -4, 0] }
              }
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: `${HEART_CENTER.x}px ${HEART_CENTER.y}px` }}
            >
              <path
                d={`M ${HEART_CENTER.x} ${HEART_CENTER.y + 48}
                   C ${HEART_CENTER.x - 68} ${HEART_CENTER.y + 6},
                     ${HEART_CENTER.x - 74} ${HEART_CENTER.y - 54},
                     ${HEART_CENTER.x} ${HEART_CENTER.y - 22}
                   C ${HEART_CENTER.x + 74} ${HEART_CENTER.y - 54},
                     ${HEART_CENTER.x + 68} ${HEART_CENTER.y + 6},
                     ${HEART_CENTER.x} ${HEART_CENTER.y + 48} Z`}
                fill="url(#heartGloss)"
                filter="url(#softShadow)"
              />
              {/* Gloss highlight */}
              <ellipse
                cx={HEART_CENTER.x - 22}
                cy={HEART_CENTER.y - 22}
                rx="13"
                ry="7"
                transform={`rotate(-28 ${HEART_CENTER.x - 22} ${HEART_CENTER.y - 22})`}
                fill="rgba(255,255,255,0.52)"
              />
            </motion.g>
          )}

          {/* Heart Burst on Hit */}
          {status === 'hit' && (
            <g>
              {BURST_HEARTS.map((h) => (
                <motion.path
                  key={h.id}
                  d="M0 8 C-10 0 -10 -10 0 -4 C10 -10 10 0 0 8 Z"
                  fill={h.color}
                  initial={{
                    x: HEART_CENTER.x,
                    y: HEART_CENTER.y,
                    scale: 0.4,
                    opacity: 1,
                    rotate: 0,
                  }}
                  animate={{
                    x: HEART_CENTER.x + h.dx,
                    y: HEART_CENTER.y + h.dy,
                    scale: h.scale,
                    opacity: 0,
                    rotate: h.rotate,
                  }}
                  transition={{ duration: 0.95, ease: 'easeOut' }}
                />
              ))}
            </g>
          )}

          {/* Dotted Aim Line */}
          {aimDots.map((dot, idx) => (
            <circle
              key={idx}
              cx={dot.x}
              cy={dot.y}
              r={3.2}
              fill="#C41E56"
              opacity={dot.opacity}
            />
          ))}

          {/* Hand-drawn Bow */}
          <g>
            {/* Bowstring */}
            <path
              d={`M ${BOW_POS.x - 36} ${BOW_POS.y - 42} Q ${stringMidX} ${stringMidY} ${BOW_POS.x + 38} ${BOW_POS.y + 42}`}
              fill="none"
              stroke="#4A1826"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Bow limb */}
            <path
              d={`M ${BOW_POS.x - 36} ${BOW_POS.y - 42}
                 C ${BOW_POS.x + 18} ${BOW_POS.y - 54},
                   ${BOW_POS.x + 54} ${BOW_POS.y - 16},
                   ${BOW_POS.x + 38} ${BOW_POS.y + 42}`}
              fill="none"
              stroke="#D9A441"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d={`M ${BOW_POS.x - 36} ${BOW_POS.y - 42}
                 C ${BOW_POS.x + 18} ${BOW_POS.y - 54},
                   ${BOW_POS.x + 54} ${BOW_POS.y - 16},
                   ${BOW_POS.x + 38} ${BOW_POS.y + 42}`}
              fill="none"
              stroke="#4A1826"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.45"
            />
          </g>

          {/* Arrow */}
          {status !== 'hit' && (
            <g
              transform={`translate(${
                status === 'flying'
                  ? arrowPos.x
                  : BOW_POS.x + (isDragging ? pullOffset.x * 0.4 : 0)
              }, ${
                status === 'flying'
                  ? arrowPos.y
                  : BOW_POS.y + (isDragging ? pullOffset.y * 0.4 : 0)
              }) rotate(${arrowAngle})`}
            >
              {/* Shaft */}
              <line
                x1="-34"
                y1="0"
                x2="34"
                y2="0"
                stroke="#4A1826"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Heart arrowhead */}
              <path
                d="M 32 -6 L 44 0 L 32 6 L 35 0 Z"
                fill="#E5466F"
                stroke="#4A1826"
                strokeWidth="1.2"
              />
              {/* Fletching feathers */}
              <path d="M -26 0 L -36 -7 M -22 0 L -32 -7" stroke="#E5466F" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M -26 0 L -36 7 M -22 0 L -32 7" stroke="#D9A441" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
        </svg>

        {/* Success Message Overlay */}
        {status === 'hit' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="pointer-events-none absolute inset-x-6 top-[36%] flex flex-col items-center text-center"
          >
            <h2 className="font-heading text-3xl font-semibold text-crimson sm:text-4xl">
              {content.cupidSuccessLine}
            </h2>
            <p className="mt-3 font-script text-4xl text-ink sm:text-5xl">
              — {content.senderName}
            </p>
          </motion.div>
        )}
      </div>

      {/* Bottom Hint + Accessible Tap Alternative */}
      <div className="relative z-10 mb-8 flex flex-col items-center gap-2 px-6 text-center">
        {status !== 'hit' && (
          <>
            <p className="font-heading text-xs font-semibold tracking-[0.22em] text-ink/70 uppercase">
              {status === 'missed'
                ? 'Almost! Pull again'
                : misses >= 2
                  ? 'Aim assist ready — pull and let go'
                  : 'PULL AND LET GO'}
            </p>
            {showIdleHint && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-body text-sm text-crimson"
              >
                Drag back from the bow toward the bottom-left, or tap below to shoot.
              </motion.p>
            )}
            <button
              type="button"
              onClick={() => launchArrow({ x: -75, y: 65 }, true)}
              className="mt-1 min-h-[44px] cursor-pointer rounded-full border border-rose/30 bg-cream/80 px-4 py-2 font-heading text-xs font-medium text-rose transition hover:bg-blush/50 focus-visible:outline-2 focus-visible:outline-gold"
            >
              Tap to shoot arrow
            </button>
          </>
        )}
      </div>

      {/* Crimson circle expansion into Scene 2 */}
      {transitioning && (
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0 }}
          animate={{ scale: 35 }}
          transition={{ duration: shouldReduceMotion ? 0.2 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed top-[28%] left-1/2 z-40 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-crimson"
        />
      )}
    </div>
  );
}
