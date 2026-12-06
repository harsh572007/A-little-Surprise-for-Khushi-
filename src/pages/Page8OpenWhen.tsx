import React, { useRef, useState } from 'react';
import { ArrowUp, CheckCircle2, Mail, Sparkles, X } from 'lucide-react';
import { soundEffects } from '../audio/soundEffects';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { BIRTHDAY_CONTENT, type OpenWhenEnvelope } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';

export function Page8OpenWhen() {
  const { progress, updateMilestones, advanceFromPage, isPageReadyToAdvance } = useExperience();
  const { triggerBurst } = useCelebration();
  const openedIds = progress.milestones.openedWhenIds;

  const [selectedEnvelope, setSelectedEnvelope] = useState<OpenWhenEnvelope | null>(null);
  const [modalFlapOpen, setModalFlapOpen] = useState(false);
  const [swipeY, setSwipeY] = useState(0);
  const swipingRef = useRef(false);
  const startYRef = useRef(0);

  const readyToAdvance = isPageReadyToAdvance(8);

  const handleOpenEnvelope = (env: OpenWhenEnvelope, e?: React.MouseEvent<HTMLElement>) => {
    soundEffects.playEnvelopeOpen();
    if (e && typeof window !== 'undefined') {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerBurst({
        kind: 'sparkles',
        originX: (rect.left + rect.width / 2) / window.innerWidth,
        originY: (rect.top + rect.height / 2) / window.innerHeight,
        count: 14,
        compact: true,
        emojis: ['💌', '💖', '✨', '🌸'],
        colors: [env.accentColor, '#FDE68A', '#F9A8D4'],
      });
    }
    setSelectedEnvelope(env);
    setModalFlapOpen(false);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => setModalFlapOpen(true), 60);
    });
    updateMilestones((prev) => ({
      ...prev,
      openedWhenIds: prev.openedWhenIds.includes(env.id)
        ? prev.openedWhenIds
        : [...prev.openedWhenIds, env.id],
    }));
  };

  const handleLanternDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!readyToAdvance) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    swipingRef.current = true;
    startYRef.current = e.clientY;
  };

  const handleLanternMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipingRef.current || !readyToAdvance) return;
    const deltaUp = Math.max(0, Math.min(80, startYRef.current - e.clientY));
    setSwipeY(-deltaUp);
    if (deltaUp >= 54) {
      swipingRef.current = false;
      soundEffects.playSparkle();
      advanceFromPage(8);
    }
  };

  const handleLanternUp = () => {
    swipingRef.current = false;
    setSwipeY(0);
  };

  return (
    <section className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <div className="text-center animate-pop-in">
        <div className="mb-1 text-xl" aria-hidden="true">
          💌 🏮 💖
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#472B2D] sm:text-4xl">
          {BIRTHDAY_CONTENT.openWhen.heading}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#765254]">
          {BIRTHDAY_CONTENT.openWhen.subtitle}
        </p>
      </div>

      {/* Keepsake Shelf Grid of 3D-Shaded Mini Envelopes */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {BIRTHDAY_CONTENT.openWhen.envelopes.map((env) => {
          const wasOpened = openedIds.includes(env.id);
          return (
            <button
              key={env.id}
              type="button"
              onClick={(e) => handleOpenEnvelope(env, e)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#EAD9CE] bg-white/95 p-5 text-left shadow-[0_10px_26px_rgba(92,54,48,0.08)] transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg active:scale-[0.97] cursor-pointer"
            >
              {/* Triangular Envelope Flap Silhouette */}
              <div
                style={{ backgroundColor: `${env.accentColor}26` }}
                className="pointer-events-none absolute inset-x-0 top-0 h-14 transition-transform duration-300 group-hover:-translate-y-0.5 [clip-path:polygon(0_0,100%_0,50%_92%)]"
              />
              {/* Wax Seal Dot */}
              <div
                style={{ backgroundColor: env.accentColor }}
                className="relative z-10 mt-5 flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md ring-2 ring-white transition-transform duration-300 group-hover:scale-110"
              >
                <Mail className="h-4 w-4" />
              </div>

              {wasOpened && (
                <CheckCircle2 className="absolute right-4 top-4 h-4 w-4 text-emerald-600" />
              )}

              <div className="mt-4">
                <h2 className="font-display text-lg font-semibold text-[#3F2628]">
                  {env.triggerTitle}
                </h2>
                <p className="mt-1 text-xs text-[#7D5A5D]">{env.subtitle}</p>
              </div>

              <div className="mt-4 text-xs font-semibold text-[#A45D63]">
                {wasOpened ? 'Read again 💌 →' : 'Tap to open envelope ✨ →'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Centered Animated 3D Unfolding Envelope Modal */}
      {selectedEnvelope && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedEnvelope(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop-in relative flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#EAD8CE] bg-[#FFFDF9] shadow-2xl perspective-1200"
          >
            {/* Unfolding 3D Header Flap */}
            <div
              style={{
                backgroundColor: selectedEnvelope.accentColor,
                transformOrigin: 'top center',
                transform: modalFlapOpen ? 'rotateX(0deg)' : 'rotateX(-45deg)',
                transition: 'transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
              className="flex items-center justify-between px-5 py-4 text-white shadow-sm"
            >
              <div>
                <div className="text-[11px] opacity-90">{selectedEnvelope.triggerTitle}</div>
                <h3 className="font-display text-lg font-semibold">
                  {selectedEnvelope.messageTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnvelope(null)}
                aria-label="Close envelope"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="stationery-lined space-y-4 overflow-y-auto p-6 text-sm sm:text-base leading-relaxed text-[#422D30]">
              {selectedEnvelope.paragraphs.map((p, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
              <p className="pt-2 font-display text-base font-semibold text-[#8C4E53]">
                {selectedEnvelope.signOff}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Progression Mechanism: Swipe-Up Sky Lantern */}
      <div className="flex flex-col items-center pt-4 text-center">
        <div
          onPointerDown={handleLanternDown}
          onPointerMove={handleLanternMove}
          onPointerUp={handleLanternUp}
          onPointerCancel={handleLanternUp}
          style={{
            touchAction: readyToAdvance ? 'none' : 'auto',
            transform: `translateY(${swipeY}px)`,
            transition: swipingRef.current ? 'none' : 'transform 260ms ease',
          }}
          className={`select-none ${readyToAdvance ? 'cursor-grab active:cursor-grabbing' : 'opacity-65'}`}
        >
          <div
            className={`inline-flex min-h-[58px] items-center gap-2.5 rounded-t-3xl rounded-b-xl px-7 py-3.5 text-sm font-semibold shadow-md ${
              readyToAdvance
                ? 'btn-shimmer bg-gradient-to-t from-[#B8636A] to-[#DC8878] text-amber-50'
                : 'bg-[#E9DAD2] text-[#7D6460]'
            }`}
          >
            <ArrowUp className="h-4 w-4" />
            <Sparkles className={`h-4 w-4 text-amber-200 ${readyToAdvance ? 'animate-soft-glow' : ''}`} />
            <span>
              {readyToAdvance
                ? 'Swipe Lantern Upward to Enter Moon Surprise ↑'
                : 'Open Any Envelope Above to Unlock the Moon Sky'}
            </span>
          </div>
        </div>
        {readyToAdvance && (
          <button
            type="button"
            onClick={() => advanceFromPage(8)}
            className="mt-3 text-xs font-medium text-[#8C4D52] underline underline-offset-4 cursor-pointer"
          >
            Or tap here to rise into the Moon Sky
          </button>
        )}
      </div>
    </section>
  );
}
