/**
 * Advanced Web Speech Synthesis & Transcript Comparison Utility for English BD
 */

export type SpeechRate = 'normal' | 'slow' | number;
export type SpeechAccent = 'auto' | 'en-GB' | 'en-US';
export type SpeechGender = 'any' | 'female' | 'male';

export interface SpeakOptions {
  rate?: SpeechRate;
  accent?: SpeechAccent;
  voiceGender?: SpeechGender;
  voiceURI?: string;
  startCharIndex?: number;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onProgress?: (charIndex: number) => void;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
}

export interface EnglishVoiceInfo {
  voiceURI: string;
  name: string;
  lang: string;
  accent: 'British' | 'American' | 'English';
  genderHint: 'female' | 'male' | 'neutral';
  voice: SpeechSynthesisVoice;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeCallbacks: SpeakOptions | null = null;
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;

function inferGenderHint(voiceName: string): 'female' | 'male' | 'neutral' {
  const n = voiceName.toLowerCase();
  if (
    /female|samantha|victoria|karen|serena|kate|moira|tessa|fiona|susan|hazel|libby|sonia|aria|jenny|zira|emma|olivia|claire|ava|allison|google uk english female|google us english/i.test(
      n
    )
  ) {
    return 'female';
  }
  if (
    /male|daniel|alex|fred|oliver|arthur|ryan|george|david|mark|guy|thomas|james|william|google uk english male/i.test(
      n
    )
  ) {
    return 'male';
  }
  return 'neutral';
}

export function getAvailableEnglishVoices(): EnglishVoiceInfo[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const raw = window.speechSynthesis.getVoices() || [];
    const english = raw.filter((v) => v.lang.toLowerCase().startsWith('en'));
    return english.map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      accent: v.lang.includes('GB') || /uk|british/i.test(v.name)
        ? 'British'
        : v.lang.includes('US') || /us|american/i.test(v.name)
          ? 'American'
          : 'English',
      genderHint: inferGenderHint(v.name),
      voice: v,
    }));
  } catch {
    return [];
  }
}

export function selectMatchingVoice(
  voices: SpeechSynthesisVoice[],
  options: Pick<SpeakOptions, 'accent' | 'voiceGender' | 'voiceURI'>
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  if (options.voiceURI) {
    const exact = voices.find((v) => v.voiceURI === options.voiceURI);
    if (exact) return exact;
  }

  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  let filtered = pool;
  if (options.accent && options.accent !== 'auto') {
    const accentMatches = filtered.filter((v) =>
      options.accent === 'en-GB'
        ? v.lang.toLowerCase().includes('gb') || /uk|british/i.test(v.name)
        : v.lang.toLowerCase().includes('us') || /us|american/i.test(v.name)
    );
    if (accentMatches.length > 0) filtered = accentMatches;
  }

  if (options.voiceGender && options.voiceGender !== 'any') {
    const genderMatches = filtered.filter(
      (v) => inferGenderHint(v.name) === options.voiceGender
    );
    if (genderMatches.length > 0) filtered = genderMatches;
  }

  return (
    filtered.find((v) => v.lang === 'en-GB') ||
    filtered.find((v) => v.lang === 'en-US') ||
    filtered[0] ||
    null
  );
}

export function resolveNumericRate(rate: SpeechRate = 'normal'): number {
  if (typeof rate === 'number') {
    return Math.min(2.0, Math.max(0.4, rate));
  }
  return rate === 'slow' ? 0.75 : 1.0;
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }

    const update = () => {
      try {
        resolve(window.speechSynthesis.getVoices() || []);
      } catch {
        resolve([]);
      }
    };

    try {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        update();
      } else {
        window.speechSynthesis.onvoiceschanged = update;
        setTimeout(update, 450);
      }
    } catch {
      resolve([]);
    }
  });
}

function clearPreviousUtterance(notifyEnd = true) {
  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }

  if (activeUtterance) {
    activeUtterance.onstart = null;
    activeUtterance.onend = null;
    activeUtterance.onerror = null;
    activeUtterance.onboundary = null;
    activeUtterance = null;
  }

  if (activeCallbacks) {
    const prev = activeCallbacks;
    activeCallbacks = null;
    if (notifyEnd) prev.onEnd?.();
  }
}

