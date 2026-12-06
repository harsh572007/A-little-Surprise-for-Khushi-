import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type BurstKind = 'confetti' | 'sparkles' | 'petals' | 'stars' | 'hearts' | 'emojis';

export interface CelebrationBurstOptions {
  kind?: BurstKind;
  originX?: number; // 0..1 normalized viewport width
  originY?: number; // 0..1 normalized viewport height
  count?: number;
  colors?: string[];
  emojis?: string[];
  compact?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  color: string;
  emoji?: string;
  shape: 'rect' | 'circle' | 'star' | 'petal' | 'heart' | 'emoji';
  isRain?: boolean;
}

interface CelebrationContextValue {
  triggerBurst: (options?: CelebrationBurstOptions) => void;
  clearParticles: () => void;
  confettiRainActive: boolean;
  startConfettiRain: () => void;
  stopConfettiRain: () => void;
}

const CelebrationContext = createContext<CelebrationContextValue | null>(null);

const DEFAULT_COLORS = ['#E996B8', '#C6A3E8', '#FDE68A', '#FBCFE8', '#A7F3D0', '#FFF8E1', '#93C5FD'];
const DEFAULT_EMOJIS = ['✨', '💖', '⭐', '🌸', '💫', '🎀'];
const MAX_ACTIVE_PARTICLES = 88;
const RAIN_COUNT = 28;

