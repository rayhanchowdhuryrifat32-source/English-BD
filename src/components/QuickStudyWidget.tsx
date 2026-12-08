import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Volume2,
  Shuffle,
  Bookmark,
  ChevronUp,
  ChevronDown,
  BookOpenCheck,
  X,
} from 'lucide-react';
import { DAILY_VOCAB_POOL } from '../data/dailyQuizData';
import { DailyVocabItem } from '../types';
import { playEnglishAudio } from '../utils/speech';

interface QuickStudyWidgetProps {
  onSaveWord: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
  onJumpToGrammar: () => void;
}

function getRandomWord(excludeId?: string): DailyVocabItem {
  const candidates = excludeId
    ? DAILY_VOCAB_POOL.filter((item) => item.id !== excludeId)
    : DAILY_VOCAB_POOL;
  const pool = candidates.length > 0 ? candidates : DAILY_VOCAB_POOL;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx];
}

export const QuickStudyWidget: React.FC<QuickStudyWidgetProps> = ({
  onSaveWord,
  onJumpToGrammar,
}) => {
  const [wordItem, setWordItem] = useState<DailyVocabItem>(() => getRandomWord());
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 768;
  });
  const [isDismissed, setIsDismissed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Sync comfortable initial expanded state if user resizes across mobile/desktop threshold
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (!e.matches) {
        setIsExpanded(false);
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const handleNextRandomWord = () => {
    setWordItem((prev) => getRandomWord(prev.id));
  };

  const handleSpeakWord = (text: string) => {
    playEnglishAudio(text, {
      rate: 'normal',
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  if (isDismissed) {
    return (
      <div className="fixed bottom-[72px] md:bottom-6 right-3 sm:right-6 z-30">
        <button
          type="button"
          onClick={() => {
            setIsDismissed(false);
            setIsExpanded(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 rounded-full shadow-lg cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Quick Study</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Quick Study Daily Word Widget"
      className="fixed bottom-[70px] md:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:w-[350px] z-30"
    >
      <AnimatePresence mode="wait">
        {!isExpanded ? (
          /* Compact Mobile-First Floating Bar */
          <motion.div
            key="compact-bar"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="bg-white/95 backdrop-blur-md rounded-2xl border border-indigo-200 shadow-[0_10px_28px_-8px_rgba(49,46,129,0.28)] px-3.5 py-2 flex items-center justify-between gap-2"
          >
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="flex-1 min-w-0 text-left flex items-center gap-2.5 py-1 cursor-pointer"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-teal-500 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block leading-none">
                  Quick Study
                </span>
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate mt-0.5">
                  {wordItem.english}{' '}
                  <span className="font-semibold text-teal-700 bangla-text">
                    · {wordItem.correctBangla}
                  </span>
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleSpeakWord(wordItem.english)}
                aria-label="Listen to word"
                className={`min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  isSpeaking
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                <Volume2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleNextRandomWord}
                aria-label="Next random word"
                className="min-w-[38px] min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                aria-label="Expand Quick Study card"
                className="min-w-[38px] min-h-[38px] rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : (
          /* Expanded Floating Quick Study Card */
          <motion.div
            key="expanded-card"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="bg-white/95 backdrop-blur-md rounded-2xl border border-indigo-200/90 shadow-[0_18px_40px_-12px_rgba(49,46,129,0.28)] overflow-hidden max-h-[68vh] sm:max-h-none flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-2.5 bg-gradient-to-r from-indigo-700 via-blue-700 to-teal-600 text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-teal-200 shrink-0" />
                <span className="text-xs font-extrabold tracking-wide truncate">
                  Quick Study · আজকের শব্দ
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Minimize Quick Study"
                  title="ছোট করুন"
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsDismissed(true)}
                  aria-label="Hide Quick Study"
                  title="বন্ধ করুন"
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-4 space-y-3 overflow-y-auto">
              {/* Word & Audio Row */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-semibold">
                    <span className="text-indigo-700">{wordItem.partOfSpeech}</span>
                    <span aria-hidden="true">·</span>
                    <span className="bangla-text text-teal-700">"{wordItem.phoneticBangla}"</span>
                  </div>
                  <h4 className="text-xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                    {wordItem.english}
                  </h4>
                  <p className="text-sm font-bold text-indigo-800 bangla-text mt-0.5">
                    অর্থ: {wordItem.correctBangla}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSpeakWord(wordItem.english)}
                  aria-label="Pronounce word"
                  className={`min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    isSpeaking
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Usage Example Box */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Usage Example
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSpeakWord(wordItem.exampleEnglish)}
                    className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                  >
                    বাক্য শুনুন
                  </button>
                </div>
                <p className="text-xs font-semibold text-slate-900 leading-relaxed">
                  "{wordItem.exampleEnglish}"
                </p>
                <p className="text-xs text-slate-600 bangla-text leading-relaxed">
                  {wordItem.exampleBangla}
                </p>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleNextRandomWord}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>নতুন শব্দ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSaveWord({
                        english: wordItem.english,
                        bangla: wordItem.correctBangla,
                        phoneticBangla: wordItem.phoneticBangla,
                      })
                    }
                    title="নোটবুকে সেভ করুন"
                    className="min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>সেভ</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onJumpToGrammar();
                    if (typeof window !== 'undefined' && window.innerWidth < 768) {
                      setIsExpanded(false);
                    }
                  }}
                  className="min-h-[38px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  <span>গ্রামার</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
};
