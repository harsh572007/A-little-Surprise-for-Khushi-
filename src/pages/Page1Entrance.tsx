import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Music2, Sparkles } from 'lucide-react';
import { useAudioCoordinator } from '../audio/AudioContext';
import { soundEffects } from '../audio/soundEffects';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { BIRTHDAY_CONTENT, GENERATED_ARTWORK } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';

export function Page1Entrance() {
  const { progress, updateMilestones, advanceFromPage } = useExperience();
  const { bgmEnabled, enableAndPlayBgm } = useAudioCoordinator();
  const { triggerBurst } = useCelebration();

  const ribbonTrackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const openTimerRef = useRef<number | null>(null);
  const scissorBoxRef = useRef<HTMLDivElement | null>(null);
  const giftBoxRef = useRef<HTMLButtonElement | null>(null);

  const [scissorPercent, setScissorPercent] = useState(14);
  const [doorsOpen, setDoorsOpen] = useState(progress.milestones.ribbonCut);
  const [justCut, setJustCut] = useState(false);

  const teaserOpened = progress.milestones.giftTeaserOpened || progress.milestones.ribbonCut;
  const isCut = progress.milestones.ribbonCut;

  useEffect(() => {
    if (isCut) {
      setDoorsOpen(true);
      setScissorPercent(88);
    }
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, [isCut]);

  const handleOpenGiftTeaser = () => {
    soundEffects.unlock();
    soundEffects.playSparkle();
    if (!bgmEnabled) {
      enableAndPlayBgm();
    }

    giftBoxRef.current?.animate?.(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.16) rotate(-4deg)' },
        { transform: 'scale(0.95) rotate(3deg)' },
        { transform: 'scale(1.06)' },
      ],
      { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    );

    triggerBurst({
      kind: 'confetti',
      originX: 0.5,
      originY: 0.48,
      count: 42,
    });
    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY: 0.45,
      count: 14,
      emojis: ['🎁', '🎀', '✨', '💖', '🌸', '🎉'],
    });

    window.setTimeout(() => {
      updateMilestones((prev) => ({ ...prev, giftTeaserOpened: true }));
    }, 320);
  };

  const triggerCutSequence = () => {
    if (isCut) return;
    soundEffects.playSnip();
    setJustCut(true);

    scissorBoxRef.current?.animate?.(
      [
        { transform: 'translate(-50%, -50%) scale(1)' },
        { transform: 'translate(-50%, -50%) scale(1.24) rotate(12deg)' },
        { transform: 'translate(-50%, -50%) scale(0.9)' },
      ],
      { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );

    updateMilestones((prev) => ({ ...prev, ribbonCut: true, giftTeaserOpened: true }));

    openTimerRef.current = window.setTimeout(() => {
      setDoorsOpen(true);
      soundEffects.playCelebration();
      triggerBurst({
        kind: 'confetti',
        originX: 0.5,
        originY: 0.52,
        count: 68,
      });
      triggerBurst({
        kind: 'sparkles',
        originX: 0.5,
        originY: 0.42,
        count: 34,
        colors: ['#FDE68A', '#FFF8E1', '#F48FB1'],
      });
      triggerBurst({
        kind: 'emojis',
        originX: 0.5,
        originY: 0.48,
        count: 14,
        emojis: ['🎉', '🎀', '🎂', '✨', '💖', '🌸'],
      });
    }, 280);
  };

  const updateDragPosition = (clientX: number) => {
    const track = ribbonTrackRef.current;
    if (!track || isCut) return;
    const rect = track.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(10, Math.min(90, rawPct));
    setScissorPercent(clamped);

    if (clamped >= 49) {
      draggingRef.current = false;
      setScissorPercent(86);
      triggerCutSequence();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCut) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    soundEffects.unlock();
    if (!bgmEnabled) {
      enableAndPlayBgm();
    }
    updateDragPosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || isCut) return;
    updateDragPosition(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const bladeSpread = draggingRef.current ? 10 + Math.abs(Math.sin(scissorPercent * 0.35)) * 22 : 16;

  if (!teaserOpened) {
    return (
      <section className="relative mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-3xl flex-col items-center justify-center px-4 py-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 250, damping: 20 }}
          className="w-full max-w-md rounded-[36px] border-2 border-white/95 bg-white/95 p-7 sm:p-9 shadow-[0_20px_50px_rgba(155,112,186,0.2)]"
        >
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#B36C96]">
            {BIRTHDAY_CONTENT.entrance.teaserEyebrow}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#432B5E] sm:text-4xl">
            {BIRTHDAY_CONTENT.entrance.teaserTitle}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#67527F]">
            {BIRTHDAY_CONTENT.entrance.teaserSubtitle}
          </p>

          {/* Dedicated Bouncing Gift Box + Floating Ground Shadow + Bow */}
          <div className="my-7 flex flex-col items-center justify-center">
            <button
              ref={giftBoxRef}
              type="button"
              onClick={handleOpenGiftTeaser}
              aria-label="Tap the bouncing birthday gift"
              className="group relative flex flex-col items-center justify-center cursor-pointer focus:outline-none"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 -top-2 text-xl text-amber-400 animate-soft-glow"
              >
                ✦
              </span>
              <span
                aria-hidden="true"
                style={{ animationDelay: '0.8s' }}
                className="pointer-events-none absolute -right-8 top-4 text-lg text-rose-400 animate-soft-glow"
              >
                ✧
              </span>
              <span
                aria-hidden="true"
                style={{ animationDelay: '1.4s' }}
                className="pointer-events-none absolute -right-4 -top-5 text-base text-purple-400 animate-soft-glow"
              >
                ✨
              </span>

              <div className="relative z-10 text-[86px] leading-none animate-gift-float transition-transform group-hover:scale-110">
                🎁
              </div>
              <div
                aria-hidden="true"
                className="mt-1 h-4 w-24 rounded-full bg-gradient-to-r from-transparent via-[#D88BB0]/45 to-transparent animate-gift-shadow"
              />
            </button>
            <span className="mt-2 text-xs font-medium text-[#84629B]">
              tap the tiny bouncing gift 👀
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenGiftTeaser}
            className="btn-shimmer inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D96B99] via-[#9D78C9] to-[#7CCBF0] px-8 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>{BIRTHDAY_CONTENT.entrance.teaserButton}</span>
          </button>

          <p className="mt-4 text-[11px] font-medium text-[#7F6795]">
            made with way too much effort &amp; affection — {BIRTHDAY_CONTENT.creatorName} 💖
          </p>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="relative mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-5xl flex-col items-center justify-between px-4 py-5 sm:px-6 sm:py-8">
      {/* Curved Semicircular Heading with Playful Doodles */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
        className="relative flex w-full flex-col items-center text-center"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[8%] top-4 hidden text-2xl sm:block animate-float-slow"
        >
          🎀
        </span>
        <span
          aria-hidden="true"
          style={{ animationDelay: '0.9s' }}
          className="pointer-events-none absolute right-[8%] top-4 hidden text-2xl sm:block animate-float-bob"
        >
          🎂
        </span>
        <Sparkles
          aria-hidden="true"
          className="pointer-events-none absolute left-[16%] top-12 hidden h-4 w-4 text-amber-400/80 sm:block animate-soft-glow"
        />
        <Sparkles
          aria-hidden="true"
          style={{ animationDelay: '1.1s' }}
          className="pointer-events-none absolute right-[16%] top-12 hidden h-4 w-4 text-rose-300 sm:block animate-soft-glow"
        />
        <svg
          viewBox="0 0 540 132"
          className="mt-4 w-full max-w-[460px] overflow-visible"
          aria-label={BIRTHDAY_CONTENT.entrance.archTitle}
        >
          <defs>
            <path id="khushi-arch-path" d="M 22,122 A 248,124 0 0,1 518,122" />
          </defs>
          <text
            fill="#4B3466"
            className={`font-display font-semibold tracking-wide ${
              BIRTHDAY_CONTENT.entrance.archTitle.length > 30
                ? 'text-[19px] sm:text-[21px]'
                : 'text-[30px] sm:text-[32px]'
            }`}
          >
            <textPath href="#khushi-arch-path" startOffset="50%" textAnchor="middle">
              {BIRTHDAY_CONTENT.entrance.archTitle}
            </textPath>
          </text>
        </svg>

        <p className="-mt-1 max-w-md text-sm leading-relaxed text-[#5F4B78]">
          ✨ {BIRTHDAY_CONTENT.entrance.subtitle} 🌸
        </p>

        {!bgmEnabled && (
          <button
            type="button"
            onClick={enableAndPlayBgm}
            className="btn-shimmer mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D8C5EC] bg-white/90 px-4 py-2 text-xs font-semibold text-[#5A3F7A] shadow-xs transition-transform hover:scale-[1.04] active:scale-95 cursor-pointer"
          >
            <Music2 className="h-4 w-4 text-[#9D78C9] animate-soft-glow" />
            <span>{BIRTHDAY_CONTENT.entrance.soundPrompt} 🎶</span>
          </button>
        )}
      </motion.div>

      {/* Dimensional 3D Ornate Double Door & Ribbon Threshold */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.08 }}
        className="relative my-4 w-full max-w-md sm:max-w-lg"
      >
        <div className="relative mx-auto aspect-[3/4] w-full overflow-hidden rounded-t-[165px] rounded-b-3xl border-[6px] border-[#DFCBEF] bg-[#3B2652] shadow-[0_28px_65px_rgba(74,47,108,0.28)] perspective-1200">
          <img
            src={GENERATED_ARTWORK.doorFrame}
            alt="Enchanted pastel floral birthday doorway"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div
            className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-[#321E47]/72 via-[#52366F]/28 to-transparent p-6 text-center transition-opacity duration-700 ${
              doorsOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div
              className={`rounded-3xl border border-white/50 bg-white/94 p-5 text-[#36244C] shadow-2xl ${
                doorsOpen ? 'animate-pop-in' : ''
              }`}
            >
              <div className="mb-1 flex items-center justify-center gap-1.5 text-xl">
                <span className="animate-float-slow inline-block">🎉</span>
                <Sparkles className="h-6 w-6 text-amber-500 animate-soft-glow" />
                <span className="animate-float-bob inline-block">💖</span>
              </div>
              <h2 className="font-display text-xl font-semibold">The Door Is Open!</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5F4B78]">
                Your birthday candles, surprises, letters, promises, and wishes are waiting inside.
              </p>
              <button
                type="button"
                onClick={() => advanceFromPage(1)}
                className="btn-shimmer mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#8663AD] px-5 py-3 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03] hover:bg-[#735298] active:scale-[0.98] cursor-pointer"
              >
                <span>Step Into Your Celebration</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Left 3D Door Leaf */}
          <div
            style={{
              transformOrigin: 'left center',
              transform: doorsOpen ? 'rotateY(-84deg)' : 'rotateY(0deg)',
              transition: 'transform 1150ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#BFA3D8] bg-gradient-to-br from-[#F7EFFE] via-[#E3CEF4] to-[#CBB1E4] shadow-[inset_-8px_0_18px_rgba(88,54,126,0.16)] preserve-3d"
          >
            <div className="absolute left-0 top-[24%] h-7 w-2.5 rounded-r-sm bg-gradient-to-b from-amber-200 to-amber-500 shadow-xs" />
            <div className="absolute left-0 bottom-[22%] h-7 w-2.5 rounded-r-sm bg-gradient-to-b from-amber-200 to-amber-500 shadow-xs" />

            <div className="m-3.5 flex h-[calc(100%-1.75rem)] flex-col justify-between rounded-tl-[125px] rounded-bl-xl border-2 border-white/75 bg-gradient-to-b from-white/35 to-transparent p-3 shadow-inner">
              <div className="h-[46%] rounded-tl-[98px] border-2 border-[#C8AEDF]/75 bg-gradient-to-br from-[#FBF7FF]/65 to-[#E6D5F4]/35 shadow-inner" />
              <div className="ml-auto my-2 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 via-amber-300 to-amber-500 shadow-md ring-2 ring-white/80">
                <div className="h-3.5 w-3.5 rounded-full border-2 border-amber-700/50" />
              </div>
              <div className="h-[34%] rounded-lg border-2 border-[#C8AEDF]/75 bg-gradient-to-br from-[#FBF7FF]/65 to-[#E6D5F4]/35 shadow-inner" />
            </div>
          </div>

          {/* Right 3D Door Leaf */}
          <div
            style={{
              transformOrigin: 'right center',
              transform: doorsOpen ? 'rotateY(84deg)' : 'rotateY(0deg)',
              transition: 'transform 1150ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#BFA3D8] bg-gradient-to-bl from-[#F7EFFE] via-[#E3CEF4] to-[#CBB1E4] shadow-[inset_8px_0_18px_rgba(88,54,126,0.16)] preserve-3d"
          >
            <div className="absolute right-0 top-[24%] h-7 w-2.5 rounded-l-sm bg-gradient-to-b from-amber-200 to-amber-500 shadow-xs" />
            <div className="absolute right-0 bottom-[22%] h-7 w-2.5 rounded-l-sm bg-gradient-to-b from-amber-200 to-amber-500 shadow-xs" />

            <div className="m-3.5 flex h-[calc(100%-1.75rem)] flex-col justify-between rounded-tr-[125px] rounded-br-xl border-2 border-white/75 bg-gradient-to-b from-white/35 to-transparent p-3 shadow-inner">
              <div className="h-[46%] rounded-tr-[98px] border-2 border-[#C8AEDF]/75 bg-gradient-to-bl from-[#FBF7FF]/65 to-[#E6D5F4]/35 shadow-inner" />
              <div className="mr-auto my-2 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 via-amber-300 to-amber-500 shadow-md ring-2 ring-white/80">
                <div className="h-3.5 w-3.5 rounded-full border-2 border-amber-700/50" />
              </div>
              <div className="h-[34%] rounded-lg border-2 border-[#C8AEDF]/75 bg-gradient-to-bl from-[#FBF7FF]/65 to-[#E6D5F4]/35 shadow-inner" />
            </div>
          </div>

          {!doorsOpen && (
            <div
              ref={ribbonTrackRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              className="absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 py-8 cursor-grab active:cursor-grabbing select-none"
            >
              <div
                style={{
                  transform: isCut || justCut ? 'translate(-22px, 28px) rotate(-14deg)' : 'none',
                  opacity: isCut || justCut ? 0 : 1,
                  transition: 'transform 550ms ease, opacity 450ms ease',
                }}
                className="absolute left-0 top-1/2 h-7 w-1/2 -translate-y-1/2 bg-gradient-to-b from-[#F9C6D9] via-[#E478A4] to-[#C25482] shadow-[0_6px_14px_rgba(125,41,78,0.28)]"
              />
              <div
                style={{
                  transform: isCut || justCut ? 'translate(22px, 28px) rotate(14deg)' : 'none',
                  opacity: isCut || justCut ? 0 : 1,
                  transition: 'transform 550ms ease, opacity 450ms ease',
                }}
                className="absolute right-0 top-1/2 h-7 w-1/2 -translate-y-1/2 bg-gradient-to-b from-[#F9C6D9] via-[#E478A4] to-[#C25482] shadow-[0_6px_14px_rgba(125,41,78,0.28)]"
              />

              <div
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                  isCut || justCut ? 'scale-125 opacity-0' : 'scale-100 opacity-100'
                }`}
              >
                <div className="relative flex items-center justify-center animate-halo-pulse">
                  <div className="h-9 w-9 -rotate-12 rounded-full border border-white/70 bg-gradient-to-br from-[#F7B6CF] to-[#CE5E8C] shadow-md -mr-2" />
                  <div className="z-10 flex h-8 items-center rounded-full border-2 border-white/85 bg-[#E06C9F] px-3 text-[11px] font-semibold text-white shadow-lg">
                    Cut 🎀
                  </div>
                  <div className="h-9 w-9 rotate-12 rounded-full border border-white/70 bg-gradient-to-bl from-[#F7B6CF] to-[#CE5E8C] shadow-md -ml-2" />
                </div>
              </div>

              {!isCut && (
                <div
                  ref={scissorBoxRef}
                  style={{ left: `${scissorPercent}%` }}
                  className="absolute top-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-amber-50 via-white to-amber-100 shadow-[0_10px_24px_rgba(45,25,68,0.3)] ring-4 ring-amber-200/45 transition-transform hover:scale-105">
                    <svg viewBox="0 0 64 64" className="h-11 w-11">
                      <g
                        style={{
                          transformOrigin: '34px 32px',
                          transform: `rotate(-${bladeSpread}deg)`,
                          transition: 'transform 80ms linear',
                        }}
                      >
                        <path d="M28 28 L58 22 L54 30 L28 33 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.4" />
                        <circle cx="16" cy="20" r="8" fill="none" stroke="#D97706" strokeWidth="4" />
                      </g>
                      <g
                        style={{
                          transformOrigin: '34px 32px',
                          transform: `rotate(${bladeSpread}deg)`,
                          transition: 'transform 80ms linear',
                        }}
                      >
                        <path d="M28 36 L58 42 L54 34 L28 31 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.4" />
                        <circle cx="16" cy="44" r="8" fill="none" stroke="#B45309" strokeWidth="4" />
                      </g>
                      <circle cx="34" cy="32" r="2.6" fill="#F59E0B" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mx-auto -mt-2 h-7 w-[92%] rounded-b-2xl border-t-2 border-[#EFE0CE] bg-gradient-to-b from-[#DFC3A3] via-[#CEAC87] to-[#B7916B] shadow-md" />
      </motion.div>

      <div className="text-center">
        {!isCut ? (
          <p className="text-xs font-medium text-[#6A5584]">
            ✂️ Drag the golden scissors from left to right across the ribbon to unlock the door.
          </p>
        ) : (
          <button
            type="button"
            onClick={() => advanceFromPage(1)}
            className="btn-shimmer inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#8663AD] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#735298] cursor-pointer"
          >
            <span>Continue Inside ✨</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </section>
  );
}
