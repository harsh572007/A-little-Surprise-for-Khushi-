/**
 * Cute, reliable browser speech engine for the Giant Alive Teddy Bear.
 * Uses the Web Speech API (SpeechSynthesis) with emoji stripping,
 * warm higher-pitch tuning, overlap cancellation, and audio ducking hooks.
 */

interface SpeakTeddyOptions {
  pitch?: number;
  rate?: number;
  muted?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

const PREFERRED_VOICE_PATTERNS = [
  /google uk english female/i,
  /google us english/i,
  /samantha/i,
  /karen/i,
  /victoria/i,
  /aria/i,
  /jenny/i,
  /zira/i,
  /female/i,
  /natural/i,
];

let activeUtteranceId = 0;

function cleanSpeechText(raw: string): string {
  return raw
    // Strip Unicode emojis & variation selectors so speech never reads "sparkle" aloud
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]+/gu, ' ')
    // Turn decorative dashes and repeated punctuation into smooth natural pauses
    .replace(/[—–]/g, ', ')
    .replace(/!{2,}/g, '!')
    .replace(/\?{2,}/g, '?')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickCuteEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  for (const pattern of PREFERRED_VOICE_PATTERNS) {
    const match = pool.find((v) => pattern.test(v.name));
    if (match) return match;
  }

  return pool.find((v) => v.localService) ?? pool[0] ?? null;
}

export function isTeddySpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopTeddySpeech(): void {
  activeUtteranceId += 1;
  if (!isTeddySpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancellation edge cases
  }
}

export function speakAsTeddy(rawText: string, options: SpeakTeddyOptions = {}): void {
  const { pitch = 1.48, rate = 0.98, muted = false, onStart, onEnd } = options;

  if (muted || !isTeddySpeechSupported()) {
    onEnd?.();
    return;
  }

  const spokenText = cleanSpeechText(rawText);
  if (!spokenText) {
    onEnd?.();
    return;
  }

  const currentId = ++activeUtteranceId;
  const synth = window.speechSynthesis;

  try {
    synth.cancel();
  } catch {
    // Ignore
  }

  const runSpeak = () => {
    if (currentId !== activeUtteranceId) return;

    const utterance = new SpeechSynthesisUtterance(spokenText);
    const voices = synth.getVoices();
    const chosenVoice = pickCuteEnglishVoice(voices);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = 'en-US';
    }

    utterance.pitch = pitch;
    utterance.rate = rate;
    utterance.volume = 1;

    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      if (currentId === activeUtteranceId) {
        onEnd?.();
      }
    };

    utterance.onstart = () => {
      if (currentId === activeUtteranceId) {
        onStart?.();
      }
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    try {
      synth.speak(utterance);
      // Chrome/Android safety: nudge paused speech queue if browser stalled right after cancel()
      if (synth.paused) {
        synth.resume();
      }
    } catch {
      finish();
    }
  };

  // Small micro-delay ensures synth.cancel() flushes cleanly before starting the next line
  window.setTimeout(runSpeak, 35);
}
