import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Lock,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioCoordinator } from '../../audio/AudioContext';
import { CHAPTER_META, useExperience } from '../../state/ExperienceContext';

export function TopNavigationShell() {
  const {
    progress,
    canAccessPage,
    goToPage,
    replayFromBeginning,
  } = useExperience();
  const {
    bgmEnabled,
    bgmStatus,
    bgmIsMuted,
    sfxMuted,
    activeVoiceId,
    voiceIsPlaying,
    toggleBgmPlayPause,
    toggleBgmMute,
    toggleSfxMute,
  } = useAudioCoordinator();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [replayMenuOpen, setReplayMenuOpen] = useState(false);
  const currentMeta = CHAPTER_META[progress.currentPage - 1] ?? CHAPTER_META[0];
  const isDarkPage = progress.currentPage === 9 || progress.currentPage === 10;

  return (
    <>
      <header
        className={`sticky top-0 z-40 h-13 border-b transition-colors ${
          isDarkPage
            ? 'border-white/10 bg-[#12132A]/95 text-white'
            : 'border-[#E6DCEF]/90 bg-white/95 text-[#2D223B]'
        }`}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => goToPage(1)}
            className="font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            Khushi
          </button>

          {/* Zone 2: Clean Current Chapter Progress */}
          <div className="flex items-center gap-3 overflow-hidden">
            <span
              className={`truncate text-xs font-medium sm:text-sm ${
                isDarkPage ? 'text-indigo-100/85' : 'text-[#624F7A]'
              }`}
            >
              Chapter {progress.currentPage} of {CHAPTER_META.length} · {currentMeta.shortTitle}
            </span>
          </div>

          {/* Zone 3: Audio & Chapters Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleBgmPlayPause}
              title={
                bgmStatus === 'playing'
                  ? 'Pause background music'
                  : bgmStatus === 'paused_for_voice'
                    ? 'Background music paused for voice note'
                    : 'Play background music'
              }
              aria-label="Toggle background music"
              className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isDarkPage
                  ? 'hover:bg-white/10 text-amber-200'
                  : 'hover:bg-[#F3ECF9] text-[#5C4678]'
              }`}
            >
              {bgmStatus === 'playing' ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <Music2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {activeVoiceId && voiceIsPlaying
                  ? 'Voice On'
                  : bgmEnabled && bgmStatus === 'playing'
                    ? 'Music'
                    : 'Play Music'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleBgmMute}
              aria-label={bgmIsMuted ? 'Unmute music' : 'Mute music'}
              className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg transition-colors shrink-0 ${
                isDarkPage ? 'hover:bg-white/10 text-indigo-100' : 'hover:bg-[#F3ECF9] text-[#5C4678]'
              }`}
            >
              {bgmIsMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isDarkPage
                  ? 'bg-white/15 text-white hover:bg-white/25'
                  : 'bg-[#8663AD] text-white hover:bg-[#735298]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Chapters</span>
            </button>
          </div>
        </div>
      </header>

      {/* Chapters Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-sm flex-col bg-[#FCF9FF] p-5 text-[#2D223B] shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E9DFF3] pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#8663AD]" />
                <h2 className="font-display text-lg font-semibold">Birthday Chapters</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close chapters menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl hover:bg-[#F1E9F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#6B5A80]">
              Any chapter you have already visited stays open so you can revisit it anytime.
            </p>

            <nav className="mt-4 space-y-2">
              {CHAPTER_META.map((item) => {
                const accessible = canAccessPage(item.page);
                const isCurrent = progress.currentPage === item.page;
                const visited = progress.visitedPages.includes(item.page);
                return (
                  <button
                    key={item.page}
                    type="button"
                    disabled={!accessible}
                    onClick={() => {
                      goToPage(item.page);
                      setDrawerOpen(false);
                    }}
                    className={`flex w-full min-h-[48px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                      isCurrent
                        ? 'border-[#8663AD] bg-[#F1E8FA] shadow-xs'
                        : accessible
                          ? 'border-[#E9DFF3] bg-white hover:bg-[#F8F3FC]'
                          : 'border-[#EFE9F5] bg-[#F7F4FA]/70 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-medium text-[#7B6992]">
                        Chapter {item.page}
                      </div>
                      <div className="text-sm font-semibold text-[#2D223B]">{item.title}</div>
                    </div>
                    {isCurrent ? (
                      <Sparkles className="h-4 w-4 text-[#8663AD]" />
                    ) : accessible ? (
                      visited ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <span className="text-xs font-medium text-[#8663AD]">Open</span>
                      )
                    ) : (
                      <Lock className="h-4 w-4 text-[#9B8CAE]" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Visitor-Friendly Replay Section for Khushi */}
            <div className="mt-5 rounded-2xl border border-[#EADDF4] bg-gradient-to-br from-[#FFF9FC] to-[#F6EEFC] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-[#472A57]">
                    Replay From Beginning ✨
                  </div>
                  <div className="text-[11px] text-[#755A84]">
                    {progress.journeyRound > 1
                      ? `Currently on Visit #${progress.journeyRound} · Sent wishes stay safe`
                      : 'Start animations fresh without deleting sent wishes'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReplayMenuOpen((o) => !o)}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-[#DECBE9] bg-white px-2.5 py-1 text-xs font-semibold text-[#6F438B] hover:bg-[#FAF4FF] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{replayMenuOpen ? 'Hide' : 'Replay'}</span>
                </button>
              </div>

              {replayMenuOpen && (
                <div className="mt-3 flex flex-col gap-2 animate-pop-in">
                  <button
                    type="button"
                    onClick={() => {
                      replayFromBeginning('fresh');
                      setReplayMenuOpen(false);
                      setDrawerOpen(false);
                    }}
                    className="min-h-[40px] w-full rounded-xl bg-[#8663AD] px-3 py-2 text-left text-xs font-semibold text-white hover:bg-[#735298] cursor-pointer"
                  >
                    ✨ Fresh Story Replay (Lock chapters step-by-step)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      replayFromBeginning('keep-unlocked');
                      setReplayMenuOpen(false);
                      setDrawerOpen(false);
                    }}
                    className="min-h-[40px] w-full rounded-xl border border-[#D8C8EA] bg-white px-3 py-2 text-left text-xs font-semibold text-[#5B4873] hover:bg-[#FCF9FF] cursor-pointer"
                  >
                    🔄 Replay Animations (Keep unlocked chapters open)
                  </button>
                </div>
              )}
            </div>

            {/* Audio Quick Toggles */}
            <div className="mt-4 rounded-2xl border border-[#E9DFF3] bg-white p-3.5">
              <div className="text-xs font-semibold text-[#4A3861]">Audio Controls</div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={toggleBgmMute}
                  className="min-h-[40px] rounded-xl border border-[#E2D6EE] px-3 py-1.5 text-xs font-medium hover:bg-[#F7F1FC]"
                >
                  {bgmIsMuted ? 'Unmute Music' : 'Mute Music'}
                </button>
                <button
                  type="button"
                  onClick={toggleSfxMute}
                  className="min-h-[40px] rounded-xl border border-[#E2D6EE] px-3 py-1.5 text-xs font-medium hover:bg-[#F7F1FC]"
                >
                  {sfxMuted ? 'Enable Sound FX' : 'Mute Sound FX'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
