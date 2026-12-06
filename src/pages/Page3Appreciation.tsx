import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Bookmark, Cloud, Flower2, RotateCw, Sparkles } from 'lucide-react';
import { soundEffects } from '../audio/soundEffects';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { isVideoMedia, KeepsakeMediaFrame } from '../components/shared/KeepsakeMediaFrame';
import { BIRTHDAY_CONTENT } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';

export function Page3Appreciation() {
  const { progress, updateMilestones, advanceFromPage, isPageReadyToAdvance } = useExperience();
  const { triggerBurst } = useCelebration();

  const exploredIds = progress.milestones.appreciatedIds;
  const feetTouched = progress.milestones.feetTouched;

  // All 3 message-card styles flip in 3D on tap (start unflipped so Khushi gets the flip reveal!)
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);

  // Pull-down silk bookmark progression state
  const [pullOffset, setPullOffset] = useState(0);
  const bookmarkDraggingRef = useRef(false);
  const startYRef = useRef(0);

  const readyToAdvance = isPageReadyToAdvance(3);

  const toggleCardFlip = (id: string, e?: React.MouseEvent<HTMLElement>) => {
    const opening = !flippedCardIds.includes(id);
    soundEffects.playPop();
    setFlippedCardIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

    if (opening && e && typeof window !== 'undefined') {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerBurst({
        kind: 'sparkles',
        originX: (rect.left + rect.width / 2) / window.innerWidth,
        originY: (rect.top + rect.height / 2) / window.innerHeight,
        count: 14,
        compact: true,
        emojis: ['🌸', '💛', '✨', '💖'],
        colors: ['#F48FB1', '#FDE68A', '#C4B5FD'],
      });
    }

    updateMilestones((prev) => ({
      ...prev,
      appreciatedIds: prev.appreciatedIds.includes(id)
        ? prev.appreciatedIds
        : [...prev.appreciatedIds, id],
    }));
  };

  const handleFeetTouching = () => {
    soundEffects.playSparkle();
    triggerBurst({
      kind: 'petals',
      originX: 0.5,
      originY: 0.7,
      count: 48,
      emojis: ['🙇🏻', '🛐', '🪔', '🌼', '✨'],
      colors: ['#F59E0B', '#FBBF24', '#F472B6', '#FDE68A'],
    });
    updateMilestones((prev) => ({
      ...prev,
      feetTouched: true,
      feetTouchedCount: prev.feetTouchedCount + 1,
    }));
  };

  const handleBookmarkDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!readyToAdvance) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    bookmarkDraggingRef.current = true;
    startYRef.current = e.clientY;
  };

  const handleBookmarkMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!bookmarkDraggingRef.current || !readyToAdvance) return;
    const delta = Math.max(0, Math.min(72, e.clientY - startYRef.current));
    setPullOffset(delta);
    if (delta >= 54) {
      bookmarkDraggingRef.current = false;
      soundEffects.playEnvelopeOpen();
      advanceFromPage(3);
    }
  };

  const handleBookmarkUp = () => {
    bookmarkDraggingRef.current = false;
    setPullOffset(0);
  };

  return (
    <section className="mx-auto max-w-5xl space-y-10 px-4 py-6 sm:px-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className="text-center"
      >
        <div className="mb-1 text-xl" aria-hidden="true">
          🌸 🦋 💛
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#3C2C24] sm:text-4xl">
          {BIRTHDAY_CONTENT.appreciation.heading}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#6E594D]">
          {BIRTHDAY_CONTENT.appreciation.intro}
        </p>
        <p className="mt-2 text-xs font-medium text-[#8C6A56] tabular-nums">
          {exploredIds.length} of {BIRTHDAY_CONTENT.appreciation.items.length} flipped open (open at
          least 3 to unlock the silk bookmark)
        </p>
      </motion.div>

      {/* Mixed Tactile 3D-Flipping Appreciation Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {BIRTHDAY_CONTENT.appreciation.items.map((item, idx) => {
          const flipped = flippedCardIds.includes(item.id);

          if (item.kind === 'flower-card') {
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => toggleCardFlip(item.id, e)}
                className="group h-[390px] sm:h-[420px] w-full text-left perspective-1200 transition-transform hover:-translate-y-1 active:scale-[0.97] cursor-pointer"
              >
                <div
                  style={{
                    transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    transition: 'transform 680ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  }}
                  className="relative h-full w-full preserve-3d"
                >
                  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-[#E7D8C9] bg-gradient-to-br from-[#FFFDF9] to-[#F5EAE0] p-6 text-center shadow-[0_10px_24px_rgba(92,62,42,0.08)] transition-shadow group-hover:shadow-lg backface-hidden">
                    <div className="mb-3 flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-[#F2DFD3] text-[#9F684D] shadow-inner transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                      <Flower2 className="h-6 w-6" />
                    </div>
                    <h3
                      className={`font-display font-semibold text-[#3D2C23] ${
                        item.title.length > 60 ? 'text-sm sm:text-base leading-snug' : 'text-lg'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <span className="mt-2 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#9A715B]">
                      <RotateCw className="h-3 w-3" />
                      <span>Tap to flip pressed-flower card 🌸</span>
                    </span>
                  </div>

                  <div className="absolute inset-0 flex flex-col justify-between gap-2 overflow-y-auto rounded-3xl border border-[#DEC9B5] bg-white p-6 shadow-md backface-hidden rotate-y-180">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`font-display font-semibold text-[#3D2C23] ${
                          item.title.length > 60 ? 'text-sm leading-snug' : 'text-lg'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <span aria-hidden="true">🌸</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#5E4B41]">{item.message}</p>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#9F684D]">
                      <RotateCw className="h-3 w-3" />
                      <span>Pressed Flower #{idx + 1} · Tap to flip back</span>
                    </span>
                  </div>
                </div>
              </button>
            );
          }

          if (item.kind === 'cloud-note') {
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => toggleCardFlip(item.id, e)}
                className="group h-[390px] sm:h-[420px] w-full text-left perspective-1200 transition-transform hover:-translate-y-1 active:scale-[0.97] cursor-pointer"
              >
                <div
                  style={{
                    transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    transition: 'transform 680ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  }}
                  className="relative h-full w-full preserve-3d"
                >
                  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[36px] border border-[#E6DCD3] bg-gradient-to-b from-white to-[#F7F1EB] p-6 text-center shadow-[0_10px_24px_rgba(92,62,42,0.08)] transition-shadow group-hover:shadow-lg backface-hidden">
                    <div className="mb-3 flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-[#EFE5DC] text-[#8E624C] animate-float-drift">
                      <Cloud className="h-6 w-6" />
                    </div>
                    <h3
                      className={`font-display font-semibold text-[#3D2C23] ${
                        item.title.length > 60 ? 'text-sm sm:text-base leading-snug' : 'text-lg'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <span className="mt-2 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#9A715B]">
                      <RotateCw className="h-3 w-3" />
                      <span>Tap cloud to flip open ☁️✨</span>
                    </span>
                  </div>

                  <div className="absolute inset-0 flex flex-col justify-between gap-2 overflow-y-auto rounded-[36px] border border-[#DEC9B5] bg-gradient-to-b from-[#FFFDF9] to-[#FBF5EE] p-6 shadow-md backface-hidden rotate-y-180">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`font-display font-semibold text-[#3D2C23] ${
                          item.title.length > 60 ? 'text-sm leading-snug' : 'text-lg'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <span aria-hidden="true">☁️💛</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#5E4B41]">{item.message}</p>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#9F684D]">
                      <RotateCw className="h-3 w-3" />
                      <span>Cloud Note · Tap to flip back</span>
                    </span>
                  </div>
                </div>
              </button>
            );
          }

          const hasVideo = Boolean(item.media && isVideoMedia(item.media));

          if (hasVideo) {
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={(e) => toggleCardFlip(item.id, e)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCardFlip(item.id);
                  }
                }}
                className="group h-[390px] sm:h-[420px] w-full text-left cursor-pointer"
              >
                {!flipped ? (
                  <div className="relative flex h-full w-full flex-col justify-between rounded-2xl border border-[#E8DDD1] bg-white p-3.5 pb-4 shadow-[0_12px_28px_rgba(82,58,42,0.12)]">
                    <div
                      aria-hidden="true"
                      className="absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-xs bg-[#E8C8B4]/85 shadow-2xs"
                    />
                    <div className="flex-1 min-h-0 w-full overflow-hidden rounded-xl">
                      {item.media && <KeepsakeMediaFrame asset={item.media} />}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between px-1">
                      <h3 className="font-display text-sm font-semibold text-[#3D2C23] truncate">
                        {item.title}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#9A715B]">
                        <RotateCw className="h-3 w-3" />
                        <span>Flip</span>
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="stationery-lined flex h-full w-full flex-col justify-between rounded-2xl border border-[#DEC9B5] bg-[#FFFDF9] p-6 shadow-md animate-pop-in">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-semibold text-[#3D2C23]">
                        {item.title}
                      </h3>
                      <span aria-hidden="true">📸💖</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#5E4B41]">{item.message}</p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9F684D]">
                      <RotateCw className="h-3 w-3" />
                      <span>Tap to flip back</span>
                    </span>
                  </div>
                )}
              </div>
            );
          }

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={(e) => toggleCardFlip(item.id, e)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleCardFlip(item.id);
                }
              }}
              className={`group h-[390px] sm:h-[420px] w-full text-left perspective-1200 transition-transform hover:-translate-y-1 hover:rotate-0 cursor-pointer ${
                idx % 2 === 0 ? '-rotate-1.5' : 'rotate-1.5'
              }`}
            >
              <div
                style={{
                  transform: flipped ? 'rotateY(180deg)' : undefined,
                  transition: 'transform 680ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
                className="relative h-full w-full preserve-3d"
              >
                <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#E8DDD1] bg-white p-3.5 pb-4 shadow-[0_12px_28px_rgba(82,58,42,0.12)] backface-hidden">
                  <div
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-xs bg-[#E8C8B4]/85 shadow-2xs"
                  />
                  <div
                    className={`flex-1 min-h-0 w-full overflow-hidden rounded-xl transition-opacity duration-200 ${
                      flipped ? 'pointer-events-none opacity-0' : 'opacity-100'
                    }`}
                  >
                    {item.media && <KeepsakeMediaFrame asset={item.media} />}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between px-1">
                    <h3 className="font-display text-sm font-semibold text-[#3D2C23] truncate">
                      {item.title}
                    </h3>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#9A715B]">
                      <RotateCw className="h-3 w-3" />
                      <span>Flip</span>
                    </span>
                  </div>
                </div>

                <div className="stationery-lined absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#DEC9B5] bg-[#FFFDF9] p-6 shadow-md backface-hidden rotate-y-180">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-[#3D2C23]">
                      {item.title}
                    </h3>
                    <span aria-hidden="true">📸💖</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#5E4B41]">{item.message}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9F684D]">
                    <RotateCw className="h-3 w-3" />
                    <span>Tap to flip back</span>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Respectful Traditional Feet-Touching Gesture FROM HARSH TO KHUSHI */}
      <div
        className="relative overflow-hidden rounded-3xl border-2 border-[#E6CAAF] bg-gradient-to-br from-[#FFF9F2] via-[#FAF1E6] to-[#F3E4D3] p-6 sm:p-8 shadow-md"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-4 h-24 w-24 -translate-x-1/2 rounded-full bg-amber-300/20 animate-halo-pulse"
        />
        <div className="relative mx-auto max-w-2xl text-center">
          <div className="mb-1 flex items-center justify-center gap-2 text-2xl">
            <span className="animate-float-slow inline-block">🙇🏻</span>
            {/* Traditional Diya Lamp SVG */}
            <svg viewBox="0 0 64 56" className="h-12 w-12" aria-hidden="true">
              <g className="animate-flame" style={{ transformOrigin: '32px 24px' }}>
                <path d="M32 6 C37 15, 36 23, 32 23 C28 23, 27 15, 32 6 Z" fill="#F59E0B" />
                <path d="M32 11 C34.5 16, 34 21, 32 21 C30 21, 29.5 16, 32 11 Z" fill="#FEF08A" />
              </g>
              <path d="M12 28 Q32 48 52 28 Q32 34 12 28 Z" fill="#B46A42" />
              <ellipse cx="32" cy="28" rx="18" ry="4" fill="#D98B5F" />
            </svg>
            <span className="animate-float-bob inline-block">🛐</span>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#473022]">
            {BIRTHDAY_CONTENT.appreciation.feetTouchingGesture.title}
          </h2>
          <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-[#5B3D2C]">
            {BIRTHDAY_CONTENT.appreciation.feetTouchingGesture.line}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#7A5946]">
            {BIRTHDAY_CONTENT.appreciation.feetTouchingGesture.subLine}
          </p>

          <button
            type="button"
            onClick={handleFeetTouching}
            className="btn-shimmer mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#8F5F43] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.03] hover:bg-[#7A4F36] active:scale-95 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-200 animate-soft-glow" />
            <span>
              {feetTouched
                ? BIRTHDAY_CONTENT.appreciation.feetTouchingGesture.buttonDone
                : BIRTHDAY_CONTENT.appreciation.feetTouchingGesture.buttonInitial}
            </span>
          </button>

          {feetTouched && (
            <div className="mt-3 space-y-1 animate-pop-in">
              <p className="text-xs font-semibold text-[#7D5037]">
                {BIRTHDAY_CONTENT.appreciation.feetTouchingGesture.responseLine}
              </p>
              <p className="text-[11px] font-medium text-[#9A6A4E] tabular-nums">
                Aashirwad &amp; warmth shared: {progress.milestones.feetTouchedCount} 🙇🏻🛐✨
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Unique Progression Mechanism: Pull-Down Woven Silk Bookmark Tassel */}
      <div className="flex flex-col items-center pt-2 text-center">
        <div
          onPointerDown={handleBookmarkDown}
          onPointerMove={handleBookmarkMove}
          onPointerUp={handleBookmarkUp}
          onPointerCancel={handleBookmarkUp}
          style={{
            touchAction: readyToAdvance ? 'none' : 'auto',
            transform: `translateY(${pullOffset}px)`,
            transition: bookmarkDraggingRef.current ? 'none' : 'transform 260ms ease',
          }}
          className={`flex flex-col items-center select-none ${
            readyToAdvance ? 'cursor-grab active:cursor-grabbing' : 'opacity-65'
          }`}
        >
          <div
            className={`relative flex min-h-[58px] items-center gap-2 rounded-b-2xl rounded-t-lg px-6 py-3 text-sm font-semibold shadow-md ${
              readyToAdvance
                ? 'btn-shimmer bg-gradient-to-b from-[#A87255] to-[#845037] text-amber-50'
                : 'bg-[#E5D7CA] text-[#7D685A]'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            <span>
              {readyToAdvance
                ? 'Pull Silk Bookmark Down to Open Letters ↓'
                : `Flip ${Math.max(0, 3 - exploredIds.length)} More Card(s) Above to Unlock`}
            </span>
          </div>
          {/* Golden Tassel Threads */}
          <div
            className={`flex gap-1 pt-0.5 ${readyToAdvance ? 'animate-sway' : ''}`}
            aria-hidden="true"
          >
            <span className="h-4 w-1 rounded-b-full bg-amber-400/85" />
            <span className="h-5 w-1 rounded-b-full bg-amber-300/90" />
            <span className="h-4 w-1 rounded-b-full bg-amber-400/85" />
          </div>
        </div>
        {readyToAdvance && (
          <button
            type="button"
            onClick={() => advanceFromPage(3)}
            className="mt-2 text-xs font-medium text-[#7A543E] underline underline-offset-4 hover:text-[#4F3222]"
          >
            Or tap here to turn the page
          </button>
        )}
      </div>
    </section>
  );
}
