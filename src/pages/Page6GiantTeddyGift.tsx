import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Heart, MessageCircleHeart, Sparkles, Volume2 } from 'lucide-react';
import { useAudioCoordinator } from '../audio/AudioContext';
import { soundEffects } from '../audio/soundEffects';
import { speakAsTeddy, stopTeddySpeech } from '../audio/teddyVoice';
import { useCelebration } from '../components/shared/CelebrationCanvas';
import { BIRTHDAY_CONTENT } from '../content/birthdayContent';
import { useExperience } from '../state/ExperienceContext';

type TeddyReactionMode = 'idle' | 'boop' | 'tickle' | 'wave' | 'talk';

export function Page6GiantTeddyGift() {
  const { progress, updateMilestones, advanceFromPage, isPageReadyToAdvance } = useExperience();
  const { triggerBurst } = useCelebration();
  const { sfxMuted, setBgmDucking } = useAudioCoordinator();

  const knocks = progress.milestones.teddyKnocks;
  const boxOpened = progress.milestones.teddyBoxOpened;

  const [lidFlying, setLidFlying] = useState(false);
  const [speechText, setSpeechText] = useState<string>(BIRTHDAY_CONTENT.giantTeddyGift.revealGreeting);
  const [speechKey, setSpeechKey] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [reaction, setReaction] = useState<TeddyReactionMode>('idle');
  const [blinking, setBlinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const boxRef = useRef<HTMLDivElement | null>(null);
  const bearRef = useRef<HTMLDivElement | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const speakDelayRef = useRef<number | null>(null);
  const blinkTimerRef = useRef<number | null>(null);
  const knockOpenTimerRef = useRef<number | null>(null);

  const readyToAdvance = isPageReadyToAdvance(6);

  const sayLine = useCallback(
    (line: string, pitch = 1.48, rate = 0.98) => {
      if (sfxMuted) {
        setIsSpeaking(false);
        setBgmDucking(false);
        return;
      }

      speakAsTeddy(line, {
        pitch,
        rate,
        muted: sfxMuted,
        onStart: () => {
          setBgmDucking(true);
          setIsSpeaking(true);
        },
        onEnd: () => {
          setIsSpeaking(false);
          setBgmDucking(false);
        },
      });
    },
    [setBgmDucking, sfxMuted],
  );

  // Warm browser voices list early & stop speech cleanly on unmount or mute
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // Ignore browser speech edge cases
      }
    }
    return () => {
      if (reactionTimerRef.current !== null) window.clearTimeout(reactionTimerRef.current);
      if (speakDelayRef.current !== null) window.clearTimeout(speakDelayRef.current);
      if (blinkTimerRef.current !== null) window.clearTimeout(blinkTimerRef.current);
      if (knockOpenTimerRef.current !== null) window.clearTimeout(knockOpenTimerRef.current);
      stopTeddySpeech();
      setBgmDucking(false);
    };
  }, [setBgmDucking]);

  useEffect(() => {
    if (sfxMuted) {
      stopTeddySpeech();
      setIsSpeaking(false);
      setBgmDucking(false);
    }
  }, [setBgmDucking, sfxMuted]);

  // Subtle natural blinking when Teddy is alive on stage
  useEffect(() => {
    if (!boxOpened) return;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimerRef.current = window.setTimeout(() => setBlinking(false), 150);
    }, 3400);
    return () => {
      window.clearInterval(interval);
      if (blinkTimerRef.current !== null) window.clearTimeout(blinkTimerRef.current);
    };
  }, [boxOpened]);

  const triggerReaction = (
    mode: TeddyReactionMode,
    line: string,
    emojis: string[],
    originY = 0.48,
    pitch = 1.48,
  ) => {
    setReaction(mode);
    setSpeechText(line);
    setSpeechKey((k) => k + 1);
    updateMilestones((prev) => ({ ...prev, teddyPetCount: prev.teddyPetCount + 1 }));

    sayLine(line, pitch, 0.98);

    bearRef.current?.animate?.(
      mode === 'tickle'
        ? [
            { transform: 'scale(1) rotate(0deg)' },
            { transform: 'scale(1.06, 0.94) rotate(-4deg)' },
            { transform: 'scale(0.96, 1.05) rotate(4deg)' },
            { transform: 'scale(1.03, 0.98) rotate(-2deg)' },
            { transform: 'scale(1) rotate(0deg)' },
          ]
        : [
            { transform: 'translateY(0) scale(1)' },
            { transform: 'translateY(-14px) scale(1.04)' },
            { transform: 'translateY(0) scale(1)' },
          ],
      { duration: 480, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
    );

    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY,
      count: 10,
      compact: true,
      emojis,
    });

    if (reactionTimerRef.current !== null) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => setReaction('idle'), 1100);
  };

  const handleKnockBox = () => {
    if (boxOpened || lidFlying) return;

    const nextKnocks = knocks + 1;
    soundEffects.playKnock();

    boxRef.current?.animate?.(
      [
        { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)' },
        { transform: 'translate3d(-10px, -6px, 0) rotate(-4deg) scale(1.03)' },
        { transform: 'translate3d(10px, -4px, 0) rotate(4deg) scale(1.03)' },
        { transform: 'translate3d(-6px, -2px, 0) rotate(-2deg) scale(1.01)' },
        { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)' },
      ],
      { duration: 420, easing: 'ease-out' },
    );

    triggerBurst({
      kind: 'emojis',
      originX: 0.5,
      originY: 0.5,
      count: 7,
      compact: true,
      emojis: nextKnocks >= 3 ? ['🎁', '🧸', '🎉', '✨'] : ['✊', '❓', '✨', '👀'],
    });

    if (nextKnocks < 3) {
      updateMilestones((prev) => ({ ...prev, teddyKnocks: nextKnocks }));
      const promptLine = BIRTHDAY_CONTENT.giantTeddyGift.knockPrompts[nextKnocks - 1];
      if (promptLine) {
        if (speakDelayRef.current !== null) window.clearTimeout(speakDelayRef.current);
        speakDelayRef.current = window.setTimeout(() => {
          sayLine(promptLine, 1.56, 1.02);
        }, 140);
      }
      return;
    }

    // 3rd Knock: lid pops flying off and Giant Alive Teddy jumps out speaking Birthday Greeting!
    setLidFlying(true);
    updateMilestones((prev) => ({ ...prev, teddyKnocks: 3 }));

    if (knockOpenTimerRef.current !== null) window.clearTimeout(knockOpenTimerRef.current);
    knockOpenTimerRef.current = window.setTimeout(() => {
      soundEffects.playTeddyBoing();
      triggerBurst({
        kind: 'confetti',
        originX: 0.5,
        originY: 0.45,
        count: 68,
        colors: ['#F472B6', '#FDE68A', '#C4B5FD', '#FBCFE8', '#A7F3D0'],
      });
      triggerBurst({
        kind: 'emojis',
        originX: 0.5,
        originY: 0.44,
        count: 16,
        emojis: ['🧸', '🎉', '💖', '🎂', '✨'],
      });
      const greeting = BIRTHDAY_CONTENT.giantTeddyGift.revealGreeting;
      setSpeechText(greeting);
      setSpeechKey((k) => k + 1);
      updateMilestones((prev) => ({
        ...prev,
        teddyKnocks: 3,
        teddyBoxOpened: true,
      }));
      setLidFlying(false);

      if (speakDelayRef.current !== null) window.clearTimeout(speakDelayRef.current);
      speakDelayRef.current = window.setTimeout(() => {
        sayLine(greeting, 1.48, 0.96);
      }, 260);
    }, 360);
  };

  const handleCycleSpeech = () => {
    soundEffects.playGiggle();
    const lines = BIRTHDAY_CONTENT.giantTeddyGift.speechLines;
    const nextLine = lines[lineIndex % lines.length];
    setLineIndex((i) => i + 1);
    triggerReaction('talk', nextLine, ['💬', '🧸', '💖', '✨'], 0.42, 1.48);
  };

  const handleBoopNose = () => {
    soundEffects.playGiggle();
    triggerReaction(
      'boop',
      'Boop!! 👃✨ Happy Birthday, Khushi!! That nose tickles—you just made me blush!',
      ['💖', '😊', '✨', '🌸'],
      0.38,
      1.56,
    );
  };

  const handleTickleTummy = () => {
    soundEffects.playGiggle();
    triggerReaction(
      'tickle',
      'Hehe that tickles, Khushi!! 😂💛 Harsh stuffed me with extra smiles and birthday wishes just for you!',
      ['😂', '💛', '🧸', '🎉'],
      0.52,
      1.58,
    );
  };

  const handleWavePaw = () => {
    soundEffects.playSparkle();
    triggerReaction(
      'wave',
      'High-paw, Khushi!! 🐾🎉 May your whole year be gentle, bright, and wonderfully happy!',
      ['🐾', '🎉', '⭐', '💖'],
      0.46,
      1.5,
    );
  };

  const knockHint =
    knocks === 1
      ? BIRTHDAY_CONTENT.giantTeddyGift.knockPrompts[0]
      : knocks === 2
        ? BIRTHDAY_CONTENT.giantTeddyGift.knockPrompts[1]
        : 'Tap the giant rattling box to knock! (3 knocks to open)';

  return (
    <section className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      {/* Chapter Header */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
        className="text-center"
      >
        <div className="mb-1 flex items-center justify-center gap-2 text-xl">
          <span className="animate-float-slow inline-block">🎁</span>
          <span className="animate-soft-glow inline-block">✨</span>
          <span className="animate-float-bob inline-block">🧸</span>
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#48263C] sm:text-4xl">
          {BIRTHDAY_CONTENT.giantTeddyGift.heading}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-[#764C64]">
          {BIRTHDAY_CONTENT.giantTeddyGift.subtitle}
        </p>
      </motion.div>

      {/* Main Interactive Gift Box -> Giant Alive Speaking Teddy Stage */}
      <div className="relative overflow-hidden rounded-3xl border border-[#ECD6E5] bg-gradient-to-b from-[#FFFDF9] via-[#FFF6FA] to-[#F7EEFD] p-6 sm:p-10 shadow-xl">
        {!boxOpened ? (
          <div className="flex flex-col items-center py-4 text-center">
            {/* Suspense Knock Bubble */}
            <div
              key={`knock-${knocks}`}
              className="mb-6 inline-flex min-h-[48px] max-w-md items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#4B2940] shadow-md animate-pop-in"
            >
              {isSpeaking && <Volume2 className="h-4 w-4 shrink-0 text-rose-500 animate-pulse" />}
              <span>{knockHint}</span>
            </div>

            {/* Giant Rattling Gift Box */}
            <div
              ref={boxRef}
              onClick={handleKnockBox}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleKnockBox();
                }
              }}
              aria-label="Knock on the giant gift box"
              className="group relative flex flex-col items-center cursor-pointer select-none focus:outline-none"
            >
              <div className="animate-gift-float relative flex flex-col items-center">
                {/* Big Satin Bow + Popping Lid */}
                <div
                  style={{
                    transform: lidFlying
                      ? 'translateY(-95px) rotate(-18deg) scale(1.06)'
                      : knocks === 2
                        ? 'translateY(-8px) rotate(2deg)'
                        : knocks === 1
                          ? 'translateY(-3px) rotate(-1.5deg)'
                          : 'translateY(0)',
                    opacity: lidFlying ? 0 : 1,
                    transition: 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 320ms ease',
                  }}
                  className="relative z-20 flex flex-col items-center"
                >
                  <div className="-mb-2 flex items-center justify-center">
                    <div className="h-9 w-12 -rotate-18 rounded-full border-4 border-rose-500 bg-rose-300/75 shadow-sm" />
                    <div className="z-10 -mx-2 h-6 w-6 rounded-full bg-rose-600 shadow-md ring-2 ring-rose-200" />
                    <div className="h-9 w-12 rotate-18 rounded-full border-4 border-rose-500 bg-rose-300/75 shadow-sm" />
                  </div>
                  <div className="relative h-12 w-64 sm:w-76 rounded-2xl border-2 border-white/80 bg-gradient-to-r from-rose-200 via-pink-200 to-amber-100 shadow-lg">
                    <div className="mx-auto h-full w-10 bg-gradient-to-b from-rose-500 to-rose-600 shadow-inner" />
                  </div>
                </div>

                {/* Giant Box Body */}
                <div className="relative -mt-1 flex h-52 w-58 sm:h-60 sm:w-70 flex-col items-center justify-center rounded-b-3xl border-2 border-white/80 bg-gradient-to-br from-pink-100 via-rose-200 to-purple-200 shadow-2xl">
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-gradient-to-b from-rose-500 via-rose-500 to-rose-600 opacity-85" />
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 bg-gradient-to-r from-rose-400 via-rose-500 to-rose-400 opacity-85" />

                  <div className="relative z-10 rounded-2xl border border-amber-200 bg-[#FFFDF8]/95 px-4 py-2.5 text-center shadow-md transition-transform group-hover:scale-105">
                    <div className="text-[10px] font-bold tracking-wider uppercase text-rose-500">
                      Special Delivery
                    </div>
                    <div className="font-display text-base font-bold text-[#47243A]">
                      For Khushi 🧸💖
                    </div>
                  </div>
                </div>
              </div>

              <div className="animate-gift-shadow mt-3 h-4 w-52 rounded-full bg-gradient-to-r from-transparent via-[#B98EA8]/35 to-transparent" />
            </div>

            {/* Knock Button & Progress */}
            <div className="mt-6 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleKnockBox}
                className="btn-shimmer inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#A44872] px-7 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>✊ Knock on the Giant Box ({knocks}/3)</span>
              </button>
              <div className="flex items-center gap-2">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-2.5 w-8 rounded-full transition-colors duration-300 ${
                      knocks >= step ? 'bg-rose-500' : 'bg-rose-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 56, scale: 0.62 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18 }}
            className="flex flex-col items-center text-center"
          >
            {/* Interactive Speaking Speech Bubble (tap bubble anytime to hear Teddy repeat it!) */}
            <button
              type="button"
              key={speechKey}
              onClick={() => sayLine(speechText)}
              title="Tap to hear Teddy say this again"
              className="group relative mb-5 max-w-lg rounded-3xl border-2 border-amber-200 bg-white px-6 py-4 text-sm sm:text-base font-semibold leading-relaxed text-[#45243A] shadow-lg animate-pop-in transition-transform hover:scale-[1.015] cursor-pointer text-center"
            >
              <div className="flex items-start justify-center gap-2.5">
                <Volume2
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    isSpeaking ? 'text-rose-500 animate-pulse' : 'text-[#A44872]/75 group-hover:text-rose-500'
                  }`}
                />
                <span>{speechText}</span>
              </div>
              <div className="mt-1 text-[10px] font-medium text-[#8C687E]">
                {isSpeaking ? 'Teddy is speaking in a cute voice… 🧸🔊' : 'Tap bubble to hear Teddy say this again 🔊'}
              </div>
              <div
                aria-hidden="true"
                className="absolute -bottom-2.5 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-amber-200 bg-white"
              />
            </button>

            {/* Interactive Alive Giant Plush Teddy Jumping Out of Box Base */}
            <div ref={bearRef} className="relative flex flex-col items-center">
              <div className="relative h-[290px] w-[260px] sm:h-[320px] sm:w-[290px] select-none">
                <svg
                  viewBox="0 0 280 300"
                  className="h-full w-full"
                  aria-label="Giant animated plush birthday teddy bear for Khushi"
                >
                  <defs>
                    <radialGradient id="furMain" cx="45%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#E4B184" />
                      <stop offset="65%" stopColor="#C88D5C" />
                      <stop offset="100%" stopColor="#A96E42" />
                    </radialGradient>
                    <radialGradient id="furMuzzle" cx="50%" cy="40%" r="60%">
                      <stop offset="0%" stopColor="#FFF6EA" />
                      <stop offset="100%" stopColor="#F2D7BA" />
                    </radialGradient>
                    <radialGradient id="earInner" cx="50%" cy="50%" r="55%">
                      <stop offset="0%" stopColor="#FBB6CE" />
                      <stop offset="100%" stopColor="#F472B6" />
                    </radialGradient>
                  </defs>

                  {/* Left & Right Rounded Ears */}
                  <g className={reaction === 'boop' ? 'origin-center -translate-y-1 transition-transform' : ''}>
                    <circle cx="76" cy="54" r="30" fill="url(#furMain)" />
                    <circle cx="76" cy="56" r="16" fill="url(#earInner)" opacity="0.88" />
                    <circle cx="204" cy="54" r="30" fill="url(#furMain)" />
                    <circle cx="204" cy="56" r="16" fill="url(#earInner)" opacity="0.88" />
                  </g>

                  {/* Cute Little Birthday Party Hat */}
                  <polygon points="140,8 116,48 164,48" fill="#EC4899" />
                  <polygon points="140,8 128,48 148,48" fill="#FDE68A" opacity="0.65" />
                  <circle cx="140" cy="8" r="7" fill="#FDE047" />

                  {/* Fluffy Head */}
                  <ellipse cx="140" cy="98" rx="68" ry="60" fill="url(#furMain)" />

                  {/* Left Arm */}
                  <ellipse cx="64" cy="182" rx="24" ry="38" transform="rotate(24 64 182)" fill="url(#furMain)" />
                  <circle cx="52" cy="204" r="13" fill="url(#furMuzzle)" opacity="0.85" />

                  {/* Right Waving Arm */}
                  <g
                    style={{
                      transformOrigin: '198px 168px',
                      transform: reaction === 'wave' || isSpeaking ? 'rotate(-30deg)' : 'rotate(-10deg)',
                      transition: 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                  >
                    <ellipse cx="216" cy="172" rx="24" ry="38" transform="rotate(-24 216 172)" fill="url(#furMain)" />
                    <circle cx="228" cy="150" r="13" fill="url(#furMuzzle)" opacity="0.85" />
                  </g>

                  {/* Big Breathing Plush Body */}
                  <ellipse cx="140" cy="202" rx="66" ry="68" fill="url(#furMain)" />
                  <ellipse cx="140" cy="204" rx="45" ry="50" fill="url(#furMuzzle)" />

                  {/* Cozy Ribbon Collar */}
                  <rect x="98" y="146" width="84" height="14" rx="7" fill="#E11D48" />
                  <circle cx="140" cy="154" r="9" fill="#FB7185" />

                  {/* Heart Plush Patch "Khushi" */}
                  <path
                    d="M140 228 C115 212 108 192 122 183 C131 178 138 184 140 190 C142 184 149 178 158 183 C172 192 165 212 140 228 Z"
                    fill="#F43F5E"
                  />
                  <text
                    x="140"
                    y="207"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="700"
                  >
                    Khushi
                  </text>

                  {/* Feet Paws Peeking Over Box Rim */}
                  <ellipse cx="95" cy="252" rx="24" ry="18" fill="url(#furMain)" />
                  <ellipse cx="95" cy="253" rx="14" ry="10" fill="url(#furMuzzle)" />
                  <ellipse cx="185" cy="252" rx="24" ry="18" fill="url(#furMain)" />
                  <ellipse cx="185" cy="253" rx="14" ry="10" fill="url(#furMuzzle)" />

                  {/* Eyes (Blink Smoothly!) */}
                  {blinking ? (
                    <>
                      <path d="M107 90 Q115 95 123 90" stroke="#2D1B18" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                      <path d="M157 90 Q165 95 173 90" stroke="#2D1B18" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                    </>
                  ) : (
                    <>
                      <circle cx="115" cy="88" r="8" fill="#231412" />
                      <circle cx="112.5" cy="85.5" r="2.8" fill="#FFFFFF" />
                      <circle cx="165" cy="88" r="8" fill="#231412" />
                      <circle cx="162.5" cy="85.5" r="2.8" fill="#FFFFFF" />
                    </>
                  )}

                  {/* Rosy Glowing Cheeks */}
                  <ellipse
                    cx="94"
                    cy="104"
                    rx="12"
                    ry="7"
                    fill="#FB7185"
                    opacity={reaction === 'boop' || isSpeaking ? 0.85 : 0.45}
                  />
                  <ellipse
                    cx="186"
                    cy="104"
                    rx="12"
                    ry="7"
                    fill="#FB7185"
                    opacity={reaction === 'boop' || isSpeaking ? 0.85 : 0.45}
                  />

                  {/* Cream Snout, Cute Nose & Animated Talking/Smiling Mouth */}
                  <ellipse cx="140" cy="112" rx="28" ry="22" fill="url(#furMuzzle)" />
                  <ellipse cx="140" cy="103" rx="10" ry="7" fill="#3B201A" />
                  <ellipse cx="137" cy="101" rx="3" ry="1.8" fill="#FFFFFF" opacity="0.55" />
                  {isSpeaking ? (
                    <ellipse cx="140" cy="121" rx="9" ry="7" fill="#E11D48" stroke="#3B201A" strokeWidth="2.5">
                      <animate attributeName="ry" values="3;8;4;7;3" dur="0.34s" repeatCount="indefinite" />
                    </ellipse>
                  ) : (
                    <path
                      d="M126 116 Q140 129 154 116"
                      stroke="#3B201A"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      fill="none"
                    />
                  )}
                </svg>

                {/* Invisible Interactive Hitboxes directly on Bear */}
                <button
                  type="button"
                  onClick={handleBoopNose}
                  aria-label="Boop Teddy's nose"
                  title="Boop nose!"
                  className="absolute left-1/2 top-[30%] h-11 w-14 -translate-x-1/2 rounded-full hover:bg-rose-400/10 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={handleTickleTummy}
                  aria-label="Tickle Teddy's tummy"
                  title="Tickle tummy!"
                  className="absolute left-1/2 top-[56%] h-20 w-24 -translate-x-1/2 rounded-full hover:bg-amber-300/10 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={handleWavePaw}
                  aria-label="Tap Teddy's waving paw"
                  title="High-paw!"
                  className="absolute right-[8%] top-[44%] h-16 w-14 rounded-full hover:bg-pink-400/10 cursor-pointer"
                />
              </div>

              {/* Opened Box Base Framing Teddy */}
              <div className="relative -mt-6 flex h-16 w-64 sm:w-76 items-center justify-center rounded-b-3xl border-2 border-white/80 bg-gradient-to-br from-pink-100 via-rose-200 to-purple-200 shadow-lg">
                <div className="h-full w-10 bg-rose-500/80" />
                <span className="absolute rounded-full bg-white/95 px-3 py-0.5 text-[11px] font-bold text-[#6E3554] shadow-xs">
                  🎁 Unboxed With Joy · Tap Teddy Anywhere!
                </span>
              </div>
            </div>

            {/* Interactive Plush Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleCycleSpeech}
                className="btn-shimmer inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#A44872] px-5 py-2 text-xs font-semibold text-white shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <MessageCircleHeart className="h-4 w-4" />
                <span>Hear Teddy Speak 💬</span>
              </button>
              <button
                type="button"
                onClick={handleBoopNose}
                className="min-h-[42px] rounded-full border border-[#EAD4E3] bg-white px-4 py-2 text-xs font-semibold text-[#663653] shadow-2xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                👃 Boop Nose
              </button>
              <button
                type="button"
                onClick={handleTickleTummy}
                className="min-h-[42px] rounded-full border border-[#EAD4E3] bg-white px-4 py-2 text-xs font-semibold text-[#663653] shadow-2xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                💛 Tickle Tummy
              </button>
              <button
                type="button"
                onClick={handleWavePaw}
                className="min-h-[42px] rounded-full border border-[#EAD4E3] bg-white px-4 py-2 text-xs font-semibold text-[#663653] shadow-2xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                🐾 High-Paw
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Next Chapter CTA */}
      {boxOpened && (
        <div className="mx-auto max-w-xl rounded-3xl border border-[#EAD4E3] bg-white/92 p-6 text-center shadow-sm animate-pop-in">
          <div className="mb-2 flex items-center justify-center gap-1.5 text-rose-500">
            <Heart className="h-5 w-5 animate-soft-glow" />
            <Sparkles className="h-4 w-4 text-amber-400" />
          </div>
          <h2 className="font-display text-xl font-semibold text-[#47243A]">
            Ready for Promises Kept Between Us?
          </h2>
          <p className="mt-1.5 text-xs text-[#714D63]">
            Teddy is cheering for you—step forward whenever you’re ready to seal your promises!
          </p>
          <button
            type="button"
            disabled={!readyToAdvance}
            onClick={() => {
              stopTeddySpeech();
              setBgmDucking(false);
              soundEffects.playSparkle();
              advanceFromPage(6);
            }}
            className="btn-shimmer mt-5 inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#47243A] px-7 py-3 text-sm font-semibold text-amber-100 shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span>Continue to Chapter 7: Promises 🤝</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}
