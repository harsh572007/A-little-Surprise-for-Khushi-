import React from 'react';

export type BackdropMood =
  | 'lavender'
  | 'blush'
  | 'honey'
  | 'chamomile'
  | 'twilight'
  | 'teddy'
  | 'rose'
  | 'almond'
  | 'midnight'
  | 'dusk';

const MOOD_GRADIENTS: Record<BackdropMood, string> = {
  lavender: 'from-[#F6F0FA] via-[#FBF7FD] to-[#EFE5F9]',
  blush: 'from-[#FFF2F6] via-[#FFF9FA] to-[#FDE4ED]',
  honey: 'from-[#FAF6F0] via-[#FCF9F4] to-[#F2E5D6]',
  chamomile: 'from-[#F8F5FC] via-[#FCFBFD] to-[#ECE5F8]',
  twilight: 'from-[#ECEFFA] via-[#E1E2F8] to-[#272145]',
  teddy: 'from-[#FFF6EE] via-[#FDF1F5] to-[#F2E9FB]',
  rose: 'from-[#FFF5F8] via-[#FCEFF6] to-[#EDE5FA]',
  almond: 'from-[#FDF5EE] via-[#FFFBF7] to-[#F4E4D8]',
  midnight: 'from-[#0D0F24] via-[#171938] to-[#23204C]',
  dusk: 'from-[#171636] via-[#271F48] to-[#36244C]',
};

const MOOD_ORBS: Record<BackdropMood, [string, string, string]> = {
  lavender: [
    'rgba(216,180,254,0.48)',
    'rgba(249,168,212,0.36)',
    'rgba(253,230,138,0.36)',
  ],
  blush: [
    'rgba(249,168,212,0.46)',
    'rgba(253,230,138,0.38)',
    'rgba(216,180,254,0.34)',
  ],
  honey: [
    'rgba(253,224,175,0.48)',
    'rgba(244,182,194,0.34)',
    'rgba(253,230,138,0.36)',
  ],
  chamomile: [
    'rgba(216,180,254,0.42)',
    'rgba(253,230,138,0.36)',
    'rgba(249,168,212,0.32)',
  ],
  twilight: [
    'rgba(167,139,250,0.32)',
    'rgba(249,168,212,0.24)',
    'rgba(253,230,138,0.24)',
  ],
  teddy: [
    'rgba(253,213,177,0.46)',
    'rgba(249,168,212,0.36)',
    'rgba(216,180,254,0.32)',
  ],
  rose: [
    'rgba(244,114,182,0.34)',
    'rgba(196,181,253,0.38)',
    'rgba(253,230,138,0.32)',
  ],
  almond: [
    'rgba(244,182,194,0.38)',
    'rgba(253,224,175,0.42)',
    'rgba(216,180,254,0.28)',
  ],
  midnight: [
    'rgba(129,140,248,0.22)',
    'rgba(253,230,138,0.14)',
    'rgba(192,132,252,0.18)',
  ],
  dusk: [
    'rgba(192,132,252,0.22)',
    'rgba(249,168,212,0.16)',
    'rgba(253,230,138,0.14)',
  ],
};

interface AmbientEmojiItem {
  top: string;
  left: string;
  emoji: string;
  sizeClass: string;
  delay: string;
  anim: 'float-slow' | 'float-drift' | 'float-bob' | 'soft-glow';
  opacityClass?: string;
}

