import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, HandHeart, HeartHandshake, Send, Sparkles } from 'lucide-react';
import { soundEffects } from '../audio/soundEffects';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { BIRTHDAY_CONTENT } from '../content/birthdayContent';
import { useExperience, type KhushiPromiseEntry } from '../state/ExperienceContext';
import { sendViaWeb3FormsClient } from '../utils/web3formsClient';

export function Page7Promises() {
  const {
    progress,
    updateMilestones,
    advanceFromPage,
    isPageReadyToAdvance,
    recordSubmissionCount,
  } = useExperience();
  const { triggerBurst } = useCelebration();

  const sealedIds = progress.milestones.promisesSealedIds;
  const khushiPromises = progress.milestones.khushiPromises;
  const pactSealed = progress.milestones.promiseSealConfirmed;

  const [promiseInput, setPromiseInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sendStatus, setSendStatus] = useState<string | null>(null);

  const readyToAdvance = isPageReadyToAdvance(7);

  const handleSealHarshPromise = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    soundEffects.playPop();
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst({
      kind: 'hearts',
      originX: (rect.left + rect.width / 2) / window.innerWidth,
      originY: (rect.top + rect.height / 2) / window.innerHeight,
      count: 14,
      compact: true,
      emojis: ['🤝', '💛', '💖', '✨'],
      colors: ['#F472B6', '#FDE68A', '#C4B5FD'],
    });
    updateMilestones((prev) => ({
      ...prev,
      promisesSealedIds: prev.promisesSealedIds.includes(id)
        ? prev.promisesSealedIds
        : [...prev.promisesSealedIds, id],
    }));
  };

  const handleAddKhushiPromise = async (textToSeal: string) => {
    const trimmed = textToSeal.trim();
    if (trimmed.length < 3 || submitting) return;

    setSubmitting(true);
    setSendStatus(null);
    soundEffects.playSparkle();

    const newEntry: KhushiPromiseEntry = {
      id: `kp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    updateMilestones((prev) => ({
      ...prev,
      khushiPromises: [newEntry, ...prev.khushiPromises],
    }));
    setPromiseInput('');

    triggerBurst({
      kind: 'hearts',
      originX: 0.5,
      originY: 0.62,
      count: 22,
      colors: ['#F472B6', '#F9A8D4', '#FDE68A'],
      emojis: ['🤞', '💖', '🌸', '✨'],
    });

    const counts = recordSubmissionCount('promises');
    let emailDelivered = false;

    try {
      const response = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wishText: trimmed,
          category: "Khushi's Keep-Promise Pact",
          journeyRound: counts.journeyRound,
          submissionNumber: counts.submissionNumber,
          totalSubmissions: counts.totalSubmissions,
        }),
      });
      const data = await response.json().catch(() => ({}));
      emailDelivered = Boolean(data.emailDelivered);
    } catch {
      // Fall through to client-side Web3Forms attempt if configured
    }

    if (!emailDelivered) {
      const clientEmail = await sendViaWeb3FormsClient({
        subject: 'Khushi Sent a Promise',
        fromName: "Khushi's Birthday Website",
        fields: {
          Section: 'Chapter 7 — Promises Kept Between Us',
          Question: 'Your Promises to Keep, Khushi',
          Message: trimmed,
        },
      });
      emailDelivered = clientEmail.delivered;
    }

    setSendStatus(
      emailDelivered
        ? 'Your promise is sealed right here and shared privately with Harsh! 💖'
        : 'Promise sealed cleanly in your keepsake list! 🤞✨',
    );
    setSubmitting(false);
  };

  const handleConfirmPinkySeal = () => {
    soundEffects.playCelebration();
    triggerBurst({
      kind: 'confetti',
      originX: 0.5,
      originY: 0.72,
      count: 46,
      colors: ['#F472B6', '#FDE68A', '#C4B5FD', '#FBCFE8'],
    });
    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY: 0.7,
      count: 14,
      emojis: ['🤝', '🤞', '💖', '🌸', '✨'],
    });
    updateMilestones((prev) => ({ ...prev, promiseSealConfirmed: true }));
  };

  return (
    <section className="mx-auto max-w-5xl space-y-9 px-4 py-6 sm:px-6 sm:py-10">
      {/* Chapter Header */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
        className="text-center"
      >
        <div className="mb-1 flex items-center justify-center gap-2 text-xl">
          <span className="animate-float-slow inline-block">🤝</span>
          <HeartHandshake className="h-6 w-6 text-rose-500 animate-soft-glow" />
          <span className="animate-float-bob inline-block">🤞</span>
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#47243A] sm:text-4xl">
          {BIRTHDAY_CONTENT.promisesPage.heading}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-[#764C64]">
          {BIRTHDAY_CONTENT.promisesPage.subtitle}
        </p>
      </motion.div>

      {/* Section 1: Harsh's Promises to Khushi */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#47243A]">
            💛 Harsh’s Promises to You, Khushi
          </h2>
          <span className="rounded-full bg-[#FCE8F2] px-3 py-1 text-xs font-semibold text-[#943B68]">
            {sealedIds.length}/{BIRTHDAY_CONTENT.promisesPage.harshPromises.length} sealed
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BIRTHDAY_CONTENT.promisesPage.harshPromises.map((promise) => {
            const sealed = sealedIds.includes(promise.id);
            return (
              <button
                key={promise.id}
                type="button"
                onClick={(e) => handleSealHarshPromise(promise.id, e)}
                className={`flex flex-col justify-between rounded-3xl border p-5 text-left transition-all duration-200 hover:-translate-y-1 active:scale-[0.98] cursor-pointer ${
                  sealed
                    ? 'border-rose-300 bg-gradient-to-br from-[#FFF9FB] to-[#FCEAF2] shadow-md ring-2 ring-rose-200/60'
                    : 'border-[#EAD6E2] bg-white/95 shadow-sm hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{promise.emoji}</span>
                    {sealed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 animate-pop-in">
                        <CheckCircle2 className="h-3 w-3" />
                        Promised 🤝
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#3E2133]">
                    {promise.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#68485C]">{promise.body}</p>
                </div>

                <div className="mt-4 text-[11px] font-semibold text-[#A44872]">
                  {sealed ? 'Harsh’s promise accepted 💖' : 'Tap to accept & seal this promise →'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 2: Khushi's Promises to Keep */}
      <div className="rounded-3xl border border-[#E7D4E3] bg-white/95 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-rose-500 animate-soft-glow" />
          <h2 className="font-display text-2xl font-semibold text-[#47243A]">
            🤞 Your Promises to Keep, Khushi
          </h2>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#714D63]">
          Pick any quick promise below or write your own—for yourself, your happiness, or between both
          of us!
        </p>

        {/* Quick-Pick Prompt Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {BIRTHDAY_CONTENT.promisesPage.khushiPromptPills.map((pill) => (
            <button
              key={pill}
              type="button"
              disabled={submitting}
              onClick={() => handleAddKhushiPromise(pill)}
              className="rounded-2xl border border-[#ECD6E5] bg-[#FDF5F9] px-3.5 py-2 text-left text-xs font-medium text-[#7D365C] transition-all hover:bg-[#F9E3EE] hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              + {pill}
            </button>
          ))}
        </div>

        {/* Custom Promise Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddKhushiPromise(promiseInput);
          }}
          className="mt-4 space-y-3"
        >
          <textarea
            rows={2}
            value={promiseInput}
            onChange={(e) => setPromiseInput(e.target.value)}
            maxLength={350}
            placeholder="Write a personal promise you want to keep starting this birthday..."
            className="w-full rounded-2xl border border-[#E6D4E3] bg-[#FFFBFD] p-3.5 text-sm text-[#3E2133] placeholder:text-[#A38498] focus:border-[#C56391] focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-[#8B687D]">
              Saved in your keepsake &amp; shared with Harsh privately
            </span>
            <button
              type="submit"
              disabled={submitting || promiseInput.trim().length < 3}
              className="btn-shimmer inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#A44872] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.03] hover:bg-[#8E3B61] active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Sealing...' : 'Seal My Promise 💖'}</span>
            </button>
          </div>
        </form>

        {sendStatus && (
          <p className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800 animate-pop-in">
            {sendStatus}
          </p>
        )}

        {khushiPromises.length > 0 && (
          <div className="mt-5 space-y-2">
            <div className="text-xs font-semibold text-[#6F435D]">
              💖 Khushi’s Sealed Promises ({khushiPromises.length})
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {khushiPromises.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-[#F0DCE8] bg-[#FFF8FB] px-3.5 py-2.5 text-xs font-medium text-[#47243A] animate-pop-in"
                >
                  “{entry.text}”
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section 3: Final Keep-Promise Pinky Seal */}
      <div className="mx-auto max-w-xl rounded-3xl border border-[#EAD4E3] bg-gradient-to-br from-[#FFF8FB] via-[#FCEEF5] to-[#F5EEFD] p-6 text-center shadow-md">
        <div className="mb-2 flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 shadow-inner">
            <HandHeart className="h-6 w-6 animate-soft-glow" />
          </div>
        </div>
        <h3 className="font-display text-xl font-semibold text-[#47243A]">
          The Keep-Promise Pinky Seal 🤞💖
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#6E4960]">
          {BIRTHDAY_CONTENT.promisesPage.pinkyPromiseLine}
        </p>

        {!pactSealed ? (
          <button
            type="button"
            disabled={sealedIds.length < 2}
            onClick={handleConfirmPinkySeal}
            className="btn-shimmer mt-5 inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#A44872] px-7 py-3 text-xs font-semibold text-white shadow-md transition-transform hover:scale-105 hover:bg-[#8E3B61] active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <span>
              {sealedIds.length >= 2
                ? 'Lock Our Keep-Promise Seal 🤞💖'
                : `Accept ${2 - sealedIds.length} More Promise(s) Above First`}
            </span>
          </button>
        ) : (
          <div className="mt-5 space-y-3 animate-pop-in">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              <span>Keep-Promise Seal Locked Forever 🤝💖</span>
            </div>
            <div>
              <button
                type="button"
                disabled={!readyToAdvance}
                onClick={() => {
                  soundEffects.playSparkle();
                  advanceFromPage(7);
                }}
                className="btn-shimmer inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#47243A] px-7 py-3 text-sm font-semibold text-amber-100 shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>Open Your “Open When” Envelopes 💌</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