function speakInternal(
  fullText: string,
  options: SpeakOptions,
  allowVoiceSelection: boolean
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }

  try {
    const offset = Math.max(0, Math.min(fullText.length, options.startCharIndex || 0));
    const sliceText = offset > 0 ? fullText.slice(offset).trimStart() : fullText;
    const textToSpeak = sliceText || fullText;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    const voices = window.speechSynthesis.getVoices();

    if (allowVoiceSelection && voices.length > 0) {
      const matched = selectMatchingVoice(voices, options);
      if (matched) {
        utterance.voice = matched;
        utterance.lang = matched.lang || 'en-US';
      } else {
        utterance.lang = options.accent === 'en-GB' ? 'en-GB' : 'en-US';
      }
    } else {
      utterance.lang = options.accent === 'en-GB' ? 'en-GB' : 'en-US';
    }

    utterance.rate = resolveNumericRate(options.rate);
    utterance.pitch = 1.0;

    activeUtterance = utterance;
    activeCallbacks = options;

    utterance.onstart = () => {
      if (activeUtterance === utterance) {
        options.onStart?.();
      }
    };

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (activeUtterance === utterance && typeof event.charIndex === 'number') {
        options.onProgress?.(offset + event.charIndex);
      }
    };

    utterance.onend = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
        activeCallbacks = null;
        options.onEnd?.();
      }
    };

    utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
      if (activeUtterance !== utterance) return;
      const errorCode = e?.error || '';
      activeUtterance = null;
      activeCallbacks = null;

      if (errorCode === 'canceled' || errorCode === 'interrupted') {
        options.onEnd?.();
        return;
      }

      if (
        allowVoiceSelection &&
        (errorCode === 'voice-unavailable' || errorCode === 'language-unavailable')
      ) {
        speakInternal(fullText, options, false);
        return;
      }

      options.onError?.(e);
      options.onEnd?.();
    };

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    activeUtterance = null;
    activeCallbacks = null;
    options.onError?.(err);
    options.onEnd?.();
  }
}

export function playEnglishAudio(text: string, options: SpeakOptions = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }

  const clean = text.replace(/[*_#]/g, '').trim();
  if (!clean) {
    options.onEnd?.();
    return;
  }

  const wasActive =
    Boolean(activeUtterance) ||
    window.speechSynthesis.speaking ||
    window.speechSynthesis.pending;

  clearPreviousUtterance(true);

  if (wasActive) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore cancel errors
    }
    pendingSpeakTimer = setTimeout(() => {
      pendingSpeakTimer = null;
      speakInternal(clean, options, true);
    }, 55);
  } else {
    speakInternal(clean, options, true);
  }
}

export function pauseEnglishAudio() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        activeCallbacks?.onPause?.();
      }
    } catch {
      // ignore
    }
  }
}

export function resumeEnglishAudio() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        activeCallbacks?.onResume?.();
      }
    } catch {
      // ignore
    }
  }
}

export function stopEnglishAudio() {
  clearPreviousUtterance(true);
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  }
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

export interface SpeechRecognitionResultData {
  transcript: string;
  accuracy: number;
  matchedWords: { word: string; isMatched: boolean }[];
}

export function compareTranscripts(target: string, spoken: string): SpeechRecognitionResultData {
  const cleanTarget = target
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const cleanSpoken = spoken
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  let matchCount = 0;
  const matchedWords = cleanTarget.map((targetWord) => {
    const isMatched = cleanSpoken.includes(targetWord);
    if (isMatched) matchCount++;
    return { word: targetWord, isMatched };
  });

  const accuracy =
    cleanTarget.length > 0 ? Math.round((matchCount / cleanTarget.length) * 100) : 0;

  return {
    transcript: spoken,
    accuracy: Math.min(100, Math.max(0, accuracy)),
    matchedWords,
  };
}