const MOOD_FLOATING_EMOJIS: Record<BackdropMood, AmbientEmojiItem[]> = {
  lavender: [
    { top: '9%', left: '5%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '0s', anim: 'soft-glow' },
    { top: '14%', left: '90%', emoji: '🎀', sizeClass: 'text-xl sm:text-2xl', delay: '0.6s', anim: 'float-slow' },
    { top: '24%', left: '12%', emoji: '🦋', sizeClass: 'text-lg sm:text-xl', delay: '1.1s', anim: 'float-drift' },
    { top: '31%', left: '84%', emoji: '🌸', sizeClass: 'text-lg sm:text-xl', delay: '1.8s', anim: 'float-bob' },
    { top: '44%', left: '4%', emoji: '💖', sizeClass: 'text-base sm:text-lg', delay: '0.4s', anim: 'float-bob' },
    { top: '53%', left: '93%', emoji: '⭐', sizeClass: 'text-lg sm:text-xl', delay: '1.4s', anim: 'soft-glow' },
    { top: '65%', left: '7%', emoji: '🎁', sizeClass: 'text-lg sm:text-xl', delay: '2.0s', anim: 'float-slow' },
    { top: '74%', left: '89%', emoji: '💫', sizeClass: 'text-lg sm:text-xl', delay: '0.9s', anim: 'float-drift' },
    { top: '86%', left: '13%', emoji: '🌷', sizeClass: 'text-lg sm:text-xl', delay: '1.6s', anim: 'float-slow' },
    { top: '89%', left: '83%', emoji: '✨', sizeClass: 'text-base sm:text-lg', delay: '2.4s', anim: 'soft-glow' },
  ],
  blush: [
    { top: '10%', left: '5%', emoji: '🎂', sizeClass: 'text-xl sm:text-2xl', delay: '0.2s', anim: 'float-bob' },
    { top: '15%', left: '91%', emoji: '🎉', sizeClass: 'text-xl sm:text-2xl', delay: '0.8s', anim: 'float-slow' },
    { top: '27%', left: '9%', emoji: '💖', sizeClass: 'text-lg sm:text-xl', delay: '1.3s', anim: 'soft-glow' },
    { top: '34%', left: '87%', emoji: '🎈', sizeClass: 'text-xl sm:text-2xl', delay: '0.4s', anim: 'float-drift' },
    { top: '47%', left: '4%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '1.7s', anim: 'soft-glow' },
    { top: '56%', left: '93%', emoji: '🙌', sizeClass: 'text-lg sm:text-xl', delay: '1.0s', anim: 'float-bob' },
    { top: '68%', left: '7%', emoji: '🎶', sizeClass: 'text-lg sm:text-xl', delay: '2.1s', anim: 'float-drift' },
    { top: '76%', left: '89%', emoji: '🥳', sizeClass: 'text-lg sm:text-xl', delay: '0.6s', anim: 'float-slow' },
    { top: '87%', left: '12%', emoji: '🌸', sizeClass: 'text-lg sm:text-xl', delay: '1.5s', anim: 'float-slow' },
    { top: '90%', left: '84%', emoji: '💫', sizeClass: 'text-lg sm:text-xl', delay: '2.3s', anim: 'soft-glow' },
  ],
  honey: [
    { top: '10%', left: '6%', emoji: '🌸', sizeClass: 'text-xl sm:text-2xl', delay: '0.2s', anim: 'float-slow' },
    { top: '16%', left: '89%', emoji: '🦋', sizeClass: 'text-xl sm:text-2xl', delay: '0.9s', anim: 'float-drift' },
    { top: '28%', left: '10%', emoji: '💛', sizeClass: 'text-lg sm:text-xl', delay: '1.4s', anim: 'float-bob' },
    { top: '36%', left: '87%', emoji: '🪔', sizeClass: 'text-lg sm:text-xl', delay: '0.5s', anim: 'float-slow' },
    { top: '49%', left: '4%', emoji: '☁️', sizeClass: 'text-xl sm:text-2xl', delay: '1.8s', anim: 'float-drift' },
    { top: '58%', left: '92%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '1.1s', anim: 'soft-glow' },
    { top: '70%', left: '8%', emoji: '🙏', sizeClass: 'text-lg sm:text-xl', delay: '2.0s', anim: 'float-bob' },
    { top: '78%', left: '89%', emoji: '🌼', sizeClass: 'text-lg sm:text-xl', delay: '0.7s', anim: 'float-slow' },
    { top: '87%', left: '13%', emoji: '💖', sizeClass: 'text-base sm:text-lg', delay: '1.6s', anim: 'soft-glow' },
    { top: '90%', left: '83%', emoji: '⭐', sizeClass: 'text-lg sm:text-xl', delay: '2.4s', anim: 'soft-glow' },
  ],
  chamomile: [
    { top: '11%', left: '6%', emoji: '💌', sizeClass: 'text-xl sm:text-2xl', delay: '0.1s', anim: 'float-slow' },
    { top: '16%', left: '90%', emoji: '🎶', sizeClass: 'text-xl sm:text-2xl', delay: '0.8s', anim: 'float-bob' },
    { top: '28%', left: '10%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '1.5s', anim: 'soft-glow' },
    { top: '37%', left: '87%', emoji: '🪶', sizeClass: 'text-lg sm:text-xl', delay: '0.5s', anim: 'float-drift' },
    { top: '49%', left: '4%', emoji: '💖', sizeClass: 'text-lg sm:text-xl', delay: '1.2s', anim: 'float-bob' },
    { top: '59%', left: '92%', emoji: '🎵', sizeClass: 'text-lg sm:text-xl', delay: '1.9s', anim: 'float-slow' },
    { top: '70%', left: '7%', emoji: '📜', sizeClass: 'text-lg sm:text-xl', delay: '2.2s', anim: 'float-drift' },
    { top: '79%', left: '89%', emoji: '🌸', sizeClass: 'text-lg sm:text-xl', delay: '0.7s', anim: 'float-slow' },
    { top: '88%', left: '13%', emoji: '⭐', sizeClass: 'text-base sm:text-lg', delay: '1.6s', anim: 'soft-glow' },
    { top: '91%', left: '83%', emoji: '💫', sizeClass: 'text-lg sm:text-xl', delay: '2.5s', anim: 'soft-glow' },
  ],
  twilight: [
    { top: '10%', left: '6%', emoji: '⭐', sizeClass: 'text-xl sm:text-2xl', delay: '0s', anim: 'soft-glow' },
    { top: '16%', left: '90%', emoji: '🪄', sizeClass: 'text-xl sm:text-2xl', delay: '0.7s', anim: 'float-slow' },
    { top: '28%', left: '9%', emoji: '🔮', sizeClass: 'text-lg sm:text-xl', delay: '1.4s', anim: 'float-bob' },
    { top: '37%', left: '88%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '0.5s', anim: 'soft-glow' },
    { top: '49%', left: '4%', emoji: '🎁', sizeClass: 'text-lg sm:text-xl', delay: '1.8s', anim: 'float-drift' },
    { top: '58%', left: '93%', emoji: '🌙', sizeClass: 'text-lg sm:text-xl', delay: '1.1s', anim: 'float-slow' },
    { top: '70%', left: '7%', emoji: '🧭', sizeClass: 'text-lg sm:text-xl', delay: '2.0s', anim: 'float-bob' },
    { top: '79%', left: '89%', emoji: '💫', sizeClass: 'text-lg sm:text-xl', delay: '0.8s', anim: 'soft-glow' },
    { top: '87%', left: '12%', emoji: '🔑', sizeClass: 'text-lg sm:text-xl', delay: '1.6s', anim: 'float-drift' },
    { top: '90%', left: '84%', emoji: '🌟', sizeClass: 'text-lg sm:text-xl', delay: '2.3s', anim: 'soft-glow' },
  ],
  teddy: [
    { top: '10%', left: '6%', emoji: '🧸', sizeClass: 'text-xl sm:text-2xl', delay: '0.1s', anim: 'float-bob' },
    { top: '16%', left: '90%', emoji: '🎁', sizeClass: 'text-xl sm:text-2xl', delay: '0.7s', anim: 'float-slow' },
    { top: '28%', left: '10%', emoji: '🎀', sizeClass: 'text-lg sm:text-xl', delay: '1.3s', anim: 'float-drift' },
    { top: '37%', left: '87%', emoji: '💖', sizeClass: 'text-lg sm:text-xl', delay: '0.5s', anim: 'soft-glow' },
    { top: '49%', left: '4%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '1.7s', anim: 'soft-glow' },
    { top: '59%', left: '92%', emoji: '🐾', sizeClass: 'text-lg sm:text-xl', delay: '1.1s', anim: 'float-bob' },
    { top: '70%', left: '7%', emoji: '🎉', sizeClass: 'text-lg sm:text-xl', delay: '2.0s', anim: 'float-slow' },
    { top: '79%', left: '89%', emoji: '🌸', sizeClass: 'text-lg sm:text-xl', delay: '0.8s', anim: 'float-drift' },
    { top: '87%', left: '12%', emoji: '💛', sizeClass: 'text-lg sm:text-xl', delay: '1.5s', anim: 'soft-glow' },
    { top: '90%', left: '84%', emoji: '⭐', sizeClass: 'text-lg sm:text-xl', delay: '2.3s', anim: 'soft-glow' },
  ],
  rose: [
    { top: '10%', left: '6%', emoji: '🤝', sizeClass: 'text-xl sm:text-2xl', delay: '0.2s', anim: 'float-slow' },
    { top: '16%', left: '89%', emoji: '🤞', sizeClass: 'text-xl sm:text-2xl', delay: '0.8s', anim: 'float-bob' },
    { top: '28%', left: '10%', emoji: '💖', sizeClass: 'text-lg sm:text-xl', delay: '1.4s', anim: 'soft-glow' },
    { top: '37%', left: '87%', emoji: '🌸', sizeClass: 'text-lg sm:text-xl', delay: '0.5s', anim: 'float-drift' },
    { top: '49%', left: '4%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '1.7s', anim: 'soft-glow' },
    { top: '59%', left: '92%', emoji: '🎀', sizeClass: 'text-lg sm:text-xl', delay: '1.1s', anim: 'float-slow' },
    { top: '70%', left: '7%', emoji: '💛', sizeClass: 'text-lg sm:text-xl', delay: '2.0s', anim: 'float-bob' },
    { top: '79%', left: '89%', emoji: '🌷', sizeClass: 'text-lg sm:text-xl', delay: '0.7s', anim: 'float-drift' },
    { top: '87%', left: '12%', emoji: '⭐', sizeClass: 'text-lg sm:text-xl', delay: '1.5s', anim: 'soft-glow' },
    { top: '90%', left: '84%', emoji: '🫶', sizeClass: 'text-lg sm:text-xl', delay: '2.3s', anim: 'float-slow' },
  ],
  almond: [
    { top: '11%', left: '6%', emoji: '✉️', sizeClass: 'text-xl sm:text-2xl', delay: '0.2s', anim: 'float-slow' },
    { top: '17%', left: '90%', emoji: '🏮', sizeClass: 'text-xl sm:text-2xl', delay: '0.9s', anim: 'float-bob' },
    { top: '28%', left: '9%', emoji: '💖', sizeClass: 'text-lg sm:text-xl', delay: '1.5s', anim: 'soft-glow' },
    { top: '38%', left: '88%', emoji: '💌', sizeClass: 'text-lg sm:text-xl', delay: '0.4s', anim: 'float-drift' },
    { top: '50%', left: '4%', emoji: '🌸', sizeClass: 'text-lg sm:text-xl', delay: '1.7s', anim: 'float-slow' },
    { top: '60%', left: '92%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '1.1s', anim: 'soft-glow' },
    { top: '71%', left: '7%', emoji: '🦋', sizeClass: 'text-lg sm:text-xl', delay: '2.1s', anim: 'float-drift' },
    { top: '80%', left: '89%', emoji: '🌟', sizeClass: 'text-lg sm:text-xl', delay: '0.7s', anim: 'soft-glow' },
    { top: '88%', left: '13%', emoji: '🎀', sizeClass: 'text-base sm:text-lg', delay: '1.6s', anim: 'float-bob' },
    { top: '91%', left: '84%', emoji: '💫', sizeClass: 'text-lg sm:text-xl', delay: '2.4s', anim: 'soft-glow' },
  ],
  midnight: [
    { top: '9%', left: '6%', emoji: '🌙', sizeClass: 'text-xl sm:text-2xl', delay: '0s', anim: 'float-slow', opacityClass: 'opacity-80' },
    { top: '14%', left: '89%', emoji: '⭐', sizeClass: 'text-lg sm:text-xl', delay: '0.7s', anim: 'soft-glow', opacityClass: 'opacity-85' },
    { top: '23%', left: '14%', emoji: '✨', sizeClass: 'text-base sm:text-lg', delay: '1.3s', anim: 'soft-glow', opacityClass: 'opacity-80' },
    { top: '31%', left: '86%', emoji: '💫', sizeClass: 'text-lg sm:text-xl', delay: '0.4s', anim: 'float-drift', opacityClass: 'opacity-80' },
    { top: '44%', left: '5%', emoji: '🌠', sizeClass: 'text-lg sm:text-xl', delay: '1.9s', anim: 'float-bob', opacityClass: 'opacity-80' },
    { top: '54%', left: '92%', emoji: '💜', sizeClass: 'text-base sm:text-lg', delay: '1.0s', anim: 'float-slow', opacityClass: 'opacity-75' },
    { top: '65%', left: '7%', emoji: '🌟', sizeClass: 'text-lg sm:text-xl', delay: '2.1s', anim: 'soft-glow', opacityClass: 'opacity-85' },
    { top: '74%', left: '90%', emoji: '🪐', sizeClass: 'text-lg sm:text-xl', delay: '0.8s', anim: 'float-drift', opacityClass: 'opacity-75' },
    { top: '85%', left: '11%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '1.6s', anim: 'soft-glow', opacityClass: 'opacity-85' },
    { top: '89%', left: '84%', emoji: '⭐', sizeClass: 'text-lg sm:text-xl', delay: '2.4s', anim: 'soft-glow', opacityClass: 'opacity-85' },
  ],
  dusk: [
    { top: '10%', left: '6%', emoji: '🌙', sizeClass: 'text-xl sm:text-2xl', delay: '0.2s', anim: 'float-slow', opacityClass: 'opacity-80' },
    { top: '16%', left: '90%', emoji: '🫂', sizeClass: 'text-xl sm:text-2xl', delay: '0.9s', anim: 'float-bob', opacityClass: 'opacity-85' },
    { top: '27%', left: '10%', emoji: '💖', sizeClass: 'text-lg sm:text-xl', delay: '1.4s', anim: 'soft-glow', opacityClass: 'opacity-80' },
    { top: '37%', left: '88%', emoji: '⭐', sizeClass: 'text-lg sm:text-xl', delay: '0.5s', anim: 'soft-glow', opacityClass: 'opacity-85' },
    { top: '49%', left: '4%', emoji: '✨', sizeClass: 'text-lg sm:text-xl', delay: '1.8s', anim: 'soft-glow', opacityClass: 'opacity-80' },
    { top: '59%', left: '92%', emoji: '🌸', sizeClass: 'text-lg sm:text-xl', delay: '1.1s', anim: 'float-bob', opacityClass: 'opacity-75' },
    { top: '70%', left: '7%', emoji: '🌠', sizeClass: 'text-lg sm:text-xl', delay: '2.0s', anim: 'float-slow', opacityClass: 'opacity-80' },
    { top: '79%', left: '89%', emoji: '💫', sizeClass: 'text-lg sm:text-xl', delay: '0.7s', anim: 'soft-glow', opacityClass: 'opacity-85' },
    { top: '87%', left: '12%', emoji: '🦋', sizeClass: 'text-lg sm:text-xl', delay: '1.6s', anim: 'float-drift', opacityClass: 'opacity-75' },
    { top: '90%', left: '84%', emoji: '💖', sizeClass: 'text-lg sm:text-xl', delay: '2.4s', anim: 'soft-glow', opacityClass: 'opacity-85' },
  ],
};

const TWINKLE_DOTS = [
  { top: '8%', left: '24%', size: 12, delay: '0s' },
  { top: '19%', left: '74%', size: 10, delay: '0.9s' },
  { top: '34%', left: '16%', size: 11, delay: '1.6s' },
  { top: '42%', left: '82%', size: 13, delay: '0.4s' },
  { top: '57%', left: '14%', size: 10, delay: '1.2s' },
  { top: '66%', left: '80%', size: 12, delay: '2.1s' },
  { top: '79%', left: '22%', size: 11, delay: '0.7s' },
  { top: '88%', left: '72%', size: 12, delay: '1.8s' },
];

// Bounded GPU-composited pop-sparkle pool (looks continuous & lively with zero DOM churn)
const CONTINUOUS_SPARKLE_POPS = [
  { top: '14%', left: '22%', emoji: '✨', delay: '0s', dur: '4.2s' },
  { top: '26%', left: '79%', emoji: '🌟', delay: '0.9s', dur: '4.8s' },
  { top: '41%', left: '14%', emoji: '💫', delay: '1.8s', dur: '4.4s' },
  { top: '52%', left: '85%', emoji: '🎆', delay: '2.5s', dur: '5.1s' },
  { top: '69%', left: '19%', emoji: '💥', delay: '1.3s', dur: '4.7s' },
  { top: '77%', left: '77%', emoji: '🎇', delay: '3.1s', dur: '4.5s' },
  { top: '18%', left: '54%', emoji: '✨', delay: '2.1s', dur: '4.6s' },
  { top: '85%', left: '58%', emoji: '🌟', delay: '0.5s', dur: '5.0s' },
];

const STAR_TRAIL_EMOJIS = [
  { top: '12%', left: '82%', emoji: '🌠', delay: '0.4s', dur: '5.6s' },
  { top: '28%', left: '66%', emoji: '💫', delay: '2.6s', dur: '6.4s' },
  { top: '46%', left: '88%', emoji: '⭐', delay: '4.1s', dur: '6.0s' },
];

const BIRTHDAY_TYPOGRAPHY_TAGS = [
  { text: '🎂 Happy Birthday!', top: '12%', left: '3%', delay: '0s', anim: 'animate-float-slow' },
  { text: '✨ Make a Wish!', top: '22%', left: '77%', delay: '1.2s', anim: 'animate-float-drift' },
  { text: '🎉 Celebrate!', top: '48%', left: '2%', delay: '2.1s', anim: 'animate-float-bob' },
  { text: "💖 You're Special!", top: '63%', left: '76%', delay: '0.8s', anim: 'animate-float-slow' },
  { text: '🥳 Party Time!', top: '81%', left: '4%', delay: '1.7s', anim: 'animate-float-drift' },
  { text: '🌟 Shine On!', top: '86%', left: '78%', delay: '2.6s', anim: 'animate-float-bob' },
];

export function AmbientBackdrop({ mood }: { mood: BackdropMood }) {
  const isDark = mood === 'midnight' || mood === 'dusk';
  const [orbA, orbB, orbC] = MOOD_ORBS[mood];
  const floatingEmojis = MOOD_FLOATING_EMOJIS[mood].slice(0, 6);
  const showBalloons =
    mood === 'blush' || mood === 'lavender' || mood === 'teddy' || mood === 'rose' || mood === 'dusk';
  const showShootingStars = mood === 'midnight' || mood === 'twilight' || mood === 'dusk';

  const animClassMap: Record<AmbientEmojiItem['anim'], string> = {
    'float-slow': 'animate-float-slow',
    'float-drift': 'animate-float-drift',
    'float-bob': 'animate-float-bob',
    'soft-glow': 'animate-soft-glow',
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none bg-gradient-to-b ${MOOD_GRADIENTS[mood]} transition-colors duration-700`}
    >
      {/* Pre-softened static radial gradient orbs (zero GPU compositor churn) */}
      <div
        style={{
          background: `radial-gradient(circle, ${orbA} 0%, transparent 70%)`,
        }}
        className="absolute -top-24 -left-20 h-88 w-88 rounded-full"
      />
      <div
        style={{
          background: `radial-gradient(circle, ${orbB} 0%, transparent 70%)`,
        }}
        className="absolute top-1/3 -right-24 h-96 w-96 rounded-full"
      />
      <div
        style={{
          background: `radial-gradient(circle, ${orbC} 0%, transparent 70%)`,
        }}
        className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full"
      />

      {/* Soft Dreamy Clouds */}
      <svg
        className={`hidden sm:block absolute top-14 left-[6%] w-24 opacity-45 ${
          isDark ? 'text-indigo-200/18' : 'text-white'
        }`}
        viewBox="0 0 120 60"
        fill="currentColor"
      >
        <path d="M25 50h70a18 18 0 0 0 2-35.8A24 24 0 0 0 51 12a20 20 0 0 0-34 14A14 14 0 0 0 25 50Z" />
      </svg>

      {/* Lightweight Pastel Balloons (2 bounded items) */}
      {showBalloons && (
        <>
          {[
            { left: '4%', delay: '0s', dur: '16s', color: '#F9A8D4' },
            { left: '91%', delay: '6s', dur: '18s', color: '#C4B5FD' },
          ].map((b, i) => (
            <div
              key={i}
              style={{
                left: b.left,
                bottom: '-10vh',
                animationDelay: b.delay,
                animationDuration: b.dur,
              }}
              className="hidden sm:block absolute animate-balloon-rise opacity-70"
            >
              <svg width="26" height="44" viewBox="0 0 26 44">
                <ellipse cx="13" cy="14" rx="11" ry="13" fill={b.color} opacity="0.88" />
                <ellipse cx="9.5" cy="10" rx="2.5" ry="4" fill="#FFFFFF" opacity="0.5" />
                <path d="M13 27 Q11 35 14 42" stroke="#D1B2C4" strokeWidth="1.2" fill="none" />
              </svg>
            </div>
          ))}
        </>
      )}

      {/* Single Shooting Star Line on Night Chapters */}
      {showShootingStars && (
        <div
          style={{ top: '14%', right: '14%' }}
          className="absolute h-[2px] w-24 rounded-full bg-gradient-to-r from-amber-100 via-amber-200/75 to-transparent animate-shooting-star"
        />
      )}

      {/* Minimal Twinkle Stars */}
      {TWINKLE_DOTS.slice(0, 4).map((dot, idx) => (
        <svg
          key={`twinkle-${idx}`}
          style={{
            top: dot.top,
            left: dot.left,
            width: dot.size,
            height: dot.size,
            animationDelay: dot.delay,
          }}
          className={`absolute animate-soft-glow ${
            isDark ? 'text-amber-200/80' : 'text-amber-400/55'
          }`}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4z" />
        </svg>
      ))}

      {/* Curated Chapter-Coordinated Floating Emojis */}
      {floatingEmojis.map((item, idx) => (
        <span
          key={`${mood}-emoji-${idx}`}
          style={{
            top: item.top,
            left: item.left,
            animationDelay: item.delay,
          }}
          className={`absolute ${item.sizeClass} ${item.opacityClass ?? 'opacity-65'} ${animClassMap[item.anim]}`}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
