import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Mic,
  MicOff,
  CheckCircle2,
  AlertTriangle,
  Info,
  Volume2,
  RotateCcw,
  History,
  Play,
  Square,
  TrendingUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { IpaCategory, IpaPhoneme, PhoneticsAttempt } from '../types';
import { IPA_PHONEMES, evaluatePhonemeSpeech, PhonemeFeedbackAnalysis } from '../data/ipaData';
import { AudioPlayerButton } from './AudioPlayerButton';
import { isSpeechRecognitionSupported, playEnglishAudio, stopEnglishAudio } from '../utils/speech';

interface PhoneticsCoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPhonemeId?: string;
}

const WAVEFORM_BAR_COUNT = 18;
const PHONETICS_HISTORY_KEY = 'boloenglish_phonetics_attempts';
const MAX_ATTEMPTS = 5;

function persistAttempts(items: PhoneticsAttempt[]) {
  const capped = items.slice(0, MAX_ATTEMPTS);
  try {
    localStorage.setItem(PHONETICS_HISTORY_KEY, JSON.stringify(capped));
  } catch {
    // If storage quota is tight, persist metadata without audioDataUrl blobs
    try {
      const lightweight = capped.map(({ audioDataUrl: _omit, ...rest }) => rest);
      localStorage.setItem(PHONETICS_HISTORY_KEY, JSON.stringify(lightweight));
    } catch {
      // ignore storage errors
    }
  }
}

