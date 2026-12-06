import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BIRTHDAY_CONTENT } from '../content/birthdayContent';
import { soundEffects } from './soundEffects';

export type BgmStatus = 'idle' | 'playing' | 'paused_by_user' | 'paused_for_voice';

interface VoiceProgressEntry {
  currentTime: number;
  duration: number;
}

interface AudioCoordinatorContextValue {
  bgmEnabled: boolean;
  bgmStatus: BgmStatus;
  bgmIsMuted: boolean;
  sfxMuted: boolean;
  activeVoiceId: string | null;
  voiceIsPlaying: boolean;
  getVoiceProgress: (id: string, defaultDuration: number) => VoiceProgressEntry;
  enableAndPlayBgm: () => void;
  toggleBgmPlayPause: () => void;
  toggleBgmMute: () => void;
  toggleSfxMute: () => void;
  setBgmDucking: (ducked: boolean) => void;
  notifyExternalMediaPlay: (mediaId: string) => void;
  notifyExternalMediaStop: (mediaId: string) => void;
  playVoiceNote: (id: string, src: string, fallbackDuration: number) => void;
  pauseVoiceNote: (id: string) => void;
  replayVoiceNote: (id: string, src: string, fallbackDuration: number) => void;
  seekVoiceNote: (id: string, timeSeconds: number, fallbackDuration: number) => void;
}

const AudioCoordinatorContext = createContext<AudioCoordinatorContextValue | null>(null);

