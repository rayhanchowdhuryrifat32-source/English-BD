import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  Search,
  Volume2,
  Mic,
  MicOff,
  Bookmark,
  Eye,
  EyeOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageCircleQuestion,
} from 'lucide-react';
import {
  DAILY_CONVERSATION_QA,
  DAILY_QA_CATEGORIES,
  DailyQaCategory,
} from '../data/dailyConversationQaData';
import {
  playEnglishAudio,
  stopEnglishAudio,
  isSpeechRecognitionSupported,
  compareTranscripts,
  SpeechRecognitionResultData,
} from '../utils/speech';

interface DailyConversationQaSectionProps {
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
}

const ITEMS_PER_PAGE = 20;

export const DailyConversationQaSection: React.FC<DailyConversationQaSectionProps> = ({
  onSaveBookmark,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | DailyQaCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selfTestMode, setSelfTestMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<number[]>([]);
  const [practicedIds, setPracticedIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('englishbd_qa300_practiced');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Repeat-after-speaker state
  const [micActiveId, setMicActiveId] = useState<number | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [micResult, setMicResult] = useState<SpeechRecognitionResultData | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      stopEnglishAudio();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore mic cleanup errors
      }
    };
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DAILY_CONVERSATION_QA.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.questionEn.toLowerCase().includes(q) ||
        item.questionBn.toLowerCase().includes(q) ||
        item.answerEn.toLowerCase().includes(q) ||
        item.answerBn.toLowerCase().includes(q) ||
        String(item.id) === q
      );
    });
  }, [selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visibleItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, safePage]);

  const togglePracticed = (id: number) => {
    setPracticedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('englishbd_qa300_practiced', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleRepeatAnswer = (id: number, targetText: string) => {
    setMicError(null);
    setMicActiveId(id);
    setMicResult(null);

    if (!isSpeechRecognitionSupported()) {
      setMicError(
        'আপনার ব্রাউজারে সরাসরি মাইক্রোফোন রিকগনিশন সাপোর্ট করছে না। অডিও শুনে নিজে জোরে বলার অনুশীলন করুন।'
      );
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      setIsListening(true);
      recognition.onresult = (event: any) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        setMicResult(compareTranscripts(targetText, spoken));
        setIsListening(false);
      };
      recognition.onerror = () => {
        setMicError('ভয়েস শনাক্ত করা যায়নি। মাইক্রোফোন অনুমতি দিয়ে আবার বলুন।');
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.start();
    } catch {
      setMicError('মাইক্রোফোন চালু করতে সমস্যা হয়েছে।');
      setIsListening(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Overview & Search Bar */}
      <div className="bg-white rounded-2xl border border-blue-100 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider">
              <MessageCircleQuestion className="w-4 h-4" />
              Practical English Speaking · 300 Daily Q&A
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 bangla-text">
              দৈনন্দিন কথোপকথনের ৩০০টি বাস্তব প্রশ্ন ও উত্তর
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 bangla-text">
              ১২টি বাস্তব পরিস্থিতিতে প্রতিদিন সবচেয়ে বেশি ব্যবহৃত ৩০০টি ইংরেজি প্রশ্ন ও উত্তর বাংলা অর্থ, উচ্চারণ এবং অডিওসহ অনুশীলন করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-100 text-xs font-bold text-blue-800 font-mono-tabular bangla-text">
              অনুশীলিত: {practicedIds.length} / {DAILY_CONVERSATION_QA.length}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelfTestMode((v) => !v);
                setRevealedIds([]);
              }}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition bangla-text ${
                selfTestMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700'
              }`}
            >
              {selfTestMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {selfTestMode ? 'সেলফ-টেস্ট চালু' : 'উত্তর লুকিয়ে অনুশীলন'}
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="প্রশ্ন, উত্তর, বাংলা অর্থ বা নম্বর (১–৩০০) লিখে খুঁজুন..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none bangla-text"
          />
        </div>

        {/* 12 Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setPage(1);
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition bangla-text ${
              selectedCategory === 'All'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
            }`}
          >
            সবগুলো ({DAILY_CONVERSATION_QA.length})
          </button>
          {DAILY_QA_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.id);
                setPage(1);
              }}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition bangla-text ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              {cat.labelBn} (২৫)
            </button>
          ))}
        </div>
      </div>

      {/* Results Info & Top Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-xs font-bold text-slate-600 bangla-text">
          দেখানো হচ্ছে{' '}
          <span className="font-mono-tabular text-slate-900">
            {filteredItems.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(safePage * ITEMS_PER_PAGE, filteredItems.length)}
          </span>{' '}
          (মোট {filteredItems.length}টি)
        </p>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer bangla-text"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> আগের
            </button>
            <span className="text-xs font-bold text-slate-700 px-2 font-mono-tabular">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer bangla-text"
            >
              পরের <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Q&A Cards List */}
      {visibleItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-600 bangla-text">
            আপনার অনুসন্ধান অনুযায়ী কোনো প্রশ্নোত্তর পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
              setPage(1);
            }}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer bangla-text"
          >
            সব ৩০০ প্রশ্নোত্তর দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleItems.map((item) => {
            const isPracticed = practicedIds.includes(item.id);
            const isAnswerHidden = selfTestMode && !revealedIds.includes(item.id);
            const catMeta = DAILY_QA_CATEGORIES.find((c) => c.id === item.category);

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-5 space-y-4 transition ${
                  isPracticed ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                {/* Header Metadata */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-blue-700 bangla-text">
                    <span className="font-mono-tabular font-bold">#{item.id}</span> ·{' '}
                    {catMeta?.labelBn || item.category}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => togglePracticed(item.id)}
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition bangla-text ${
                        isPracticed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isPracticed ? 'অনুশীলিত' : 'চিহ্নিত করুন'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveBookmark({
                          itemType: 'sentence',
                          titleEn: `${item.questionEn} — ${item.answerEn}`,
                          meaningBn: `${item.questionBn} — ${item.answerBn}`,
                          pronunciationBn: item.answerPronunciationBn,
                        })
                      }
                      aria-label={`Bookmark Q&A ${item.id}`}
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 flex items-center justify-center cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Question Block */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm sm:text-base font-extrabold text-slate-900">
                      Q: {item.questionEn}
                    </p>
                    <button
                      type="button"
                      onClick={() => playEnglishAudio(item.questionEn, { rate: 0.9 })}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-blue-600 flex items-center justify-center cursor-pointer shrink-0"
                      aria-label={`Listen to question ${item.id}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 bangla-text">প্রশ্ন: {item.questionBn}</p>
                </div>

                {/* Answer Block */}
                {isAnswerHidden ? (
                  <div className="p-4 rounded-xl border border-dashed border-blue-300 bg-blue-50/40 flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-blue-800 bangla-text">
                      আগে নিজে উত্তরটি ইংরেজিতে বলার চেষ্টা করুন, তারপর উত্তর দেখুন।
                    </p>
                    <button
                      type="button"
                      onClick={() => setRevealedIds((prev) => [...prev, item.id])}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold shrink-0 cursor-pointer bangla-text"
                    >
                      উত্তর দেখুন
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 space-y-1.5">
                    <p className="text-sm sm:text-base font-bold text-blue-950">
                      A: {item.answerEn}
                    </p>
                    <p className="text-xs text-blue-700 font-medium bangla-text">
                      উচ্চারণ: {item.answerPronunciationBn}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 bangla-text">
                      অর্থ: {item.answerBn}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => playEnglishAudio(item.answerEn, { rate: 1 })}
                        className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-blue-200 hover:border-blue-400 text-blue-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> 1x শুনুন
                      </button>
                      <button
                        type="button"
                        onClick={() => playEnglishAudio(item.answerEn, { rate: 0.72 })}
                        className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-blue-200 hover:border-blue-400 text-sky-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> ধীরে (0.72x)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRepeatAnswer(item.id, item.answerEn)}
                        className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text ${
                          isListening && micActiveId === item.id
                            ? 'bg-rose-600 text-white'
                            : 'bg-white border border-slate-200 hover:border-blue-300 text-slate-700'
                        }`}
                      >
                        {isListening && micActiveId === item.id ? (
                          <MicOff className="w-3.5 h-3.5" />
                        ) : (
                          <Mic className="w-3.5 h-3.5" />
                        )}
                        বলে দেখুন
                      </button>
                    </div>
                  </div>
                )}

                {/* Mic Comparison Feedback */}
                {micActiveId === item.id && (micResult || micError) && (
                  <div className="pt-2 border-t border-slate-100">
                    {micError ? (
                      <p className="text-xs font-semibold text-rose-700 bangla-text">{micError}</p>
                    ) : micResult ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-700 bangla-text">
                            আপনি বলেছেন: “{micResult.transcript}”
                          </span>
                          <span className="text-emerald-700 font-mono-tabular">
                            মিল: {micResult.accuracy}%
                          </span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 180, behavior: 'smooth' });
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white disabled:opacity-40 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer bangla-text"
          >
            <ChevronLeft className="w-4 h-4" /> আগের পৃষ্ঠা
          </button>

          <div className="flex flex-wrap items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => {
                  setPage(pageNum);
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
                className={`min-w-[36px] h-9 px-2 rounded-lg text-xs font-bold font-mono-tabular cursor-pointer transition ${
                  safePage === pageNum
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300'
                }`}
              >
                {pageNum}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 180, behavior: 'smooth' });
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text"
          >
            পরের পৃষ্ঠা <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
