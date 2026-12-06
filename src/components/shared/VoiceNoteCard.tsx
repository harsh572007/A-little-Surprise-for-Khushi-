import React from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { useAudioCoordinator } from '../../audio/AudioContext';
import type { VoiceNoteItem } from '../../content/birthdayContent';

function formatTime(sec: number): string {
  const whole = Math.max(0, Math.floor(sec));
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function VoiceNoteCard({
  item,
  darkTheme = false,
}: {
  item: VoiceNoteItem;
  darkTheme?: boolean;
}) {
  const {
    activeVoiceId,
    voiceIsPlaying,
    getVoiceProgress,
    playVoiceNote,
    pauseVoiceNote,
    replayVoiceNote,
    seekVoiceNote,
  } = useAudioCoordinator();

  const isThisPlaying = activeVoiceId === item.id && voiceIsPlaying;
  const { currentTime, duration } = getVoiceProgress(item.id, item.durationSeconds);

  const handleToggle = () => {
    if (isThisPlaying) {
      pauseVoiceNote(item.id);
    } else {
      playVoiceNote(item.id, item.src, item.durationSeconds);
    }
  };

  const bars = [0.45, 0.85, 0.6, 1, 0.72, 0.92, 0.5, 0.8, 0.65, 0.95, 0.55, 0.78, 0.42, 0.88];

  return (
    <div
      className={`rounded-2xl p-4 sm:p-5 transition-colors duration-200 ${
        darkTheme
          ? `border bg-[#1D1E3D]/95 text-white ${
              isThisPlaying
                ? 'border-amber-200/50 ring-2 ring-amber-200/30 shadow-[0_12px_32px_rgba(253,230,138,0.14)]'
                : 'border-white/15'
            }`
          : `border bg-white/95 text-[#2F233F] shadow-sm ${
              isThisPlaying
                ? 'border-[#C3A7E3] ring-2 ring-[#D8C5EC]/70 shadow-[0_12px_28px_rgba(134,99,173,0.16)]'
                : 'border-[#E3D8EE] hover:shadow-md'
            }`
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-semibold">{item.title}</h4>
          <p
            className={`mt-0.5 text-xs ${
              darkTheme ? 'text-indigo-100/80' : 'text-[#6D5B82]'
            }`}
          >
            {item.subtitle}
          </p>
        </div>
        <span
          className={`flex items-center gap-1 text-[11px] font-medium ${
            isThisPlaying
              ? darkTheme
                ? 'text-amber-300'
                : 'text-[#8B5FA8]'
              : darkTheme
                ? 'text-indigo-200/70'
                : 'text-[#847596]'
          }`}
        >
          <Volume2 className={`h-3.5 w-3.5 ${isThisPlaying ? 'animate-soft-glow' : ''}`} />
          {isThisPlaying ? 'Playing' : 'Ready'}
        </span>
      </div>

      {/* Animated waveform */}
      <div className="my-3.5 flex h-9 items-center gap-1.5 px-1" aria-hidden="true">
        {bars.map((heightRatio, idx) => {
          const progressFraction = duration > 0 ? currentTime / duration : 0;
          const barFraction = idx / bars.length;
          const passed = barFraction <= progressFraction;
          return (
            <span
              key={idx}
              style={{
                height: `${Math.round(heightRatio * 100)}%`,
                transform: isThisPlaying
                  ? `scaleY(${0.65 + ((idx + Math.floor(currentTime * 4)) % 3) * 0.2})`
                  : 'scaleY(0.85)',
                transition: 'transform 180ms ease',
              }}
              className={`flex-1 rounded-full origin-center ${
                passed
                  ? darkTheme
                    ? 'bg-amber-300'
                    : 'bg-[#9D78C9]'
                  : darkTheme
                    ? 'bg-white/25'
                    : 'bg-[#E5DCF0]'
              }`}
            />
          );
        })}
      </div>

      {/* Interactive progress scrub slider */}
      <input
        type="range"
        min={0}
        max={Math.max(1, duration)}
        step={0.25}
        value={Math.min(currentTime, duration)}
        onChange={(e) => seekVoiceNote(item.id, Number(e.target.value), item.durationSeconds)}
        aria-label={`Seek ${item.title}`}
        className="w-full accent-[#9D78C9] cursor-pointer"
      />

      <div className="mt-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggle}
            className={`btn-shimmer inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-transform active:scale-95 ${
              darkTheme
                ? 'bg-amber-200 text-[#1C1833] hover:bg-amber-100'
                : 'bg-[#8663AD] text-white hover:bg-[#76549B]'
            }`}
          >
            {isThisPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isThisPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={() => replayVoiceNote(item.id, item.src, item.durationSeconds)}
            aria-label={`Replay ${item.title}`}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border px-3 text-xs font-medium transition-colors ${
              darkTheme
                ? 'border-white/20 text-white hover:bg-white/10'
                : 'border-[#DDD0EC] text-[#5B4772] hover:bg-[#F5EFFB]'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div
          className={`text-xs font-mono tabular-nums ${
            darkTheme ? 'text-indigo-100/80' : 'text-[#6D5B82]'
          }`}
        >
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>

      {!item.src.trim() && (
        <p
          className={`mt-2.5 text-[11px] ${
            darkTheme ? 'text-indigo-200/75' : 'text-[#7E6D91]'
          }`}
        >
          {item.notePreview}
        </p>
      )}
    </div>
  );
}
