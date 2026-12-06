import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { soundEffects } from '../../audio/soundEffects';
import { useCelebration } from './CelebrationCanvas';

interface CoverImageCrop {
  x: number;
  y: number;
  size: number;
}

interface ScratchRevealCanvasProps {
  isRevealed: boolean;
  onReveal: () => void;
  shape?: 'rect' | 'circle';
  aspectClassName?: string;
  coverLabel?: string;
  coverSubLabel?: string;
  coverTint?: string;
  coverImageSrc?: string;
  coverImageCrop?: CoverImageCrop;
  hideUnderlayUntilRevealed?: boolean;
  revealPopClass?: string;
  burstEmojis?: string[];
  children: React.ReactNode;
}

export function ScratchRevealCanvas({
  isRevealed,
  onReveal,
  shape = 'rect',
  aspectClassName = 'aspect-[4/3]',
  coverLabel = 'Scratch gently with your finger',
  coverSubLabel = 'Rub away the shimmer to reveal',
  coverTint = '#D7C3EC',
  coverImageSrc,
  coverImageCrop,
  hideUnderlayUntilRevealed = false,
  revealPopClass = 'animate-pop-in',
  burstEmojis,
  children,
}: ScratchRevealCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coverImageRef = useRef<HTMLImageElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const revealedRef = useRef(isRevealed);
  const [percentCleared, setPercentCleared] = useState(isRevealed ? 100 : 0);

  useEffect(() => {
    revealedRef.current = isRevealed;
    if (isRevealed) setPercentCleared(100);
  }, [isRevealed]);

  const drawCoverSurface = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);

      const loadedImg = coverImageRef.current;
      if (coverImageSrc && loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
        const iw = loadedImg.naturalWidth;
        const ih = loadedImg.naturalHeight;
        if (coverImageCrop) {
          const sx = iw * coverImageCrop.x;
          const sy = ih * coverImageCrop.y;
          const sSize = Math.min(iw, ih) * coverImageCrop.size;
          ctx.drawImage(loadedImg, sx, sy, sSize, sSize, 0, 0, width, height);
        } else {
          ctx.drawImage(loadedImg, 0, 0, iw, ih, 0, 0, width, height);
        }

        // Subtle crisp lunar rim shading so it feels dimensional right to the edge
        const rim = ctx.createRadialGradient(
          width * 0.44,
          height * 0.42,
          width * 0.25,
          width * 0.5,
          height * 0.5,
          width * 0.52,
        );
        rim.addColorStop(0, 'rgba(255, 250, 235, 0.08)');
        rim.addColorStop(0.75, 'rgba(24, 24, 52, 0.08)');
        rim.addColorStop(1, 'rgba(16, 18, 44, 0.36)');
        ctx.fillStyle = rim;
        ctx.fillRect(0, 0, width, height);

        // Clean centered dark scrim pill behind label for readable contrast without covering the moon
        ctx.fillStyle = 'rgba(18, 17, 42, 0.62)';
        const pillW = Math.min(width * 0.72, 224);
        const pillH = 44;
        const pillX = (width - pillW) / 2;
        const pillY = height * 0.66;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 22);
        ctx.fill();

        ctx.fillStyle = '#FEF3C7';
        ctx.textAlign = 'center';
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(coverLabel, width / 2, pillY + 18);
        ctx.fillStyle = 'rgba(243, 232, 255, 0.9)';
        ctx.font = '400 10.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(coverSubLabel, width / 2, pillY + 34);
        return;
      }

      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, coverTint);
      grad.addColorStop(0.5, '#F3D8E6');
      grad.addColorStop(1, '#E8D5B7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle sparkle foil pattern
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      for (let i = 0; i < 42; i++) {
        const x = ((i * 73) % 97) * (width / 100);
        const y = ((i * 41) % 93) * (height / 100);
        const r = 1.5 + (i % 3);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#3B2B4B';
      ctx.textAlign = 'center';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(coverLabel, width / 2, height / 2 - 6);
      ctx.fillStyle = 'rgba(59, 43, 75, 0.72)';
      ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(coverSubLabel, width / 2, height / 2 + 16);
    },
    [coverImageCrop, coverImageSrc, coverLabel, coverSubLabel, coverTint],
  );

  const paintCover = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || revealedRef.current) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(240, Math.round(rect.width));
    const height = Math.max(240, Math.round(rect.height));

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    drawCoverSurface(ctx, width, height);
  }, [drawCoverSurface]);

  useEffect(() => {
    if (!coverImageSrc) {
      coverImageRef.current = null;
      paintCover();
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      coverImageRef.current = img;
      if (!revealedRef.current && strokeCountRef.current === 0) {
        paintCover();
      }
    };
    img.src = coverImageSrc;
    paintCover();

    return () => {
      cancelled = true;
    };
  }, [coverImageSrc, paintCover]);

  useEffect(() => {
    const handleResize = () => {
      if (!revealedRef.current && strokeCountRef.current === 0) {
        paintCover();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [paintCover]);

  const { triggerBurst } = useCelebration();

  const measureCleared = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const imageData = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    const step = 16;

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (shape === 'circle') {
          const dx = x - width / 2;
          const dy = y - height / 2;
          const radius = Math.min(width, height) / 2;
          if (dx * dx + dy * dy > radius * radius) continue;
        }
        const idx = (y * width + x) * 4 + 3;
        total += 1;
        if (imageData[idx] < 45) cleared += 1;
      }
    }

    if (total === 0) return;
    const pct = Math.round((cleared / total) * 100);
    setPercentCleared(pct);

    const threshold = coverImageSrc ? 46 : 54;
    if (pct >= threshold && !revealedRef.current) {
      revealedRef.current = true;
      soundEffects.playSparkle();
      const rect = canvas.getBoundingClientRect();
      const originX = (rect.left + rect.width / 2) / window.innerWidth;
      const originY = (rect.top + rect.height / 2) / window.innerHeight;
      triggerBurst({
        kind: 'sparkles',
        originX,
        originY,
        count: 42,
        colors: ['#F48FB1', '#CE93D8', '#FFE082', '#FFF8E1'],
      });
      if (burstEmojis && burstEmojis.length > 0) {
        triggerBurst({
          kind: 'emojis',
          originX,
          originY,
          count: 14,
          emojis: burstEmojis,
        });
      }
      onReveal();
    }
  }, [burstEmojis, coverImageSrc, onReveal, shape, triggerBurst]);

  const scratchAt = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || revealedRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.globalCompositeOperation = 'destination-out';
      const brushRadius = Math.max(24, Math.round(canvas.width * 0.095));
      const grad = ctx.createRadialGradient(x, y, brushRadius * 0.32, x, y, brushRadius);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
      ctx.fill();

      strokeCountRef.current += 1;
      if (strokeCountRef.current % 10 === 0) {
        measureCleared();
      }
    },
    [measureCleared],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealedRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    soundEffects.unlock();
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || revealedRef.current) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    measureCleared();
  };

  const shouldShowChildren = !hideUnderlayUntilRevealed || isRevealed;

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full select-none overflow-hidden ${
        shape === 'circle' ? 'rounded-full aspect-square' : `rounded-3xl ${aspectClassName}`
      }`}
    >
      {shouldShowChildren ? (
        <div className={`h-full w-full ${isRevealed ? revealPopClass : ''}`}>{children}</div>
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#191B3A] via-[#2A265A] to-[#171833] text-amber-100"
        >
          <span className="text-3xl animate-soft-glow">✨</span>
          <span className="mt-1 text-[11px] font-medium text-amber-100/80">Keep wiping...</span>
        </div>
      )}

      {!isRevealed && (
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: 'none' }}
          className={`absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing transition-opacity duration-500 ${
            shape === 'circle' ? 'rounded-full' : 'rounded-3xl'
          }`}
        />
      )}

      {!isRevealed && percentCleared > 0 && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-[#3B2B4B] shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-soft-glow" />
          <span className="tabular-nums">{Math.min(100, percentCleared)}% wiped</span>
        </div>
      )}
    </div>
  );
}
