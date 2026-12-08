import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  X,
  Mic,
  Square,
  Volume2,
  Play,
  RotateCcw,
  Bookmark,
  Activity,
  Layers,
  Rows3,
  CheckCircle2,
  AlertCircle,
  Gauge,
} from 'lucide-react';
import { UserSavedItem } from '../types';
import {
  playEnglishAudio,
  stopEnglishAudio,
  compareTranscripts,
  isSpeechRecognitionSupported,
  SpeechRate,
} from '../utils/speech';
import {
  WAVEFORM_BARS,
  buildNativeReferenceWaveform,
  extractWaveformFromAudioBuffer,
  compareWaveforms,
  WaveformComparisonMetrics,
} from '../utils/waveform';

interface PronunciationTrainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedItems: UserSavedItem[];
  initialItemId?: string | null;
  onBackToNotebook?: () => void;
}

type ComparisonLayout = 'stacked' | 'overlay';

const FALLBACK_STARTER_ITEM: UserSavedItem = {
  id: 'starter-demo',
  english: 'Confident',
  bangla: 'আত্মবিশ্বাসী',
  phoneticBangla: 'কনফিডেন্ট',
  savedAt: 'Demo',
  source: 'Starter Word',
};

export const PronunciationTrainerModal: React.FC<PronunciationTrainerModalProps> = ({
  isOpen,
  onClose,
  savedItems,
  initialItemId,
  onBackToNotebook,
}) => {
  const selectableItems = savedItems.length > 0 ? savedItems : [FALLBACK_STARTER_ITEM];
  const isUsingFallback = savedItems.length === 0;

  const [selectedItemId, setSelectedItemId] = useState<string>(
    () => initialItemId || selectableItems[0].id
  );
  const [nativeRate, setNativeRate] = useState<'normal' | 'slow'>('normal');
  const [layoutMode, setLayoutMode] = useState<ComparisonLayout>('stacked');

  // Native playback state & simulated synchronized playhead
  const [isPlayingNative, setIsPlayingNative] = useState(false);
  const [nativePlayhead, setNativePlayhead] = useState<number | null>(null);

  // Recording & live mic waveform state
  const [isRecording, setIsRecording] = useState(false);
  const [liveMicBars, setLiveMicBars] = useState<number[]>(
    () => Array(WAVEFORM_BARS).fill(0.08)
  );
  const [recordedBars, setRecordedBars] = useState<number[] | null>(null);
  const [recordedDurationMs, setRecordedDurationMs] = useState<number>(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPlayingUser, setIsPlayingUser] = useState(false);
  const [userPlayhead, setUserPlayhead] = useState<number | null>(null);

  // Recognition & error state
  const [recognizedTranscript, setRecognizedTranscript] = useState<string>('');
  const [comparison, setComparison] = useState<WaveformComparisonMetrics | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  // Hardware & timer refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);
  const chunksRef = useRef<Blob[]>([]);
  const micRafRef = useRef<number | null>(null);
  const nativeRafRef = useRef<number | null>(null);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const userPlayRafRef = useRef<number | null>(null);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestTranscriptRef = useRef<string>('');
  const recordedUrlRef = useRef<string | null>(null);

  const activeItem = useMemo(() => {
    return selectableItems.find((item) => item.id === selectedItemId) || selectableItems[0];
  }, [selectableItems, selectedItemId]);

  const nativeProfile = useMemo(
    () => buildNativeReferenceWaveform(activeItem.english, nativeRate),
    [activeItem.english, nativeRate]
  );

  // Sync selected item when modal opens with a specific notebook word
  useEffect(() => {
    if (isOpen) {
      if (initialItemId && selectableItems.some((i) => i.id === initialItemId)) {
        setSelectedItemId(initialItemId);
      } else if (!selectableItems.some((i) => i.id === selectedItemId)) {
        setSelectedItemId(selectableItems[0].id);
      }
    }
  }, [isOpen, initialItemId, selectableItems, selectedItemId]);

  const stopNativePlayback = useCallback(() => {
    stopEnglishAudio();
    if (nativeRafRef.current !== null) {
      cancelAnimationFrame(nativeRafRef.current);
      nativeRafRef.current = null;
    }
    setIsPlayingNative(false);
    setNativePlayhead(null);
  }, []);

  const stopUserPlayback = useCallback(() => {
    if (userPlayRafRef.current !== null) {
      cancelAnimationFrame(userPlayRafRef.current);
      userPlayRafRef.current = null;
    }
    if (userAudioRef.current) {
      try {
        userAudioRef.current.pause();
        userAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      userAudioRef.current = null;
    }
    setIsPlayingUser(false);
    setUserPlayhead(null);
  }, []);

  const stopMicHardware = useCallback(() => {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (micRafRef.current !== null) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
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
        // ignore
      }
      audioContextRef.current = null;
    }
  }, []);

  const resetAttemptState = useCallback(() => {
    stopUserPlayback();
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
    }
    setRecordedAudioUrl(null);
    setRecordedBars(null);
    setRecordedDurationMs(0);
    setRecognizedTranscript('');
    latestTranscriptRef.current = '';
    setComparison(null);
    setMicError(null);
    setLiveMicBars(Array(WAVEFORM_BARS).fill(0.08));
  }, [stopUserPlayback]);

  // Cleanup on modal close or unmount
  useEffect(() => {
    if (!isOpen) {
      stopNativePlayback();
      stopUserPlayback();
      stopMicHardware();
      setIsRecording(false);
    }
  }, [isOpen, stopNativePlayback, stopUserPlayback, stopMicHardware]);

  useEffect(() => {
    return () => {
      stopNativePlayback();
      stopUserPlayback();
      stopMicHardware();
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
      }
    };
  }, [stopNativePlayback, stopUserPlayback, stopMicHardware]);

  const handleSelectWord = (itemId: string) => {
    if (isRecording) {
      stopMicHardware();
      setIsRecording(false);
    }
    stopNativePlayback();
    resetAttemptState();
    setSelectedItemId(itemId);
  };

  const handlePlayNative = () => {
    if (isPlayingNative) {
      stopNativePlayback();
      return;
    }

    stopUserPlayback();
    setIsPlayingNative(true);
    setNativePlayhead(0);

    const startTime = performance.now();
    const duration = nativeProfile.estimatedDurationMs;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      setNativePlayhead(progress);
      if (progress < 1) {
        nativeRafRef.current = requestAnimationFrame(tick);
      }
    };

    playEnglishAudio(activeItem.english, {
      rate: nativeRate,
      onStart: () => {
        if (nativeRafRef.current !== null) cancelAnimationFrame(nativeRafRef.current);
        nativeRafRef.current = requestAnimationFrame(tick);
      },
      onEnd: () => {
        if (nativeRafRef.current !== null) {
          cancelAnimationFrame(nativeRafRef.current);
          nativeRafRef.current = null;
        }
        setIsPlayingNative(false);
        setNativePlayhead(null);
      },
      onError: () => {
        stopNativePlayback();
      },
    });
  };

  const handlePlayUserRecording = () => {
    if (!recordedAudioUrl) return;
    if (isPlayingUser) {
      stopUserPlayback();
      return;
    }

    stopNativePlayback();
    const audio = new Audio(recordedAudioUrl);
    userAudioRef.current = audio;
    setIsPlayingUser(true);
    setUserPlayhead(0);

    const tick = () => {
      if (!userAudioRef.current) return;
      const dur =
        Number.isFinite(userAudioRef.current.duration) && userAudioRef.current.duration > 0
          ? userAudioRef.current.duration
          : Math.max(0.5, recordedDurationMs / 1000);
      const progress = Math.min(1, userAudioRef.current.currentTime / dur);
      setUserPlayhead(progress);
      if (!userAudioRef.current.paused && !userAudioRef.current.ended) {
        userPlayRafRef.current = requestAnimationFrame(tick);
      }
    };

    audio.onplay = () => {
      userPlayRafRef.current = requestAnimationFrame(tick);
    };
    audio.onended = () => {
      stopUserPlayback();
    };
    audio.onerror = () => {
      stopUserPlayback();
    };

    audio.play().catch(() => {
      stopUserPlayback();
    });
  };

  const finalizeRecordingAnalysis = useCallback(
    async (blob: Blob, spokenText: string) => {
      try {
        const objectUrl = URL.createObjectURL(blob);
        if (recordedUrlRef.current) {
          URL.revokeObjectURL(recordedUrlRef.current);
        }
        recordedUrlRef.current = objectUrl;
        setRecordedAudioUrl(objectUrl);

        const arrayBuffer = await blob.arrayBuffer();
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const decodeCtx = new AudioCtx();
        const decodedBuffer = await decodeCtx.decodeAudioData(arrayBuffer);
        await decodeCtx.close().catch(() => {});

        const { bars, activeDurationMs } = extractWaveformFromAudioBuffer(
          decodedBuffer,
          WAVEFORM_BARS
        );
        setRecordedBars(bars);
        setRecordedDurationMs(activeDurationMs);

        const cleanSpoken = spokenText.trim();
        let transcriptAcc: number | null = null;
        if (cleanSpoken) {
          const evalRes = compareTranscripts(activeItem.english, cleanSpoken);
          transcriptAcc = evalRes.accuracy;
        }

        const metrics = compareWaveforms(
          nativeProfile.bars,
          bars,
          nativeProfile.estimatedDurationMs,
          activeDurationMs,
          transcriptAcc
        );
        setComparison(metrics);

        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReduced && metrics.overallScore >= 82) {
          confetti({
            particleCount: 45,
            spread: 60,
            origin: { y: 0.7 },
          });
        }
      } catch (err) {
        console.warn('Failed to decode voice waveform:', err);
        setMicError('অডিও ওয়েভফর্ম বিশ্লেষণে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    },
    [activeItem.english, nativeProfile.bars, nativeProfile.estimatedDurationMs]
  );

  const handleStopRecording = useCallback(() => {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (micRafRef.current !== null) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
  }, []);

  const handleStartRecording = async () => {
    if (isRecording) {
      handleStopRecording();
      return;
    }

    stopNativePlayback();
    resetAttemptState();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('আপনার ব্রাউজারে মাইক্রোফোন রেকর্ডিং সাপোর্ট করছে না।');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Setup Web Audio Analyser for real-time live waveform bars
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateLiveBars = () => {
        if (!streamRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        const nextBars: number[] = [];
        for (let i = 0; i < WAVEFORM_BARS; i++) {
          const binIdx = Math.floor((i / WAVEFORM_BARS) * (dataArray.length * 0.75));
          const normalized = Math.max(0.08, Math.min(1, (dataArray[binIdx] || 0) / 210));
          nextBars.push(normalized);
        }
        setLiveMicBars(nextBars);
        micRafRef.current = requestAnimationFrame(updateLiveBars);
      };
      micRafRef.current = requestAnimationFrame(updateLiveBars);

      // Setup MediaRecorder to capture real PCM blob
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close().catch(() => {});
          audioContextRef.current = null;
        }
        if (blob.size > 0) {
          finalizeRecordingAnalysis(blob, latestTranscriptRef.current);
        }
      };

      // Optional SpeechRecognition for transcript clarity scoring
      if (isSpeechRecognitionSupported()) {
        try {
          const SpeechRec =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          const rec = new SpeechRec();
          rec.lang = 'en-US';
          rec.interimResults = true;
          rec.continuous = false;
          rec.onresult = (event: any) => {
            const txt = Array.from(event.results)
              .map((r: any) => r[0].transcript)
              .join(' ');
            latestTranscriptRef.current = txt;
            setRecognizedTranscript(txt);
          };
          rec.onerror = () => {};
          recognitionRef.current = rec;
          rec.start();
        } catch {
          // SpeechRecognition optional fallback
        }
      }

      recorder.start();
      setIsRecording(true);

      // Auto-stop after 6 seconds for crisp word/phrase comparison
      autoStopTimerRef.current = setTimeout(() => {
        handleStopRecording();
      }, 6000);
    } catch (err: any) {
      stopMicHardware();
      setIsRecording(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setMicError('মাইক্রোফোন অনুমতি (Permission) পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে মাইক Allow করুন।');
      } else {
        setMicError('মাইক্রোফোন চালু করা যায়নি। অনুগ্রহ করে ডিভাইসটি পরীক্ষা করুন।');
      }
    }
  };

  const renderSymmetricalWaveform = (
    bars: number[],
    colorClass: string,
    playhead: number | null,
    playheadColor: string
  ) => {
    return (
      <div className="relative h-24 w-full flex items-center justify-between gap-[2px] sm:gap-[3px] px-2 select-none">
        {/* Center baseline */}
        <div
          aria-hidden="true"
          className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-px bg-slate-200/80 pointer-events-none"
        />

        {bars.map((val, idx) => {
          const barPos = idx / Math.max(1, bars.length - 1);
          const isPassed = playhead !== null && barPos <= playhead;
          const heightPct = Math.round(Math.max(10, Math.min(96, val * 96)));
          return (
            <div
              key={idx}
              className="relative flex-1 h-full flex items-center justify-center"
            >
              <div
                style={{ height: `${heightPct}%` }}
                className={`w-full max-w-[7px] rounded-full transition-all duration-100 ${
                  isPassed ? playheadColor : colorClass
                }`}
              />
            </div>
          );
        })}

        {/* Animated Playhead Cursor */}
        {playhead !== null && (
          <div
            style={{ left: `calc(${Math.min(100, Math.max(0, playhead * 100))}% )` }}
            className="absolute top-1 bottom-1 w-0.5 bg-slate-900 rounded-full pointer-events-none shadow-xs"
          />
        )}
      </div>
    );
  };

  const activeUserBars = isRecording ? liveMicBars : recordedBars;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-indigo-200/80 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-gradient-to-r from-indigo-700 via-blue-700 to-teal-600 text-white shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Activity className="w-5 h-5 text-teal-200" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-white truncate">
                    উচ্চারণ ও ওয়েভফর্ম ট্রেইনার (Pronunciation Trainer)
                  </h3>
                  <p className="text-[11px] sm:text-xs text-indigo-100 bangla-text truncate">
                    নোটবুকের শব্দ শুনে নেটিভ স্পিকারের ওয়েভফর্মের সাথে আপনার কণ্ঠের তুলনা করুন
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onBackToNotebook && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBackToNotebook();
                    }}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>নোটবুক</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Pronunciation Trainer"
                  className="p-1.5 rounded-lg text-indigo-100 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#F6F8FC]">
              {/* Saved Notebook Word Selector Strip */}
              <div className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5 text-indigo-600" />
                    <span>
                      {isUsingFallback
                        ? 'নমুনা শব্দ (নোটবুকে শব্দ সেভ করলে এখানে দেখাবে)'
                        : `নোটবুকে সেভ করা শব্দ/বাক্য (${selectableItems.length}টি)`}
                    </span>
                  </span>

                  {/* Layout Comparison Toggle */}
                  <div
                    role="group"
                    aria-label="Waveform layout mode"
                    className="inline-flex items-center p-1 bg-slate-100 rounded-xl"
                  >
                    <button
                      type="button"
                      onClick={() => setLayoutMode('stacked')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        layoutMode === 'stacked'
                          ? 'bg-white text-indigo-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Rows3 className="w-3 h-3" />
                      <span>পাশাপাশি ট্র্যাক</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLayoutMode('overlay')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        layoutMode === 'overlay'
                          ? 'bg-white text-teal-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Layers className="w-3 h-3" />
                      <span>ওভারলে তুলনা</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {selectableItems.map((item) => {
                    const isSelected = item.id === activeItem.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectWord(item.id)}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
                        }`}
                      >
                        {item.english.length > 34
                          ? `${item.english.slice(0, 34)}…`
                          : item.english}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Target Word Banner */}
              <div className="bg-white rounded-2xl border border-indigo-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-indigo-700 uppercase tracking-wider">
                      Target Word / Phrase
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-600">
                      {nativeProfile.syllableSegments.join(' · ')}
                    </span>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    "{activeItem.english}"
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm bangla-text">
                    <span className="font-semibold text-slate-700">{activeItem.bangla}</span>
                    <span className="text-slate-300" aria-hidden="true">|</span>
                    <span className="font-semibold text-teal-700">
                      উচ্চারণ: "{activeItem.phoneticBangla}"
                    </span>
                  </div>
                </div>

                {/* Speed & Record Primary Controls */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <div className="inline-flex rounded-xl p-1 bg-indigo-50 border border-indigo-100">
                    <button
                      type="button"
                      onClick={() => {
                        stopNativePlayback();
                        setNativeRate('normal');
                      }}
                      className={`px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        nativeRate === 'normal'
                          ? 'bg-white text-indigo-700 shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      ১.০x
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopNativePlayback();
                        setNativeRate('slow');
                      }}
                      className={`px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                        nativeRate === 'slow'
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      ০.৭x
                    </button>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleStartRecording}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer whitespace-nowrap ${
                      isRecording
                        ? 'bg-rose-600 hover:bg-rose-700 text-white ring-2 ring-rose-300'
                        : 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white'
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-white" />
                        <span>রেকর্ডিং থামান</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        <span>{recordedBars ? 'পুনরায় রেকর্ড করুন' : 'আপনার কণ্ঠ রেকর্ড করুন'}</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>

              {micError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2 bangla-text">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{micError}</span>
                </div>
              )}

              {/* Waveform Comparison Stage */}
              {layoutMode === 'stacked' ? (
                <div className="space-y-4">
                  {/* Track 1: Native Speaker Reference Waveform */}
                  <div className="bg-white rounded-2xl border border-indigo-200/80 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" aria-hidden="true" />
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          নেটিভ স্পিকার অডিও ওয়েভফর্ম (Native Reference)
                        </span>
                        <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                          ~{(nativeProfile.estimatedDurationMs / 1000).toFixed(1)}s
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handlePlayNative}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                          isPlayingNative
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{isPlayingNative ? 'থামান' : 'নেটিভ অডিও শুনুন'}</span>
                      </button>
                    </div>

                    <div className="rounded-xl bg-indigo-50/55 border border-indigo-100 py-2">
                      {renderSymmetricalWaveform(
                        nativeProfile.bars,
                        'bg-indigo-400/80',
                        nativePlayhead,
                        'bg-indigo-700'
                      )}
                    </div>
                  </div>

                  {/* Track 2: User Voice Input Waveform */}
                  <div className="bg-white rounded-2xl border border-teal-200/80 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            isRecording ? 'bg-rose-500 animate-pulse' : 'bg-teal-600'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          আপনার ভয়েস ইনপুট ওয়েভফর্ম (Your Voice)
                        </span>
                        {recordedDurationMs > 0 && !isRecording && (
                          <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                            {(recordedDurationMs / 1000).toFixed(1)}s
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {recordedAudioUrl && !isRecording && (
                          <button
                            type="button"
                            onClick={handlePlayUserRecording}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                              isPlayingUser
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100'
                            }`}
                          >
                            {isPlayingUser ? (
                              <Square className="w-3 h-3 fill-current" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current" />
                            )}
                            <span>{isPlayingUser ? 'থামান' : 'নিজের ভয়েস শুনুন'}</span>
                          </button>
                        )}
                        {recordedBars && !isRecording && (
                          <button
                            type="button"
                            onClick={resetAttemptState}
                            title="Clear recording"
                            className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl bg-teal-50/45 border border-teal-100 py-2">
                      {activeUserBars ? (
                        renderSymmetricalWaveform(
                          activeUserBars,
                          isRecording ? 'bg-rose-500/85' : 'bg-teal-500/80',
                          userPlayhead,
                          'bg-teal-800'
                        )
                      ) : (
                        <div className="h-24 flex flex-col items-center justify-center text-center px-4">
                          <p className="text-xs sm:text-sm font-semibold text-slate-600 bangla-text">
                            এখনো কোনো ভয়েস রেকর্ড করা হয়নি
                          </p>
                          <p className="text-[11px] text-slate-500 bangla-text mt-0.5">
                            উপরের "আপনার কণ্ঠ রেকর্ড করুন" বাটনে ক্লিক করে শব্দটি উচ্চারণ করুন
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Overlay Comparison Mode */
                <div className="bg-white rounded-2xl border border-indigo-200/80 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 text-indigo-700">
                        <span className="w-3 h-3 rounded-xs bg-indigo-400/75 inline-block" />
                        নেটিভ স্পিকার
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-teal-700">
                        <span className="w-3 h-3 rounded-xs bg-teal-600 inline-block" />
                        আপনার ভয়েস
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePlayNative}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{isPlayingNative ? 'থামান' : 'নেটিভ শুনুন'}</span>
                      </button>

                      {recordedAudioUrl && !isRecording && (
                        <button
                          type="button"
                          onClick={handlePlayUserRecording}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isPlayingUser ? 'থামান' : 'নিজের শুনুন'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Layered Overlay Waveform Viewport */}
                  <div className="relative h-32 rounded-xl bg-slate-50 border border-slate-200 px-3 flex items-center justify-between gap-[3px] select-none overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="absolute left-3 right-3 top-1/2 -translate-y-1/2 h-px bg-slate-200 pointer-events-none"
                    />
                    {nativeProfile.bars.map((nativeVal, idx) => {
                      const userVal = activeUserBars ? activeUserBars[idx] || 0.08 : 0;
                      const nativeH = Math.round(Math.max(10, Math.min(94, nativeVal * 94)));
                      const userH = Math.round(Math.max(8, Math.min(94, userVal * 94)));

                      return (
                        <div
                          key={idx}
                          className="relative flex-1 h-full flex items-center justify-center"
                        >
                          {/* Native reference layer */}
                          <div
                            style={{ height: `${nativeH}%` }}
                            className="w-full max-w-[9px] rounded-full bg-indigo-300/65"
                          />
                          {/* User voice overlay bar */}
                          {activeUserBars && (
                            <div
                              style={{ height: `${userH}%` }}
                              className={`absolute w-[4px] sm:w-[5px] rounded-full ${
                                isRecording ? 'bg-rose-500' : 'bg-teal-600/90'
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {!activeUserBars && (
                    <p className="text-center text-xs text-slate-500 bangla-text">
                      ওভারলে তুলনা দেখতে আপনার কণ্ঠ রেকর্ড করুন — লাল/টিল রেখাগুলো নেটিভ প্যাটার্নের সাথে কতটা মেলে তা দেখতে পাবেন।
                    </p>
                  )}
                </div>
              )}

              {/* Comparison Analysis Scorecard */}
              {comparison && !isRecording && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-2xl border border-indigo-200/80 p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-lg tabular-nums shrink-0 ${
                          comparison.overallScore >= 80
                            ? 'bg-emerald-100 text-emerald-800'
                            : comparison.overallScore >= 60
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {comparison.overallScore}%
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-teal-600" />
                          <span>সামগ্রিক উচ্চারণ ও ছন্দ মিল (Pronunciation Match)</span>
                        </p>
                        <p className="text-xs text-slate-600 bangla-text mt-0.5">
                          {comparison.feedbackBn}
                        </p>
                      </div>
                    </div>

                    {recognizedTranscript && (
                      <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs shrink-0">
                        <span className="text-slate-500 block">মাইক্রোফোনে যা শোনা গেছে:</span>
                        <span className="font-bold text-slate-900">"{recognizedTranscript}"</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
                      <span className="text-slate-500 block">ওয়েভফর্ম ছন্দ মিল (Rhythm)</span>
                      <span className="text-lg font-extrabold text-indigo-800 tabular-nums">
                        {comparison.rhythmSimilarity}%
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-100">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Gauge className="w-3.5 h-3.5 text-teal-700" />
                        <span>কথার গতি (Pacing)</span>
                      </span>
                      <span className="text-lg font-extrabold text-teal-800 tabular-nums">
                        {comparison.pacingScore}%
                      </span>
                      <span className="text-[11px] text-slate-600 block bangla-text">
                        {comparison.pacingLabelBn}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                      <span className="text-slate-500 block">শব্দ স্পষ্টতা (Clarity)</span>
                      <span className="text-lg font-extrabold text-blue-800 tabular-nums">
                        {comparison.clarityScore !== null ? `${comparison.clarityScore}%` : 'অডিও মোড'}
                      </span>
                      <span className="text-[11px] text-slate-600 block bangla-text">
                        {comparison.clarityScore !== null
                          ? 'স্পিচ রিকগনিশন দ্বারা যাচাইকৃত'
                          : 'ওয়েভফর্ম অ্যাকোস্টিক স্কোরিং'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
