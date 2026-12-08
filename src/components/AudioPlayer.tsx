import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, RotateCcw, Square, Volume2 } from 'lucide-react';
import {
  SpeechAccent,
  SpeechGender,
  playEnglishAudio,
  pauseEnglishAudio,
  resumeEnglishAudio,
  stopEnglishAudio,
  isSpeechSynthesisSupported,
} from '../utils/speech';

export const AUDIO_SPEED_OPTIONS = [
  { rate: 0.5, label: '0.5x', labelBn: 'খুব ধীরে' },
  { rate: 0.75, label: '0.75x', labelBn: 'ধীরে' },
  { rate: 1, label: '1x', labelBn: 'স্বাভাবিক' },
  { rate: 1.25, label: '1.25x', labelBn: 'দ্রুত' },
  { rate: 1.5, label: '1.5x', labelBn: 'খুব দ্রুত' },
] as const;

export interface AudioPlayerProps {
  text: string;
  labelBn?: string;
  compact?: boolean;
  speed?: number;
  onSpeedChange?: (rate: number) => void;
  accent?: SpeechAccent;
  voiceGender?: SpeechGender;
  voiceURI?: string;
  onBeforePlay?: () => void;
  stopOnUnmount?: boolean;
  className?: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  text,
  labelBn,
  compact = false,
  speed: controlledSpeed,
  onSpeedChange,
  accent = 'auto',
  voiceGender = 'any',
  voiceURI,
  onBeforePlay,
  stopOnUnmount = true,
  className = '',
}) => {
  const [internalSpeed, setInternalSpeed] = useState<number>(1);
  const activeSpeed = controlledSpeed ?? internalSpeed;

  const [playbackState, setPlaybackState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [charIndex, setCharIndex] = useState<number>(0);

  const charIndexRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);
  const ttsSupported = isSpeechSynthesisSupported();
  const cleanText = text.trim();

  // Reset progress indicator if target text changes while active
  useEffect(() => {
    setCharIndex(0);
    charIndexRef.current = 0;
    if (playbackState !== 'idle') {
      stopEnglishAudio();
      setPlaybackState('idle');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanText]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (stopOnUnmount) {
        stopEnglishAudio();
      }
    };
  }, [stopOnUnmount]);

  const startSpeaking = (rateToUse: number, fromIndex = 0) => {
    if (!cleanText || !ttsSupported) return;
    if (fromIndex === 0) {
      onBeforePlay?.();
    }

    charIndexRef.current = fromIndex;
    setCharIndex(fromIndex);

    playEnglishAudio(cleanText, {
      rate: rateToUse,
      accent,
      voiceGender,
      voiceURI: voiceURI || undefined,
      startCharIndex: fromIndex,
      onStart: () => {
        if (isMountedRef.current) setPlaybackState('playing');
      },
      onPause: () => {
        if (isMountedRef.current) setPlaybackState('paused');
      },
      onResume: () => {
        if (isMountedRef.current) setPlaybackState('playing');
      },
      onProgress: (idx) => {
        charIndexRef.current = idx;
        if (isMountedRef.current) setCharIndex(idx);
      },
      onEnd: () => {
        charIndexRef.current = 0;
        if (isMountedRef.current) {
          setPlaybackState('idle');
          setCharIndex(0);
        }
      },
      onError: () => {
        if (isMountedRef.current) setPlaybackState('idle');
      },
    });
  };

  const handleSpeedClick = (newRate: number) => {
    if (controlledSpeed === undefined) {
      setInternalSpeed(newRate);
    }
    onSpeedChange?.(newRate);
    if (playbackState === 'playing') {
      startSpeaking(newRate, charIndexRef.current);
    }
  };

  const progressFraction =
    cleanText.length > 0 && playbackState !== 'idle'
      ? Math.min(1, Math.max(0.04, charIndex / cleanText.length))
      : 0;

  if (!ttsSupported) {
    return (
      <p
        className={`text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 bangla-text ${className}`}
      >
        আপনার ব্রাউজারে Text-to-Speech সমর্থিত নয়। অনুগ্রহ করে আধুনিক Chrome, Safari বা Edge ব্যবহার করুন।
      </p>
    );
  }

  if (compact) {
    return (
      <div
        className={`inline-flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1.5 ${className}`}
      >
        <div className="flex items-center gap-1">
          {playbackState === 'idle' && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={!cleanText}
              onClick={() => startSpeaking(activeSpeed, 0)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 bangla-text"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>শুনুন</span>
            </motion.button>
          )}
          {playbackState === 'playing' && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={pauseEnglishAudio}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer bangla-text"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>বিরতি</span>
            </motion.button>
          )}
          {playbackState === 'paused' && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={resumeEnglishAudio}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer bangla-text"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>চালু</span>
            </motion.button>
          )}
          {playbackState !== 'idle' && (
            <button
              type="button"
              onClick={stopEnglishAudio}
              aria-label="Stop audio"
              className="min-h-[38px] w-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 border-l border-slate-200 pl-1.5">
          {AUDIO_SPEED_OPTIONS.map((opt) => {
            const active = activeSpeed === opt.rate;
            return (
              <button
                key={opt.rate}
                type="button"
                onClick={() => handleSpeedClick(opt.rate)}
                className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-mono-tabular whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 font-extrabold border border-blue-200'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-blue-100 p-4 sm:p-5 space-y-4 ${className}`}
    >
      {/* Top Row: Label + Active Speed Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4" />
          </span>
          <div>
            <p className="text-xs sm:text-sm font-extrabold text-slate-900 bangla-text">
              {labelBn || 'অডিও প্লেয়ার ও গতি নিয়ন্ত্রণ'}
            </p>
            <p className="text-[11px] text-slate-500 bangla-text">
              শোনার সময়ই যেকোনো গতিতে ট্যাপ করে দ্রুত বা ধীরে শুনুন
            </p>
          </div>
        </div>
        <span className="text-xs font-mono-tabular font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg">
          {activeSpeed}x
        </span>
      </div>

      {/* Variable Speed Controls (0.5x to 1.5x) */}
      <div className="grid grid-cols-5 gap-1.5">
        {AUDIO_SPEED_OPTIONS.map((opt) => {
          const active = activeSpeed === opt.rate;
          return (
            <motion.button
              key={opt.rate}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => handleSpeedClick(opt.rate)}
              className={`min-h-[50px] px-1.5 py-2 rounded-xl border text-center transition-colors cursor-pointer flex flex-col items-center justify-center ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              <span className="text-xs font-extrabold font-mono-tabular whitespace-nowrap">
                {opt.label}
              </span>
              <span className="text-[10px] bangla-text leading-tight mt-0.5 whitespace-nowrap">
                {opt.labelBn}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Live Progress Track (Compositor transform scaleX) */}
      {playbackState !== 'idle' && (
        <div className="space-y-1">
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full w-full bg-blue-600 origin-left transition-transform duration-150"
              style={{ transform: `scaleX(${progressFraction})` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-500">
            <span className="bangla-text">
              {playbackState === 'paused' ? 'বিরতিতে আছে' : 'অডিও চলছে'}
            </span>
            <span>
              {charIndex} / {cleanText.length} chars
            </span>
          </div>
        </div>
      )}

      {/* Transport Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {playbackState === 'idle' && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={!cleanText}
            onClick={() => startSpeaking(activeSpeed, 0)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 bangla-text"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>শুনুন ({activeSpeed}x)</span>
          </motion.button>
        )}

        {playbackState === 'playing' && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={pauseEnglishAudio}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer bangla-text"
          >
            <Pause className="w-4 h-4" />
            <span>বিরতি (Pause)</span>
          </motion.button>
        )}

        {playbackState === 'paused' && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={resumeEnglishAudio}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer bangla-text"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>আবার চালু করুন (Resume)</span>
          </motion.button>
        )}

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          disabled={!cleanText}
          onClick={() => startSpeaking(activeSpeed, 0)}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 bangla-text"
        >
          <RotateCcw className="w-4 h-4" />
          <span>পুনরায় শুনুন</span>
        </motion.button>

        {playbackState !== 'idle' && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={stopEnglishAudio}
            className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer bangla-text"
          >
            <Square className="w-3.5 h-3.5" />
            <span>থামান</span>
          </motion.button>
        )}
      </div>
    </div>
  );
};