export function CelebrationProvider({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const rainActiveRef = useRef(false);
  const videoPlayingRef = useRef(false);
  const [confettiRainActive, setConfettiRainActive] = useState(false);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const drawStar = (ctx: CanvasRenderingContext2D, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      const mid = angle + Math.PI / 4;
      ctx.lineTo(Math.cos(mid) * (r * 0.36), Math.sin(mid) * (r * 0.36));
    }
    ctx.closePath();
    ctx.fill();
  };

  const drawHeart = (ctx: CanvasRenderingContext2D, r: number) => {
    const s = r * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.85, -s * 1.3, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 0.85, -s * 1.3, s * 1.4, -s * 0.2, 0, s * 0.85);
    ctx.closePath();
    ctx.fill();
  };

  const renderFrame = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        stopLoop();
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        stopLoop();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const dt = Math.min(0.05, lastFrameTimeRef.current ? (now - lastFrameTimeRef.current) / 1000 : 0.016);
      lastFrameTimeRef.current = now;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);

      const nextParticles: Particle[] = [];
      const list = particlesRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      for (let i = 0; i < list.length; i++) {
        const p = list[i];

        if (p.isRain) {
          if (!rainActiveRef.current || videoPlayingRef.current) continue;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation += p.vr * dt;
          if (p.y > vh + 24) {
            p.y = -20;
            p.x = Math.random() * vw;
          }
          if (p.x < -20) p.x = vw + 12;
          if (p.x > vw + 20) p.x = -12;
        } else {
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation += p.vr * dt;
          p.alpha -= p.decay * dt;
          if (p.alpha <= 0.02 || p.y > vh + 60) {
            continue;
          }
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'emoji' && p.emoji) {
          ctx.font = `${Math.round(p.size * 2.1)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.emoji, 0, 0);
        } else if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.6, p.size * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'heart') {
          drawHeart(ctx, p.size);
        } else {
          drawStar(ctx, p.size * 0.65);
        }
        ctx.restore();

        nextParticles.push(p);
      }

      ctx.restore();
      particlesRef.current = nextParticles;

      if (nextParticles.length > 0) {
        rafIdRef.current = window.requestAnimationFrame(renderFrame);
      } else {
        lastFrameTimeRef.current = 0;
        stopLoop();
      }
    },
    [stopLoop],
  );

  const ensureLoopRunning = useCallback(() => {
    if (rafIdRef.current === null && particlesRef.current.length > 0) {
      lastFrameTimeRef.current = performance.now();
      rafIdRef.current = window.requestAnimationFrame(renderFrame);
    }
  }, [renderFrame]);

  const startConfettiRain = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (rainActiveRef.current) return;

    syncCanvasSize();
    rainActiveRef.current = true;
    setConfettiRainActive(true);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (!videoPlayingRef.current) {
      for (let i = 0; i < RAIN_COUNT; i++) {
        particlesRef.current.push({
          x: Math.random() * vw,
          y: Math.random() * vh - vh,
          vx: (Math.random() - 0.5) * 48,
          vy: 95 + Math.random() * 110,
          size: 6.5 + Math.random() * 5,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 4.5,
          alpha: 0.88,
          decay: 0,
          gravity: 0,
          drag: 1,
          color: DEFAULT_COLORS[i % DEFAULT_COLORS.length],
          shape: i % 3 === 0 ? 'circle' : 'rect',
          isRain: true,
        });
      }
      ensureLoopRunning();
    }
  }, [ensureLoopRunning, syncCanvasSize]);

  const stopConfettiRain = useCallback(() => {
    rainActiveRef.current = false;
    setConfettiRainActive(false);
    particlesRef.current = particlesRef.current.filter((p) => !p.isRain);
    if (particlesRef.current.length === 0) {
      stopLoop();
    }
  }, [stopLoop]);

  const triggerBurst = useCallback(
    (options?: CelebrationBurstOptions) => {
      if (typeof window === 'undefined') return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      syncCanvasSize();
      const kind = options?.kind ?? 'confetti';
      const compact = Boolean(options?.compact);
      const count = Math.min(options?.count ?? 48, 70);
      const colors = options?.colors ?? DEFAULT_COLORS;
      const emojis = options?.emojis ?? DEFAULT_EMOJIS;
      const cx = (options?.originX ?? 0.5) * window.innerWidth;
      const cy = (options?.originY ?? 0.55) * window.innerHeight;

      const availableSlots = Math.max(0, MAX_ACTIVE_PARTICLES - particlesRef.current.length);
      const spawnCount = Math.min(count, availableSlots);

      for (let i = 0; i < spawnCount; i++) {
        const angle =
          kind === 'petals' || kind === 'hearts' || kind === 'emojis'
            ? -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45
            : Math.random() * Math.PI * 2;
        const speedBase = compact
          ? 52 + Math.random() * 105
          : kind === 'sparkles' || kind === 'emojis'
            ? 90 + Math.random() * 185
            : kind === 'petals' || kind === 'hearts'
              ? 75 + Math.random() * 155
              : 140 + Math.random() * 290;

        const useEmoji =
          kind === 'emojis' || (options?.emojis && options.emojis.length > 0 && i % 3 === 0);

        const shape: Particle['shape'] = useEmoji
          ? 'emoji'
          : kind === 'sparkles' || kind === 'stars'
            ? 'star'
            : kind === 'petals'
              ? 'petal'
              : kind === 'hearts'
                ? 'heart'
                : i % 3 === 0
                  ? 'circle'
                  : 'rect';

        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * (compact ? 14 : 30),
          y: cy + (Math.random() - 0.5) * (compact ? 12 : 20),
          vx: Math.cos(angle) * speedBase,
          vy: Math.sin(angle) * speedBase - (compact ? 45 : kind === 'confetti' ? 140 : 75),
          size: compact
            ? 6.5 + Math.random() * 3.5
            : kind === 'confetti'
              ? 7 + Math.random() * 5
              : 8.5 + Math.random() * 5.5,
          rotation: useEmoji ? (Math.random() - 0.5) * 0.45 : Math.random() * Math.PI * 2,
          vr: useEmoji ? (Math.random() - 0.5) * 1.5 : (Math.random() - 0.5) * (compact ? 4 : 8),
          alpha: compact ? 0.95 : 1,
          decay: compact
            ? 0.92 + Math.random() * 0.35
            : kind === 'sparkles' || kind === 'emojis'
              ? 0.62 + Math.random() * 0.3
              : 0.42 + Math.random() * 0.25,
          gravity: compact ? 52 : kind === 'petals' || kind === 'hearts' || kind === 'emojis' ? 105 : kind === 'sparkles' ? 90 : 290,
          drag: 0.985,
          color: colors[i % colors.length],
          emoji: useEmoji ? emojis[i % emojis.length] : undefined,
          shape,
        });
      }

      ensureLoopRunning();
    },
    [ensureLoopRunning, syncCanvasSize],
  );

  const clearParticles = useCallback(() => {
    rainActiveRef.current = false;
    setConfettiRainActive(false);
    particlesRef.current = [];
    lastFrameTimeRef.current = 0;
    stopLoop();
  }, [stopLoop]);

  useEffect(() => {
    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize);

    const handleVideoPlaybackState = (ev: Event) => {
      const playing = Boolean((ev as CustomEvent<{ playing?: boolean }>).detail?.playing);
      videoPlayingRef.current = playing;
      if (playing) {
        particlesRef.current = particlesRef.current.filter((p) => !p.isRain);
        if (particlesRef.current.length === 0) {
          stopLoop();
        }
      } else if (rainActiveRef.current && particlesRef.current.every((p) => !p.isRain)) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        for (let i = 0; i < RAIN_COUNT; i++) {
          particlesRef.current.push({
            x: Math.random() * vw,
            y: Math.random() * vh - vh,
            vx: (Math.random() - 0.5) * 48,
            vy: 95 + Math.random() * 110,
            size: 6.5 + Math.random() * 5,
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 4.5,
            alpha: 0.88,
            decay: 0,
            gravity: 0,
            drag: 1,
            color: DEFAULT_COLORS[i % DEFAULT_COLORS.length],
            shape: i % 3 === 0 ? 'circle' : 'rect',
            isRain: true,
          });
        }
        ensureLoopRunning();
      }
    };

    window.addEventListener('khushi:video-playback-state', handleVideoPlaybackState);
    return () => {
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('khushi:video-playback-state', handleVideoPlaybackState);
      stopLoop();
    };
  }, [ensureLoopRunning, stopLoop, syncCanvasSize]);

  const value = useMemo<CelebrationContextValue>(
    () => ({
      triggerBurst,
      clearParticles,
      confettiRainActive,
      startConfettiRain,
      stopConfettiRain,
    }),
    [clearParticles, confettiRainActive, startConfettiRain, stopConfettiRain, triggerBurst],
  );

  return (
    <CelebrationContext.Provider value={value}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50"
      />
    </CelebrationContext.Provider>
  );
}

export function useCelebration() {
  const ctx = useContext(CelebrationContext);
  if (!ctx) {
    throw new Error('useCelebration must be used within CelebrationProvider');
  }
  return ctx;
}
