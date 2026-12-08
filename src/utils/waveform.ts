/**
 * Acoustic waveform generation, PCM AudioBuffer extraction,
 * and native-vs-user pronunciation envelope comparison utilities.
 */

export const WAVEFORM_BARS = 48;

export interface NativeWaveformProfile {
  bars: number[];
  estimatedDurationMs: number;
  syllableSegments: string[];
}

export interface WaveformComparisonMetrics {
  overallScore: number;
  rhythmSimilarity: number; // 0 - 100
  pacingScore: number; // 0 - 100
  pacingLabelBn: string;
  clarityScore: number | null; // null if transcript unavailable
  feedbackBn: string;
}

/**
 * Splits a word or phrase into approximate syllable/word chunks
 * for rhythm visualization and timing estimation.
 */
function extractSyllableChunks(text: string): string[] {
  const words = text
    .trim()
    .replace(/[^a-zA-Z0-9\s'-]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return ['word'];
  if (words.length > 3) return words.slice(0, 8);

  const chunks: string[] = [];
  for (const word of words) {
    const clean = word.toLowerCase();
    const matches = clean.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?=[^aeiouy]|$))?/gi);
    if (matches && matches.length > 1) {
      chunks.push(...matches);
    } else {
      chunks.push(word);
    }
  }
  return chunks.length > 0 ? chunks : words;
}

/**
 * Generates a realistic, deterministic 48-bar amplitude envelope
 * modeling a native speaker's syllable peaks, plosive attacks, and natural decay.
 */
export function buildNativeReferenceWaveform(
  text: string,
  rate: 'normal' | 'slow' = 'normal'
): NativeWaveformProfile {
  const clean = text.trim();
  const chunks = extractSyllableChunks(clean);
  const wordCount = clean.split(/\s+/).filter(Boolean).length || 1;
  const charCount = clean.replace(/\s+/g, '').length || 4;

  // Estimate natural speech duration in ms
  const baseMs = Math.max(700, Math.min(4800, wordCount * 220 + charCount * 58));
  const estimatedDurationMs = rate === 'slow' ? Math.round(baseMs * 1.38) : baseMs;

  const bars: number[] = new Array(WAVEFORM_BARS).fill(0.1);
  const chunkCount = Math.max(1, chunks.length);

  // Determine primary stressed chunk (typically 1st or 2nd syllable for English nouns/verbs)
  const primaryStressIdx = chunkCount >= 3 ? 1 : 0;

  for (let i = 0; i < WAVEFORM_BARS; i++) {
    const pos = i / (WAVEFORM_BARS - 1); // 0..1
    const chunkFloat = pos * chunkCount;
    const chunkIdx = Math.min(chunkCount - 1, Math.floor(chunkFloat));
    const localPos = chunkFloat - chunkIdx; // 0..1 inside chunk

    const chunkText = chunks[chunkIdx] || 'a';
    // Deterministic hash variance per character
    const seed = chunkText.split('').reduce((acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 3), 0);

    // Envelope within a syllable: quick attack peak around 0.35, smooth decay
    const attackDecay = Math.sin(Math.pow(localPos, 0.72) * Math.PI);
    const stressBoost = chunkIdx === primaryStressIdx ? 1.0 : 0.74 + ((seed % 18) / 100);
    const plosiveBoost = /^[ptkbdg]/i.test(chunkText) && localPos < 0.28 ? 0.16 : 0;

    // Slight natural taper at very start/end of utterance
    const edgeTaper =
      pos < 0.05 ? pos / 0.05 : pos > 0.94 ? (1 - pos) / 0.06 : 1;

    // Inter-word pause dip when multiple words exist
    const isPauseBoundary = localPos < 0.08 || localPos > 0.92;
    const boundaryScale = isPauseBoundary && chunkCount > 1 ? 0.35 : 1.0;

    const raw = (0.14 + attackDecay * 0.76 * stressBoost + plosiveBoost) * edgeTaper * boundaryScale;
    bars[i] = Number(Math.min(0.98, Math.max(0.08, raw)).toFixed(3));
  }

  return {
    bars,
    estimatedDurationMs,
    syllableSegments: chunks,
  };
}

/**
 * Extracts a trimmed, normalized 48-bar RMS amplitude waveform
 * directly from a recorded user AudioBuffer.
 */