export const PhoneticsCoachModal: React.FC<PhoneticsCoachModalProps> = ({
  isOpen,
  onClose,
  initialPhonemeId,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | IpaCategory>('all');
  const [selectedPhoneme, setSelectedPhoneme] = useState<IpaPhoneme>(
    () => IPA_PHONEMES.find((p) => p.id === initialPhonemeId) || IPA_PHONEMES[0]
  );
  const [activeTargetText, setActiveTargetText] = useState<string>(
    selectedPhoneme.practiceWords[0].word
  );
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  // Last 5 practice attempts & Revisit comparison state
  const [practiceHistory, setPracticeHistory] = useState<PhoneticsAttempt[]>(() => {
    try {
      const saved = localStorage.getItem(PHONETICS_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PhoneticsAttempt[];
        return Array.isArray(parsed) ? parsed.slice(0, MAX_ATTEMPTS) : [];
      }
    } catch {
      // ignore parse errors
    }
    return [];
  });
  const [revisitingAttempt, setRevisitingAttempt] = useState<PhoneticsAttempt | null>(null);
  const [latestAttemptId, setLatestAttemptId] = useState<string | null>(null);
  const [playingAttemptId, setPlayingAttemptId] = useState<string | null>(null);

  // Live microphone & speech state
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [feedback, setFeedback] = useState<PhonemeFeedbackAnalysis | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [barLevels, setBarLevels] = useState<number[]>(
    () => Array(WAVEFORM_BAR_COUNT).fill(0.15)
  );
  const [voiceIntensity, setVoiceIntensity] = useState(0);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const pendingAttemptIdRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const latestTranscriptRef = useRef<string>('');
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const micStudioRef = useRef<HTMLDivElement | null>(null);

  // Sync initial phoneme when modal opens with a specific id
  useEffect(() => {
    if (isOpen && initialPhonemeId) {
      const found = IPA_PHONEMES.find((p) => p.id === initialPhonemeId);
      if (found) {
        setSelectedPhoneme(found);
        setActiveTargetText(found.practiceWords[0].word);
        setFeedback(null);
        setInterimTranscript('');
        setFinalTranscript('');
      }
    }
  }, [isOpen, initialPhonemeId]);

  const stopAttemptPlayback = useCallback(() => {
    if (playbackAudioRef.current) {
      try {
        playbackAudioRef.current.pause();
        playbackAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      playbackAudioRef.current = null;
    }
    setPlayingAttemptId(null);
  }, []);

  const stopStreamAndContext = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        if (audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close();
        }
      } catch {
        // ignore close errors
      }
      audioContextRef.current = null;
    }
    setBarLevels(Array(WAVEFORM_BAR_COUNT).fill(0.15));
    setVoiceIntensity(0);
  }, []);

  const cleanupAudioHardware = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
        // stream tracks will be stopped inside mediaRecorder.onstop
      } catch {
        stopStreamAndContext();
      }
    } else {
      stopStreamAndContext();
    }
  }, [stopStreamAndContext]);

  const stopSession = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    cleanupAudioHardware();
    setIsListening(false);
  }, [cleanupAudioHardware]);

  // Cleanup when closing modal or unmounting
  useEffect(() => {
    if (!isOpen) {
      stopSession();
      stopAttemptPlayback();
      stopEnglishAudio();
    }
    return () => {
      stopSession();
      stopAttemptPlayback();
    };
  }, [isOpen, stopSession, stopAttemptPlayback]);

  const filteredPhonemes =
    categoryFilter === 'all'
      ? IPA_PHONEMES
      : IPA_PHONEMES.filter((p) => p.category === categoryFilter);

  const handleSelectPhoneme = (phoneme: IpaPhoneme) => {
    stopSession();
    stopAttemptPlayback();
    setSelectedPhoneme(phoneme);
    setActiveTargetText(phoneme.practiceWords[0].word);
    setFeedback(null);
    setInterimTranscript('');
    setFinalTranscript('');
    setMicError(null);
    setRevisitingAttempt(null);
    setLatestAttemptId(null);
    playEnglishAudio(phoneme.practiceWords[0].word, { rate: 'normal' });
  };

  const handleSelectTarget = (text: string) => {
    stopSession();
    stopAttemptPlayback();
    setActiveTargetText(text);
    setFeedback(null);
    setInterimTranscript('');
    setFinalTranscript('');
    setMicError(null);
    setRevisitingAttempt(null);
    setLatestAttemptId(null);
  };

  const handlePlayAttemptAudio = (attempt: PhoneticsAttempt) => {
    if (!attempt.audioDataUrl) return;

    if (playingAttemptId === attempt.id) {
      stopAttemptPlayback();
      return;
    }

    stopAttemptPlayback();
    stopEnglishAudio();

    try {
      const audio = new Audio(attempt.audioDataUrl);
      playbackAudioRef.current = audio;
      setPlayingAttemptId(attempt.id);

      audio.onended = () => {
        if (playbackAudioRef.current === audio) {
          playbackAudioRef.current = null;
          setPlayingAttemptId(null);
        }
      };

      audio.onerror = () => {
        if (playbackAudioRef.current === audio) {
          playbackAudioRef.current = null;
          setPlayingAttemptId(null);
        }
      };

      audio.play().catch(() => {
        setPlayingAttemptId(null);
      });
    } catch {
      setPlayingAttemptId(null);
    }
  };

  const handleRevisitAttempt = (attempt: PhoneticsAttempt) => {
    stopSession();
    stopAttemptPlayback();

    const matchedPhoneme = IPA_PHONEMES.find((p) => p.id === attempt.phonemeId);
    if (matchedPhoneme) {
      setSelectedPhoneme(matchedPhoneme);
    }
    setActiveTargetText(attempt.targetText);
    setRevisitingAttempt(attempt);
    setFeedback(null);
    setInterimTranscript('');
    setFinalTranscript('');
    setLatestAttemptId(null);
    setMicError(null);

    // Scroll smoothly to the mic studio inside the modal so user sees comparison bar
    micStudioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const startWaveformAndRecorder = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // 1. Start MediaRecorder to capture user's actual audio attempt for playback comparison
      audioChunksRef.current = [];
      if (typeof MediaRecorder !== 'undefined') {
        try {
          const recorder = new MediaRecorder(stream);
          mediaRecorderRef.current = recorder;

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              audioChunksRef.current.push(ev.data);
            }
          };

          recorder.onstop = () => {
            const chunks = audioChunksRef.current;
            audioChunksRef.current = [];
            mediaRecorderRef.current = null;
            stopStreamAndContext();

            const targetAttemptId = pendingAttemptIdRef.current;
            pendingAttemptIdRef.current = null;

            if (!targetAttemptId || chunks.length === 0) return;

            const mimeType = recorder.mimeType || 'audio/webm';
            const blob = new Blob(chunks, { type: mimeType });
            if (blob.size > 250_000) {
              // Skip encoding overly large blobs to keep localStorage fast
              return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
              const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
              if (!dataUrl) return;
              setPracticeHistory((prev) => {
                const updated = prev.map((item) =>
                  item.id === targetAttemptId ? { ...item, audioDataUrl: dataUrl } : item
                );
                persistAttempts(updated);
                return updated;
              });
            };
            reader.readAsDataURL(blob);
          };

          recorder.start();
        } catch {
          mediaRecorderRef.current = null;
        }
      }

      // 2. Start AudioContext AnalyserNode for live frequency bars
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (!audioContextRef.current) return;
        analyser.getByteFrequencyData(dataArray);

        const nextBars: number[] = [];
        let energySum = 0;
        for (let i = 0; i < WAVEFORM_BAR_COUNT; i++) {
          const binIndex = Math.min(
            dataArray.length - 1,
            Math.floor((i * dataArray.length) / WAVEFORM_BAR_COUNT)
          );
          const normalized = Math.max(0.15, Math.min(1, dataArray[binIndex] / 210));
          nextBars.push(normalized);
          energySum += normalized;
        }
        setBarLevels(nextBars);
        setVoiceIntensity(Math.round((energySum / WAVEFORM_BAR_COUNT) * 100));
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Fallback subtle visual pulse if getUserMedia is unavailable while SpeechRecognition works
    }
  };

  const handleStartListening = () => {
    stopAttemptPlayback();
    setMicError(null);
    setFeedback(null);
    setInterimTranscript('');
    setFinalTranscript('');
    setLatestAttemptId(null);
    latestTranscriptRef.current = '';
    pendingAttemptIdRef.current = null;

    if (!isSpeechRecognitionSupported()) {
      setMicError(
        'আপনার ব্রাউজারে Web Speech API মাইক্রোফোন রিকগনিশন সাপোর্ট নেই। অনুগ্রহ করে Google Chrome বা Edge ব্যবহার করুন।'
      );
      return;
    }

    stopEnglishAudio();

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-GB';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        startWaveformAndRecorder();
      };

      recognition.onresult = (event: any) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript + ' ';
        }
        const cleaned = combined.trim();
        latestTranscriptRef.current = cleaned;
        setInterimTranscript(cleaned);
      };

      recognition.onerror = (event: any) => {
        pendingAttemptIdRef.current = null;
        cleanupAudioHardware();
        setIsListening(false);
        if (event.error === 'aborted') return;
        if (event.error === 'not-allowed') {
          setMicError(
            'মাইক্রোফোন পারমিশন ব্লক করা আছে। ব্রাউজার অ্যাড্রেস বার থেকে মাইক্রোফোন Allow করুন।'
          );
        } else if (event.error === 'no-speech') {
          setMicError(
            'কোনো কথা শোনা যায়নি। মাইক্রোফোনের কাছে গিয়ে পরিষ্কারভাবে শব্দটি বলুন।'
          );
        } else {
          setMicError(`ভয়েস শনাক্ত করতে সমস্যা হয়েছে (${event.error})। আবার চেষ্টা করুন।`);
        }
      };

      recognition.onend = () => {
        const spoken = latestTranscriptRef.current.trim();
        if (spoken) {
          const analysis = evaluatePhonemeSpeech(selectedPhoneme, activeTargetText, spoken);
          const attemptId = `att-${Date.now()}`;
          pendingAttemptIdRef.current = attemptId;

          const newAttempt: PhoneticsAttempt = {
            id: attemptId,
            phonemeId: selectedPhoneme.id,
            symbol: selectedPhoneme.symbol,
            targetText: activeTargetText,
            spokenTranscript: spoken,
            accuracy: analysis.accuracy,
            status: analysis.status,
            timestamp: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          };

          setFinalTranscript(spoken);
          setFeedback(analysis);
          setLatestAttemptId(attemptId);

          setPracticeHistory((prev) => {
            const updated = [newAttempt, ...prev].slice(0, MAX_ATTEMPTS);
            persistAttempts(updated);
            return updated;
          });

          if (analysis.status === 'perfect') {
            setMasteredIds((prev) =>
              prev.includes(selectedPhoneme.id) ? prev : [...prev, selectedPhoneme.id]
            );
            confetti({
              particleCount: 45,
              spread: 55,
              origin: { y: 0.65 },
            });
          }
        } else {
          pendingAttemptIdRef.current = null;
        }

        cleanupAudioHardware();
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      pendingAttemptIdRef.current = null;
      cleanupAudioHardware();
      setIsListening(false);
      setMicError('মাইক্রোফোন চালু করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
  };

  const currentAttemptRecord = latestAttemptId
    ? practiceHistory.find((a) => a.id === latestAttemptId) || null
    : null;

  const improvementDelta =
    revisitingAttempt && feedback ? feedback.accuracy - revisitingAttempt.accuracy : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => {
            stopSession();
            stopAttemptPlayback();
            onClose();
          }}
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="phonetics-coach-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden"
          >
            {/* Top Modal Bar */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white shrink-0">
              <div>
                <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                  <span>IPA Phonetics Coach</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {masteredIds.length}/{IPA_PHONEMES.length} ধ্বনি অনুশীলিত
                  </span>
                </div>
                <h2 id="phonetics-coach-title" className="text-base sm:text-lg font-bold text-white">
                  ইন্টারেক্টিভ IPA চার্ট ও লাইভ উচ্চারণ কোচ
                </h2>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  stopSession();
                  stopAttemptPlayback();
                  onClose();
                }}
                aria-label="Close Phonetics Coach"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Body Split Layout */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              {/* Left Panel: Interactive IPA Chart */}
              <div className="lg:col-span-6 p-5 sm:p-6 bg-[#FAF9F5] space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      ১. ইংরেজি IPA ধ্বনি চার্ট বেছে নিন (Click any sound)
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {filteredPhonemes.length} টি ধ্বনি
                    </span>
                  </div>

                  {/* Category Filter Segmented Control */}
                  <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
                    {[
                      { key: 'all', label: 'সব ধ্বনি (All)' },
                      { key: 'consonants', label: 'Consonants' },
                      { key: 'vowels', label: 'Vowels' },
                      { key: 'diphthongs', label: 'Diphthongs' },
                    ].map((tab) => {
                      const isActive = categoryFilter === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setCategoryFilter(tab.key as 'all' | IpaCategory)}
                          className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            isActive ? 'text-slate-900 font-bold' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="ipa-category-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 bg-white rounded-lg shadow-xs"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* IPA Tiles Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {filteredPhonemes.map((item) => {
                    const isSelected = selectedPhoneme.id === item.id;
                    const isMastered = masteredIds.includes(item.id);
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        onClick={() => handleSelectPhoneme(item)}
                        className={`relative p-3 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between min-h-[82px] ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm ring-2 ring-emerald-300'
                            : 'bg-white text-slate-900 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight">
                            {item.symbol}
                          </span>
                          {isMastered && (
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                isSelected ? 'text-emerald-200' : 'text-emerald-600'
                              }`}
                            />
                          )}
                        </div>

                        <div className="mt-1.5">
                          <span
                            className={`text-xs font-bold block truncate ${
                              isSelected ? 'text-white' : 'text-slate-800'
                            }`}
                          >
                            {item.practiceWords[0].word}
                          </span>
                          <span
                            className={`text-[11px] block truncate bangla-text ${
                              isSelected ? 'text-emerald-100' : 'text-slate-500'
                            }`}
                          >
                            {item.banglaSound.split(' ')[0]}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

            {/* Minimal Pair Contrast Helper Note */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs text-slate-600 bangla-text space-y-1">
              <span className="font-bold text-slate-900 block">
                কিভাবে অনুশীলন করবেন:
              </span>
              <p>
                বাম দিকের চার্ট থেকে যেকোনো একটি IPA ধ্বনিতে ক্লিক করে ব্রিটিশ উচ্চারণ শুনুন, এরপর ডান দিকে থাকা মাইক্রোফোনে
                বলুন। আপনার সর্বশেষ ৫টি অনুশীলন স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকবে এবং Revisit বাটনে ক্লিক করে পুরনো অডিওর
                সাথে উন্নতি তুলনা করতে পারবেন।
              </p>
            </div>
          </div>

          {/* Right Panel: Articulation Guide + Live Mic Feedback + Last 5 Attempts */}
          <div className="lg:col-span-6 p-5 sm:p-6 bg-white flex flex-col justify-between space-y-5">
            <div className="space-y-5">
              {/* Selected Phoneme Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-2xl sm:text-3xl font-extrabold font-mono shrink-0">
                    {selectedPhoneme.symbol}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="capitalize">{selectedPhoneme.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedPhoneme.mannerLabel}</span>
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 bangla-text mt-0.5">
                      বাংলা ধ্বনি: {selectedPhoneme.banglaSound}
                    </h4>
                  </div>
                </div>

                <AudioPlayerButton
                  text={activeTargetText}
                  showSpeedToggle={true}
                  label="শুনুন"
                  size="md"
                />
              </div>

              {/* Mouth Positioning & BD Learner Tip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bangla-text">
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                  <span className="font-bold text-emerald-900 block">
                    মুখ ও জিহ্বার অবস্থান (Articulation):
                  </span>
                  <p className="text-slate-700 leading-relaxed">{selectedPhoneme.mouthTipBn}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
                  <span className="font-bold text-amber-900 block">
                    বাঙালি শিক্ষার্থীদের সাধারণ ভুল:
                  </span>
                  <p className="text-slate-700 leading-relaxed">
                    {selectedPhoneme.commonBdPitfallBn}
                  </p>
                </div>
              </div>

              {/* Practice Word / Sentence Target Picker */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 block">
                  ২. অনুশীলনের জন্য শব্দ বা বাক্য বেছে নিন (Target to Pronounce):
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {selectedPhoneme.practiceWords.map((pw) => {
                    const isActive = activeTargetText === pw.word;
                    return (
                      <button
                        key={pw.word}
                        type="button"
                        onClick={() => {
                          handleSelectTarget(pw.word);
                          playEnglishAudio(pw.word);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isActive
                            ? 'bg-blue-50 border-blue-400 text-blue-950 ring-1 ring-blue-300'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-sm font-bold truncate">{pw.word}</span>
                          <Volume2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        </div>
                        <span className="text-[11px] font-mono text-slate-500 block">
                          {pw.ipa}
                        </span>
                        <span className="text-[11px] text-slate-600 bangla-text block truncate">
                          {pw.bangla}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleSelectTarget(selectedPhoneme.practicePhrase);
                    playEnglishAudio(selectedPhoneme.practicePhrase);
                  }}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    activeTargetText === selectedPhoneme.practicePhrase
                      ? 'bg-blue-50 border-blue-400 text-blue-950 ring-1 ring-blue-300'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <span className="text-[11px] font-bold text-blue-700 uppercase block">
                      পূর্ণ বাক্য প্র্যাকটিস (Full Phrase)
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-900">
                      "{selectedPhoneme.practicePhrase}"
                    </span>
                  </div>
                  <Volume2 className="w-4 h-4 text-blue-600 shrink-0" />
                </button>
              </div>

              {/* Live Microphone & Waveform Visualizer Box */}
              <div ref={micStudioRef} className="p-5 rounded-2xl bg-slate-900 text-white space-y-4">
                {/* Active Revisit Comparison Banner */}
                <AnimatePresence>
                  {revisitingAttempt && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="p-3 rounded-xl bg-slate-800 border border-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-amber-300 flex items-center gap-1.5">
                          <History className="w-3.5 h-3.5" />
                          <span>তুলনা মোড (Comparing vs Previous Attempt · {revisitingAttempt.timestamp})</span>
                        </span>
                        <p className="text-slate-300 bangla-text">
                          পূর্বের বলা শব্দ: <span className="text-white font-semibold">"{revisitingAttempt.spokenTranscript}"</span>
                          <span className="mx-1.5 text-slate-500">·</span>
                          <span className="font-mono font-bold text-amber-300 tabular-nums">
                            {revisitingAttempt.accuracy}%
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {revisitingAttempt.audioDataUrl && (
                          <button
                            type="button"
                            onClick={() => handlePlayAttemptAudio(revisitingAttempt)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {playingAttemptId === revisitingAttempt.id ? (
                              <>
                                <Square className="w-3 h-3 fill-amber-200" />
                                <span>থামান</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 fill-amber-200" />
                                <span>পূর্বের অডিও</span>
                              </>
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setRevisitingAttempt(null)}
                          title="Exit comparison"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-slate-400 block">সক্রিয় লক্ষ্য (Speak Now):</span>
                    <p className="text-base sm:text-lg font-bold text-white">
                      "{activeTargetText}"
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={isListening ? stopSession : handleStartListening}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isListening
                        ? 'bg-rose-600 hover:bg-rose-700 text-white ring-2 ring-rose-300'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-4 h-4" />
                        <span>থামান (Stop)</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>মাইকে বলুন (Speak)</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Real-Time Frequency Bars (Compositor-only transform: scaleY) */}
                <div className="bg-slate-800/80 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {isListening
                        ? 'লাইভ অডিও ভিজ্যুয়ালাইজার — কথা বলুন...'
                        : 'মাইক্রোফোন বাটনে চাপ দিয়ে পরিষ্কার করে বলুন'}
                    </span>
                    <span className="font-mono tabular-nums">
                      Voice Level: {isListening ? `${voiceIntensity}%` : '0%'}
                    </span>
                  </div>

                  <div
                    className="h-14 flex items-end justify-between gap-1.5 pt-2"
                    aria-hidden="true"
                  >
                    {barLevels.map((level, idx) => (
                      <div
                        key={idx}
                        className={`flex-1 h-full rounded-sm origin-bottom transition-transform duration-75 ${
                          isListening
                            ? level > 0.65
                              ? 'bg-emerald-400'
                              : 'bg-blue-400'
                            : 'bg-slate-700'
                        }`}
                        style={{
                          transform: `scaleY(${isListening ? level : 0.14})`,
                        }}
                      />
                    ))}
                  </div>

                  {/* Live Interim Transcript Stream */}
                  {(isListening || interimTranscript || finalTranscript) && (
                    <div className="pt-2 border-t border-slate-700/80 text-xs flex items-center justify-between gap-2">
                      <span className="text-slate-400 shrink-0">শনাক্তকৃত শব্দ:</span>
                      <span className="font-semibold text-emerald-300 truncate">
                        "{interimTranscript || finalTranscript || '...'}"
                      </span>
                    </div>
                  )}
                </div>

                {/* Mic Error Alert */}
                {micError && (
                  <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-700 text-xs text-rose-200 bangla-text flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{micError}</span>
                  </div>
                )}

                {/* Phoneme-Specific Visual Feedback Card */}
                <AnimatePresence>
                  {feedback && !isListening && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24 }}
                      className={`p-4 rounded-xl border space-y-3 bangla-text ${
                        feedback.status === 'perfect'
                          ? 'bg-emerald-950/70 border-emerald-600 text-emerald-100'
                          : feedback.status === 'contrast-alert'
                          ? 'bg-amber-950/70 border-amber-600 text-amber-100'
                          : 'bg-slate-800 border-slate-600 text-slate-200'
                      }`}
                    >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-bold text-sm">
                        {feedback.status === 'perfect' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : feedback.status === 'contrast-alert' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : (
                          <Info className="w-4 h-4 text-blue-400 shrink-0" />
                        )}
                        <span>{feedback.headlineBn}</span>
                      </div>

                      <span className="text-xs font-mono font-bold tabular-nums px-2 py-0.5 rounded bg-black/30 shrink-0">
                        {feedback.accuracy}% Match
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed opacity-90">{feedback.detailBn}</p>

                    {/* Side-by-side Improvement Comparison when Revisiting a Previous Attempt */}
                    {revisitingAttempt && improvementDelta !== null && (
                      <div className="p-3 rounded-lg bg-black/25 border border-white/15 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                            <span>উন্নতি তুলনা (Improvement Check)</span>
                          </span>
                          <span
                            className={`font-mono font-bold tabular-nums ${
                              improvementDelta > 0
                                ? 'text-emerald-300'
                                : improvementDelta === 0
                                ? 'text-slate-300'
                                : 'text-amber-300'
                            }`}
                          >
                            {improvementDelta > 0
                              ? `+${improvementDelta}% উন্নতি`
                              : improvementDelta === 0
                              ? '0% একই স্কোর'
                              : `${improvementDelta}% কম`}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 rounded bg-white/5 border border-white/10 space-y-1">
                            <span className="text-[11px] text-slate-400 block">
                              পূর্বের চেষ্টা ({revisitingAttempt.accuracy}%)
                            </span>
                            <p className="font-semibold text-slate-200 truncate">
                              "{revisitingAttempt.spokenTranscript}"
                            </p>
                            {revisitingAttempt.audioDataUrl && (
                              <button
                                type="button"
                                onClick={() => handlePlayAttemptAudio(revisitingAttempt)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                              >
                                {playingAttemptId === revisitingAttempt.id ? (
                                  <>
                                    <Square className="w-3 h-3 fill-amber-300" />
                                    <span>থামান</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 fill-amber-300" />
                                    <span>পূর্বের অডিও শুনুন</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          <div className="p-2 rounded bg-white/5 border border-white/10 space-y-1">
                            <span className="text-[11px] text-slate-400 block">
                              বর্তমান চেষ্টা ({feedback.accuracy}%)
                            </span>
                            <p className="font-semibold text-white truncate">
                              "{finalTranscript}"
                            </p>
                            {currentAttemptRecord?.audioDataUrl && (
                              <button
                                type="button"
                                onClick={() => handlePlayAttemptAudio(currentAttemptRecord)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
                              >
                                {playingAttemptId === currentAttemptRecord.id ? (
                                  <>
                                    <Square className="w-3 h-3 fill-emerald-300" />
                                    <span>থামান</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 fill-emerald-300" />
                                    <span>বর্তমান অডিও শুনুন</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="pt-1 flex items-center justify-between gap-2">
                      {currentAttemptRecord?.audioDataUrl && !revisitingAttempt ? (
                        <button
                          type="button"
                          onClick={() => handlePlayAttemptAudio(currentAttemptRecord)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          {playingAttemptId === currentAttemptRecord.id ? (
                            <>
                              <Square className="w-3.5 h-3.5 fill-white" />
                              <span>অডিও থামান</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-white" />
                              <span>আপনার অডিও শুনুন</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={handleStartListening}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>আবার বলুন</span>
                      </button>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {/* Last 5 Practice Attempts History */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-slate-500" />
                    <span>সাম্প্রতিক অনুশীলন (Last 5 Attempts)</span>
                  </span>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {practiceHistory.length}/{MAX_ATTEMPTS}
                  </span>
                </div>

                {practiceHistory.length === 0 ? (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 bangla-text">
                    এখনো কোনো উচ্চারণ রেকর্ড করা হয়নি। মাইকে বললে আপনার সর্বশেষ ৫টি চেষ্টা এখানে সেভ হবে যেন পরবর্তীতে
                    পুনরায় (Revisit) শুনে তুলনা করতে পারেন।
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/40">
                    {practiceHistory.map((attempt) => {
                      const isRevisiting = revisitingAttempt?.id === attempt.id;
                      const isPlayingThis = playingAttemptId === attempt.id;

                      return (
                        <div
                          key={attempt.id}
                          className={`px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs transition-colors ${
                            isRevisiting ? 'bg-amber-50/80' : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 flex items-center gap-2.5">
                            <span className="font-mono font-extrabold text-slate-900 bg-slate-100 px-2 py-1 rounded-md shrink-0">
                              {attempt.symbol}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-slate-900 font-bold truncate">
                                <span className="truncate">{attempt.targetText}</span>
                                <span className="text-slate-300" aria-hidden="true">
                                  ·
                                </span>
                                <span
                                  className={`font-mono tabular-nums shrink-0 ${
                                    attempt.status === 'perfect'
                                      ? 'text-emerald-700'
                                      : attempt.status === 'contrast-alert'
                                      ? 'text-amber-700'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  {attempt.accuracy}%
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate">
                                Heard: "{attempt.spokenTranscript}" · {attempt.timestamp}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {attempt.audioDataUrl && (
                              <button
                                type="button"
                                onClick={() => handlePlayAttemptAudio(attempt)}
                                title={isPlayingThis ? 'Stop recorded audio' : 'Play recorded audio'}
                                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                  isPlayingThis
                                    ? 'bg-emerald-600 text-white border-emerald-700'
                                    : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                                }`}
                              >
                                {isPlayingThis ? (
                                  <Square className="w-3.5 h-3.5 fill-current" />
                                ) : (
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRevisitAttempt(attempt)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                                isRevisiting
                                  ? 'bg-amber-600 text-white border-amber-700'
                                  : 'bg-slate-100 text-slate-800 hover:bg-blue-50 hover:text-blue-800 hover:border-blue-300 border-slate-200'
                              }`}
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Revisit</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
