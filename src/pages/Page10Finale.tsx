import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, DoorClosed, Gift, Info, Lock, Moon, RotateCcw, Send, Sparkles } from 'lucide-react';
import { soundEffects } from '../audio/soundEffects';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { KeepsakeVideoFrame } from '../components/shared/KeepsakeMediaFrame';
import { VoiceNoteCard } from '../components/shared/VoiceNoteCard';
import { BIRTHDAY_CONTENT, GENERATED_ARTWORK } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';
import { sendViaWeb3FormsClient } from '../utils/web3formsClient';

interface FloatingHugHeart {
  id: number;
  offsetX: number;
  emoji: string;
}

export function Page10Finale() {
  const {
    progress,
    updateMilestones,
    replayFromBeginning,
    recordSubmissionCount,
  } = useExperience();
  const { triggerBurst } = useCelebration();
  const doorClosed = progress.milestones.doorClosed;
  const hugCount = progress.milestones.hugCount;

  const [hugHearts, setHugHearts] = useState<FloatingHugHeart[]>([]);
  const [feeling, setFeeling] = useState('');
  const [madeSmile, setMadeSmile] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSendVirtualHug = (e: React.MouseEvent<HTMLButtonElement>) => {
    soundEffects.playSparkle();
    updateMilestones((prev) => ({ ...prev, hugCount: prev.hugCount + 1 }));

    if (typeof window !== 'undefined') {
      triggerBurst({
        kind: 'hearts',
        originX: e.clientX / window.innerWidth,
        originY: e.clientY / window.innerHeight,
        count: 18,
        compact: true,
        colors: ['#F472B6', '#F9A8D4', '#FDE68A', '#C4B5FD'],
        emojis: ['🫂', '💖', '🤍', '✨', '🌸'],
      });
    }

    const icons = ['💖', '🫂', '✨', '🤍', '🌸'];
    const burst = Array.from({ length: 4 }, (_, idx) => ({
      id: Date.now() + idx + Math.random(),
      offsetX: (Math.random() - 0.5) * 90,
      emoji: icons[(hugCount + idx) % icons.length],
    }));
    setHugHearts((prev) => [...prev.slice(-8), ...burst]);
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setFeedbackNotice(null);

    try {
      const counts = recordSubmissionCount('feedback');
      let emailDelivered = false;

      try {
        const response = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            feeling,
            madeSmile,
            message,
            journeyRound: counts.journeyRound,
            submissionNumber: counts.submissionNumber,
            totalSubmissions: counts.totalSubmissions,
          }),
        });
        const data = await response.json().catch(() => ({}));
        emailDelivered = Boolean(response.ok && data.emailDelivered);
      } catch {
        // Continue to client-side Web3Forms fallback
      }

      if (!emailDelivered) {
        const clientEmail = await sendViaWeb3FormsClient({
          subject: 'Khushi Shared Birthday Feedback',
          fromName: "Khushi's Birthday Website",
          fields: {
            Section: 'Chapter 10 — Before the Door Closes',
            'How did you feel while exploring this website?': feeling || 'Not answered',
            'Did this little gift make you happy?': madeSmile || 'Not answered',
            'Is there anything you would like to tell Harsh?': message || 'Not answered',
          },
        });
        if (clientEmail.delivered) {
          emailDelivered = true;
        }
      }

      if (emailDelivered) {
        soundEffects.playCelebration();
        triggerBurst({
          kind: 'hearts',
          originX: 0.5,
          originY: 0.5,
          count: 34,
          colors: ['#F472B6', '#C084FC', '#FDE68A'],
        });
        triggerBurst({
          kind: 'emojis',
          originX: 0.5,
          originY: 0.5,
          count: 14,
          emojis: ['💖', '🎉', '✨', '🌸', '🤍'],
        });
        setFeedbackNotice({
          tone: 'success',
          text: 'Your thoughts have been delivered privately to Harsh. Thank you! 💖',
        });
      } else {
        setFeedbackNotice({
          tone: 'error',
          text: 'Your message is saved right here! If delivery did not go through just now, please try sending again in a moment.',
        });
      }
    } catch {
      setFeedbackNotice({
        tone: 'error',
        text: 'Network error while sending feedback. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseDoor = () => {
    soundEffects.playDoorClose();
    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY: 0.65,
      count: 12,
      emojis: ['🌙', '✨', '🤍', '💜'],
    });
    updateMilestones((prev) => ({ ...prev, doorClosed: true }));
  };

  const handleReopenDoor = () => {
    soundEffects.playEnvelopeOpen();
    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY: 0.65,
      count: 10,
      emojis: ['🌸', '✨', '💖'],
    });
    updateMilestones((prev) => ({ ...prev, doorClosed: false }));
  };

  return (
    <section className="mx-auto max-w-5xl space-y-10 px-4 py-6 text-white sm:px-6 sm:py-10">
      {/* Crescent-Moon Night-Sky Finale Letter Card */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
        className="relative overflow-hidden rounded-3xl border border-amber-200/20 bg-[#1B1D3B]/92 p-6 sm:p-9 shadow-2xl"
      >
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-2 flex items-center justify-center gap-2.5 text-xl">
            <span className="animate-float-slow inline-block">🌙</span>
            <Moon className="h-6 w-6 fill-amber-200/30 text-amber-200 animate-soft-glow" />
            <span className="animate-float-bob inline-block">✨</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-amber-50 sm:text-4xl">
            {BIRTHDAY_CONTENT.finale.heading}
          </h1>
          <p className="mt-1 text-sm font-medium text-amber-200/90">
            {BIRTHDAY_CONTENT.finale.subHeading}
          </p>
          <p className="mx-auto mt-3 max-w-xl rounded-2xl border border-amber-200/20 bg-black/20 px-4 py-2 text-xs italic text-indigo-100">
            “{BIRTHDAY_CONTENT.finale.crescentQuote}”
          </p>
        </div>

        <div className="stationery-lined mx-auto mt-6 max-w-2xl space-y-4 rounded-2xl border border-white/60 bg-[#FFFDF8] px-5 py-6 text-sm sm:text-base leading-relaxed text-[#3F2E4D] shadow-lg">
          {BIRTHDAY_CONTENT.finale.goodbyeLetter.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
          <p className="pt-2 whitespace-pre-line font-display text-base font-semibold text-[#6F4C8E]">
            {BIRTHDAY_CONTENT.finale.goodbyeLetter.signOff}
          </p>
        </div>
      </motion.div>

      {/* Finale Video & Spoiler-Free Surprise Vault */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="mx-auto w-full max-w-[360px] aspect-[3/4]">
            <KeepsakeVideoFrame asset={BIRTHDAY_CONTENT.finale.finaleVideo} />
          </div>
        </div>
        <div className="lg:col-span-5">
          {BIRTHDAY_CONTENT.finale.closingVoiceNote.src.trim().length > 0 ? (
            <div className="text-[#2D223B]">
              <VoiceNoteCard item={BIRTHDAY_CONTENT.finale.closingVoiceNote} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-amber-200/25 bg-[#1B1D3B]/92 p-6 sm:p-7 text-center text-white shadow-xl">
              <div className="relative mb-3.5 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ring-2 ring-amber-200/35">
                <Gift className="h-6 w-6 text-amber-200" />
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-200 text-[#1B1D3B] shadow-xs">
                  <Lock className="h-3 w-3" />
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/25 bg-white/10 px-3 py-0.5 text-[11px] font-semibold text-amber-200">
                <Sparkles className="h-3 w-3" />
                <span>Locked Keepsake</span>
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-amber-50">
                One More Quiet Surprise… 🤫✨
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-indigo-100/85">
                Something extra personal is still tucked safely behind this lock—no spoilers tonight!
                Come back later to see what opens right beside this video. 🎁🌙
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Virtual Hug Counter Station */}
      <div className="relative overflow-hidden rounded-3xl border border-pink-300/30 bg-gradient-to-br from-[#2B1F4A]/95 via-[#3A2455]/95 to-[#462758]/95 p-6 sm:p-8 text-center shadow-xl">
        <div className="mx-auto flex max-w-xl flex-col items-center">
          <div className="mb-3 h-20 w-20 overflow-hidden rounded-full border-2 border-pink-200/70 shadow-lg">
            <img
              src={GENERATED_ARTWORK.teddyKeepsake}
              alt="Keepsake hug illustration"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <h2 className="font-display text-2xl font-semibold text-amber-50">
            {BIRTHDAY_CONTENT.finale.virtualHug.title}
          </h2>
          <p className="mt-1.5 text-xs text-pink-100/85">
            {BIRTHDAY_CONTENT.finale.virtualHug.subtitle}
          </p>

          <div className="relative mt-6 inline-flex flex-col items-center">
            {hugHearts.map((h) => (
              <span
                key={h.id}
                style={{ left: `calc(50% + ${h.offsetX}px)` }}
                className="pointer-events-none absolute -top-4 text-xl animate-heart-cascade"
              >
                {h.emoji}
              </span>
            ))}

            <button
              type="button"
              onClick={handleSendVirtualHug}
              className="btn-shimmer flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-pink-200/80 bg-gradient-to-br from-rose-400 via-pink-500 to-purple-500 text-white shadow-[0_0_32px_rgba(244,114,182,0.45)] transition-transform hover:scale-110 active:scale-90 cursor-pointer"
            >
              <span className="text-3xl">🫂</span>
              <span className="mt-0.5 text-[10px] font-bold tracking-wide uppercase">Hug!</span>
            </button>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-pink-200/30 bg-white/10 px-4 py-1.5 text-xs font-semibold text-pink-100 tabular-nums">
            <span>Hugs sent: {hugCount} 💖</span>
          </div>
        </div>
      </div>

      {/* Experience Feedback Form */}
      <div className="rounded-3xl border border-white/15 bg-[#1B1D3B]/92 p-6 sm:p-8 shadow-sm">
        <h2 className="font-display text-2xl font-semibold text-amber-50">
          💌 Before the Door Closes — Share How This Felt
        </h2>
        <p className="mt-1 text-xs text-indigo-100/80">
          {BIRTHDAY_CONTENT.finale.feedbackPrivacyNotice}
        </p>

        <form onSubmit={handleFeedbackSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-amber-100">
                How did you feel while exploring this website?
              </label>
              <input
                type="text"
                value={feeling}
                onChange={(e) => setFeeling(e.target.value)}
                maxLength={200}
                placeholder="e.g., Surprised, touched, smiling..."
                className="mt-1.5 w-full rounded-xl border border-white/20 bg-[#151531]/85 px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/50 focus:border-amber-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-100">
                Did this little gift make you happy?
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {['Yes, so much! 💖', 'Made me smile 😊', 'Loved every part ✨'].map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setMadeSmile(choice)}
                    className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      madeSmile === choice
                        ? 'bg-amber-300 text-[#1F1736] scale-[1.03]'
                        : 'border border-white/20 bg-white/10 text-indigo-100 hover:bg-white/20'
                    }`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-100">
              Is there anything you would like to tell Harsh?
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1500}
              placeholder="Write anything in your heart..."
              className="mt-1.5 w-full rounded-xl border border-white/20 bg-[#151531]/85 p-3.5 text-sm text-white placeholder:text-indigo-200/50 focus:border-amber-200 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || (!feeling.trim() && !madeSmile && message.trim().length < 2)}
            className="btn-shimmer inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-amber-200 px-5 py-2.5 text-xs font-semibold text-[#1D1635] shadow-sm transition-transform hover:scale-[1.03] hover:bg-amber-100 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? 'Sending to Harsh...' : 'Send Feedback Privately 💖'}</span>
          </button>

          {feedbackNotice && (
            <div
              className={`animate-pop-in flex items-start gap-2 rounded-2xl border p-3.5 text-xs ${
                feedbackNotice.tone === 'success'
                  ? 'border-emerald-300/40 bg-emerald-950/60 text-emerald-100'
                  : 'border-rose-300/40 bg-rose-950/60 text-rose-100'
              }`}
            >
              {feedbackNotice.tone === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{feedbackNotice.text}</span>
            </div>
          )}
        </form>
      </div>

      {/* Spoiler-Free Teaser Right Before the Closing Door */}
      <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-amber-200/35 bg-gradient-to-br from-[#1C1E40]/95 via-[#261E49]/95 to-[#1A1A36]/95 p-7 text-center shadow-2xl">
        <div className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 shadow-md ring-4 ring-amber-200/20">
          <Gift className="h-7 w-7 text-amber-200" />
          <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-200 text-[#1B1D3B] shadow-xs">
            <Lock className="h-3.5 w-3.5" />
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/25 bg-white/10 px-3.5 py-1 text-[11px] font-semibold text-amber-200">
          <Sparkles className="h-3 w-3" />
          <span>Before These Doors Close · No Spoilers</span>
        </span>

        <h2 className="mt-3 font-display text-2xl font-semibold text-amber-50 sm:text-[26px]">
          This Website Isn’t All — More Surprises Coming Soon… ✨🎁
        </h2>
        <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-indigo-100/90">
          Even when this little world closes for tonight, the surprises aren’t over yet! Beyond this
          website, a few more thoughtful things are quietly being prepared just for you—no spoilers
          just yet.
        </p>
        <p className="mt-4 text-xs font-semibold text-amber-200/95">
          Stay tuned, Khushi — Harsh still has more surprises waiting for you! 🤫🌙💖
        </p>
      </div>

      {/* Dimensional Closing Door Ceremony Mirroring Chapter 1 */}
      <div className="mx-auto max-w-md text-center">
        <div className="relative mx-auto aspect-[3/4] w-full overflow-hidden rounded-t-[165px] rounded-b-3xl border-[6px] border-[#DFCBEF]/70 bg-[#2D223E] shadow-2xl perspective-1200">
          <img
            src={GENERATED_ARTWORK.doorFrame}
            alt="Birthday archway finale"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />

          <div
            style={{
              transformOrigin: 'left center',
              transform: doorClosed ? 'rotateY(0deg)' : 'rotateY(-84deg)',
              transition: 'transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#BFA3D8] bg-gradient-to-br from-[#F7EFFE] via-[#E3CEF4] to-[#CBB1E4] shadow-[inset_-8px_0_18px_rgba(88,54,126,0.16)] preserve-3d"
          >
            <div className="absolute left-0 top-[24%] h-7 w-2.5 rounded-r-sm bg-gradient-to-b from-amber-200 to-amber-500" />
            <div className="absolute left-0 bottom-[22%] h-7 w-2.5 rounded-r-sm bg-gradient-to-b from-amber-200 to-amber-500" />
            <div className="m-3.5 flex h-[calc(100%-1.75rem)] flex-col justify-between rounded-tl-[125px] rounded-bl-xl border-2 border-white/75 p-3">
              <div className="h-[46%] rounded-tl-[98px] border-2 border-[#C8AEDF]/75 bg-[#FBF7FF]/45" />
              <div className="ml-auto my-2 h-6 w-6 rounded-full bg-gradient-to-br from-amber-100 to-amber-500 shadow-md ring-2 ring-white/80" />
              <div className="h-[34%] rounded-lg border-2 border-[#C8AEDF]/75 bg-[#FBF7FF]/45" />
            </div>
          </div>

          <div
            style={{
              transformOrigin: 'right center',
              transform: doorClosed ? 'rotateY(0deg)' : 'rotateY(84deg)',
              transition: 'transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#BFA3D8] bg-gradient-to-bl from-[#F7EFFE] via-[#E3CEF4] to-[#CBB1E4] shadow-[inset_8px_0_18px_rgba(88,54,126,0.16)] preserve-3d"
          >
            <div className="absolute right-0 top-[24%] h-7 w-2.5 rounded-l-sm bg-gradient-to-b from-amber-200 to-amber-500" />
            <div className="absolute right-0 bottom-[22%] h-7 w-2.5 rounded-l-sm bg-gradient-to-b from-amber-200 to-amber-500" />
            <div className="m-3.5 flex h-[calc(100%-1.75rem)] flex-col justify-between rounded-tr-[125px] rounded-br-xl border-2 border-white/75 p-3">
              <div className="h-[46%] rounded-tr-[98px] border-2 border-[#C8AEDF]/75 bg-[#FBF7FF]/45" />
              <div className="mr-auto my-2 h-6 w-6 rounded-full bg-gradient-to-br from-amber-100 to-amber-500 shadow-md ring-2 ring-white/80" />
              <div className="h-[34%] rounded-lg border-2 border-[#C8AEDF]/75 bg-[#FBF7FF]/45" />
            </div>
          </div>

          <div
            className={`relative z-20 flex h-full flex-col items-center justify-center p-6 transition-opacity duration-700 ${
              doorClosed ? 'opacity-100 delay-700' : 'opacity-90'
            }`}
          >
            {doorClosed ? (
              <div className="max-h-[92%] w-full max-w-[290px] overflow-y-auto rounded-3xl border border-white/75 bg-white/95 p-4 text-[#332245] shadow-xl animate-pop-in">
                <div className="mb-1 text-lg">🌙 ✨ 💖</div>
                <h3 className="font-display text-lg font-semibold leading-snug">
                  {BIRTHDAY_CONTENT.finale.closingCaption}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#614D78]">
                  Replay the whole experience again anytime—your sent wishes &amp; messages to Harsh stay safely kept.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleReopenDoor}
                    className="btn-shimmer inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#8663AD] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#735298] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reopen This Door ✨</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playSparkle();
                      replayFromBeginning('fresh');
                    }}
                    className="min-h-[40px] rounded-xl border border-[#D8C7EB] bg-[#FAF6FF] px-3 py-1.5 text-[11px] font-semibold text-[#4B326B] hover:bg-[#F2E9FC] cursor-pointer"
                  >
                    Fresh Story Replay (Start From Ch. 1) 🎁
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playSparkle();
                      replayFromBeginning('keep-unlocked');
                    }}
                    className="min-h-[38px] rounded-xl border border-[#E6DCF2] bg-white px-3 py-1.5 text-[11px] font-medium text-[#664F84] hover:bg-[#FAF6FF] cursor-pointer"
                  >
                    Replay Animations · Keep Chapters Open 🔄
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCloseDoor}
                className="btn-shimmer inline-flex min-h-[54px] items-center gap-2 rounded-full bg-[#362643] px-7 py-3.5 text-sm font-semibold text-amber-100 shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <DoorClosed className="h-5 w-5" />
                <span>Close the Door Gently 🌙</span>
              </button>
            )}
          </div>
        </div>
        <div className="mx-auto -mt-2 h-7 w-[92%] rounded-b-2xl border-t-2 border-[#EFE0CE] bg-gradient-to-b from-[#DFC3A3] via-[#CEAC87] to-[#B7916B] shadow-md" />
      </div>
    </section>
  );
}
