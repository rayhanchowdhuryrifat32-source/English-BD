import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Headphones,
  BookOpenCheck,
  PenTool,
  Volume2,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Loader2,
  Sparkles,
  Bookmark,
  Timer,
  Play,
  Square,
  RotateCcw,
  Languages,
  CalendarDays,
  Check,
} from 'lucide-react';
import {
  LISTENING_EXERCISES,
  READING_PASSAGES,
  WRITING_PROMPTS,
} from '../data/skillsAndQuizData';
import { DAILY_FLUENCY_READINGS } from '../data/dailyFluencyReadings';
import { lookupEnglishWord } from '../data/commonWordDictionary';
import { playEnglishAudio, stopEnglishAudio } from '../utils/speech';
import { AudioPlayer } from './AudioPlayer';
import { ScrollReveal } from './ScrollReveal';

/* =========================================================
 * 1. LISTENING PRACTICE PAGE
 * =======================================================*/
export const ListeningPracticePage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(LISTENING_EXERCISES[0].id);
  const [showTranscript, setShowTranscript] = useState(false);
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [blankInput, setBlankInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  const exercise =
    LISTENING_EXERCISES.find((e) => e.id === selectedId) || LISTENING_EXERCISES[0];

  const handleSelectExercise = (id: string) => {
    stopEnglishAudio();
    setSelectedId(id);
    setShowTranscript(false);
    setMcqAnswers({});
    setBlankInput('');
    setSubmitted(false);
  };

  const totalQuestions = exercise.mcqs.length + 1;
  const correctMcqCount = exercise.mcqs.reduce(
    (acc, q, idx) => acc + (mcqAnswers[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const isBlankCorrect =
    blankInput.trim().toLowerCase() === exercise.fillBlank.answer.trim().toLowerCase();
  const totalScore = correctMcqCount + (isBlankCorrect ? 1 : 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1.5">
          <Headphones className="w-4 h-4" /> Listening Practice · ৪টি লেভেল
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
          ইংরেজি লিসেনিং ও শ্রবণ দক্ষতা অনুশীলন
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 bangla-text">
          ধীরে, স্বাভাবিক বা দ্রুত গতিতে অডিও শুনে প্রশ্ন ও শূন্যস্থানের উত্তর দিন। প্রয়োজনে ট্রান্সক্রিপ্ট দেখুন।
        </p>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-5 pb-1">
          {LISTENING_EXERCISES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleSelectExercise(ex.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                ex.id === exercise.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              {ex.level}: {ex.titleBn}
            </button>
          ))}
        </div>
      </div>

      {/* Audio Player & Transcript */}
      <div className="bg-white rounded-2xl border border-blue-100 p-6 space-y-5 shadow-sm">
        <div>
          <span className="text-xs font-bold text-blue-600">{exercise.level}</span>
          <h2 className="text-xl font-extrabold text-slate-900 bangla-text">
            {exercise.titleBn} ({exercise.titleEn})
          </h2>
        </div>

        <AudioPlayer
          text={exercise.transcriptEn}
          labelBn={`${exercise.level} · লিসেনিং অডিও প্লেয়ার (০.৫x – ১.৫x)`}
          speed={activeSpeed}
          onSpeedChange={setActiveSpeed}
        />

        <div>
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 hover:border-blue-300 text-xs font-bold text-slate-700 inline-flex items-center gap-2 cursor-pointer bangla-text"
          >
            {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showTranscript ? 'ট্রান্সক্রিপ্ট লুকান' : 'ট্রান্সক্রিপ্ট ও বাংলা অর্থ দেখুন'}
          </button>

          {showTranscript && (
            <div className="mt-3 p-4 rounded-xl bg-blue-50/60 border border-blue-100 space-y-2">
              <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                {exercise.transcriptEn}
              </p>
              <p className="text-sm text-slate-700 bangla-text leading-relaxed">
                {exercise.transcriptBn}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Questions */}
      <ScrollReveal>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-extrabold text-slate-900 bangla-text">
          অডিও শুনে উত্তর দিন
        </h3>

        {exercise.mcqs.map((q, qIdx) => (
          <div key={qIdx} className="space-y-2.5">
            <p className="text-sm font-bold text-slate-900 bangla-text">
              {qIdx + 1}. {q.questionBn}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {q.options.map((opt, optIdx) => {
                const isSelected = mcqAnswers[qIdx] === optIdx;
                const isCorrect = optIdx === q.correctIndex;
                let cls = 'border-slate-200 bg-white text-slate-700 hover:border-blue-300';
                if (submitted) {
                  if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  else if (isSelected) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                } else if (isSelected) {
                  cls = 'border-blue-600 bg-blue-50 text-blue-900';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    onClick={() => setMcqAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                    className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-sm font-semibold bangla-text cursor-pointer transition ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="text-xs text-slate-600 bangla-text">
                <strong>ব্যাখ্যা:</strong> {q.explanationBn}
              </p>
            )}
          </div>
        ))}

        {/* Fill in the blank */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <p className="text-sm font-bold text-slate-900 bangla-text">
            {exercise.mcqs.length + 1}. শূন্যস্থান পূরণ করুন (ইংরেজি শব্দ লিখুন):
          </p>
          <p className="text-sm font-semibold text-slate-800 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            {exercise.fillBlank.sentenceWithBlank}
          </p>
          <p className="text-xs text-slate-500 bangla-text">ইঙ্গিত: {exercise.fillBlank.hintBn}</p>
          <input
            type="text"
            value={blankInput}
            disabled={submitted}
            onChange={(e) => setBlankInput(e.target.value)}
            placeholder="সঠিক ইংরেজি শব্দ লিখুন..."
            className="w-full sm:max-w-xs min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-sm"
          />
          {submitted && (
            <div className="text-xs font-bold flex items-center gap-1.5 bangla-text">
              {isBlankCorrect ? (
                <span className="text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> সঠিক উত্তর! ({exercise.fillBlank.answer})
                </span>
              ) : (
                <span className="text-rose-700 inline-flex items-center gap-1">
                  <XCircle className="w-4 h-4" /> সঠিক উত্তর হবে: {exercise.fillBlank.answer}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer bangla-text"
            >
              উত্তর যাচাই করুন
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <div className="bg-blue-50 border border-blue-200 px-4 py-2.5 rounded-xl font-bold text-blue-900 text-sm bangla-text">
                আপনার স্কোর:{' '}
                <span className="font-mono-tabular">
                  {totalScore} / {totalQuestions}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMcqAnswers({});
                  setBlankInput('');
                  setSubmitted(false);
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl border border-slate-200 hover:border-blue-300 font-bold text-sm text-slate-700 cursor-pointer bangla-text"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          )}
        </div>
        </div>
      </ScrollReveal>
    </div>
  );
};

/* =========================================================
 * 2. ENGLISH READING PAGE (Daily 400-500w Fluency + Clickable Words)
 * =======================================================*/
interface ReadingPracticePageProps {
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
}

interface ClickedWordDetail {
  word: string;
  meaningBn: string;
  pronunciationBn: string;
  ipa?: string;
  tokenKey?: string;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ReadingPracticePage: React.FC<ReadingPracticePageProps> = ({
  onSaveBookmark,
}) => {
  const todayDailyIndex = new Date().getDate() % DAILY_FLUENCY_READINGS.length;
  const [readingMode, setReadingMode] = useState<'daily' | 'short'>('daily');
  const [selectedDailyId, setSelectedDailyId] = useState(
    DAILY_FLUENCY_READINGS[todayDailyIndex].id,
  );
  const [selectedShortId, setSelectedShortId] = useState(READING_PASSAGES[0].id);

  // Show paragraph-by-paragraph Bengali meanings alongside daily fluency passages by default
  const [showLineByLineBn, setShowLineByLineBn] = useState(true);
  const [showFullTranslation, setShowFullTranslation] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<number>(1);

  const [clickedWordInfo, setClickedWordInfo] = useState<ClickedWordDetail | null>(null);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [bookmarkedWord, setBookmarkedWord] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  // Fluency Speed Timer (Words Per Minute)
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [completedWpm, setCompletedWpm] = useState<number | null>(null);

  const lookupCacheRef = useRef<Map<string, ClickedWordDetail>>(new Map());

  useEffect(() => {
    if (!timerRunning) return;
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [timerRunning]);

  const activeDaily =
    DAILY_FLUENCY_READINGS.find((p) => p.id === selectedDailyId) ||
    DAILY_FLUENCY_READINGS[0];
  const activeShort =
    READING_PASSAGES.find((p) => p.id === selectedShortId) || READING_PASSAGES[0];

  const activePassage = useMemo(() => {
    if (readingMode === 'daily') {
      const fullText = activeDaily.paragraphsEn.join(' ');
      const wordCount = fullText.trim().split(/\s+/).filter(Boolean).length;
      return {
        id: activeDaily.id,
        category: activeDaily.levelLabelBn,
        titleBn: activeDaily.titleBn,
        titleEn: activeDaily.titleEn,
        paragraphsEn: activeDaily.paragraphsEn,
        paragraphsBn: activeDaily.paragraphsBn,
        translationBn: activeDaily.paragraphsBn.join(' '),
        wordGlossary: activeDaily.wordGlossary,
        questions: activeDaily.questions,
        wordCount,
        fullText,
      };
    }
    const fullText = activeShort.paragraphsEn.join(' ');
    const wordCount = fullText.trim().split(/\s+/).filter(Boolean).length;
    return {
      id: activeShort.id,
      category: activeShort.category,
      titleBn: activeShort.titleBn,
      titleEn: activeShort.titleEn,
      paragraphsEn: activeShort.paragraphsEn,
      paragraphsBn: null as string[] | null,
      translationBn: activeShort.translationBn,
      wordGlossary: activeShort.wordGlossary,
      questions: activeShort.questions,
      wordCount,
      fullText,
    };
  }, [readingMode, activeDaily, activeShort]);

  const resetPassageUi = () => {
    stopEnglishAudio();
    setClickedWordInfo(null);
    setBookmarkedWord(null);
    setAnswers({});
    setTimerRunning(false);
    setElapsedSeconds(0);
    setCompletedWpm(null);
  };

  const handleSelectMode = (mode: 'daily' | 'short') => {
    setReadingMode(mode);
    setShowFullTranslation(false);
    resetPassageUi();
  };

  const handleSelectPassage = (id: string) => {
    if (readingMode === 'daily') {
      setSelectedDailyId(id);
    } else {
      setSelectedShortId(id);
    }
    setShowFullTranslation(false);
    resetPassageUi();
  };

  const handleStopTimerAndCalculateWpm = () => {
    setTimerRunning(false);
    const safeSeconds = Math.max(elapsedSeconds, 1);
    const wpm = Math.round((activePassage.wordCount / safeSeconds) * 60);
    setCompletedWpm(wpm);
  };

  const handleWordClick = async (rawToken: string, tokenKey?: string) => {
    const clean = rawToken.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
    if (!clean) return;

    setBookmarkedWord(null);

    // 1. Instant offline lookup (passage glossary -> 300+ common dictionary -> vocab master -> stems)
    const offlineHit = lookupEnglishWord(clean, activePassage.wordGlossary);
    if (offlineHit) {
      setLoadingLookup(false);
      setClickedWordInfo({
        word: clean,
        meaningBn: offlineHit.meaningBn,
        pronunciationBn: offlineHit.pronunciationBn,
        ipa: offlineHit.ipa,
        tokenKey,
      });
      playEnglishAudio(clean, { rate: 0.85 });
      return;
    }

    // 2. Client cache check for previously fetched rare words
    const cached = lookupCacheRef.current.get(clean);
    if (cached) {
      setLoadingLookup(false);
      setClickedWordInfo({ ...cached, tokenKey });
      playEnglishAudio(clean, { rate: 0.85 });
      return;
    }

    // 3. Fallback API translation lookup
    setLoadingLookup(true);
    setClickedWordInfo({
      word: clean,
      meaningBn: 'অর্থ খোঁজা হচ্ছে...',
      pronunciationBn: '...',
      tokenKey,
    });
    playEnglishAudio(clean, { rate: 0.85 });

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, direction: 'en_to_bn' }),
      });
      const data = await res.json();
      if (res.ok && data.translatedText) {
        const resolved: ClickedWordDetail = {
          word: clean,
          meaningBn: data.translatedText,
          pronunciationBn: data.pronunciationBn || '',
          tokenKey,
        };
        lookupCacheRef.current.set(clean, resolved);
        setClickedWordInfo(resolved);
      } else {
        setClickedWordInfo({
          word: clean,
          meaningBn: 'এই মুহূর্তে অনলাইন অনুবাদ ব্যস্ত আছে, অনুগ্রহ করে একটু পর আবার চেষ্টা করুন।',
          pronunciationBn: '',
          tokenKey,
        });
      }
    } catch {
      setClickedWordInfo({
        word: clean,
        meaningBn: 'অর্থ লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।',
        pronunciationBn: '',
        tokenKey,
      });
    } finally {
      setLoadingLookup(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Mode Switcher */}
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1.5">
              <BookOpenCheck className="w-4 h-4" /> Daily Fluency Reading · ৪০০–৫০০ শব্দ
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
              মুখের জড়তা কাটাতে প্রতিদিনের রিডিং ও অর্থ
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 bangla-text">
              প্রতিদিন ৪০০–৪৫০ শব্দের প্যাসেজ জোরে পড়ুন। যেকোনো ইংরেজি শব্দে ক্লিক করলেই নিচে উচ্চারণ ও বাংলা অর্থ দেখতে পাবেন।
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="inline-flex bg-slate-100 p-1 rounded-xl shrink-0 self-start">
            <button
              type="button"
              onClick={() => handleSelectMode('daily')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition inline-flex items-center gap-1.5 bangla-text ${
                readingMode === 'daily'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-700'
              }`}
            >
              <CalendarDays className="w-4 h-4" /> ডেইলি ফ্লুয়েন্সি (৭ দিন)
            </button>
            <button
              type="button"
              onClick={() => handleSelectMode('short')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition bangla-text ${
                readingMode === 'short'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-700'
              }`}
            >
              সংক্ষিপ্ত গল্প (৪টি)
            </button>
          </div>
        </div>

        {/* Day / Story Selector */}
        {readingMode === 'daily' ? (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {DAILY_FLUENCY_READINGS.map((day, idx) => {
              const isToday = idx === todayDailyIndex;
              const isActive = day.id === activeDaily.id;
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => handleSelectPassage(day.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition inline-flex items-center gap-1.5 bangla-text ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  <span>দিন {day.dayNumber}</span>
                  {isToday && (
                    <span
                      className={`text-[11px] font-semibold ${
                        isActive ? 'text-blue-100' : 'text-blue-600'
                      }`}
                    >
                      · আজকের পাঠ
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {READING_PASSAGES.map((rp) => (
              <button
                key={rp.id}
                type="button"
                onClick={() => handleSelectPassage(rp.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                  rp.id === activeShort.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {rp.category}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Reading Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-7 space-y-5 shadow-sm">
            {/* Passage Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-blue-600 font-mono-tabular">
                  <span>{activePassage.category}</span>
                  <span className="text-slate-300">·</span>
                  <span className="bangla-text">মোট শব্দ: {activePassage.wordCount}টি</span>
                  <span className="text-slate-300">·</span>
                  <span className="bangla-text">
                    পড়ার সময়: ~{Math.max(1, Math.round(activePassage.wordCount / 120))} মিনিট
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 bangla-text">
                  {activePassage.titleBn}
                </h2>
                <p className="text-sm text-slate-500 font-semibold">{activePassage.titleEn}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activePassage.paragraphsBn && (
                  <button
                    type="button"
                    onClick={() => setShowLineByLineBn((v) => !v)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text transition ${
                      showLineByLineBn
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    <Languages className="w-4 h-4" />
                    {showLineByLineBn ? 'প্যারা বাংলা অর্থ চালু' : 'প্যারা বাংলা অর্থ দেখুন'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowFullTranslation((v) => !v)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text transition"
                >
                  {showFullTranslation ? (
                    <>
                      <EyeOff className="w-4 h-4" /> সম্পূর্ণ অর্থ লুকান
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" /> সম্পূর্ণ বাংলা অর্থ
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Audio Player (0.5x - 1.5x) + Speaking Speed Timer */}
            <div className="grid grid-cols-1 gap-3">
              <AudioPlayer
                text={activePassage.fullText}
                labelBn="অডিও শুনে সাথে সাথে জোরে পড়ুন (গতি ০.৫x থেকে ১.৫x)"
                speed={audioSpeed}
                onSpeedChange={setAudioSpeed}
              />

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                    <Timer className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 bangla-text">
                      জোরে পড়ার স্পিড টেস্ট (WPM)
                    </p>
                    <p className="text-xs text-slate-500 font-mono-tabular bangla-text">
                      সময়: <strong className="text-slate-800">{formatDuration(elapsedSeconds)}</strong>
                      {completedWpm !== null && (
                        <>
                          {' '}· গতি:{' '}
                          <strong className="text-emerald-700">{completedWpm} শব্দ/মিনিট</strong>
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!timerRunning ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCompletedWpm(null);
                        setTimerRunning(true);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {elapsedSeconds > 0 ? 'আবার চালু করুন' : 'পড়া শুরু করুন'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStopTimerAndCalculateWpm}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text"
                    >
                      <Square className="w-3.5 h-3.5" /> পড়া শেষ · স্পিড দেখুন
                    </button>
                  )}
                  {(elapsedSeconds > 0 || completedWpm !== null) && (
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setElapsedSeconds(0);
                        setCompletedWpm(null);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap bangla-text"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> রিসেট
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Clickable English Passage + Optional Paragraph Bengali Meanings */}
            <div className="space-y-5">
              {activePassage.paragraphsEn.map((para, pIdx) => (
                <div key={pIdx} className="space-y-2.5">
                  <p className="text-base sm:text-lg leading-8 text-slate-800">
                    {para.split(' ').map((token, tIdx) => {
                      const cleanKey = token.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
                      const tokenId = `${pIdx}-${tIdx}`;
                      const isSelected = clickedWordInfo?.tokenKey === tokenId;
                      const inGlossary = Boolean(activePassage.wordGlossary[cleanKey]);

                      if (!cleanKey) {
                        return <React.Fragment key={tIdx}>{token} </React.Fragment>;
                      }

                      return (
                        <React.Fragment key={tIdx}>
                          <button
                            type="button"
                            onClick={() => handleWordClick(token, tokenId)}
                            className={`inline rounded px-1 py-0.5 transition cursor-pointer ${
                              isSelected
                                ? 'bg-blue-600 text-white font-semibold shadow-xs'
                                : inGlossary
                                  ? 'underline decoration-dotted decoration-blue-500 font-semibold text-blue-950 hover:bg-blue-100 hover:text-blue-900'
                                  : 'hover:bg-blue-100 hover:text-blue-900'
                            }`}
                          >
                            {token}
                          </button>{' '}
                        </React.Fragment>
                      );
                    })}
                  </p>

                  {showLineByLineBn && activePassage.paragraphsBn?.[pIdx] && (
                    <p className="text-sm leading-relaxed text-slate-700 bg-emerald-50/60 border border-emerald-100 rounded-xl px-4 py-3 bangla-text">
                      <span className="font-bold text-emerald-800">অর্থ: </span>
                      {activePassage.paragraphsBn[pIdx]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {showFullTranslation && (
              <div className="bg-slate-50 rounded-xl p-4 sm:p-5 border border-slate-200 text-sm text-slate-700 leading-relaxed bangla-text space-y-2">
                <p className="font-extrabold text-slate-900">সম্পূর্ণ প্যাসেজের বাংলা অনুবাদ:</p>
                <p>{activePassage.translationBn}</p>
              </div>
            )}

            {/* BELOW-PASSAGE WORD INSPECTOR (Requested: "নিচে দেখতে পারবে") */}
            <div
              id="clicked-word-inspector"
              className="rounded-2xl border-2 border-blue-200 bg-blue-50/60 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 bangla-text flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-blue-600" />
                  ক্লিক করা শব্দের উচ্চারণ ও বাংলা অর্থ
                </h3>
                {clickedWordInfo && (
                  <span className="text-xs font-semibold text-blue-700 bangla-text">
                    শব্দে ক্লিক করলেই সাথে সাথে আপডেট হবে
                  </span>
                )}
              </div>

              {clickedWordInfo ? (
                <div className="bg-white rounded-xl border border-blue-100 p-4 sm:p-5 space-y-3 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="text-2xl font-extrabold text-blue-700 capitalize">
                          {clickedWordInfo.word}
                        </span>
                        {clickedWordInfo.ipa && (
                          <span className="text-xs sm:text-sm font-mono text-slate-500">
                            {clickedWordInfo.ipa}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => playEnglishAudio(clickedWordInfo.word, { rate: 1 })}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> শুনুন (1x)
                      </button>
                      <button
                        type="button"
                        onClick={() => playEnglishAudio(clickedWordInfo.word, { rate: 0.65 })}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text"
                      >
                        ধীরে শুনুন (0.65x)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSaveBookmark({
                            itemType: 'word',
                            titleEn: clickedWordInfo.word,
                            meaningBn: clickedWordInfo.meaningBn,
                            pronunciationBn: clickedWordInfo.pronunciationBn,
                          });
                          setBookmarkedWord(clickedWordInfo.word);
                        }}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text transition ${
                          bookmarkedWord === clickedWordInfo.word
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        {bookmarkedWord === clickedWordInfo.word ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> সেভ হয়েছে
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" /> বুকমার্ক
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {loadingLookup ? (
                    <p className="text-sm text-blue-600 inline-flex items-center gap-2 bangla-text">
                      <Loader2 className="w-4 h-4 animate-spin" /> শব্দের উচ্চারণ ও অর্থ আনা হচ্ছে...
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
                        <p className="text-[11px] font-bold text-slate-500 bangla-text">
                          বাংলা উচ্চারণ
                        </p>
                        <p className="text-base font-bold text-blue-800 bangla-text mt-0.5">
                          {clickedWordInfo.pronunciationBn || 'শুনুন বাটনে চাপ দিন'}
                        </p>
                      </div>
                      <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
                        <p className="text-[11px] font-bold text-slate-500 bangla-text">
                          বাংলা অর্থ
                        </p>
                        <p className="text-base font-bold text-slate-900 bangla-text mt-0.5">
                          {clickedWordInfo.meaningBn}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white/80 rounded-xl border border-dashed border-blue-200 px-4 py-4 text-sm text-slate-600 bangla-text">
                  ওপরের ইংরেজি অনুচ্ছেদের যেকোনো শব্দের ওপর ক্লিক বা ট্যাপ করুন — সাথে সাথে এখানেই তার{' '}
                  <strong className="text-blue-700">উচ্চারণ ও বাংলা অর্থ</strong> ভেসে উঠবে।
                </div>
              )}
            </div>
          </div>

          {/* Comprehension Questions */}
          <ScrollReveal>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <h3 className="text-lg font-extrabold text-slate-900 bangla-text">
                প্যাসেজ থেকে যাচাই কুইজ
              </h3>
              {activePassage.questions.map((q, qIdx) => {
                const selected = answers[qIdx];
                return (
                  <div key={qIdx} className="space-y-2.5">
                    <p className="text-sm font-bold text-slate-900 bangla-text">
                      {qIdx + 1}. {q.questionBn}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, oIdx) => {
                        const isSel = selected === oIdx;
                        const isCorr = oIdx === q.correctIndex;
                        let cls =
                          'border-slate-200 bg-white hover:border-blue-300 text-slate-800';
                        if (selected !== undefined) {
                          if (isCorr)
                            cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                          else if (isSel)
                            cls = 'border-rose-400 bg-rose-50 text-rose-900';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                            }
                            className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-sm font-semibold bangla-text cursor-pointer ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {selected !== undefined && (
                      <p className="text-xs text-slate-600 bangla-text">
                        <strong>ব্যাখ্যা:</strong> {q.explanationBn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>

        {/* Right Helpful Sidebar: Key Vocabulary & Speed Practice Tips */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-blue-200 p-5 space-y-4 sticky top-24 shadow-sm">
            <div className="space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 bangla-text">
                আজকের গুরুত্বপূর্ণ শব্দসমূহ
              </h3>
              <p className="text-xs text-slate-500 bangla-text">
                নিচের যেকোনো শব্দে ক্লিক করলে প্যাসেজের নিচে অর্থ ও উচ্চারণ দেখতে পাবেন এবং শুনতে পারবেন।
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.keys(activePassage.wordGlossary).map((word) => {
                  const isActiveWord = clickedWordInfo?.word === word.toLowerCase();
                  return (
                    <button
                      key={word}
                      type="button"
                      onClick={() => handleWordClick(word)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                        isActiveWord
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-50 hover:bg-blue-100 text-blue-800'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 bangla-text">
                মুখের জড়তা কাটানোর ৩ ধাপ
              </h4>
              <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside bangla-text leading-relaxed">
                <li>প্রথমে ০.৭৫x গতিতে অডিও চালিয়ে শব্দগুলো চিনে নিন।</li>
                <li>অজানা শব্দে ক্লিক করে নিচে উচ্চারণ ও বাংলা অর্থ দেখুন।</li>
                <li>শেষে স্পিড টাইমার চালু করে ৪০০+ শব্দ একবারে জোরে পড়ুন।</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
 * 3. ENGLISH WRITING PRACTICE PAGE
 * =======================================================*/
interface WritingEvaluationResult {
  overallFeedbackBn: string;
  correctedVersion: string;
  upgradedVersion: string;
  strengthsBn: string[];
  improvementsBn: string[];
  usefulWords: { word: string; meaningBn: string }[];
}

export const WritingPracticePage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(WRITING_PROMPTS[1].id);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<WritingEvaluationResult | null>(null);

  const activeTask =
    WRITING_PROMPTS.find((w) => w.id === selectedId) || WRITING_PROMPTS[0];

  const handleEvaluate = async () => {
    if (!content.trim() || loading) return;
    setLoading(true);
    setError(null);
    setEvaluation(null);
    try {
      const res = await fetch('/api/writing-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          writingType: activeTask.type,
          prompt: activeTask.promptEn,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'মূল্যায়ন করা যায়নি।');
      setEvaluation(data);
    } catch (err: any) {
      setError(err?.message || 'নেটওয়ার্ক ত্রুটি হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1.5">
          <PenTool className="w-4 h-4" /> English Writing · ৭টি বিভাগ
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
          ইংরেজি রাইটিং প্র্যাকটিস ও AI সংশোধন
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 bangla-text">
          শব্দ, বাক্য, প্যারাগ্রাফ, গল্প, ইমেইল, আবেদনপত্র ও অনুবাদ লিখে সাথে সাথে বাংলায় AI ফিডব্যাক পান।
        </p>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-5 pb-1">
          {WRITING_PROMPTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setEvaluation(null);
                setError(null);
              }}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                item.id === activeTask.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              {item.type}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 p-6 space-y-4 shadow-sm">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 bangla-text">
            {activeTask.titleBn}
          </h2>
          <p className="text-sm text-slate-700 mt-1 bangla-text">{activeTask.instructionBn}</p>
          <p className="text-xs text-blue-700 font-semibold mt-1">{activeTask.promptEn}</p>
        </div>

        <textarea
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="এখানে আপনার ইংরেজি লেখা লিখুন..."
          className="w-full p-4 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-sm leading-relaxed"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setContent(activeTask.sampleStarterEn)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer bangla-text"
            >
              নমুনা শুরু যোগ করুন
            </button>
            <button
              type="button"
              onClick={() => {
                setContent('');
                setEvaluation(null);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer bangla-text"
            >
              মুছে ফেলুন
            </button>
          </div>

          <button
            type="button"
            onClick={handleEvaluate}
            disabled={loading || content.trim().length < 2}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span className="bangla-text">AI দিয়ে মূল্যায়ন করুন</span>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 bangla-text">
            {error}
          </div>
        )}
      </div>

      {evaluation && (
        <ScrollReveal>
          <div className="bg-white rounded-2xl border border-blue-200 p-6 space-y-5 shadow-sm">
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 space-y-1">
            <p className="text-xs font-bold text-blue-700 bangla-text">সার্বিক মূল্যায়ন</p>
            <p className="text-sm text-slate-800 bangla-text leading-relaxed">
              {evaluation.overallFeedbackBn}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-600 bangla-text">সংশোধিত সঠিক রূপ</p>
                <button
                  type="button"
                  onClick={() => playEnglishAudio(evaluation.correctedVersion, { rate: 0.9 })}
                  className="text-blue-600 p-1 cursor-pointer"
                  aria-label="Listen corrected version"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-900 whitespace-pre-line">{evaluation.correctedVersion}</p>
            </div>

            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-emerald-700 bangla-text">আরও মানসম্মত ও সাবলীল রূপ</p>
                <button
                  type="button"
                  onClick={() => playEnglishAudio(evaluation.upgradedVersion, { rate: 0.9 })}
                  className="text-emerald-700 p-1 cursor-pointer"
                  aria-label="Listen upgraded version"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-emerald-950 whitespace-pre-line">{evaluation.upgradedVersion}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
              <p className="text-xs font-bold text-emerald-700 bangla-text">ভালো দিকসমূহ</p>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1 bangla-text">
                {evaluation.strengthsBn.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
              <p className="text-xs font-bold text-blue-700 bangla-text">যেখানে উন্নতি করতে পারেন</p>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1 bangla-text">
                {evaluation.improvementsBn.map((imp, idx) => (
                  <li key={idx}>{imp}</li>
                ))}
              </ul>
            </div>
          </div>

          {evaluation.usefulWords.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-bold text-slate-600 mb-2 bangla-text">
                দরকারি নতুন শব্দ:
              </p>
              <div className="flex flex-wrap gap-2">
                {evaluation.usefulWords.map((uw, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-100 text-xs font-semibold text-blue-900"
                  >
                    <strong>{uw.word}</strong> — <span className="bangla-text">{uw.meaningBn}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
          </div>
        </ScrollReveal>
      )}
    </div>
  );
};
