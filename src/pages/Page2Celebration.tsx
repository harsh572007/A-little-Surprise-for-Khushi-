import React, { useRef, useState } from 'react';
import { Check, Hand, PartyPopper, Sparkles, Wand2 } from 'lucide-react';
import { soundEffects } from '../audio/soundEffects';
import { BirthdayCake3D } from '../components/cake/BirthdayCake3D';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { KeepsakeMediaFrame, KeepsakeVideoFrame } from '../components/shared/KeepsakeMediaFrame';
import { ScratchRevealCanvas } from '../components/shared/ScratchRevealCanvas';
import { BIRTHDAY_CONTENT } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';

export function Page2Celebration() {
  const { progress, updateMilestones, advanceFromPage, isPageReadyToAdvance } = useExperience();
  const {
    triggerBurst,
    confettiRainActive,
    startConfettiRain,
    stopConfettiRain,
  } = useCelebration();
  const m = progress.milestones;

  const allCandlesOut = m.candlesExtinguished.every(Boolean);
  const readyToAdvance = isPageReadyToAdvance(2);

  const wishBtnRef = useRef<HTMLButtonElement | null>(null);
  const highFiveCardRef = useRef<HTMLDivElement | null>(null);
  const [highFiveBurst, setHighFiveBurst] = useState(false);
  const [cakeFlash, setCakeFlash] = useState(false);

  const extinguishCandle = (idx: number) => {
    if (m.candlesExtinguished[idx]) return;
    soundEffects.playCandleBlow();
    const nextCandles = [...m.candlesExtinguished];
    nextCandles[idx] = true;
    const isFinalCandle = nextCandles.every(Boolean);

    if (isFinalCandle) {
      setCakeFlash(true);
      soundEffects.playSparkle();
      triggerBurst({
        kind: 'stars',
        originX: 0.5,
        originY: 0.48,
        count: 40,
        emojis: ['🎂', '✨', '🌟', '🎉'],
        colors: ['#FDE68A', '#F9A8D4', '#FFF8E1', '#C4B5FD'],
      });
      startConfettiRain();
      window.setTimeout(() => setCakeFlash(false), 1100);
    }

    updateMilestones((prev) => {
      const updated = [...prev.candlesExtinguished];
      updated[idx] = true;
      return { ...prev, candlesExtinguished: updated };
    });
  };

  const handleCutCake = () => {
    if (m.cakeCut) return;
    soundEffects.playCakeSlice();
    triggerBurst({
      kind: 'confetti',
      originX: 0.5,
      originY: 0.58,
      count: 64,
      colors: ['#F48FB1', '#FDE68A', '#CE93D8', '#FFFFFF'],
    });
    startConfettiRain();
    updateMilestones((prev) => ({ ...prev, cakeCut: true }));
  };

  const handleMakeWish = () => {
    if (m.wishMade) return;
    soundEffects.playCelebration();
    wishBtnRef.current?.animate?.(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.14)' },
        { transform: 'scale(1)' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
    triggerBurst({
      kind: 'stars',
      originX: 0.5,
      originY: 0.65,
      count: 55,
      emojis: ['🌟', '🎂', '🥳', '✨', '💖'],
      colors: ['#FDE68A', '#F9A8D4', '#C4B5FD', '#FFFFFF'],
    });
    startConfettiRain();
    updateMilestones((prev) => ({ ...prev, wishMade: true }));
  };

  const handleVirtualHighFive = () => {
    soundEffects.playPop();
    setHighFiveBurst(true);
    highFiveCardRef.current?.animate?.(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.06) rotate(-2deg)' },
        { transform: 'scale(0.98) rotate(1.5deg)' },
        { transform: 'scale(1)' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    );
    triggerBurst({
      kind: 'emojis',
      originX: 0.65,
      originY: 0.65,
      count: 20,
      emojis: ['🙌', '✋', '🔥', '🎉', '✨', '🥳'],
    });
    updateMilestones((prev) => ({ ...prev, highFiveCount: prev.highFiveCount + 1 }));
    window.setTimeout(() => setHighFiveBurst(false), 950);
  };

  return (
    <section className="mx-auto max-w-5xl space-y-10 px-4 py-6 sm:px-6 sm:py-10">
      {/* Header & Milestone Progress */}
      <div className="text-center animate-pop-in">
        <div className="mb-1 text-xl" aria-hidden="true">
          🎂 ✨ 🎉
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#3C2235] sm:text-4xl">
          {BIRTHDAY_CONTENT.celebration.heading}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#6B4E62]">
          Complete each birthday ritual below—reveal your surprise scratch card, blow out every candle
          planted on the cake one by one, slice the cake, and make your birthday wish.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium text-[#75536A]">
          <span className={m.birthdayPhotoScratched ? 'text-emerald-700 font-semibold' : ''}>
            {m.birthdayPhotoScratched ? '✓ ' : '1. '}Scratch Card
          </span>
          <span aria-hidden="true">·</span>
          <span className={allCandlesOut ? 'text-emerald-700 font-semibold' : ''}>
            {allCandlesOut ? '✓ ' : '2. '}Candles ({m.candlesExtinguished.filter(Boolean).length}/
            {m.candlesExtinguished.length})
          </span>
          <span aria-hidden="true">·</span>
          <span className={m.cakeCut ? 'text-emerald-700 font-semibold' : ''}>
            {m.cakeCut ? '✓ ' : '3. '}Cut Cake
          </span>
          <span aria-hidden="true">·</span>
          <span className={m.wishMade ? 'text-emerald-700 font-semibold' : ''}>
            {m.wishMade ? '✓ ' : '4. '}Make a Wish
          </span>
        </div>
      </div>

      {/* Section 1: Designated Scratch-Off Media Reveal */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5 animate-pop-in">
          <div className="mx-auto w-full max-w-[300px] sm:max-w-[320px] rounded-3xl border border-[#F0D6E0] bg-white/90 p-3 shadow-md transition-shadow hover:shadow-lg">
            <ScratchRevealCanvas
              aspectClassName="aspect-[9/16]"
              isRevealed={m.birthdayPhotoScratched}
              onReveal={() =>
                updateMilestones((prev) => ({ ...prev, birthdayPhotoScratched: true }))
              }
              hideUnderlayUntilRevealed
              coverLabel="Scratch Card · Reveal Surprise"
              coverSubLabel="Drag your finger across the shimmer"
              coverTint="#F4C7D7"
              burstEmojis={['🎂', '✨', '💖', '🎉']}
            >
              <KeepsakeMediaFrame asset={BIRTHDAY_CONTENT.celebration.scratchPhoto} />
            </ScratchRevealCanvas>
          </div>
        </div>

        {/* Floating Birthday Wishes Alongside */}
        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-display text-xl font-semibold text-[#472A3E]">
            Floating Birthday Wishes ✨
          </h2>
          {BIRTHDAY_CONTENT.celebration.floatingWishes.map((wish, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                soundEffects.playPop();
                e.currentTarget.animate?.(
                  [
                    { transform: 'scale(1)' },
                    { transform: 'scale(1.04)' },
                    { transform: 'scale(1)' },
                  ],
                  { duration: 280, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
                );
                const rect = e.currentTarget.getBoundingClientRect();
                triggerBurst({
                  kind: 'sparkles',
                  originX: (rect.left + rect.width / 2) / window.innerWidth,
                  originY: (rect.top + rect.height / 2) / window.innerHeight,
                  count: 10,
                  compact: true,
                  emojis: ['✨', '💖', '🌸', '🎂'],
                  colors: ['#F48FB1', '#FDE68A', '#C4B5FD'],
                });
              }}
              className="flex w-full items-start gap-2.5 rounded-2xl border border-[#F2DCE4] bg-white/95 p-3.5 text-left text-sm leading-relaxed text-[#593D50] shadow-xs transition-transform hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] cursor-pointer"
            >
              <span aria-hidden="true" className="mt-0.5 text-amber-400">
                ✦
              </span>
              <span>{wish}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section 2: Unified Integrated 3D Birthday Cake & Individual Candles */}
      <div className="rounded-3xl border border-[#EED3DF] bg-white/90 p-5 shadow-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-left sm:text-center sm:flex-1">
            <h2 className="font-display text-2xl font-semibold text-[#3C2235]">
              Your 3D Birthday Cake 🎂
            </h2>
            <p className="mt-1 text-xs text-[#6E5064]">
              {!allCandlesOut
                ? 'Tap each candle planted in the frosting to blow it out one by one!'
                : !m.cakeCut
                  ? 'All candles are out! Slide the silver knife across the cake below to slice a piece.'
                  : !m.wishMade
                    ? 'A fresh birthday slice! Tap "Make a Wish" below to seal your wish.'
                    : 'Celebration complete! Confetti shower is pouring for you! 🎉'}
            </p>
          </div>
          {(allCandlesOut || confettiRainActive) && (
            <button
              type="button"
              onClick={confettiRainActive ? stopConfettiRain : startConfettiRain}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#EED3DF] bg-[#FFF5F9] px-3 py-1 text-[11px] font-semibold text-[#8E3B63] hover:bg-[#FDE8F1] cursor-pointer"
            >
              <PartyPopper className="h-3.5 w-3.5" />
              <span>{confettiRainActive ? 'Pause Confetti Rain' : 'Start Confetti Shower 🎉'}</span>
            </button>
          )}
        </div>

        <div
          className={`relative mt-5 overflow-hidden rounded-3xl bg-gradient-to-b from-[#FFF9F4] to-[#F9ECE3] p-4 shadow-inner transition-all duration-700 ${
            cakeFlash ? 'ring-4 ring-amber-200/80 shadow-[0_0_48px_rgba(253,230,138,0.45)]' : ''
          }`}
        >
          <BirthdayCake3D
            candleLabels={BIRTHDAY_CONTENT.celebration.candleLabels}
            candlesExtinguished={m.candlesExtinguished}
            onExtinguishCandle={extinguishCandle}
            allCandlesOut={allCandlesOut}
            cakeCut={m.cakeCut}
            onCutCake={handleCutCake}
          />
        </div>

        {m.cakeCut && (
          <div className="mt-6 flex flex-col items-center text-center animate-pop-in">
            <button
              ref={wishBtnRef}
              type="button"
              onClick={handleMakeWish}
              className={`btn-shimmer inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl px-6 py-3 text-sm font-semibold shadow-md transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer ${
                m.wishMade
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gradient-to-r from-[#D96B99] to-[#9D78C9] text-white hover:opacity-95'
              }`}
            >
              {m.wishMade ? <Check className="h-5 w-5" /> : <Wand2 className="h-5 w-5" />}
              <span>{m.wishMade ? 'Wish Made! ✨' : 'Make a Wish 🌟'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Contextual Media & Virtual High-Five Station (Moved Hug to Finale!) */}
      <div className="grid gap-6 md:grid-cols-2 md:items-stretch">
        <div className="flex flex-col items-center justify-between rounded-2xl border border-[#F0D7E2] bg-white/90 p-4 shadow-sm">
          <div className="h-[430px] sm:h-[470px] w-full overflow-hidden rounded-xl">
            <KeepsakeVideoFrame asset={BIRTHDAY_CONTENT.celebration.celebrationVideo} />
          </div>
          <p className="mt-2.5 text-center font-display text-sm font-semibold text-[#3C2235]">
            {BIRTHDAY_CONTENT.celebration.celebrationVideo.caption} ✨
          </p>
        </div>

        <div
          ref={highFiveCardRef}
          className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#F0D7E2] bg-white/90 p-6 text-center shadow-sm"
        >
          {highFiveBurst && (
            <div key={m.highFiveCount} aria-hidden="true" className="pointer-events-none absolute top-10 flex gap-3 text-xl">
              <span className="animate-heart-cascade">🙌</span>
              <span style={{ animationDelay: '0.1s' }} className="animate-heart-cascade">
                🔥
              </span>
              <span style={{ animationDelay: '0.2s' }} className="animate-heart-cascade">
                ✨
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleVirtualHighFive}
            aria-label="Send a Virtual High-Five"
            className={`relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#FDE68A] via-[#F9A8D4] to-[#C4B5FD] text-5xl shadow-lg ring-4 ring-amber-100 transition-transform hover:scale-108 active:scale-90 cursor-pointer ${
              highFiveBurst ? 'scale-115' : 'animate-halo-pulse'
            }`}
          >
            🙌
          </button>

          <h3 className="mt-4 font-display text-lg font-semibold text-[#3C2235]">
            {BIRTHDAY_CONTENT.celebration.virtualHighFive.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#6E5064]">
            {BIRTHDAY_CONTENT.celebration.virtualHighFive.subtitle}
          </p>

          <div className="mt-3 text-sm font-bold text-[#993D66] tabular-nums">
            High-Fives Exchanged: {m.highFiveCount} ✋✨
          </div>

          <button
            type="button"
            onClick={handleVirtualHighFive}
            className="btn-shimmer mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FCE7F0] px-4 py-2 text-xs font-semibold text-[#993D66] transition-transform hover:scale-[1.03] hover:bg-[#F9D6E6] active:scale-95 cursor-pointer"
          >
            <Hand className="h-4 w-4 text-rose-500" />
            <span>
              {m.highFiveCount > 0
                ? BIRTHDAY_CONTENT.celebration.virtualHighFive.againText
                : BIRTHDAY_CONTENT.celebration.virtualHighFive.buttonText}
            </span>
          </button>
        </div>
      </div>

      {/* Unique Progression Mechanism: Glowing Cake-Topper Portal */}
      <div className="flex flex-col items-center pt-2 text-center">
        <button
          type="button"
          disabled={!readyToAdvance}
          onClick={() => advanceFromPage(2)}
          className={`inline-flex min-h-[54px] items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold transition-transform ${
            readyToAdvance
              ? 'btn-shimmer bg-[#3C2235] text-amber-100 shadow-[0_12px_30px_rgba(60,34,53,0.28)] hover:scale-[1.03] active:scale-95 cursor-pointer'
              : 'bg-[#EDE3E8] text-[#8E7784] cursor-not-allowed'
          }`}
        >
          <Sparkles className={`h-4 w-4 text-amber-300 ${readyToAdvance ? 'animate-soft-glow' : ''}`} />
          <span>
            {readyToAdvance
              ? 'Tap the Golden Cake Topper · Enter Memories 🌸'
              : 'Complete the 4 Birthday Rituals Above to Unlock Next Chapter'}
          </span>
        </button>
      </div>
    </section>
  );
}
