import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Award, Gift, Lock, Ribbon, Sparkles, Stamp } from 'lucide-react';
import { soundEffects } from '../audio/soundEffects';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { VoiceNoteCard } from '../components/shared/VoiceNoteCard';
import { BIRTHDAY_CONTENT } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';

const PAPER_TONES = {
  lavender: 'bg-[#F5EFFB] border-[#DFD1EE]',
  blush: 'bg-[#FDF0F4] border-[#F0D3DD]',
  cream: 'bg-[#FCF7EE] border-[#EAE0CE]',
  mint: 'bg-[#EFF8F3] border-[#CFE5D9]',
} as const;

export function Page4LettersAndVoice() {
  const { progress, updateMilestones, advanceFromPage, isPageReadyToAdvance } = useExperience();
  const { triggerBurst } = useCelebration();

  const mainOpened = progress.milestones.mainLetterOpened;
  const blessingReceived = progress.milestones.blessingReceived;

  const [ribbonUntied, setRibbonUntied] = useState(mainOpened);
  const [flapOpen, setFlapOpen] = useState(mainOpened);
  const [activeScrapId, setActiveScrapId] = useState<string>(
    BIRTHDAY_CONTENT.lettersAndVoice.scrapbookNotes[0].id,
  );
  const [blessingHalo, setBlessingHalo] = useState(false);

  const openTimerRef = useRef<number | null>(null);
  const readyToAdvance = isPageReadyToAdvance(4);

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const handleUntieRibbon = () => {
    if (ribbonUntied) return;
    soundEffects.playSnip();
    setRibbonUntied(true);

    openTimerRef.current = window.setTimeout(() => {
      setFlapOpen(true);
      soundEffects.playEnvelopeOpen();
      openTimerRef.current = window.setTimeout(() => {
        triggerBurst({
          kind: 'sparkles',
          originX: 0.5,
          originY: 0.35,
          count: 30,
          colors: ['#D8B4FE', '#F9A8D4', '#FDE68A'],
        });
        triggerBurst({
          kind: 'emojis',
          originX: 0.5,
          originY: 0.35,
          count: 10,
          emojis: ['💌', '✨', '🌸', '💖'],
        });
        updateMilestones((prev) => ({ ...prev, mainLetterOpened: true }));
      }, 480);
    }, 300);
  };

  const handleBlessing = () => {
    soundEffects.playSparkle();
    setBlessingHalo(true);
    triggerBurst({
      kind: 'sparkles',
      originX: 0.35,
      originY: 0.72,
      count: 28,
      colors: ['#FDE68A', '#FBBF24', '#F9A8D4'],
    });
    triggerBurst({
      kind: 'emojis',
      originX: 0.35,
      originY: 0.72,
      count: 10,
      emojis: ['🙏', '✨', '💛', '🌸'],
    });
    updateMilestones((prev) => ({ ...prev, blessingReceived: true }));
    window.setTimeout(() => setBlessingHalo(false), 1800);
  };

  const activeScrap =
    BIRTHDAY_CONTENT.lettersAndVoice.scrapbookNotes.find((n) => n.id === activeScrapId) ??
    BIRTHDAY_CONTENT.lettersAndVoice.scrapbookNotes[0];

  return (
    <section className="mx-auto max-w-5xl space-y-10 px-4 py-6 sm:px-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
        className="text-center"
      >
        <div className="mb-1 flex items-center justify-center gap-2 text-lg">
          <span className="animate-float-slow inline-block">💌</span>
          <span className="animate-soft-glow inline-block">✨</span>
          <span className="animate-float-bob inline-block">🌸</span>
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#312546] sm:text-4xl">
          {BIRTHDAY_CONTENT.lettersAndVoice.heading}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#61527A]">
          Untie the satin ribbon on your sealed envelope, browse the scrapbook notes, and peek at a
          quiet mystery kept right here for you.
        </p>
      </motion.div>

      {/* Main Personal Letter Inside Dimensional 3D Ribbon-Sealed Envelope */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 230, damping: 22, delay: 0.06 }}
        className="mx-auto max-w-2xl"
      >
        {!mainOpened ? (
          <div className="relative mx-auto max-w-lg perspective-1200">
            <div className="relative overflow-hidden rounded-3xl border-2 border-[#DECFE9] bg-gradient-to-b from-[#FAF6FF] to-[#EDE3F8] shadow-[0_20px_50px_rgba(79,57,112,0.16)]">
              <div
                style={{
                  transform: flapOpen ? 'translateY(-14px)' : 'translateY(12px)',
                  transition: 'transform 450ms ease',
                }}
                className="mx-6 mt-5 rounded-t-2xl border border-[#E7DCCF] bg-[#FFFDF8] p-4 text-center shadow-xs"
              >
                <span className="font-display text-sm font-semibold text-[#5C417D]">
                  {BIRTHDAY_CONTENT.lettersAndVoice.mainLetter.greeting}
                </span>
              </div>

              <div
                style={{
                  transformOrigin: 'top center',
                  transform: flapOpen ? 'rotateX(170deg)' : 'rotateX(0deg)',
                  transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative z-10 h-28 w-full bg-gradient-to-b from-[#E7D8F5] to-[#F5EEFC] shadow-sm [clip-path:polygon(0_0,100%_0,50%_96%)]"
              />

              <div className="relative z-20 -mt-10 bg-gradient-to-b from-[#F5EEFC] to-[#E6D6F4] px-6 pb-8 pt-6 text-center">
                <h2 className="font-display text-xl font-semibold text-[#35274B]">
                  💌 {BIRTHDAY_CONTENT.lettersAndVoice.mainLetter.envelopeLabel}
                </h2>
                <p className="mt-1 text-xs text-[#6B5B84]">
                  Sealed with a satin ribbon—tap to untie and unfold your letter.
                </p>

                <div className="relative mt-6 flex items-center justify-center">
                  <div
                    className={`h-4 w-full rounded-full bg-gradient-to-r from-[#D99BB4] via-[#F4C5D7] to-[#D99BB4] shadow-xs transition-all duration-400 ${
                      ribbonUntied ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleUntieRibbon}
                    className="btn-shimmer absolute inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-white bg-[#8663AD] px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Ribbon className="h-4 w-4" />
                    <span>Untie Ribbon & Open Letter 🎀</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <article className="relative rounded-3xl border border-[#E2D6EE] bg-[#FFFDF9] p-6 sm:p-9 shadow-lg animate-pop-in">
            <div className="mb-4 flex items-center justify-between border-b border-[#EFE6D8] pb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#7E639F]">
                <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-soft-glow" />
                <span>Personal Letter for Khushi 💌</span>
              </span>
              <span className="text-xs text-[#8C7A9F]">Scroll smoothly to read all</span>
            </div>

            <div className="stationery-lined max-h-[420px] space-y-4 overflow-y-auto rounded-2xl px-2 py-2 pr-3 text-sm sm:text-base leading-relaxed text-[#382C46]">
              <p className="font-display text-lg font-semibold text-[#472F64]">
                {BIRTHDAY_CONTENT.lettersAndVoice.mainLetter.greeting}
              </p>
              {BIRTHDAY_CONTENT.lettersAndVoice.mainLetter.paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              <p className="pt-2 whitespace-pre-line font-display text-base font-medium text-[#5B417A]">
                {BIRTHDAY_CONTENT.lettersAndVoice.mainLetter.signOff}
              </p>
            </div>
          </article>
        )}
      </motion.div>

      {/* Scrapbook Mini-Notes + Voice Recordings Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-xl font-semibold text-[#312546]">
            📒 Scrapbook Pocket Notes
          </h2>

          <div className="flex flex-wrap gap-2">
            {BIRTHDAY_CONTENT.lettersAndVoice.scrapbookNotes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  soundEffects.playPop();
                  setActiveScrapId(note.id);
                }}
                className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  activeScrapId === note.id
                    ? 'bg-[#7C5FA6] text-white shadow-xs scale-[1.03]'
                    : 'bg-white text-[#5E4C78] border border-[#E2D6EE] hover:bg-[#F7F1FC]'
                }`}
              >
                {note.label}
              </button>
            ))}
          </div>

          <div
            key={activeScrap.id}
            className={`relative rounded-2xl border p-6 shadow-sm transition-all animate-pop-in ${
              PAPER_TONES[activeScrap.paperTone]
            }`}
          >
            <div
              aria-hidden="true"
              className="mx-auto -mt-8 mb-4 h-4 w-20 -rotate-2 rounded-xs bg-[#E8C5D8]/85 shadow-2xs"
            />
            <h3 className="font-display text-lg font-semibold text-[#37294B]">
              {activeScrap.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#544369]">{activeScrap.body}</p>
            <div className="mt-4 text-xs font-semibold text-[#755A99]">
              {activeScrap.signature}
            </div>
          </div>

          {/* Personal Gesture 3: Virtual Blessing */}
          <div className="rounded-2xl border border-[#E4D8F0] bg-white/90 p-5 text-center shadow-xs transition-transform hover:-translate-y-0.5">
            <div
              className={`mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-700 transition-transform ${
                blessingHalo ? 'scale-125 ring-4 ring-amber-200 animate-halo-pulse' : ''
              }`}
            >
              <Award className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#37294B]">
              ✨ {BIRTHDAY_CONTENT.lettersAndVoice.blessingGesture.title}
            </h3>
            {(blessingReceived || blessingHalo) && (
              <p className="mt-1.5 text-xs leading-relaxed text-[#5D4C74] animate-pop-in">
                {BIRTHDAY_CONTENT.lettersAndVoice.blessingGesture.message}
              </p>
            )}
            <button
              type="button"
              onClick={handleBlessing}
              className="btn-shimmer mt-3 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#F3EAFB] px-4 py-2 text-xs font-semibold text-[#684A8E] transition-transform hover:scale-[1.03] hover:bg-[#E8DAF7] active:scale-95 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>{blessingReceived ? 'Blessing Received 💛' : 'Receive Birthday Blessing ✨'}</span>
            </button>
          </div>
        </div>

        {/* Locked Mystery Corner (automatically unlocks voice notes once audio files are added) */}
        <div className="space-y-4 lg:col-span-7">
          {BIRTHDAY_CONTENT.lettersAndVoice.voiceNotes.some((vn) => vn.src.trim().length > 0) ? (
            <>
              <div>
                <h2 className="font-display text-xl font-semibold text-[#312546]">
                  🎧 Personal Voice Notes
                </h2>
                <p className="mt-1 text-xs text-[#64537D]">
                  Only one message plays at a time. Background music pauses softly and resumes from
                  its exact place once you finish listening.
                </p>
              </div>

              <div className="space-y-3.5">
                {BIRTHDAY_CONTENT.lettersAndVoice.voiceNotes.map((vn) => (
                  <VoiceNoteCard key={vn.id} item={vn} />
                ))}
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#D5C3E8] bg-gradient-to-br from-[#FAF6FF] via-[#FFF9FC] to-[#F3EAFA] p-7 text-center shadow-sm">
              <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md ring-4 ring-[#EFE3FA]">
                <Gift className="h-7 w-7 text-[#8663AD]" />
                <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#312546] text-amber-200 shadow-xs">
                  <Lock className="h-3.5 w-3.5" />
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE5FA] px-3 py-1 text-[11px] font-semibold text-[#6F4C98]">
                <Sparkles className="h-3 w-3 text-amber-500" />
                <span>Secret Vault · Locked For Now</span>
              </span>

              <h2 className="mt-3 font-display text-2xl font-semibold text-[#312546]">
                More Surprises Coming Soon… ✨🎁
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5E4D78]">
                A few extra-special surprises are quietly being prepared behind this lock—no spoilers
                just yet! When everything is ready, something unforgettable will unlock right here.
              </p>
              <p className="mt-4 text-xs font-semibold text-[#8A5A9E]">
                Stay tuned, Khushi — Harsh isn’t done surprising you yet! 🤫💖
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Unique Progression Mechanism: Wax-Seal Stamp Press */}
      <div className="flex flex-col items-center pt-2 text-center">
        <button
          type="button"
          disabled={!readyToAdvance}
          onClick={() => {
            soundEffects.playSparkle();
            advanceFromPage(4);
          }}
          className={`inline-flex min-h-[56px] items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold transition-transform ${
            readyToAdvance
              ? 'btn-shimmer bg-gradient-to-r from-[#8E4A65] to-[#77589E] text-white shadow-lg hover:scale-[1.04] active:scale-95 cursor-pointer'
              : 'bg-[#E9E2F2] text-[#8E7FA3] cursor-not-allowed'
          }`}
        >
          <Stamp className="h-5 w-5" />
          <span>
            {readyToAdvance
              ? 'Press Wax Seal · Enter Starlight Quest 🪄'
              : 'Open the Main Ribboned Letter Above to Unlock Next Chapter'}
          </span>
        </button>
      </div>
    </section>
  );
}