// Gentle music-box birthday melody steps (Hz) for built-in BGM fallback when no MP3 is uploaded yet
const BGM_MELODY_FREQS = [
  261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
  261.63, 261.63, 293.66, 261.63, 392.0, 349.23,
  261.63, 261.63, 523.25, 440.0, 349.23, 329.63, 293.66,
  466.16, 466.16, 440.0, 349.23, 392.0, 349.23,
];
const BGM_STEP_SEC = 0.50;
const BGM_LOOP_DURATION = BGM_MELODY_FREQS.length * BGM_STEP_SEC;

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [bgmEnabled, setBgmEnabled] = useState(false);
  const [bgmStatus, setBgmStatus] = useState<BgmStatus>('idle');
  const [bgmIsMuted, setBgmIsMuted] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(false);

  const [activeVoiceId, setActiveVoiceId] = useState<string | null>(null);
  const [voiceIsPlaying, setVoiceIsPlaying] = useState(false);
  const [voiceProgressMap, setVoiceProgressMap] = useState<Record<string, VoiceProgressEntry>>({});

  // Authoritative refs so transitions between voice notes & videos never race or blip BGM
  const bgmStatusRef = useRef<BgmStatus>('idle');
  const bgmEnabledRef = useRef(false);
  const bgmMutedRef = useRef(false);
  const bgmManuallyPausedRef = useRef(false);
  const bgmDuckedRef = useRef(false);
  const bgmSavedTimeRef = useRef(0);
  const wasBgmPlayingBeforeVoiceRef = useRef(false);

  const activeVoiceIdRef = useRef<string | null>(null);
  const voiceIsPlayingRef = useRef(false);
  const activeExternalMediaIdRef = useRef<string | null>(null);
  const voiceProgressRef = useRef<Record<string, VoiceProgressEntry>>({});

  // HTMLAudio elements + synth timers
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmHasRealSrcRef = useRef<boolean>(false);
  const bgmSynthTimerRef = useRef<number | null>(null);
  const bgmSynthCtxRef = useRef<AudioContext | null>(null);

  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const voiceHasRealSrcRef = useRef<boolean>(false);
  const voiceSynthTimerRef = useRef<number | null>(null);

  const updateBgmStatus = useCallback((next: BgmStatus) => {
    bgmStatusRef.current = next;
    setBgmStatus(next);
  }, []);

  const ensureSynthContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      if (!bgmSynthCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        bgmSynthCtxRef.current = new AudioCtx();
      }
      if (bgmSynthCtxRef.current.state === 'suspended') {
        void bgmSynthCtxRef.current.resume().catch(() => undefined);
      }
      return bgmSynthCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playSoftNote = useCallback(
    (freq: number, duration: number, gainPeak: number, waveType: OscillatorType = 'sine') => {
      const ctx = ensureSynthContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = waveType;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    },
    [ensureSynthContext],
  );

  const stopBgmPlaybackOnly = useCallback(() => {
    if (bgmAudioRef.current) {
      bgmSavedTimeRef.current = bgmAudioRef.current.currentTime;
      bgmAudioRef.current.pause();
    }
    if (bgmSynthTimerRef.current !== null) {
      window.clearInterval(bgmSynthTimerRef.current);
      bgmSynthTimerRef.current = null;
    }
  }, []);

  const startBgmFromPosition = useCallback(
    (positionSeconds: number) => {
      stopBgmPlaybackOnly();
      const bgmSrc = BIRTHDAY_CONTENT.backgroundMusic.src.trim();
      if (bgmSrc) {
        if (!bgmAudioRef.current) {
          const audio = new Audio(bgmSrc);
          audio.loop = true;
          audio.volume = bgmDuckedRef.current ? 0.28 : 1.0;
          audio.addEventListener('error', () => {
            bgmHasRealSrcRef.current = false;
          });
          audio.addEventListener('timeupdate', () => {
            bgmSavedTimeRef.current = audio.currentTime;
          });
          bgmAudioRef.current = audio;
          bgmHasRealSrcRef.current = true;
        }
        const audio = bgmAudioRef.current;
        if (bgmHasRealSrcRef.current) {
          try {
            audio.currentTime = Math.max(0, positionSeconds);
          } catch {
            // Seek deferred until metadata loaded
          }
          audio
            .play()
            .then(() => {
              updateBgmStatus('playing');
            })
            .catch(() => {
              // Fallback to soft synth melody if audio fails
              bgmHasRealSrcRef.current = false;
              startBgmFromPosition(positionSeconds);
            });
          return;
        }
      }

      // Built-in music-box instrumental loop keeping exact virtual timestamp in ref (zero React re-render overhead)
      let virtualTime = positionSeconds % BGM_LOOP_DURATION;
      bgmSavedTimeRef.current = virtualTime;
      updateBgmStatus('playing');

      let lastStepIdx = -1;
      const tickMs = 50;
      bgmSynthTimerRef.current = window.setInterval(() => {
        if (bgmStatusRef.current !== 'playing' || bgmMutedRef.current) return;
        virtualTime = (virtualTime + tickMs / 1000) % BGM_LOOP_DURATION;
        bgmSavedTimeRef.current = virtualTime;

        const stepIdx = Math.floor(virtualTime / BGM_STEP_SEC) % BGM_MELODY_FREQS.length;
        if (stepIdx !== lastStepIdx) {
          lastStepIdx = stepIdx;
          const noteFreq = BGM_MELODY_FREQS[stepIdx];
          const duckFactor = bgmDuckedRef.current ? 0.32 : 1;
          playSoftNote(noteFreq, 0.46, 0.265 * duckFactor, 'triangle');
          if (stepIdx % 3 === 0) {
            playSoftNote(noteFreq * 0.5, 0.56, 0.105 * duckFactor, 'sine');
          }
        }
      }, tickMs);
    },
    [playSoftNote, stopBgmPlaybackOnly, updateBgmStatus],
  );

  const pauseBgmForVoiceSession = useCallback(() => {
    // Snapshot ONLY if neither voice note nor video is already pausing BGM
    const hasActiveAudioSession =
      (activeVoiceIdRef.current !== null && voiceIsPlayingRef.current) ||
      activeExternalMediaIdRef.current !== null;

    if (!hasActiveAudioSession) {
      const wasActivelyPlaying =
        bgmEnabledRef.current &&
        bgmStatusRef.current === 'playing' &&
        !bgmManuallyPausedRef.current &&
        !bgmMutedRef.current;

      wasBgmPlayingBeforeVoiceRef.current = wasActivelyPlaying;
      if (bgmAudioRef.current && bgmHasRealSrcRef.current) {
        bgmSavedTimeRef.current = bgmAudioRef.current.currentTime;
      }
    }

    if (bgmStatusRef.current === 'playing') {
      stopBgmPlaybackOnly();
      updateBgmStatus('paused_for_voice');
    }
  }, [stopBgmPlaybackOnly, updateBgmStatus]);

  const resumeBgmAfterVoiceSessionIfEligible = useCallback(() => {
    const shouldResume =
      wasBgmPlayingBeforeVoiceRef.current &&
      bgmEnabledRef.current &&
      !bgmManuallyPausedRef.current &&
      !bgmMutedRef.current;

    wasBgmPlayingBeforeVoiceRef.current = false;

    if (shouldResume) {
      startBgmFromPosition(bgmSavedTimeRef.current);
    } else if (bgmStatusRef.current === 'paused_for_voice') {
      updateBgmStatus(bgmManuallyPausedRef.current ? 'paused_by_user' : 'idle');
    }
  }, [startBgmFromPosition, updateBgmStatus]);

  const stopActiveVoicePlaybackOnly = useCallback(() => {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
    }
    if (voiceSynthTimerRef.current !== null) {
      window.clearInterval(voiceSynthTimerRef.current);
      voiceSynthTimerRef.current = null;
    }
  }, []);

  const setVoiceProgressEntry = useCallback(
    (id: string, currentTime: number, duration: number) => {
      const next = { currentTime, duration };
      voiceProgressRef.current[id] = next;
      setVoiceProgressMap((prev) => ({ ...prev, [id]: next }));
    },
    [],
  );

  const enableAndPlayBgm = useCallback(() => {
    soundEffects.unlock();
    bgmEnabledRef.current = true;
    bgmManuallyPausedRef.current = false;
    bgmMutedRef.current = false;
    setBgmEnabled(true);
    setBgmIsMuted(false);

    // If a voice note or video is currently playing, honor exclusivity and queue BGM resume after it finishes
    if (
      (activeVoiceIdRef.current && voiceIsPlayingRef.current) ||
      activeExternalMediaIdRef.current !== null
    ) {
      wasBgmPlayingBeforeVoiceRef.current = true;
      updateBgmStatus('paused_for_voice');
      return;
    }

    startBgmFromPosition(bgmSavedTimeRef.current);
  }, [startBgmFromPosition, updateBgmStatus]);

  const toggleBgmPlayPause = useCallback(() => {
    soundEffects.unlock();
    if (!bgmEnabledRef.current) {
      enableAndPlayBgm();
      return;
    }

    if (bgmStatusRef.current === 'playing') {
      bgmManuallyPausedRef.current = true;
      wasBgmPlayingBeforeVoiceRef.current = false;
      stopBgmPlaybackOnly();
      updateBgmStatus('paused_by_user');
      return;
    }

    // User manually chose to play BGM
    bgmManuallyPausedRef.current = false;
    if (
      (activeVoiceIdRef.current && voiceIsPlayingRef.current) ||
      activeExternalMediaIdRef.current !== null
    ) {
      // If voice or video is playing, mark that user wants BGM resumed after it finishes
      wasBgmPlayingBeforeVoiceRef.current = true;
      return;
    }
    startBgmFromPosition(bgmSavedTimeRef.current);
  }, [enableAndPlayBgm, startBgmFromPosition, stopBgmPlaybackOnly, updateBgmStatus]);

  const toggleBgmMute = useCallback(() => {
    const nextMuted = !bgmMutedRef.current;
    bgmMutedRef.current = nextMuted;
    setBgmIsMuted(nextMuted);

    if (nextMuted) {
      stopBgmPlaybackOnly();
      if (bgmStatusRef.current === 'playing') {
        updateBgmStatus('paused_by_user');
      }
      return;
    }

    // Unmuting only resumes if BGM was enabled, not manually paused, and no voice/video is active
    if (
      bgmEnabledRef.current &&
      !bgmManuallyPausedRef.current &&
      !(activeVoiceIdRef.current && voiceIsPlayingRef.current) &&
      activeExternalMediaIdRef.current === null
    ) {
      startBgmFromPosition(bgmSavedTimeRef.current);
    }
  }, [startBgmFromPosition, stopBgmPlaybackOnly, updateBgmStatus]);

  const toggleSfxMute = useCallback(() => {
    setSfxMuted((prev) => {
      const next = !prev;
      soundEffects.setMuted(next);
      return next;
    });
  }, []);

  const setBgmDucking = useCallback((ducked: boolean) => {
    bgmDuckedRef.current = ducked;
    if (bgmAudioRef.current) {
      bgmAudioRef.current.volume = ducked ? 0.28 : 1.0;
    }
  }, []);

  const setGlobalVideoPlaybackFlag = useCallback((playing: boolean) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('is-video-playing', playing);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('khushi:video-playback-state', { detail: { playing } }));
    }
  }, []);

  const notifyExternalMediaPlay = useCallback(
    (mediaId: string) => {
      soundEffects.unlock();
      // Pause any active voice note so video sound plays cleanly without overlap
      if (activeVoiceIdRef.current && voiceIsPlayingRef.current) {
        stopActiveVoicePlaybackOnly();
        activeVoiceIdRef.current = null;
        voiceIsPlayingRef.current = false;
        setActiveVoiceId(null);
        setVoiceIsPlaying(false);
      }
      pauseBgmForVoiceSession();
      activeExternalMediaIdRef.current = mediaId;
      setGlobalVideoPlaybackFlag(true);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('khushi:pause-other-videos', { detail: { mediaId } }));
      }
    },
    [pauseBgmForVoiceSession, setGlobalVideoPlaybackFlag, stopActiveVoicePlaybackOnly],
  );

  const notifyExternalMediaStop = useCallback(
    (mediaId: string) => {
      if (activeExternalMediaIdRef.current !== mediaId) return;
      activeExternalMediaIdRef.current = null;
      setGlobalVideoPlaybackFlag(false);
      if (!(activeVoiceIdRef.current && voiceIsPlayingRef.current)) {
        resumeBgmAfterVoiceSessionIfEligible();
      }
    },
    [resumeBgmAfterVoiceSessionIfEligible, setGlobalVideoPlaybackFlag],
  );

  const startVoicePlaybackInternal = useCallback(
    (id: string, src: string, fallbackDuration: number, startFromSeconds?: number) => {
      soundEffects.unlock();
      // Pause any playing video before starting a voice note
      if (activeExternalMediaIdRef.current !== null) {
        activeExternalMediaIdRef.current = null;
        setGlobalVideoPlaybackFlag(false);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('khushi:pause-other-videos', { detail: { mediaId: null } }));
        }
      }
      // Step 1: Pause BGM cleanly (snapshots only on idle -> voice transition, NEVER resets when switching voice notes!)
      pauseBgmForVoiceSession();

      // Step 2: Stop any currently playing voice note atomically WITHOUT resuming BGM in between!
      stopActiveVoicePlaybackOnly();

      const existing = voiceProgressRef.current[id] ?? {
        currentTime: 0,
        duration: fallbackDuration,
      };
      const initialTime =
        typeof startFromSeconds === 'number'
          ? startFromSeconds
          : existing.currentTime >= existing.duration - 0.25
            ? 0
            : existing.currentTime;

      activeVoiceIdRef.current = id;
      voiceIsPlayingRef.current = true;
      setActiveVoiceId(id);
      setVoiceIsPlaying(true);

      const trimmedSrc = src.trim();
      if (trimmedSrc) {
        const audio = new Audio(trimmedSrc);
        voiceAudioRef.current = audio;
        voiceHasRealSrcRef.current = true;
        audio.currentTime = initialTime;

        audio.addEventListener('loadedmetadata', () => {
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            setVoiceProgressEntry(id, audio.currentTime, audio.duration);
          }
        });
        audio.addEventListener('timeupdate', () => {
          setVoiceProgressEntry(
            id,
            audio.currentTime,
            Number.isFinite(audio.duration) && audio.duration > 0
              ? audio.duration
              : fallbackDuration,
          );
        });
        audio.addEventListener('ended', () => {
          if (activeVoiceIdRef.current !== id) return;
          setVoiceProgressEntry(
            id,
            Number.isFinite(audio.duration) ? audio.duration : fallbackDuration,
            Number.isFinite(audio.duration) ? audio.duration : fallbackDuration,
          );
          activeVoiceIdRef.current = null;
          voiceIsPlayingRef.current = false;
          setActiveVoiceId(null);
          setVoiceIsPlaying(false);
          resumeBgmAfterVoiceSessionIfEligible();
        });
        audio.addEventListener('error', () => {
          voiceHasRealSrcRef.current = false;
          if (activeVoiceIdRef.current === id) {
            startVoicePlaybackInternal(id, '', fallbackDuration, initialTime);
          }
        });

        audio.play().catch(() => {
          voiceHasRealSrcRef.current = false;
          startVoicePlaybackInternal(id, '', fallbackDuration, initialTime);
        });
        return;
      }

      // Built-in gentle spoken-cadence chime simulation when personal audio MP3 isn't uploaded yet
      const duration = existing.duration || fallbackDuration;
      let cursor = initialTime;
      setVoiceProgressEntry(id, cursor, duration);
      const voiceScale = [392.0, 440.0, 493.88, 523.25, 587.33, 523.25, 440.0];
      let tickCount = 0;

      voiceSynthTimerRef.current = window.setInterval(() => {
        if (activeVoiceIdRef.current !== id || !voiceIsPlayingRef.current) return;
        cursor = Math.min(duration, cursor + 0.25);
        setVoiceProgressEntry(id, cursor, duration);
        tickCount += 1;
        if (tickCount % 3 === 1) {
          const note = voiceScale[(tickCount + id.length) % voiceScale.length];
          playSoftNote(note, 0.36, 0.045);
        }

        if (cursor >= duration) {
          stopActiveVoicePlaybackOnly();
          activeVoiceIdRef.current = null;
          voiceIsPlayingRef.current = false;
          setActiveVoiceId(null);
          setVoiceIsPlaying(false);
          resumeBgmAfterVoiceSessionIfEligible();
        }
      }, 250);
    },
    [
      pauseBgmForVoiceSession,
      playSoftNote,
      resumeBgmAfterVoiceSessionIfEligible,
      setGlobalVideoPlaybackFlag,
      setVoiceProgressEntry,
      stopActiveVoicePlaybackOnly,
    ],
  );

  const playVoiceNote = useCallback(
    (id: string, src: string, fallbackDuration: number) => {
      startVoicePlaybackInternal(id, src, fallbackDuration);
    },
    [startVoicePlaybackInternal],
  );

  const pauseVoiceNote = useCallback(
    (id: string) => {
      if (activeVoiceIdRef.current !== id || !voiceIsPlayingRef.current) return;
      stopActiveVoicePlaybackOnly();
      activeVoiceIdRef.current = null;
      voiceIsPlayingRef.current = false;
      setActiveVoiceId(null);
      setVoiceIsPlaying(false);
      resumeBgmAfterVoiceSessionIfEligible();
    },
    [resumeBgmAfterVoiceSessionIfEligible, stopActiveVoicePlaybackOnly],
  );

  const replayVoiceNote = useCallback(
    (id: string, src: string, fallbackDuration: number) => {
      setVoiceProgressEntry(id, 0, fallbackDuration);
      startVoicePlaybackInternal(id, src, fallbackDuration, 0);
    },
    [setVoiceProgressEntry, startVoicePlaybackInternal],
  );

  const seekVoiceNote = useCallback(
    (id: string, timeSeconds: number, fallbackDuration: number) => {
      const existing = voiceProgressRef.current[id] ?? {
        currentTime: 0,
        duration: fallbackDuration,
      };
      const clamped = Math.max(0, Math.min(existing.duration, timeSeconds));
      setVoiceProgressEntry(id, clamped, existing.duration);
      if (activeVoiceIdRef.current === id && voiceAudioRef.current && voiceHasRealSrcRef.current) {
        voiceAudioRef.current.currentTime = clamped;
      }
    },
    [setVoiceProgressEntry],
  );

  const getVoiceProgress = useCallback(
    (id: string, defaultDuration: number): VoiceProgressEntry => {
      return voiceProgressMap[id] ?? { currentTime: 0, duration: defaultDuration };
    },
    [voiceProgressMap],
  );

  // Automatically unlock and start continuous birthday music on the first user interaction anywhere
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleFirstGesture = () => {
      if (
        !bgmEnabledRef.current &&
        !bgmManuallyPausedRef.current &&
        !bgmMutedRef.current
      ) {
        enableAndPlayBgm();
      }
    };
    window.addEventListener('pointerdown', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true });
      window.removeEventListener('keydown', handleFirstGesture, { capture: true });
      stopBgmPlaybackOnly();
      stopActiveVoicePlaybackOnly();
      setGlobalVideoPlaybackFlag(false);
    };
  }, [enableAndPlayBgm, setGlobalVideoPlaybackFlag, stopActiveVoicePlaybackOnly, stopBgmPlaybackOnly]);

  const value = useMemo<AudioCoordinatorContextValue>(
    () => ({
      bgmEnabled,
      bgmStatus,
      bgmIsMuted,
      sfxMuted,
      activeVoiceId,
      voiceIsPlaying,
      getVoiceProgress,
      enableAndPlayBgm,
      toggleBgmPlayPause,
      toggleBgmMute,
      toggleSfxMute,
      setBgmDucking,
      notifyExternalMediaPlay,
      notifyExternalMediaStop,
      playVoiceNote,
      pauseVoiceNote,
      replayVoiceNote,
      seekVoiceNote,
    }),
    [
      activeVoiceId,
      bgmEnabled,
      bgmIsMuted,
      bgmStatus,
      enableAndPlayBgm,
      getVoiceProgress,
      notifyExternalMediaPlay,
      notifyExternalMediaStop,
      pauseVoiceNote,
      playVoiceNote,
      replayVoiceNote,
      seekVoiceNote,
      setBgmDucking,
      sfxMuted,
      toggleBgmMute,
      toggleBgmPlayPause,
      toggleSfxMute,
      voiceIsPlaying,
    ],
  );

  return (
    <AudioCoordinatorContext.Provider value={value}>{children}</AudioCoordinatorContext.Provider>
  );
}

export function useAudioCoordinator() {
  const ctx = useContext(AudioCoordinatorContext);
  if (!ctx) {
    throw new Error('useAudioCoordinator must be used within AudioProvider');
  }
  return ctx;
}
