import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Info, Moon, Ribbon, Send, Sparkles, Star } from 'lucide-react';
import { soundEffects } from '../audio/soundEffects';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { KeepsakeMediaFrame } from '../components/shared/KeepsakeMediaFrame';
import { ScratchRevealCanvas } from '../components/shared/ScratchRevealCanvas';
import { BIRTHDAY_CONTENT, GENERATED_ARTWORK } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';
import { sendViaWeb3FormsClient } from '../utils/web3formsClient';

interface SkyWish {
  id: string;
  wishText: string;
  starX: number;
  starY: number;
  emailDelivered: boolean;
  createdAt: string;
}

export function Page9MoonAndWishes() {
  const {
    progress,
    updateMilestones,
    advanceFromPage,
    isPageReadyToAdvance,
    recordSubmissionCount,
  } = useExperience();
  const { triggerBurst } = useCelebration();

  const surpriseAccepted = progress.milestones.moonSurpriseAccepted;
  const unwrapped = progress.milestones.moonRibbonUnwrapped;
  const moonScratched = progress.milestones.moonPhotoScratched;
  const unlockedStars = progress.milestones.constellationStarIds;

  // Dodging "No" gate state
  const [noEscaped, setNoEscaped] = useState(false);
  const [noPos, setNoPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [noDodgeCount, setNoDodgeCount] = useState(0);
  const yesBtnRef = useRef<HTMLButtonElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);

  const [wishes, setWishes] = useState<SkyWish[]>([]);
  const [wishInput, setWishInput] = useState('');
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    tone: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);
  const [storageWarning] = useState<string | null>(null);
  const [activeWhisper, setActiveWhisper] = useState<string | null>(null);
  const [sliderValue, setSliderValue] = useState(0);
  const [unwrappingAnim, setUnwrappingAnim] = useState(false);

  const readyToAdvance = isPageReadyToAdvance(9);

  const LOCAL_WISHES_KEY = 'khushi_moon_wishes_v2';
  const LEGACY_WISHES_KEY = 'khushi_moon_wishes_v1';

  const loadLocalWishes = (): SkyWish[] => {
    try {
      window.localStorage.removeItem(LEGACY_WISHES_KEY);
      const raw = window.localStorage.getItem(LOCAL_WISHES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as SkyWish[]) : [];
    } catch {
      return [];
    }
  };

  const saveLocalWishes = (items: SkyWish[]) => {
    try {
      window.localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify(items.slice(0, 60)));
    } catch {
      // Ignore storage edge cases
    }
  };

  useEffect(() => {
    let active = true;
    const localInitial = loadLocalWishes();
    if (localInitial.length > 0) {
      setWishes(localInitial);
    }

    fetch('/api/wishes')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const remote = Array.isArray(data.wishes) ? (data.wishes as SkyWish[]) : [];
        if (remote.length > 0) {
          setWishes((prev) => {
            const seen = new Set(prev.map((item) => item.id));
            const merged = [...prev, ...remote.filter((item) => !seen.has(item.id))];
            saveLocalWishes(merged);
            return merged;
          });
        }
      })
      .catch(() => {
        // Keep local wishes gracefully
      });
    return () => {
      active = false;
    };
  }, []);

  const dodgeNoButton = () => {
    if (typeof window === 'undefined') return;
    soundEffects.playPop();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const btnWidth = noBtnRef.current?.offsetWidth ?? 190;
    const btnHeight = noBtnRef.current?.offsetHeight ?? 48;
    const yesRect = yesBtnRef.current?.getBoundingClientRect();

    const marginX = 20;
    const minY = 90;
    const maxX = Math.max(marginX, vw - btnWidth - marginX);
    const maxY = Math.max(minY, vh - btnHeight - 28);

    let nextX = marginX;
    let nextY = minY;

    for (let attempt = 0; attempt < 25; attempt++) {
      const candidateX = marginX + Math.random() * (maxX - marginX);
      const candidateY = minY + Math.random() * (maxY - minY);

      if (!yesRect) {
        nextX = candidateX;
        nextY = candidateY;
        break;
      }

      const overlapsYes =
        candidateX < yesRect.right + 20 &&
        candidateX + btnWidth > yesRect.left - 20 &&
        candidateY < yesRect.bottom + 20 &&
        candidateY + btnHeight > yesRect.top - 20;

      if (!overlapsYes) {
        nextX = candidateX;
        nextY = candidateY;
        break;
      }
      nextX = candidateX;
      nextY = candidateY;
    }

    setNoEscaped(true);
    setNoPos({ x: nextX, y: nextY });
    setNoDodgeCount((c) => c + 1);
  };

  const handleAcceptMoonSurprise = () => {
    soundEffects.playCelebration();
    triggerBurst({
      kind: 'confetti',
      originX: 0.5,
      originY: 0.5,
      count: 55,
      colors: ['#FDE68A', '#E9D5FF', '#F9A8D4', '#FFF8E1'],
    });
    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY: 0.48,
      count: 16,
      emojis: ['🌙', '✨', '🤩', '💖', '⭐'],
    });
    updateMilestones((prev) => ({ ...prev, moonSurpriseAccepted: true }));
  };

  const handleUnwrapMoonRibbon = () => {
    if (unwrappingAnim || unwrapped) return;
    soundEffects.playSnip();
    setUnwrappingAnim(true);
    triggerBurst({
      kind: 'stars',
      originX: 0.5,
      originY: 0.48,
      count: 28,
      colors: ['#FDE68A', '#E9D5FF', '#FBCFE8'],
    });
    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY: 0.48,
      count: 10,
      emojis: ['🌙', '🎀', '✨', '⭐'],
    });
    window.setTimeout(() => {
      updateMilestones((prev) => ({ ...prev, moonRibbonUnwrapped: true }));
    }, 360);
  };

  const handleStarTap = (starId: string, whisper: string, xPct: number) => {
    soundEffects.playSparkle();
    setActiveWhisper(whisper);
    triggerBurst({
      kind: 'stars',
      originX: xPct / 100,
      originY: 0.48,
      count: 16,
      compact: true,
      colors: ['#FDE68A', '#FFF8E1', '#C4B5FD'],
    });
    triggerBurst({
      kind: 'emojis',
      originX: xPct / 100,
      originY: 0.48,
      count: 6,
      compact: true,
      emojis: ['⭐', '🌙', '💫', '✨'],
    });
    updateMilestones((prev) => ({
      ...prev,
      constellationStarIds: prev.constellationStarIds.includes(starId)
        ? prev.constellationStarIds
        : [...prev.constellationStarIds, starId],
    }));
  };

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishInput.trim();
    if (trimmed.length < 2 || submitting) return;

    setSubmitting(true);
    setStatusNotice(null);

    try {
      const counts = recordSubmissionCount('wishes');
      let serverWish: SkyWish | null = null;
      let emailDelivered = false;

      try {
        const response = await fetch('/api/wishes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            wishText: trimmed,
            category: 'Moon Sky Wish',
            journeyRound: counts.journeyRound,
            submissionNumber: counts.submissionNumber,
            totalSubmissions: counts.totalSubmissions,
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (data.wish) {
          serverWish = data.wish as SkyWish;
        }
        emailDelivered = Boolean(data.emailDelivered);
      } catch {
        // Fall through cleanly to local sky star + browser email delivery
      }

      if (!emailDelivered) {
        const clientEmail = await sendViaWeb3FormsClient({
          subject: 'Khushi Sent a Birthday Wish',
          fromName: "Khushi's Birthday Website",
          fields: {
            Section: 'Chapter 9 — Under the Luminous Moon',
            Question: 'Send a Wish Into Your Night Sky',
            Message: trimmed,
          },
        });
        if (clientEmail.delivered) {
          emailDelivered = true;
        }
      }

      const angle = ((wishes.length * 137.508 + Math.random() * 25) % 360) * (Math.PI / 180);
      const radius = 26 + (wishes.length % 4) * 5 + Math.random() * 6;
      const savedWish: SkyWish = serverWish
        ? { ...serverWish, emailDelivered: emailDelivered || serverWish.emailDelivered }
        : {
            id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            wishText: trimmed,
            starX: Number(Math.min(88, Math.max(12, 50 + Math.cos(angle) * radius)).toFixed(2)),
            starY: Number(Math.min(78, Math.max(14, 44 + Math.sin(angle) * radius * 0.68)).toFixed(2)),
            emailDelivered,
            createdAt: new Date().toISOString(),
          };

      setWishes((prev) => {
        const next = [savedWish, ...prev.filter((w) => w.id !== savedWish.id)];
        saveLocalWishes(next);
        return next;
      });
      setSelectedWishId(savedWish.id);
      setWishInput('');

      if (emailDelivered) {
        soundEffects.playCelebration();
        triggerBurst({
          kind: 'stars',
          originX: 0.5,
          originY: 0.65,
          count: 45,
          colors: ['#FDE68A', '#E2D9F3', '#F9A8D4'],
        });
        triggerBurst({
          kind: 'emojis',
          originX: 0.5,
          originY: 0.65,
          count: 14,
          emojis: ['🌠', '🌙', '✨', '💖', '⭐'],
        });
        setStatusNotice({
          tone: 'success',
          text: 'Your wish is glowing in the sky and has been sent privately to Harsh! 🌠✨',
        });
      } else {
        soundEffects.playSparkle();
        triggerBurst({
          kind: 'stars',
          originX: 0.5,
          originY: 0.65,
          count: 35,
          colors: ['#FDE68A', '#E2D9F3'],
        });
        triggerBurst({
          kind: 'emojis',
          originX: 0.5,
          originY: 0.65,
          count: 10,
          emojis: ['⭐', '🌙', '✨'],
        });
        setStatusNotice({
          tone: 'warning',
          text: 'Saved right here in your glowing night sky! ⭐🌙',
        });
      }
    } catch {
      setStatusNotice({
        tone: 'error',
        text: 'Network issue while sending your wish. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const quips = BIRTHDAY_CONTENT.moonAndWishes.gateNoQuips;
  const activeNoLabel =
    noDodgeCount === 0
      ? BIRTHDAY_CONTENT.moonAndWishes.gateNoLabel
      : quips[(noDodgeCount - 1) % quips.length];

  if (!surpriseAccepted) {
    return (
      <section className="relative mx-auto flex min-h-[76dvh] max-w-3xl items-center justify-center px-4 py-10 text-white">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 250, damping: 22 }}
          className="relative w-full overflow-hidden rounded-3xl border border-amber-200/25 bg-[#181B38]/92 p-7 text-center shadow-2xl sm:p-12"
        >
          <img
            src={GENERATED_ARTWORK.constellationMeadow}
            alt="Twilight stars"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />

          <div className="relative z-10 mx-auto max-w-xl">
            <div className="mb-4 flex items-center justify-center gap-3 text-2xl">
              <span className="animate-float-slow inline-block">🌙</span>
              <span className="animate-soft-glow inline-block">✨</span>
              <span className="animate-gift-float inline-block">🎁</span>
            </div>

            <h1 className="font-display text-2xl font-semibold leading-snug text-amber-50 sm:text-4xl">
              {BIRTHDAY_CONTENT.moonAndWishes.gateQuestion}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-xs sm:text-sm text-indigo-100/80">
              {BIRTHDAY_CONTENT.moonAndWishes.gateSub}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button
                ref={yesBtnRef}
                type="button"
                onClick={handleAcceptMoonSurprise}
                className="btn-shimmer inline-flex min-h-[58px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-pink-300 to-amber-200 px-8 py-3.5 text-sm sm:text-base font-bold text-[#1D1638] shadow-[0_0_28px_rgba(253,230,138,0.45)] transition-transform hover:scale-108 active:scale-95 cursor-pointer"
              >
                <span>{BIRTHDAY_CONTENT.moonAndWishes.gateYesLabel}</span>
              </button>

              <button
                ref={noBtnRef}
                type="button"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') dodgeNoButton();
                }}
                onPointerDown={(e) => {
                  if (e.pointerType !== 'mouse') {
                    e.preventDefault();
                    dodgeNoButton();
                  }
                }}
                onClick={(e) => {
                  e.preventDefault();
                  dodgeNoButton();
                }}
                style={
                  noEscaped
                    ? {
                        position: 'fixed',
                        left: `${noPos.x}px`,
                        top: `${noPos.y}px`,
                        zIndex: 60,
                        transition:
                          'left 260ms cubic-bezier(0.34, 1.56, 0.64, 1), top 260ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                      }
                    : undefined
                }
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/15 bg-slate-700/85 px-5 py-2 text-xs font-medium text-slate-200 shadow-sm hover:bg-slate-700 cursor-pointer select-none"
              >
                {activeNoLabel}
              </button>
            </div>

            {noDodgeCount > 0 && (
              <p className="mt-5 text-[11px] font-medium text-amber-200/85 animate-pop-in">
                Haha, that button won’t sit still ({noDodgeCount}{' '}
                {noDodgeCount === 1 ? 'attempt' : 'attempts'})—you know which one to tap! ✨
              </p>
            )}
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="relative mx-auto max-w-5xl space-y-10 px-4 py-6 text-white sm:px-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#181B38]/90 p-6 text-center shadow-xl"
      >
        <img
          src={GENERATED_ARTWORK.constellationMeadow}
          alt="Twilight constellation sky"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative z-10">
          <div className="mb-1 flex items-center justify-center gap-2 text-lg">
            <span className="animate-float-slow inline-block">🌙</span>
            <Moon className="h-6 w-6 text-amber-200 animate-soft-glow" />
            <span className="animate-float-bob inline-block">✨</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-amber-50 sm:text-4xl">
            {BIRTHDAY_CONTENT.moonAndWishes.heading}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-indigo-100/85">
            {BIRTHDAY_CONTENT.moonAndWishes.subtitle}
          </p>
        </div>
      </motion.div>

      {/* Luminous Moon + Constellation Sky Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 22, delay: 0.08 }}
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#13152E] via-[#1B1F43] to-[#241E49] p-5 sm:p-8 shadow-2xl"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        >
          <polyline
            fill="none"
            stroke="#FDE68A"
            strokeWidth="0.25"
            strokeDasharray="1.2 1.2"
            points="18,24 50,50 82,22 78,70 50,50 24,72"
          />
        </svg>

        {BIRTHDAY_CONTENT.moonAndWishes.constellationWhispers.map((star) => {
          const lit = unlockedStars.includes(star.id);
          return (
            <button
              key={star.id}
              type="button"
              onClick={() => handleStarTap(star.id, star.whisper, star.x)}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2 flex min-h-[44px] min-w-[44px] flex-col items-center justify-center transition-transform hover:scale-115 active:scale-95 cursor-pointer"
              aria-label={`Tap ${star.label}`}
            >
              <Star
                className={`h-6 w-6 transition-transform ${
                  lit
                    ? 'fill-amber-300 text-amber-200 scale-115'
                    : 'fill-indigo-200/40 text-indigo-100 animate-soft-glow'
                }`}
              />
              <span className="mt-0.5 text-[10px] font-medium text-amber-100/80">{star.label}</span>
            </button>
          );
        })}

        {wishes.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => {
              soundEffects.playPop();
              setSelectedWishId(w.id === selectedWishId ? null : w.id);
            }}
            style={{ left: `${w.starX}%`, top: `${w.starY}%` }}
            title={w.wishText}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-amber-300/20 text-amber-200 ring-1 ring-amber-200/50 hover:scale-120 transition-transform animate-soft-glow cursor-pointer"
          >
            <Sparkles className="h-4 w-4 fill-amber-200" />
          </button>
        ))}

        {/* Central 3D Luminous Moon -> Full 4:3 Surprise Video After Wipe */}
        <div
          className={`relative z-10 mx-auto my-8 flex w-full flex-col items-center transition-all duration-500 ${
            moonScratched ? 'max-w-[440px]' : 'max-w-[316px]'
          }`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-4 bg-amber-200/14 animate-halo-pulse ${
              moonScratched ? 'rounded-3xl' : 'rounded-full'
            }`}
          />
          <div
            className={`relative w-full overflow-hidden shadow-[0_0_72px_rgba(253,230,138,0.34)] ring-2 ring-amber-100/45 transition-all duration-500 ${
              moonScratched ? 'aspect-[4/3] rounded-3xl' : 'aspect-square rounded-full'
            }`}
          >
            {!unwrapped ? (
              <div className="relative h-full w-full overflow-hidden rounded-full">
                <img
                  src={GENERATED_ARTWORK.moonSurface}
                  alt="Luminous full moon wrapped in a ribbon"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.52] transform-gpu object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_-12px_-12px_26px_rgba(16,18,44,0.52),inset_8px_8px_20px_rgba(255,250,235,0.28)]"
                />
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div
                    style={{
                      transform: unwrappingAnim ? 'scaleX(0) rotate(-6deg)' : 'scaleX(1)',
                      opacity: unwrappingAnim ? 0 : 1,
                      transition: 'transform 360ms ease, opacity 340ms ease',
                    }}
                    className="h-7 w-full bg-gradient-to-r from-purple-300/95 via-pink-200/95 to-amber-200/95 shadow-lg"
                  />
                  <button
                    type="button"
                    onClick={handleUnwrapMoonRibbon}
                    className="btn-shimmer mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-amber-200 px-5 py-2 text-xs font-semibold text-[#1A1735] shadow-xl transition-transform hover:scale-105 hover:bg-amber-100 active:scale-95 cursor-pointer"
                  >
                    <Ribbon className="h-4 w-4" />
                    <span>Unwrap Moon Ribbon 🎀</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`relative h-full w-full overflow-hidden ${
                  moonScratched ? 'rounded-3xl' : 'rounded-full'
                }`}
              >
                <ScratchRevealCanvas
                  shape={moonScratched ? 'rect' : 'circle'}
                  aspectClassName="aspect-[4/3]"
                  isRevealed={moonScratched}
                  onReveal={() =>
                    updateMilestones((prev) => ({ ...prev, moonPhotoScratched: true }))
                  }
                  coverImageSrc={GENERATED_ARTWORK.moonSurface}
                  coverImageCrop={{ x: 0.168, y: 0.168, size: 0.664 }}
                  hideUnderlayUntilRevealed
                  revealPopClass="animate-moon-pop"
                  burstEmojis={['🌙', '✨', '⭐', '💖', '💫']}
                  coverLabel="Wipe the Moon 🌙"
                  coverSubLabel="Rub across to pop up your surprise"
                >
                  <KeepsakeMediaFrame
                    asset={BIRTHDAY_CONTENT.moonAndWishes.moonPhoto}
                    circular={!moonScratched}
                  />
                </ScratchRevealCanvas>
                {!moonScratched && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_-10px_-10px_24px_rgba(16,18,44,0.4),inset_8px_8px_18px_rgba(255,250,235,0.22)]"
                  />
                )}
              </div>
            )}
          </div>

          <p className="mt-4 text-center text-xs text-indigo-100/85">
            {!unwrapped
              ? 'Tap "Unwrap Moon Ribbon 🎀" to turn the moon into a wipe-off reveal.'
              : !moonScratched
                ? 'Wipe the moon gently to clear it away and pop up your surprise! ✨'
                : 'Moon surprise revealed! 🌙 Tap the glowing sky stars around it to read whispers.'}
          </p>
        </div>

        {(activeWhisper || selectedWishId) && (
          <div
            key={selectedWishId ?? activeWhisper}
            className="relative z-20 mx-auto mt-2 max-w-lg rounded-2xl border border-amber-200/35 bg-[#0F1126]/90 p-3.5 text-center text-xs text-amber-100 animate-pop-in"
          >
            {selectedWishId
              ? `🌟 Sky Wish: "${wishes.find((w) => w.id === selectedWishId)?.wishText ?? ''}"`
              : `✨ ${activeWhisper}`}
          </div>
        )}
      </motion.div>

      {/* Khushi's Personal Wishes Composer */}
      <div className="rounded-3xl border border-white/15 bg-white/10 p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-amber-50">
          🌠 Make Your Personal Birthday Wishes
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-indigo-100/85">
          {BIRTHDAY_CONTENT.moonAndWishes.wishPrivacyNotice}
        </p>

        <form onSubmit={handleWishSubmit} className="mt-4 space-y-3">
          <textarea
            value={wishInput}
            onChange={(e) => setWishInput(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Write a dream, wish, or something you hope to experience..."
            className="w-full rounded-2xl border border-white/20 bg-[#12142D]/85 p-4 text-sm text-white placeholder:text-indigo-200/50 focus:border-amber-200 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-indigo-200/75 tabular-nums">
              {wishInput.trim().length}/500 characters
            </span>
            <button
              type="submit"
              disabled={submitting || wishInput.trim().length < 2}
              className="btn-shimmer inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-amber-200 px-5 py-2.5 text-xs font-semibold text-[#1A1633] shadow-md transition-transform hover:scale-[1.03] hover:bg-amber-100 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Sending Wish...' : 'Send Wish to Sky & Harsh ✨'}</span>
            </button>
          </div>
        </form>

        {statusNotice && (
          <div
            className={`animate-pop-in mt-4 flex items-start gap-2 rounded-2xl border p-3.5 text-xs ${
              statusNotice.tone === 'success'
                ? 'border-emerald-300/40 bg-emerald-950/50 text-emerald-100'
                : statusNotice.tone === 'warning'
                  ? 'border-amber-300/40 bg-amber-950/50 text-amber-100'
                  : 'border-rose-300/40 bg-rose-950/50 text-rose-100'
            }`}
          >
            {statusNotice.tone === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{statusNotice.text}</span>
          </div>
        )}

        {storageWarning && (
          <p className="hidden">{storageWarning}</p>
        )}

        {wishes.length > 0 && (
          <div className="mt-6 space-y-2">
            <h3 className="text-xs font-semibold tracking-wide text-amber-100/90">
              ⭐ Wishes Floating in Your Sky ({wishes.length})
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {wishes.map((w) => (
                <div
                  key={w.id}
                  className="animate-pop-in rounded-2xl border border-amber-200/20 bg-[#12142D]/75 p-3.5 text-sm text-amber-50 transition-transform hover:-translate-y-0.5"
                >
                  <p className="leading-relaxed">“{w.wishText}”</p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-indigo-200/70">
                    <span>{new Date(w.createdAt).toLocaleDateString()}</span>
                    <span>{w.emailDelivered ? 'Sent to Harsh ✓' : 'Saved in sky'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Progression Mechanism: Moonbeam Horizon Slider */}
      <div className="mx-auto max-w-md rounded-3xl border border-white/15 bg-white/10 p-5 text-center">
        <label htmlFor="moonbeam-slider" className="block text-xs font-semibold text-amber-100">
          {readyToAdvance
            ? '🌙 Slide the Moonbeam Across to Enter the Finale →'
            : 'Unwrap & Wipe the Moon Surprise Above to Unlock Finale ✨'}
        </label>
        <input
          id="moonbeam-slider"
          type="range"
          min={0}
          max={100}
          disabled={!readyToAdvance}
          value={sliderValue}
          onChange={(e) => {
            const val = Number(e.target.value);
            setSliderValue(val);
            if (val >= 92 && readyToAdvance) {
              soundEffects.playSparkle();
              advanceFromPage(9);
            }
          }}
          className="mt-3 w-full accent-amber-300 cursor-pointer disabled:opacity-40"
        />
      </div>
    </section>
  );
}
