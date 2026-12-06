import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Compass,
  KeyRound,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { soundEffects } from '../audio/soundEffects';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { KeepsakeMediaFrame } from '../components/shared/KeepsakeMediaFrame';
import { BIRTHDAY_CONTENT } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';

interface MemoryCard {
  uid: number;
  pairKey: string;
  label: string;
  symbol: string;
}

const INITIAL_MEMORY_DECK: MemoryCard[] = [
  { uid: 1, pairKey: 'moon', label: 'Moon', symbol: '🌙' },
  { uid: 2, pairKey: 'star', label: 'Star', symbol: '✨' },
  { uid: 3, pairKey: 'flower', label: 'Flower', symbol: '🌸' },
  { uid: 4, pairKey: 'cake', label: 'Cake', symbol: '🎂' },
  { uid: 5, pairKey: 'flower', label: 'Flower', symbol: '🌸' },
  { uid: 6, pairKey: 'moon', label: 'Moon', symbol: '🌙' },
  { uid: 7, pairKey: 'cake', label: 'Cake', symbol: '🎂' },
  { uid: 8, pairKey: 'star', label: 'Star', symbol: '✨' },
];

const CUBE_SURPRISES = [
  {
    title: 'Warm Smile 😊',
    note: 'A reminder that your gentle smile lights up ordinary days.',
    frontBg: 'from-pink-200 to-rose-300',
    topBg: 'from-pink-100 to-rose-200',
    sideBg: 'bg-rose-400/75',
    ribbon: 'bg-rose-500',
  },
  {
    title: 'Golden Charm! ⭐',
    note: 'Wrapped inside: zero stress & endless bright moments!',
    frontBg: 'from-amber-200 to-amber-300',
    topBg: 'from-amber-100 to-amber-200',
    sideBg: 'bg-amber-500/70',
    ribbon: 'bg-amber-600',
  },
  {
    title: 'Sweet Wish 💖',
    note: 'Here is to kindness finding its way back to you always.',
    frontBg: 'from-purple-200 to-violet-300',
    topBg: 'from-purple-100 to-violet-200',
    sideBg: 'bg-violet-400/75',
    ribbon: 'bg-violet-500',
  },
];

