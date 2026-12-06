import React, { useEffect } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { AudioProvider } from './audio/AudioContext';
import { AmbientBackdrop, type BackdropMood } from './components/shared/AmbientBackdrop';
import { CelebrationProvider, useCelebration } from './components/shared/CelebrationCanvas';
import { TopNavigationShell } from './components/shared/TopNavigationShell';
import { Page1Entrance } from './pages/Page1Entrance';
import { Page2Celebration } from './pages/Page2Celebration';
import { Page3Appreciation } from './pages/Page3Appreciation';
import { Page4LettersAndVoice } from './pages/Page4LettersAndVoice';
import { Page5StarlightQuest } from './pages/Page5StarlightQuest';
import { Page6GiantTeddyGift } from './pages/Page6GiantTeddyGift';
import { Page7Promises } from './pages/Page7Promises';
import { Page8OpenWhen } from './pages/Page8OpenWhen';
import { Page9MoonAndWishes } from './pages/Page9MoonAndWishes';
import { Page10Finale } from './pages/Page10Finale';
import { CHAPTER_META, ExperienceProvider, useExperience } from './state/ExperienceContext';

const PAGE_MOODS: Record<number, BackdropMood> = {
  1: 'lavender',
  2: 'blush',
  3: 'honey',
  4: 'chamomile',
  5: 'twilight',
  6: 'teddy',
  7: 'rose',
  8: 'almond',
  9: 'midnight',
  10: 'dusk',
};

function BirthdayExperienceShell() {
  const { progress, goToPage } = useExperience();
  const { clearParticles, triggerBurst } = useCelebration();
  const currentPage = progress.currentPage;
  const mood = PAGE_MOODS[currentPage] ?? 'lavender';
  const prevChapter = currentPage > 1 ? CHAPTER_META[currentPage - 2] : null;
  const isDarkTheme = currentPage === 9 || currentPage === 10;
  const tapStartRef = React.useRef<{ x: number; y: number; time: number } | null>(null);
  const lastSparkleRef = React.useRef(0);

  // Ensure celebration particles and confetti rain never leak across chapter transitions
  useEffect(() => {
    clearParticles();
  }, [clearParticles, currentPage]);

  const handleShellPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    tapStartRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
  };

  const handleShellPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = tapStartRef.current;
    tapStartRef.current = null;
    if (!start || e.button !== 0) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (dx * dx + dy * dy > 64 || performance.now() - start.time > 350) return;

    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        'button, a, input, textarea, select, label, canvas, video, audio, [role="button"], [role="slider"], [data-no-tap-sparkle="true"]',
      )
    ) {
      return;
    }

    const now = performance.now();
    if (now - lastSparkleRef.current < 130) return;
    lastSparkleRef.current = now;

    const moodEmojis: Record<BackdropMood, string[]> = {
      lavender: ['✨', '🎀', '💖', '🌸', '⭐'],
      blush: ['🎂', '💖', '🎉', '✨', '🎈'],
      honey: ['🌸', '💛', '✨', '🦋', '🌺'],
      chamomile: ['💌', '✨', '🎶', '💖', '⭐'],
      twilight: ['⭐', '✨', '💫', '🔮', '🌙'],
      teddy: ['🧸', '🎁', '💖', '✨', '🐾'],
      rose: ['🤝', '💖', '🤞', '✨', '🌸'],
      almond: ['💌', '💖', '✨', '🏮', '🌸'],
      midnight: ['🌙', '⭐', '✨', '💫', '💜'],
      dusk: ['🌙', '🫂', '💖', '✨', '⭐'],
    };

    triggerBurst({
      kind: 'sparkles',
      originX: e.clientX / window.innerWidth,
      originY: e.clientY / window.innerHeight,
      count: 10,
      compact: true,
      emojis: moodEmojis[mood],
      colors:
        mood === 'midnight' || mood === 'dusk'
          ? ['#FDE68A', '#E9D5FF', '#FFF8E1']
          : ['#F48FB1', '#C4B5FD', '#FDE68A', '#FFF8E1'],
    });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 1:
        return <Page1Entrance />;
      case 2:
        return <Page2Celebration />;
      case 3:
        return <Page3Appreciation />;
      case 4:
        return <Page4LettersAndVoice />;
      case 5:
        return <Page5StarlightQuest />;
      case 6:
        return <Page6GiantTeddyGift />;
      case 7:
        return <Page7Promises />;
      case 8:
        return <Page8OpenWhen />;
      case 9:
        return <Page9MoonAndWishes />;
      case 10:
        return <Page10Finale />;
      default:
        return <Page1Entrance />;
    }
  };

  return (
    <div
      onPointerDown={handleShellPointerDown}
      onPointerUp={handleShellPointerUp}
      className="relative min-h-dvh flex flex-col"
    >
      <AmbientBackdrop mood={mood} />
      <TopNavigationShell />
      <main className="flex-1 pb-12">
        {prevChapter && (
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-4 sm:px-6">
            <button
              type="button"
              onClick={() => goToPage(prevChapter.page)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-transform hover:-translate-x-0.5 active:scale-95 cursor-pointer ${
                isDarkTheme
                  ? 'border-white/20 bg-white/10 text-amber-100 hover:bg-white/20'
                  : 'border-[#E3D3EE] bg-white/90 text-[#5C3D7A] hover:bg-white'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>
                Back to Ch. {prevChapter.page} · {prevChapter.shortTitle}
              </span>
            </button>
          </div>
        )}
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {renderPage()}
        </motion.div>
      </main>
    </div>
  );
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f7f3fb] px-6 text-center text-[#2d223b]">
          <div className="max-w-sm rounded-3xl border border-[#E5D7F0] bg-white p-7 shadow-lg">
            <div className="text-3xl">✨🎁✨</div>
            <h1 className="mt-3 font-display text-xl font-semibold">
              Let’s Refresh Your Surprise
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#64527A]">
              Something paused for a second—tap below to continue right where you left off.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#8663AD] px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#735298] cursor-pointer"
            >
              Continue Experience
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AudioProvider>
          <CelebrationProvider>
            <ExperienceProvider>
              <BirthdayExperienceShell />
            </ExperienceProvider>
          </CelebrationProvider>
        </AudioProvider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