export function extractWaveformFromAudioBuffer(
  audioBuffer: AudioBuffer,
  targetBars: number = WAVEFORM_BARS
): { bars: number[]; activeDurationMs: number } {
  const channelData = audioBuffer.getChannelData(0);
  const totalSamples = channelData.length;

  if (totalSamples === 0) {
    return { bars: new Array(targetBars).fill(0.08), activeDurationMs: 0 };
  }

  // Find peak amplitude for adaptive silence trimming
  let maxAbs = 0;
  for (let i = 0; i < totalSamples; i++) {
    const v = Math.abs(channelData[i]);
    if (v > maxAbs) maxAbs = v;
  }

  const silenceThreshold = Math.max(0.012, maxAbs * 0.075);
  let startSample = 0;
  let endSample = totalSamples - 1;

  while (startSample < totalSamples - 1 && Math.abs(channelData[startSample]) < silenceThreshold) {
    startSample++;
  }
  while (endSample > startSample && Math.abs(channelData[endSample]) < silenceThreshold) {
    endSample--;
  }

  // Add tiny padding around active speech if valid
  const padSamples = Math.floor(audioBuffer.sampleRate * 0.04);
  startSample = Math.max(0, startSample - padSamples);
  endSample = Math.min(totalSamples - 1, endSample + padSamples);

  const activeLength = Math.max(targetBars, endSample - startSample + 1);
  const activeDurationMs = Math.round((activeLength / audioBuffer.sampleRate) * 1000);
  const step = Math.max(1, Math.floor(activeLength / targetBars));

  const rmsValues: number[] = [];
  let maxRms = 0.001;

  for (let b = 0; b < targetBars; b++) {
    const segStart = startSample + Math.floor((b * activeLength) / targetBars);
    const segEnd = Math.min(endSample + 1, segStart + step);
    let sumSq = 0;
    let count = 0;

    for (let s = segStart; s < segEnd; s++) {
      const sample = channelData[s] || 0;
      sumSq += sample * sample;
      count++;
    }

    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    if (rms > maxRms) maxRms = rms;
    rmsValues.push(rms);
  }

  const normalized = rmsValues.map((val) => {
    const scaled = maxRms > 0.005 ? val / maxRms : 0.08;
    return Number(Math.min(1, Math.max(0.07, scaled)).toFixed(3));
  });

  return {
    bars: normalized,
    activeDurationMs,
  };
}

/**
 * Compares user PCM waveform & duration against the native speaker profile.
 */
export function compareWaveforms(
  nativeBars: number[],
  userBars: number[],
  nativeDurationMs: number,
  userDurationMs: number,
  transcriptAccuracy: number | null
): WaveformComparisonMetrics {
  const len = Math.min(nativeBars.length, userBars.length);
  if (len === 0) {
    return {
      overallScore: 0,
      rhythmSimilarity: 0,
      pacingScore: 0,
      pacingLabelBn: 'তথ্য পাওয়া যায়নি',
      clarityScore: transcriptAccuracy,
      feedbackBn: 'দয়া করে আবার রেকর্ড করে চেষ্টা করুন।',
    };
  }

  // Cosine similarity between normalized envelopes
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    const a = nativeBars[i];
    const b = userBars[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }

  const rawCosine = normA > 0 && normB > 0 ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
  // Rescale typical speech envelope cosine (0.55..0.98) into intuitive 0..100
  const rhythmSimilarity = Math.round(
    Math.min(100, Math.max(25, ((rawCosine - 0.45) / 0.52) * 100))
  );

  // Pacing match based on active duration ratio
  const safeNative = Math.max(450, nativeDurationMs);
  const safeUser = Math.max(200, userDurationMs);
  const ratio = safeUser / safeNative;

  let pacingLabelBn = 'সঠিক ও স্বাভাবিক গতি';
  if (ratio < 0.72) {
    pacingLabelBn = 'কিছুটা দ্রুত বলেছেন (একটু ধীরে বলুন)';
  } else if (ratio > 1.42) {
    pacingLabelBn = 'কিছুটা ধীর গতিতে বলেছেন';
  }

  const deviation = Math.abs(1 - ratio);
  const pacingScore = Math.round(Math.min(100, Math.max(30, 100 - deviation * 85)));

  const overallScore =
    transcriptAccuracy !== null
      ? Math.round(transcriptAccuracy * 0.5 + rhythmSimilarity * 0.3 + pacingScore * 0.2)
      : Math.round(rhythmSimilarity * 0.65 + pacingScore * 0.35);

  let feedbackBn =
    'চমৎকার! আপনার স্বরের ওঠানামা এবং গতি নেটিভ স্পিকারের প্যাটার্নের সাথে খুব ভালোভাবে মিলেছে।';
  if (overallScore < 60) {
    feedbackBn =
      'নেটিভ অডিওটি ০.৭x স্পিডে আরেকবার শুনে প্রতিটি সিলেবলের জোর (Stress) ও বিরতি মিলিয়ে আবার বলুন।';
  } else if (overallScore < 82) {
    feedbackBn =
      'ভালো প্রচেষ্টা! ওয়েভফর্মের উঁচু অংশগুলোর সাথে তাল মিলিয়ে মূল শব্দটিতে আরেকটু স্পষ্ট জোর দিন।';
  }

  return {
    overallScore,
    rhythmSimilarity,
    pacingScore,
    pacingLabelBn,
    clarityScore: transcriptAccuracy,
    feedbackBn,
  };
}