export function Page5StarlightQuest() {
  const { progress, updateMilestones, advanceFromPage, isPageReadyToAdvance } = useExperience();
  const { triggerBurst } = useCelebration();

  const charms = progress.milestones.starlightCharms;
  const secretObjectsFound = progress.milestones.secretRoomObjects;
  const secretRoomSolved = progress.milestones.secretRoomFound;

  const [openedBoxes, setOpenedBoxes] = useState<number[]>(
    charms.includes('boxes') ? [0, 1, 2] : [],
  );
  const [drawnIndices, setDrawnIndices] = useState<number[]>([]);
  const [pulledJarNotes, setPulledJarNotes] = useState<string[]>([]);
  const [flippedUids, setFlippedUids] = useState<number[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>(
    charms.includes('memory') ? ['moon', 'star', 'flower', 'cake'] : [],
  );
  const [riddleFeedback, setRiddleFeedback] = useState<string>('');
  const [secretClue, setSecretClue] = useState<string>(
    'Tap any hidden object inside the cozy twilight room to inspect it!',
  );

  const jarRef = useRef<HTMLDivElement | null>(null);
  const mismatchTimerRef = useRef<number | null>(null);
  const keyTrackRef = useRef<HTMLDivElement | null>(null);
  const keyDraggingRef = useRef(false);
  const [keyPercent, setKeyPercent] = useState(10);

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current !== null) window.clearTimeout(mismatchTimerRef.current);
    };
  }, []);

  const readyToAdvance = isPageReadyToAdvance(5);
  const allFiveCharms = charms.length >= 5;

  const awardCharm = (charmId: 'boxes' | 'jar' | 'memory' | 'riddle' | 'secret') => {
    soundEffects.playSparkle();
    triggerBurst({
      kind: 'stars',
      originX: 0.5,
      originY: 0.55,
      count: 42,
      colors: ['#FDE68A', '#F9A8D4', '#C4B5FD'],
    });
    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY: 0.52,
      count: 10,
      emojis: ['⭐', '🪄', '✨', '🥳'],
    });
    updateMilestones((prev) => ({
      ...prev,
      starlightCharms: prev.starlightCharms.includes(charmId)
        ? prev.starlightCharms
        : [...prev.starlightCharms, charmId],
    }));
  };

  const handleOpenBox = (boxIdx: number) => {
    soundEffects.playPop();
    triggerBurst({
      kind: 'emojis',
      originX: 0.25 + boxIdx * 0.12,
      originY: 0.45,
      count: 7,
      compact: true,
      emojis: ['🎁', '✨', '💖'],
    });
    const nextOpened = openedBoxes.includes(boxIdx) ? openedBoxes : [...openedBoxes, boxIdx];
    setOpenedBoxes(nextOpened);
    if (nextOpened.length === 3 && !charms.includes('boxes')) {
      awardCharm('boxes');
    }
  };

  const handlePullJarNote = () => {
    soundEffects.playPop();
    jarRef.current?.animate?.(
      [
        { transform: 'rotate(0deg) scale(1)' },
        { transform: 'rotate(-7deg) scale(1.04)' },
        { transform: 'rotate(6deg) scale(1.04)' },
        { transform: 'rotate(-3deg) scale(1.02)' },
        { transform: 'rotate(0deg) scale(1)' },
      ],
      { duration: 420, easing: 'ease-out' },
    );
    triggerBurst({
      kind: 'emojis',
      originX: 0.72,
      originY: 0.45,
      count: 6,
      compact: true,
      emojis: ['🫧', '⭐', '💫', '🌸'],
    });

    const reasons = BIRTHDAY_CONTENT.starlightQuest.jarReasons20;
    let pool = reasons.map((_, idx) => idx).filter((idx) => !drawnIndices.includes(idx));
    let resetCycle = false;
    if (pool.length === 0) {
      pool = reasons.map((_, idx) => idx);
      resetCycle = true;
    }
    const chosenIdx = pool[Math.floor(Math.random() * pool.length)];
    const note = reasons[chosenIdx];
    const nextDrawn = resetCycle ? [chosenIdx] : [...drawnIndices, chosenIdx];
    setDrawnIndices(nextDrawn);
    setPulledJarNotes((prev) => [note, ...prev.slice(0, 2)]);

    if (nextDrawn.length >= 2 && !charms.includes('jar')) {
      awardCharm('jar');
    }
  };

  const deck = useMemo(() => INITIAL_MEMORY_DECK, []);

  const handleFlipMemory = (card: MemoryCard) => {
    if (matchedKeys.includes(card.pairKey) || flippedUids.includes(card.uid)) return;
    if (flippedUids.length >= 2) return;
    soundEffects.playPop();

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = deck.find((c) => c.uid === nextFlipped[0]);
      const second = deck.find((c) => c.uid === nextFlipped[1]);
      if (first && second && first.pairKey === second.pairKey) {
        const nextMatched = [...matchedKeys, first.pairKey];
        setMatchedKeys(nextMatched);
        setFlippedUids([]);
        triggerBurst({
          kind: 'sparkles',
          originX: 0.72,
          originY: 0.55,
          count: 14,
          compact: true,
          colors: ['#FDE68A', '#F9A8D4', '#C4B5FD'],
        });
        triggerBurst({
          kind: 'emojis',
          originX: 0.35,
          originY: 0.65,
          count: 6,
          compact: true,
          emojis: [first.symbol, '✨'],
        });
        if (nextMatched.length === 4 && !charms.includes('memory')) {
          awardCharm('memory');
        }
      } else {
        mismatchTimerRef.current = window.setTimeout(() => setFlippedUids([]), 620);
      }
    }
  };

  const handleRiddleOption = (idx: number) => {
    if (idx === BIRTHDAY_CONTENT.starlightQuest.riddle.correctIndex) {
      setRiddleFeedback('Spot on! The Star of Smiles is yours. 🌟');
      if (!charms.includes('riddle')) awardCharm('riddle');
    } else {
      soundEffects.playPop();
      setRiddleFeedback('Close—and what if we include cake too? Try again! 🎂');
    }
  };

  const handleInspectSecretObject = (
    obj: (typeof BIRTHDAY_CONTENT.starlightQuest.secretObjects)[number],
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    soundEffects.playPop();
    setSecretClue(obj.clue);
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;

    triggerBurst({
      kind: obj.id === 'box' ? 'confetti' : 'emojis',
      originX: ox,
      originY: oy,
      count: obj.id === 'box' ? 32 : 7,
      compact: obj.id !== 'box',
      emojis: obj.id === 'box' ? ['🎁', '💖', '🔑', '✨', '🎉'] : [obj.emoji, '✨'],
    });

    updateMilestones((prev) => ({
      ...prev,
      secretRoomObjects: prev.secretRoomObjects.includes(obj.id)
        ? prev.secretRoomObjects
        : [...prev.secretRoomObjects, obj.id],
      secretRoomFound: prev.secretRoomFound || obj.id === 'box',
    }));

    if (obj.id === 'box' && !charms.includes('secret')) {
      awardCharm('secret');
    }
  };

  const handleKeyMove = (clientX: number) => {
    const track = keyTrackRef.current;
    if (!track || !readyToAdvance) return;
    const rect = track.getBoundingClientRect();
    const pct = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    setKeyPercent(pct);
    if (pct >= 84) {
      keyDraggingRef.current = false;
      soundEffects.playCelebration();
      advanceFromPage(5);
    }
  };

  return (
    <section className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
        className="text-center"
      >
        <div className="mb-1 flex items-center justify-center gap-2 text-lg">
          <span className="animate-float-slow inline-block">🪄</span>
          <span className="animate-soft-glow inline-block">⭐</span>
          <span className="animate-float-bob inline-block">🎁</span>
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#2A2346] sm:text-4xl">
          {BIRTHDAY_CONTENT.starlightQuest.heading}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#574E78]">
          {BIRTHDAY_CONTENT.starlightQuest.subtitle}
        </p>

        {/* 5 Connected Starlight Gift Room Charms */}
        <div className="mx-auto mt-5 grid max-w-3xl grid-cols-2 gap-2.5 sm:grid-cols-5">
          {BIRTHDAY_CONTENT.starlightQuest.charms.map((c) => {
            const collected = charms.includes(c.charmId);
            return (
              <div
                key={c.charmId}
                className={`rounded-2xl border p-3 text-center transition-all duration-300 ${
                  collected
                    ? 'border-amber-300 bg-amber-50/95 text-[#3C2B10] shadow-sm ring-2 ring-amber-200/60 animate-pop-in'
                    : 'border-[#DBD8EE] bg-white/80 text-[#675F86]'
                }`}
              >
                <Star
                  className={`mx-auto h-5 w-5 transition-transform ${
                    collected
                      ? 'fill-amber-400 text-amber-500 scale-110 animate-soft-glow'
                      : 'text-[#A8A0C4]'
                  }`}
                />
                <div className="mt-1 text-[11px] font-semibold leading-tight">{c.charmName}</div>
              </div>
            );
          })}
        </div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Game 1: Angled 3D Isometric Gift Cubes with "opened ✓" Stamps */}
        <div
          className="rounded-3xl border border-[#DEDAEF] bg-white/95 p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#2D254B]">
              1. 3D Gift Room Cubes 🎁
            </h2>
            <span className="text-xs font-semibold text-[#6A579F]">
              {openedBoxes.length}/3 opened {charms.includes('boxes') && '✓'}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#615880]">
            Tap all 3 angled isometric gift cubes to stamp them opened and earn the Lantern of Laughter.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {CUBE_SURPRISES.map((box, idx) => {
              const opened = openedBoxes.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleOpenBox(idx)}
                  className="group relative flex min-h-[128px] flex-col items-center justify-end pb-2 text-center perspective-1200 cursor-pointer"
                >
                  {/* Isometric 3D Cube Container */}
                  <div
                    style={{
                      transform: opened
                        ? 'rotateX(10deg) rotateY(-8deg) translateY(-4px)'
                        : 'rotateX(16deg) rotateY(-16deg)',
                      transition: 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                    className="relative w-[84%] preserve-3d group-hover:-translate-y-1.5"
                  >
                    {/* Popping Cube Lid */}
                    <div
                      style={{
                        transform: opened
                          ? 'translateY(-16px) rotate(-14deg)'
                          : 'translateY(0)',
                        transition: 'transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                      }}
                      className={`relative z-20 mx-auto h-4 w-[104%] rounded-md bg-gradient-to-r ${box.topBg} shadow-sm ring-1 ring-white/80`}
                    >
                      <div className={`mx-auto h-full w-3 ${box.ribbon} opacity-85`} />
                    </div>

                    {/* Cube Front + Right 3D Shading Face */}
                    <div className="relative flex">
                      <div
                        className={`relative z-10 -mt-0.5 flex h-16 flex-1 flex-col items-center justify-center rounded-bl-xl rounded-br-sm bg-gradient-to-br ${box.frontBg} px-1 shadow-md`}
                      >
                        <div
                          className={`pointer-events-none absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 ${box.ribbon} opacity-60`}
                        />
                        <span className="relative z-10 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-[#33223D] shadow-2xs">
                          {opened ? box.title : `Cube ${idx + 1}`}
                        </span>
                      </div>
                      <div
                        className={`-mt-0.5 w-3 rounded-br-xl ${box.sideBg} shadow-inner`}
                        style={{ transform: 'skewY(-18deg) translateY(2px)' }}
                      />
                    </div>
                  </div>

                  {/* Stamp Progress Badge */}
                  <div className="mt-2 h-5">
                    {opened && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 -rotate-3 shadow-2xs animate-pop-in">
                        <Check className="h-3 w-3" />
                        opened ✓
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {openedBoxes.length > 0 && (
            <p className="mt-2 rounded-xl bg-[#FAF7FF] px-3 py-2 text-center text-[11px] font-medium text-[#4D3F73]">
              {CUBE_SURPRISES[openedBoxes[openedBoxes.length - 1]].note}
            </p>
          )}
        </div>

        {/* Game 2: 20-Note Interactive Reason Jar with Rising Jar Bubbles */}
        <div
          className="rounded-3xl border border-[#DEDAEF] bg-white/95 p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#2D254B]">
              2. 20-Note Reason Jar 🫙
            </h2>
            <span className="text-xs font-semibold text-[#6A579F]">
              {drawnIndices.length}/20 drawn {charms.includes('jar') && '✓'}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#615880]">
            Shake the bubbling glass jar packed with 20 personal reasons why you are celebrated!
          </p>

          <div className="mt-4 flex flex-col items-center rounded-2xl bg-[#F5F2FB] p-4 text-center">
            <div ref={jarRef} className="relative mb-3 flex flex-col items-center">
              {/* Rising Jar Bubbles */}
              <span
                style={{ animationDelay: '0s' }}
                className="pointer-events-none absolute -top-3 left-1 text-xs animate-jar-bubble"
              >
                🫧
              </span>
              <span
                style={{ animationDelay: '0.9s' }}
                className="pointer-events-none absolute -top-4 right-1 text-xs animate-jar-bubble"
              >
                ✨
              </span>
              <span
                style={{ animationDelay: '1.6s' }}
                className="pointer-events-none absolute -top-2 left-1/2 text-[11px] animate-jar-bubble"
              >
                🫧
              </span>

              <div className="h-3.5 w-12 rounded-t-md bg-gradient-to-b from-[#D2A882] to-[#B0835D] shadow-2xs" />
              <div className="relative flex h-20 w-24 items-center justify-center overflow-hidden rounded-b-3xl rounded-t-lg border-2 border-white bg-gradient-to-br from-white/90 via-[#EFE7FA]/80 to-[#D9CCE9]/65 shadow-inner">
                <div className="flex flex-wrap items-center justify-center gap-1 px-2 text-sm">
                  <span className="animate-float-slow">⭐</span>
                  <span className="animate-float-drift">💖</span>
                  <span className="animate-soft-glow">✨</span>
                  <span className="animate-float-bob">🌸</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePullJarNote}
              className="btn-shimmer inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#6A579F] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.03] hover:bg-[#5A488C] active:scale-95 cursor-pointer"
            >
              <Compass className="h-4 w-4 text-amber-200" />
              <span>Pull 1 of 20 Notes 🫧✨</span>
            </button>

            <div className="mt-3 w-full space-y-2">
              {pulledJarNotes.length === 0 ? (
                <p className="text-xs text-[#736A91]">Tap above to draw your first folded reason.</p>
              ) : (
                pulledJarNotes.map((note, idx) => (
                  <div
                    key={`${note}-${idx}`}
                    className="rounded-xl border border-[#E2DAF0] bg-white px-3 py-2 text-xs font-medium text-[#3B315B] animate-pop-in"
                  >
                    {note}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Game 3: True 3D Flip Memory Pair Match */}
        <div
          className="rounded-3xl border border-[#DEDAEF] bg-white/95 p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#2D254B]">
              3. Memory Pair Match 🌸
            </h2>
            {charms.includes('memory') && <Check className="h-5 w-5 text-emerald-600 animate-pop-in" />}
          </div>
          <p className="mt-1 text-xs text-[#615880]">
            Flip and match all 4 pastel pairs to claim the Ribbon of Warmth.
          </p>

          <div className="mt-4 grid grid-cols-4 gap-2.5">
            {deck.map((card) => {
              const isMatched = matchedKeys.includes(card.pairKey);
              const isFlipped = flippedUids.includes(card.uid) || isMatched;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleFlipMemory(card)}
                  className="h-16 w-full perspective-1200 transition-transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <div
                    style={{
                      transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                      transition: 'transform 460ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                    className="relative h-full w-full preserve-3d"
                  >
                    <div className="absolute inset-0 flex items-center justify-center rounded-xl border border-[#D9D2EC] bg-gradient-to-br from-[#ECE6FA] to-[#F9E8F3] text-sm font-semibold text-[#6F5D99] shadow-xs backface-hidden">
                      ✦
                    </div>
                    <div
                      className={`absolute inset-0 flex items-center justify-center rounded-xl border text-xl shadow-xs backface-hidden rotate-y-180 ${
                        isMatched
                          ? 'border-amber-300 bg-[#FFF8E2] ring-2 ring-amber-200/70'
                          : 'border-amber-200 bg-[#FFF9EC]'
                      }`}
                    >
                      {card.symbol}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Game 4: Story Riddle */}
        <div
          className="rounded-3xl border border-[#DEDAEF] bg-white/95 p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#2D254B]">
              4. Story Riddle 💫
            </h2>
            {charms.includes('riddle') && <Check className="h-5 w-5 text-emerald-600 animate-pop-in" />}
          </div>
          <p className="mt-2 text-sm font-medium text-[#3A2F5C]">
            {BIRTHDAY_CONTENT.starlightQuest.riddle.question}
          </p>
          <div className="mt-3 space-y-2">
            {BIRTHDAY_CONTENT.starlightQuest.riddle.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleRiddleOption(idx)}
                className="w-full min-h-[44px] rounded-xl border border-[#DFD8EE] bg-[#FAF8FF] px-3.5 py-2 text-left text-xs font-medium text-[#3E3263] transition-all hover:bg-[#EFEAFD] hover:translate-x-0.5 active:scale-[0.99] cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
          {riddleFeedback && (
            <p className="mt-2.5 text-xs font-semibold text-[#6A509E] animate-pop-in">
              {riddleFeedback}
            </p>
          )}
        </div>
      </div>

      {/* Game 5: Hidden Object Secret Room Game */}
      <div
        className="rounded-3xl border border-[#D8D0EC] bg-gradient-to-br from-[#2B224B] via-[#3A2D66] to-[#4A387A] p-6 text-white shadow-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-amber-200 animate-soft-glow" />
            <h2 className="font-display text-xl font-semibold text-amber-50">
              5. Hidden Object Secret Room 🔍✨
            </h2>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-100">
            {secretObjectsFound.length}/5 inspected {charms.includes('secret') && '✓'}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-indigo-100/85">
          Search inside this twilight keepsake shelf and find where the secret bonus gift is hiding!
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {BIRTHDAY_CONTENT.starlightQuest.secretObjects.map((obj) => {
            const inspected = secretObjectsFound.includes(obj.id);
            const isWinBox = obj.id === 'box' && inspected;
            return (
              <button
                key={obj.id}
                type="button"
                onClick={(e) => handleInspectSecretObject(obj, e)}
                className={`group flex min-h-[96px] flex-col items-center justify-center rounded-2xl border p-3 text-center transition-all hover:-translate-y-1 active:scale-95 cursor-pointer ${
                  isWinBox
                    ? 'border-amber-300 bg-amber-300/20 ring-2 ring-amber-300/60 shadow-md'
                    : inspected
                      ? 'border-white/30 bg-white/15'
                      : 'border-white/15 bg-white/8 hover:bg-white/14'
                }`}
              >
                <span className="text-3xl transition-transform duration-200 group-hover:scale-120">
                  {obj.emoji}
                </span>
                <span className="mt-1.5 text-[11px] font-semibold text-amber-50">{obj.label}</span>
                {inspected && (
                  <span className="mt-1 text-[10px] text-amber-200">
                    {obj.id === 'box' ? 'FOUND! 🎉' : 'Checked ✓'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div
          key={secretClue}
          className={`mt-4 rounded-2xl border px-4 py-3 text-center text-xs font-medium animate-pop-in ${
            secretRoomSolved
              ? 'border-amber-300/60 bg-amber-200/18 text-amber-100'
              : 'border-white/15 bg-black/25 text-indigo-100'
          }`}
        >
          {secretClue}
        </div>
      </div>

      {/* Open-Progress Stamp Gated Ending Invitation */}
      {allFiveCharms && (
        <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-[#FFFDF7] via-[#F9F2FF] to-[#FFF4E4] p-6 shadow-lg animate-pop-in">
          <div className="grid gap-6 md:grid-cols-12 md:items-center">
            <div className="mx-auto w-full max-w-[260px] md:col-span-5 aspect-[9/16]">
              <KeepsakeMediaFrame asset={BIRTHDAY_CONTENT.starlightQuest.chestRewardPhoto} />
            </div>
            <div className="md:col-span-7">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <Sparkles className="h-4 w-4 animate-soft-glow" />
                <span>All 5 Gift Room Charms Stamped &amp; Collected! 🎉</span>
              </div>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#2E244D]">
                Invitation Unlocked: One Giant Gift Box Left 🎁🧸
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#574C75]">
                Every gift cube is stamped opened, the 20-reason jar is glowing, and you uncovered the
                Secret Room! Drag the golden key across the lock below to unlock the giant rattling gift
                box waiting right inside!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Progression Mechanism: Drag Golden Key into Lock */}
      <div className="mx-auto max-w-md pt-2 text-center">
        <div
          ref={keyTrackRef}
          onPointerDown={(e) => {
            if (!readyToAdvance) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            keyDraggingRef.current = true;
            handleKeyMove(e.clientX);
          }}
          onPointerMove={(e) => {
            if (keyDraggingRef.current) handleKeyMove(e.clientX);
          }}
          onPointerUp={() => {
            keyDraggingRef.current = false;
            setKeyPercent(10);
          }}
          onPointerCancel={() => {
            keyDraggingRef.current = false;
            setKeyPercent(10);
          }}
          style={{ touchAction: readyToAdvance ? 'none' : 'auto' }}
          className={`relative flex h-16 items-center justify-between rounded-full border px-4 select-none ${
            readyToAdvance
              ? 'btn-shimmer border-amber-300 bg-[#2C244A] text-amber-100 shadow-lg cursor-grab active:cursor-grabbing'
              : 'border-[#DCD7EC] bg-[#ECEAF5] text-[#7D7599] opacity-75'
          }`}
        >
          <span className="w-full text-center text-xs font-semibold">
            {readyToAdvance
              ? '🔑 Drag Golden Key to Open Giant Gift Box 🎁 →'
              : `Collect ${5 - charms.length} More Charm(s) to Unlock Key ⭐`}
          </span>

          {readyToAdvance && (
            <div
              style={{ left: `${keyPercent}%` }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-amber-300 text-[#2C244A] shadow-md ring-4 ring-amber-200/40"
            >
              <KeyRound className="h-5 w-5" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
