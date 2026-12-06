import React, { useRef, useState } from 'react';
import { soundEffects } from '../../audio/soundEffects';

interface BirthdayCake3DProps {
  candleLabels: readonly string[];
  candlesExtinguished: boolean[];
  onExtinguishCandle: (index: number) => void;
  allCandlesOut: boolean;
  cakeCut: boolean;
  onCutCake: () => void;
}

const CANDLE_POSITIONS = [
  { x: 162, y: 127, height: 42, stripeA: '#F9A8D4', stripeB: '#FCE7F3' },
  { x: 185, y: 118, height: 46, stripeA: '#C4B5FD', stripeB: '#EDE9FE' },
  { x: 210, y: 114, height: 50, stripeA: '#FCD34D', stripeB: '#FEF3C7' },
  { x: 235, y: 118, height: 46, stripeA: '#F9A8D4', stripeB: '#FCE7F3' },
  { x: 258, y: 127, height: 42, stripeA: '#C4B5FD', stripeB: '#EDE9FE' },
] as const;

export function BirthdayCake3D({
  candleLabels,
  candlesExtinguished,
  onExtinguishCandle,
  allCandlesOut,
  cakeCut,
  onCutCake,
}: BirthdayCake3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingKnifeRef = useRef(false);
  const [knifeProgress, setKnifeProgress] = useState(0); // 0..100
  const [smokeIndices, setSmokeIndices] = useState<number[]>([]);

  const triggerCakeShake = (strength: 'gentle' | 'cut') => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const deg = strength === 'cut' ? 2.6 : 1.6;
    const dx = strength === 'cut' ? 5 : 4;
    stageRef.current?.animate(
      [
        { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
        { transform: `translate3d(-${dx}px, -2px, 0) rotate(-${deg}deg)` },
        { transform: `translate3d(${dx}px, 2px, 0) rotate(${deg}deg)` },
        { transform: 'translate3d(-2px, 0, 0) rotate(-0.8deg)' },
        { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
      ],
      { duration: strength === 'cut' ? 460 : 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
  };

  const handleCandleTap = (idx: number) => {
    if (candlesExtinguished[idx]) return;
    setSmokeIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    triggerCakeShake('gentle');
    onExtinguishCandle(idx);
    window.setTimeout(() => {
      setSmokeIndices((prev) => prev.filter((item) => item !== idx));
    }, 1100);
  };

  const updateKnifeDrag = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage || !allCandlesOut || cakeCut) return;
    const rect = stage.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setKnifeProgress(pct);
    if (pct >= 58) {
      draggingKnifeRef.current = false;
      setKnifeProgress(82);
      triggerCakeShake('cut');
      onCutCake();
    }
  };

  // Knife SVG coordinates animated smoothly across the top tier
  const knifeX = 285 - (knifeProgress / 100) * 155;
  const knifeY = 128 + Math.sin((knifeProgress / 100) * Math.PI) * 16;

  return (
    <div
      ref={stageRef}
      className="relative mx-auto w-full max-w-[380px] select-none"
    >
      <svg
        viewBox="0 0 420 400"
        className="w-full h-auto"
        role="img"
        aria-label="Three-dimensional two-tier birthday cake with interactive candles"
      >
        <defs>
          {/* Tier Gradients */}
          <linearGradient id="tier-bottom-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F4E3D7" />
            <stop offset="35%" stopColor="#FFF7F0" />
            <stop offset="72%" stopColor="#F9EBDF" />
            <stop offset="100%" stopColor="#E6CFC0" />
          </linearGradient>

          <linearGradient id="tier-top-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F2BCCF" />
            <stop offset="38%" stopColor="#FCE0EA" />
            <stop offset="75%" stopColor="#F7CADB" />
            <stop offset="100%" stopColor="#DFA3BA" />
          </linearGradient>

          <radialGradient id="top-icing-surface" cx="46%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#FFF5F8" />
            <stop offset="70%" stopColor="#FAD6E3" />
            <stop offset="100%" stopColor="#EAB8CB" />
          </radialGradient>

          <linearGradient id="stand-porcelain" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E6DDD6" />
            <stop offset="45%" stopColor="#FFFDFB" />
            <stop offset="100%" stopColor="#D7CBC2" />
          </linearGradient>

          <radialGradient id="candle-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(253, 211, 77, 0.55)" />
            <stop offset="100%" stopColor="rgba(253, 211, 77, 0)" />
          </radialGradient>

          <linearGradient id="knife-blade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>

        {/* Warm Wooden Table Ledge */}
        <ellipse cx="210" cy="372" rx="185" ry="18" fill="#D4B598" opacity="0.55" />
        <rect x="20" y="366" width="380" height="22" rx="11" fill="#CFA987" />

        {/* Porcelain Pedestal Base */}
        <ellipse cx="210" cy="364" rx="74" ry="13" fill="url(#stand-porcelain)" />
        <path
          d="M188 308 C192 332, 180 352, 160 362 L260 362 C240 352, 228 332, 232 308 Z"
          fill="url(#stand-porcelain)"
        />
        {/* Porcelain Plate */}
        <ellipse cx="210" cy="306" rx="154" ry="28" fill="#E6DCD5" />
        <ellipse cx="210" cy="301" rx="152" ry="26" fill="#FFFDFB" />
        <ellipse cx="210" cy="298" rx="132" ry="21" fill="#F2E6DF" opacity="0.6" />

        {/* Bottom Tier Cake Body */}
        <path
          d="M90 214 L90 288 A120 26 0 0 0 330 288 L330 214 Z"
          fill="url(#tier-bottom-grad)"
        />
        {/* Bottom Tier Top Rim */}
        <ellipse cx="210" cy="214" rx="120" ry="26" fill="#FFF8F2" />
        <ellipse cx="210" cy="214" rx="114" ry="22" fill="#F4E3D6" opacity="0.45" />

        {/* Bottom Pearl Piping */}
        {Array.from({ length: 19 }).map((_, idx) => {
          const angle = Math.PI * (0.06 + (idx / 18) * 0.88);
          const px = 210 + Math.cos(angle) * 116;
          const py = 290 + Math.sin(angle) * 24;
          return <circle key={idx} cx={px} cy={py} r="4.2" fill="#FFFDF9" stroke="#E8D7CA" strokeWidth="0.6" />;
        })}

        {/* Sugar Flowers on Bottom Tier */}
        {[
          { x: 126, y: 248, petal: '#F4A9C4' },
          { x: 294, y: 246, petal: '#C8B6EA' },
          { x: 210, y: 264, petal: '#F7BFD2' },
        ].map((fl, i) => (
          <g key={i} transform={`translate(${fl.x}, ${fl.y})`}>
            <circle cx="-7" cy="2" r="6" fill={fl.petal} />
            <circle cx="7" cy="2" r="6" fill={fl.petal} />
            <circle cx="0" cy="-6" r="6" fill={fl.petal} />
            <circle cx="0" cy="5" r="6" fill={fl.petal} />
            <circle cx="0" cy="0" r="3.5" fill="#FDE68A" />
          </g>
        ))}

        {/* Top Tier Cake Body */}
        <path
          d="M126 132 L126 208 A84 20 0 0 0 294 208 L294 132 Z"
          fill="url(#tier-top-grad)"
        />

        {/* Pastel Frosting Drips on Top Tier */}
        <path
          d="M126 136 Q135 162 145 148 Q158 172 170 150 Q186 168 198 148 Q214 176 226 150 Q242 169 256 149 Q270 164 282 146 Q290 154 294 138 L294 132 L126 132 Z"
          fill="#FFF6FA"
          opacity="0.88"
        />

        {/* Elliptical Top Icing Surface (Where Candles Are Physically Planted) */}
        <ellipse cx="210" cy="132" rx="84" ry="22" fill="url(#top-icing-surface)" stroke="#F6C4D7" strokeWidth="1.2" />

        {/* Subtle Top Pearl Rim */}
        {Array.from({ length: 15 }).map((_, idx) => {
          const angle = Math.PI * (0.08 + (idx / 14) * 0.84);
          const px = 210 + Math.cos(angle) * 81;
          const py = 133 + Math.sin(angle) * 20;
          return <circle key={idx} cx={px} cy={py} r="3.1" fill="#FFFDFE" />;
        })}

        {/* Cake Slice Cut Seam & Gently Pulled Slice Wedge When Cut */}
        {cakeCut && (
          <g>
            {/* Diagonal cut groove into top icing & down front face */}
            <path
              d="M210 132 L246 149 L246 218"
              fill="none"
              stroke="#B86B85"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M210 132 L212 152 L212 222"
              fill="none"
              stroke="#B86B85"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* Revealed Sponge & Cream Wedge Pulled Forward */}
            <g transform="translate(8, 12)">
              <polygon points="204,132 238,148 238,205 204,192" fill="#FDE6C4" stroke="#E5B98E" strokeWidth="1" />
              <line x1="204" y1="162" x2="238" y2="177" stroke="#F497B6" strokeWidth="4.5" />
              <polygon points="204,132 238,148 209,144" fill="#FFF5F8" />
            </g>
          </g>
        )}

        {/* 5 Candles Physically Planted Into the Top Frosting Surface */}
        {CANDLE_POSITIONS.map((c, idx) => {
          const isOut = candlesExtinguished[idx];
          const showSmoke = smokeIndices.includes(idx);
          const topY = c.y - c.height;

          return (
            <g
              key={candleLabels[idx] ?? idx}
              onClick={() => handleCandleTap(idx)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={
                isOut
                  ? `${candleLabels[idx]} candle blown out`
                  : `Blow out ${candleLabels[idx]} candle`
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCandleTap(idx);
                }
              }}
            >
              {/* Soft shadow cast onto icing */}
              <ellipse cx={c.x + 2} cy={c.y + 1.5} rx="7.5" ry="3.2" fill="rgba(168, 92, 122, 0.28)" />

              {/* Warm flame halo projected onto top frosting while lit */}
              {!isOut && (
                <ellipse cx={c.x} cy={c.y} rx="18" ry="8" fill="url(#candle-halo)" />
              )}

              {/* Wax Collar Embedded in Icing */}
              <ellipse cx={c.x} cy={c.y} rx="5.8" ry="2.6" fill="#FFFDF9" />

              {/* 3D Cylindrical Candle Body */}
              <rect
                x={c.x - 4.6}
                y={topY}
                width="9.2"
                height={c.height}
                rx="3"
                fill={c.stripeA}
              />
              {/* Diagonal Candy Stripes + Specular Highlight */}
              <rect
                x={c.x - 4.6}
                y={topY + 8}
                width="9.2"
                height="5"
                fill={c.stripeB}
                opacity="0.9"
              />
              <rect
                x={c.x - 4.6}
                y={topY + 22}
                width="9.2"
                height="5"
                fill={c.stripeB}
                opacity="0.9"
              />
              <rect
                x={c.x - 3}
                y={topY + 2}
                width="2.2"
                height={c.height - 4}
                rx="1"
                fill="#FFFFFF"
                opacity="0.45"
              />
              {/* Candle Top Rim */}
              <ellipse cx={c.x} cy={topY + 1} rx="4.6" ry="1.8" fill="#FFFDFB" />
              {/* Wick */}
              <line x1={c.x} y1={topY + 1} x2={c.x} y2={topY - 5} stroke="#4A353B" strokeWidth="1.5" strokeLinecap="round" />

              {/* Interactive Flame (Animated via CSS transform/opacity) */}
              {!isOut && (
                <g
                  style={{ transformOrigin: `${c.x}px ${topY - 5}px` }}
                  className="animate-flame"
                >
                  <circle cx={c.x} cy={topY - 13} r="12" fill="rgba(253, 224, 71, 0.25)" />
                  <path
                    d={`M ${c.x} ${topY - 25} C ${c.x + 7} ${topY - 15}, ${c.x + 5} ${topY - 5}, ${c.x} ${topY - 5} C ${c.x - 5} ${topY - 5}, ${c.x - 7} ${topY - 15}, ${c.x} ${topY - 25} Z`}
                    fill="#F59E0B"
                  />
                  <path
                    d={`M ${c.x} ${topY - 20} C ${c.x + 3.6} ${topY - 13}, ${c.x + 2.6} ${topY - 6}, ${c.x} ${topY - 6} C ${c.x - 2.6} ${topY - 6}, ${c.x - 3.6} ${topY - 13}, ${c.x} ${topY - 20} Z`}
                    fill="#FEF08A"
                  />
                </g>
              )}

              {/* Rising Smoke Wisp on Blow-Out */}
              {isOut && showSmoke && (
                <path
                  d={`M ${c.x} ${topY - 6} Q ${c.x - 6} ${topY - 18}, ${c.x + 4} ${topY - 30} T ${c.x - 2} ${topY - 48}`}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  className="animate-smoke-rise"
                />
              )}

              {/* Generous Invisible 44px+ Touch Target Around Each Candle */}
              <rect
                x={c.x - 16}
                y={topY - 34}
                width="32"
                height={c.height + 42}
                fill="transparent"
              />
            </g>
          );
        })}

        {/* 3D Silver Cake Knife Connected Directly to Cake Top When All Candles Are Out */}
        {allCandlesOut && !cakeCut && (
          <g
            transform={`translate(${knifeX}, ${knifeY}) rotate(-22)`}
            className="pointer-events-none"
          >
            {/* Dashed Slice Guide on Cake */}
            <line
              x1="-35"
              y1="0"
              x2="25"
              y2="0"
              stroke="#F59E0B"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.7"
            />
            {/* Blade */}
            <path d="M-76,-4 L8,-4 L12,4 L-70,6 C-78,6 -82,1 -76,-4 Z" fill="url(#knife-blade)" stroke="#94A3B8" strokeWidth="0.8" />
            {/* Collar */}
            <rect x="8" y="-5" width="7" height="11" rx="2" fill="#FDE68A" />
            {/* Pearl Ivory Handle */}
            <rect x="15" y="-6" width="52" height="13" rx="6.5" fill="#7C526B" />
            <rect x="20" y="-3.5" width="40" height="3" rx="1.5" fill="#FFFFFF" opacity="0.25" />
          </g>
        )}
      </svg>

      {/* Candle Legend Tags Below Cake */}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-[#6C4B60]">
        {candleLabels.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => handleCandleTap(idx)}
            className={`min-h-[32px] rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
              candlesExtinguished[idx]
                ? 'bg-emerald-50 text-emerald-700 line-through opacity-75'
                : 'bg-white/85 text-[#5C3A50] hover:bg-pink-50 hover:-translate-y-0.5 shadow-2xs'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Connected Draggable Knife Gesture Overlay Across Cake */}
      {allCandlesOut && !cakeCut && (
        <div
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            draggingKnifeRef.current = true;
            soundEffects.unlock();
            updateKnifeDrag(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingKnifeRef.current) updateKnifeDrag(e.clientX);
          }}
          onPointerUp={() => {
            draggingKnifeRef.current = false;
          }}
          onPointerCancel={() => {
            draggingKnifeRef.current = false;
          }}
          style={{ touchAction: 'none' }}
          className="mt-3 btn-shimmer animate-pop-in flex min-h-[52px] items-center justify-center rounded-2xl border border-dashed border-[#D982A6] bg-white/90 px-4 py-3 text-center text-xs font-semibold text-[#5C334B] shadow-md ring-2 ring-pink-200/60 cursor-grab active:cursor-grabbing"
        >
          <span>← Slide your finger across here to glide the knife through the cake</span>
        </div>
      )}
    </div>
  );
}
