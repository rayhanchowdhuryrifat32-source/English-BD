import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Volume2,
  Bookmark,
  CheckCircle2,
  ArrowRight,
  Languages,
  Mic,
  GraduationCap,
  BookOpen,
  MessageSquare,
  Plane,
  Bot,
  Headphones,
  BookOpenCheck,
  PenTool,
  HelpCircle,
  ChevronDown,
  BarChart3,
  Send,
  Compass,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AppRoute } from '../types';
import { COURSE_LEVELS, COURSE_LESSONS } from '../data/englishBdCourses';
import { VOCABULARY_MASTER_LIST } from '../data/vocabularyMasterData';
import { GRAMMAR_CENTER_TOPICS } from '../data/grammarCenterData';
import {
  DAILY_WORD_QUIZ_POOL,
  STUDENT_TESTIMONIALS,
  HOMEPAGE_FAQS,
} from '../data/skillsAndQuizData';
import { playEnglishAudio, stopEnglishAudio } from '../utils/speech';
import { BrandLogo } from './BrandLogo';
import heroBannerImg from '../assets/images/hero_english_bd_banner_1796359515801.jpg';
import abroadBannerImg from '../assets/images/banner_abroad_learning_1796359518176.jpg';

interface DailyActivityDay {
  dayLabel: string;
  lessons: number;
  words: number;
}

interface EnglishBdHomePageProps {
  onNavigate: (route: AppRoute) => void;
  completedLessonIds: string[];
  learnedWordIds: string[];
  streakDays: number;
  totalPoints: number;
  weeklyProgressSeries: DailyActivityDay[];
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
  onSubmitFeedback: (
    category: 'suggestion' | 'bug' | 'content' | 'other',
    message: string
  ) => Promise<void>;
  isSignedIn: boolean;
  onRequireSignIn: () => void;
}

const DAILY_SENTENCES = [
  {
    english: 'Could you please speak a little more slowly?',
    pronunciationBn: 'কুড ইউ প্লিজ স্পিক আ লিটল মোর স্লোলি?',
    bangla: 'আপনি কি দয়া করে আরেকটু ধীরে বলবেন?',
  },
  {
    english: 'I am practicing English every single day.',
    pronunciationBn: 'আই অ্যাম প্র্যাকটিসিং ইংলিশ এভরি সিঙ্গেল ডে।',
    bangla: 'আমি প্রতিটি দিন ইংরেজি অনুশীলন করছি।',
  },
  {
    english: 'Thank you very much for your kind help.',
    pronunciationBn: 'থ্যাংক ইউ ভেরি মাচ ফর ইওর কাইন্ড হেল্প।',
    bangla: 'আপনার সদয় সাহায্যের জন্য অনেক ধন্যবাদ।',
  },
  {
    english: 'Excuse me, could you tell me the way to the station?',
    pronunciationBn: 'এক্সকিউজ মি, কুড ইউ টেল মি দ্য ওয়ে টু দ্য স্টেশন?',
    bangla: 'মাফ করবেন, স্টেশনে যাওয়ার পথটা একটু বলে দেবেন?',
  },
  {
    english: 'I want to improve my English speaking confidence.',
    pronunciationBn: 'আই ওয়ান্ট টু ইমপ্রুভ মাই ইংলিশ স্পিকিং কনফিডেন্স।',
    bangla: 'আমি ইংরেজি বলার আত্মবিশ্বাস বাড়াতে চাই।',
  },
  {
    english: 'Consistent practice makes difficult things easy.',
    pronunciationBn: 'কনসিস্টেন্ট প্র্যাকটিস মেকস ডিফিকাল্ট থিংস ইজি।',
    bangla: 'নিয়মিত চর্চা কঠিন কাজকেও সহজ করে দেয়।',
  },
  {
    english: 'What time does the next bus arrive?',
    pronunciationBn: 'হোয়াট টাইম ডাজ দ্য নেক্সট বাস অ্যারাইভ?',
    bangla: 'পরবর্তী বাসটি কয়টার সময় আসবে?',
  },
  {
    english: 'Could you please write that word down for me?',
    pronunciationBn: 'কুড ইউ প্লিজ রাইট দ্যাট ওয়ার্ড ডাউন ফর মি?',
    bangla: 'দয়া করে শব্দটি কি আমার জন্য লিখে দেবেন?',
  },
  {
    english: 'Learning new words daily opens new opportunities.',
    pronunciationBn: 'লার্নিং নিউ ওয়ার্ডস ডেইলি ওপেনস নিউ অপরচুনিটিজ।',
    bangla: 'প্রতিদিন নতুন শব্দ শেখা নতুন সুযোগ খুলে দেয়।',
  },
  {
    english: 'I will prepare carefully for my upcoming interview.',
    pronunciationBn: 'আই উইল প্রিপেয়ার কেয়ারফুলি ফর মাই আপকামিং ইন্টারভিউ।',
    bangla: 'আসন্ন ইন্টারভিউয়ের জন্য আমি মনোযোগ দিয়ে প্রস্তুতি নেব।',
  },
];

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const EnglishBdHomePage: React.FC<EnglishBdHomePageProps> = ({
  onNavigate,
  completedLessonIds,
  learnedWordIds,
  streakDays,
  totalPoints,
  weeklyProgressSeries,
  onSaveBookmark,
  onSubmitFeedback,
  isSignedIn,
  onRequireSignIn,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [wordIdx, setWordIdx] = useState(() => new Date().getDate() % VOCABULARY_MASTER_LIST.length);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizAttemptedCount, setQuizAttemptedCount] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [feedbackCategory, setFeedbackCategory] = useState<
    'suggestion' | 'bug' | 'content' | 'other'
  >('suggestion');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [abroadImgFailed, setAbroadImgFailed] = useState(false);

  const safeWordIndex =
    ((wordIdx % VOCABULARY_MASTER_LIST.length) + VOCABULARY_MASTER_LIST.length) %
    VOCABULARY_MASTER_LIST.length;
  const dailyWord = VOCABULARY_MASTER_LIST[safeWordIndex];
  const dailySentence = DAILY_SENTENCES[sentenceIdx % DAILY_SENTENCES.length];
  const safeQuizIndex =
    ((quizIdx % DAILY_WORD_QUIZ_POOL.length) + DAILY_WORD_QUIZ_POOL.length) %
    DAILY_WORD_QUIZ_POOL.length;
  const dailyQuiz = DAILY_WORD_QUIZ_POOL[safeQuizIndex];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: { label: string; sub: string; route: AppRoute }[] = [];

    for (const l of COURSE_LESSONS) {
      if (l.titleBn.toLowerCase().includes(q) || l.titleEn.toLowerCase().includes(q)) {
        results.push({
          label: l.titleBn,
          sub: `কোর্স · লেভেল ${l.levelNumber}`,
          route: '/courses',
        });
      }
    }
    for (const w of VOCABULARY_MASTER_LIST) {
      if (w.word.toLowerCase().includes(q) || w.meaningBn.toLowerCase().includes(q)) {
        results.push({
          label: `${w.word} — ${w.meaningBn}`,
          sub: `ভোকাবুলারি · ${w.category}`,
          route: '/vocabulary',
        });
      }
    }
    for (const g of GRAMMAR_CENTER_TOPICS) {
      if (g.titleBn.toLowerCase().includes(q) || g.titleEn.toLowerCase().includes(q)) {
        results.push({
          label: g.titleBn,
          sub: 'গ্রামার লার্নিং সেন্টার',
          route: '/grammar',
        });
      }
    }
    return results.slice(0, 6);
  }, [searchQuery]);

  const categories: {
    route: AppRoute;
    titleBn: string;
    descBn: string;
    featured?: boolean;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      route: '/courses',
      titleBn: '৬-স্তরের পূর্ণাঙ্গ কোর্স',
      descBn: 'একদম শূন্য থেকে অ্যাডভান্সড পর্যন্ত ধাপে ধাপে বাংলায় সাজানো পাঠ',
      featured: true,
      icon: GraduationCap,
    },
    {
      route: '/pronunciation',
      titleBn: 'English Pronunciation',
      descBn: '০.৫x–১.৫x গতি, ব্রিটিশ ও আমেরিকান ভয়েস এবং বাংলা উচ্চারণ বিশ্লেষণ',
      featured: true,
      icon: Volume2,
    },
    {
      route: '/translator',
      titleBn: 'বাংলা ↔ ইংরেজি অনুবাদক',
      descBn: 'উচ্চারণ ও বাক্য গঠন ব্যাখ্যাসহ',
      icon: Languages,
    },
    {
      route: '/vocabulary',
      titleBn: 'ভোকাবুলারি মাস্টার',
      descBn: '১২টি ক্যাটাগরি, সার্চ ও কুইজ',
      icon: BookOpen,
    },
    {
      route: '/spoken',
      titleBn: 'স্পোকেন কনভারসেশন',
      descBn: 'বাস্তব ডায়ালগ ও রোল-প্লে',
      icon: MessageSquare,
    },
    {
      route: '/abroad',
      titleBn: 'English Abroad ও সাইপ্রাস',
      descBn: 'বিমানবন্দর, ইমিগ্রেশন ও বিদেশযাত্রা',
      icon: Plane,
    },
    {
      route: '/ai-teacher',
      titleBn: 'AI ইংরেজি শিক্ষক',
      descBn: 'বাংলায় প্রশ্ন ও ভুল সংশোধন',
      icon: Bot,
    },
    {
      route: '/speaking',
      titleBn: 'AI স্পিকিং প্র্যাকটিস',
      descBn: 'মাইক্রোফোন স্পিচ-টু-টেক্সট',
      icon: Mic,
    },
    {
      route: '/listening',
      titleBn: 'লিসেনিং প্র্যাকটিস',
      descBn: 'শো/হাইড ট্রান্সক্রিপ্ট ও MCQ',
      icon: Headphones,
    },
    {
      route: '/reading',
      titleBn: 'ইংরেজি রিডিং',
      descBn: 'ক্লিকেবল বাংলা অর্থসহ গল্প',
      icon: BookOpenCheck,
    },
    {
      route: '/writing',
      titleBn: 'ইংরেজি রাইটিং',
      descBn: 'প্যারাগ্রাফ, ইমেইল ও AI ফিডব্যাক',
      icon: PenTool,
    },
    {
      route: '/grammar',
      titleBn: 'শূন্য থেকে বেসিক, গ্রামার ও উৎসাহ',
      descBn: 'অক্ষর পড়া, বাক্য বানানো, ১৮টি গ্রামার ও নিজেকে প্রশংসার আইডিয়া',
      icon: HelpCircle,
    },
  ];

  useEffect(() => {
    return () => {
      stopEnglishAudio();
    };
  }, []);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onRequireSignIn();
      return;
    }
    if (feedbackMessage.trim().length < 3) return;
    try {
      await onSubmitFeedback(feedbackCategory, feedbackMessage);
      setFeedbackMessage('');
      setFeedbackSent(true);
      setTimeout(() => setFeedbackSent(false), 3500);
    } catch {
      // handled via global toast in App
    }
  };

  return (
    <div className="space-y-16 pb-20 md:pb-12">
      {/* 1. Editorial Visual Hero Banner */}
      <section className="pt-6 sm:pt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: SMOOTH_EASE }}
          className="relative rounded-3xl overflow-hidden border border-blue-200/80 bg-slate-900 shadow-[0_24px_60px_-20px_rgba(37,99,235,0.28)]"
        >
          {/* Full-bleed Hero Visual Asset with Zero-Broken-Image CSS Fallback */}
          <div className="relative min-h-[440px] lg:min-h-[500px] flex items-center">
            {!heroImgFailed ? (
              <img
                src={heroBannerImg}
                alt="English BD modern sunlight learning desk with notebook, laptop, and studio headphones"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700" />
            )}

            {/* Measured contrast scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-blue-950/82 to-blue-950/40"
            />

            {/* Foreground Split Grid */}
            <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5 text-white">
                <p className="text-xs sm:text-sm font-semibold text-sky-200 tracking-wide bangla-text">
                  English BD · বাংলায় শিখুন, ইংরেজিতে কথা বলুন
                </p>

                <h1 className="text-[clamp(2rem,4vw,3.45rem)] font-extrabold leading-[1.15] tracking-tight text-white bangla-text">
                  ইংরেজি শিখুন একদম শূন্য থেকে!
                </h1>

                <p className="text-base sm:text-lg text-slate-200 max-w-xl bangla-text leading-relaxed">
                  প্রতিদিন অল্প অল্প শিখুন, আত্মবিশ্বাসের সঙ্গে ইংরেজিতে কথা বলুন। সহজ বাংলা ব্যাখ্যা, অডিও উচ্চারণ এবং আনলিমিটেড অনুশীলন সহ সম্পূর্ণ ফ্রি প্ল্যাটফর্ম।
                </p>

                {/* Primary + Secondary CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('/courses')}
                    className="min-h-[46px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 bangla-text shadow-md"
                  >
                    <span>শেখা শুরু করুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('/translator')}
                    className="min-h-[46px] px-5 py-3 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Languages className="w-4 h-4 text-blue-600" />
                    <span>English Translator</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('/speaking')}
                    className="min-h-[46px] px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/25 text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Mic className="w-4 h-4 text-sky-300" />
                    <span>Speaking Practice</span>
                  </motion.button>
                </div>

                {/* Integrated Search Bar */}
                <div className="relative max-w-xl pt-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-[19px] pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="শব্দ, গ্রামার বা কোর্স খুঁজুন (যেমন: Tense, Opportunity, Airport)..."
                    aria-label="Search English BD content"
                    className="w-full pl-10 pr-4 py-3 text-sm bg-white/95 focus:bg-white border border-white/40 focus:border-blue-400 rounded-xl outline-none bangla-text text-slate-900 shadow-sm"
                  />
                  <AnimatePresence>
                    {searchResults.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-30 space-y-1"
                      >
                        {searchResults.map((res, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              onNavigate(res.route);
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="text-sm font-bold text-slate-800 bangla-text truncate">
                              {res.label}
                            </span>
                            <span className="text-xs text-blue-600 bangla-text shrink-0">
                              {res.sub}
                            </span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right Floating Vocabulary & Sentence Spotlight Card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: SMOOTH_EASE }}
                className="lg:col-span-5"
              >
                <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-white/60 p-6 shadow-xl space-y-4 text-slate-900">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-blue-600 bangla-text">
                      আজকের শব্দ ({safeWordIndex + 1}/{VOCABULARY_MASTER_LIST.length})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setWordIdx((i) => i - 1)}
                        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-semibold cursor-pointer bangla-text"
                      >
                        ← আগের
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setWordIdx(Math.floor(Math.random() * VOCABULARY_MASTER_LIST.length))
                        }
                        className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold cursor-pointer bangla-text"
                      >
                        এলোমেলো
                      </button>
                      <button
                        type="button"
                        onClick={() => setWordIdx((i) => i + 1)}
                        className="px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer bangla-text"
                      >
                        পরের শব্দ →
                      </button>
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={dailyWord.word}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-2xl font-extrabold text-slate-900">
                              {dailyWord.word}
                            </h2>
                            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                              {dailyWord.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                            {dailyWord.ipa} ·{' '}
                            <span className="bangla-text text-blue-700 font-semibold">
                              উচ্চারণ: {dailyWord.pronunciationBn}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.92 }}
                            onClick={() => playEnglishAudio(dailyWord.word)}
                            aria-label={`Play pronunciation for ${dailyWord.word}`}
                            className="min-h-[40px] min-w-[40px] rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.92 }}
                            onClick={() =>
                              onSaveBookmark({
                                itemType: 'word',
                                titleEn: dailyWord.word,
                                meaningBn: dailyWord.meaningBn,
                                pronunciationBn: dailyWord.pronunciationBn,
                              })
                            }
                            aria-label="Save word to bookmarks"
                            className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 flex items-center justify-center cursor-pointer"
                          >
                            <Bookmark className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-800 bangla-text">
                        অর্থ: {dailyWord.meaningBn} ({dailyWord.partOfSpeech})
                      </p>
                      <div className="bg-blue-50/60 rounded-xl p-2.5 border border-blue-100/80 space-y-0.5">
                        <p className="text-xs font-semibold text-slate-800">
                          “{dailyWord.exampleEn}”
                        </p>
                        <p className="text-[11px] text-slate-600 bangla-text">
                          {dailyWord.exampleBn}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="pt-3.5 border-t border-slate-200/80 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-500 bangla-text">
                        আজকের অনুশীলন বাক্য ({(sentenceIdx % DAILY_SENTENCES.length) + 1}/{DAILY_SENTENCES.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate('/vocabulary')}
                        className="text-xs font-bold text-blue-600 hover:underline cursor-pointer bangla-text"
                      >
                        সব {VOCABULARY_MASTER_LIST.length}টি শব্দ →
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {dailySentence.english}
                    </p>
                    <p className="text-xs text-blue-700 bangla-text">
                      উচ্চারণ: {dailySentence.pronunciationBn}
                    </p>
                    <p className="text-xs text-slate-600 bangla-text">
                      অর্থ: {dailySentence.bangla}
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          playEnglishAudio(dailySentence.english, { rate: 0.75 })
                        }
                        className="text-xs font-bold text-blue-700 hover:underline cursor-pointer bangla-text"
                      >
                        ধীরে শুনুন (0.75x)
                      </button>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={() => setSentenceIdx((i) => i + 1)}
                        className="text-xs font-semibold text-slate-500 hover:text-blue-600 cursor-pointer bangla-text"
                      >
                        পরের বাক্য
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Full-Width 4-Column Curriculum Summary Strip Below Hero Split */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16, ease: SMOOTH_EASE }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            {
              value: '৬টি লেভেল',
              label: 'বর্ণমালা থেকে IELTS পর্যন্ত সম্পূর্ণ ফ্রি',
              route: '/courses' as AppRoute,
            },
            {
              value: '০.৫x – ১.৫x',
              label: 'ধীরে ও দ্রুত উচ্চারণ নিয়ন্ত্রণ স্টুডিও',
              route: '/pronunciation' as AppRoute,
            },
            {
              value: '১২টি বিভাগ',
              label: 'ভোকাবুলারি ও বাস্তব কথোপকথন',
              route: '/vocabulary' as AppRoute,
            },
            {
              value: 'বাংলা AI কোচ',
              label: 'তাৎক্ষণিক প্রশ্ন, সংশোধন ও অনুবাদ',
              route: '/ai-teacher' as AppRoute,
            },
          ].map((stat, idx) => (
            <motion.button
              key={stat.value}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.35, delay: idx * 0.05, ease: SMOOTH_EASE }}
              whileHover={{ y: -2 }}
              onClick={() => onNavigate(stat.route)}
              className="text-left bg-white hover:bg-blue-50/50 rounded-2xl border border-slate-200/90 hover:border-blue-300 p-4 sm:p-5 transition-colors duration-200 cursor-pointer"
            >
              <p className="text-lg sm:text-xl font-extrabold text-blue-700 font-mono-tabular bangla-text">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 bangla-text">
                {stat.label}
              </p>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* 2. Daily Quiz + Learning Progress */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Daily Quick Quiz Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between gap-4 shadow-xs">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-blue-600 bangla-text">
                  আজকের কুইজ · {safeQuizIndex + 1}/{DAILY_WORD_QUIZ_POOL.length}
                </span>
                {quizAttemptedCount > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold font-mono-tabular">
                    সঠিক: {quizCorrectCount}/{quizAttemptedCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/quizzes')}
                className="font-bold text-blue-600 hover:underline cursor-pointer bangla-text whitespace-nowrap shrink-0"
              >
                সব কুইজ ও পরীক্ষা →
              </button>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 bangla-text">
              {dailyQuiz.questionBn}
            </h3>
            <div className="space-y-2">
              {dailyQuiz.options.map((opt, idx) => {
                const picked = selectedQuizOption === idx;
                const isCorrect = idx === dailyQuiz.correctIndex;
                return (
                  <motion.button
                    key={`${dailyQuiz.id}-${opt}`}
                    type="button"
                    whileTap={{ scale: 0.99 }}
                    disabled={selectedQuizOption !== null}
                    onClick={() => {
                      setSelectedQuizOption(idx);
                      setQuizAttemptedCount((c) => c + 1);
                      if (idx === dailyQuiz.correctIndex) {
                        setQuizCorrectCount((c) => c + 1);
                      }
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      selectedQuizOption === null
                        ? 'border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-slate-800'
                        : isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold'
                          : picked
                            ? 'border-rose-400 bg-rose-50 text-rose-900'
                            : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    <span>{opt}</span>
                    {selectedQuizOption !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </motion.button>
                );
              })}
            </div>
            <AnimatePresence>
              {selectedQuizOption !== null && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-slate-700 bg-blue-50/70 border border-blue-100 rounded-xl p-3 bangla-text"
                >
                  ব্যাখ্যা: {dailyQuiz.explanationBn}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setQuizIdx((i) => i - 1);
                  setSelectedQuizOption(null);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-bold cursor-pointer bangla-text"
              >
                ← আগের
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx(Math.floor(Math.random() * DAILY_WORD_QUIZ_POOL.length));
                  setSelectedQuizOption(null);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold cursor-pointer bangla-text"
              >
                এলোমেলো
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setQuizIdx((i) => i + 1);
                setSelectedQuizOption(null);
              }}
              className="min-h-[36px] px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer bangla-text"
            >
              পরবর্তী প্রশ্ন →
            </button>
          </div>
        </div>

        {/* Learning Progress Chart Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 bangla-text">
                <BarChart3 className="w-4 h-4" />
                <span>আপনার শেখার অগ্রগতি</span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 bangla-text mt-0.5">
                সাপ্তাহিক অনুশীলন ও প্রগ্রেস
              </h3>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 font-mono-tabular">
              <span>
                পাঠ: <strong className="text-slate-900">{completedLessonIds.length}</strong>
              </span>
              <span>
                শব্দ: <strong className="text-blue-700">{learnedWordIds.length}</strong>
              </span>
              <span>
                স্ট্রিক: <strong className="text-sky-700">{streakDays} দিন</strong>
              </span>
              <span>
                পয়েন্ট: <strong className="text-slate-900">{totalPoints}</strong>
              </span>
            </div>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyProgressSeries}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="dayLabel" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="words" name="শেখা শব্দ" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="lessons" name="সম্পন্ন পাঠ" fill="#38BDF8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.section>

      {/* 3. Learning Categories Asymmetric Bento Grid */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-blue-600 bangla-text">সকল মডিউল</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 bangla-text">
              কী শিখতে চান? বিভাগ বেছে নিন
            </h2>
          </div>
          <p className="text-sm text-slate-600 bangla-text">
            প্রতিটি বিভাগ শুরু থেকেই ফ্রি ও আনলিমিটেড অনুশীলনের জন্য উন্মুক্ত
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <motion.button
                key={cat.route}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.36,
                  delay: Math.min(idx * 0.035, 0.24),
                  ease: SMOOTH_EASE,
                }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onNavigate(cat.route)}
                className={`group text-left rounded-2xl border p-4 sm:p-5 transition-colors duration-200 cursor-pointer flex items-start gap-3.5 ${
                  cat.featured
                    ? 'sm:col-span-2 bg-gradient-to-br from-blue-50/75 to-white border-blue-200 hover:border-blue-400'
                    : 'bg-white hover:bg-blue-50/35 border-slate-200 hover:border-blue-400'
                }`}
              >
                <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-200">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 bangla-text leading-snug">
                    {cat.titleBn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-1">
                    {cat.descBn}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.section>

      {/* 4. Scenic Spotlight Banner: English Abroad & Cyprus Practice */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="relative rounded-3xl overflow-hidden border border-slate-200 min-h-[260px] flex items-center">
          {!abroadImgFailed ? (
            <img
              src={abroadBannerImg}
              alt="Mediterranean coastal university campus in Cyprus for English Abroad practice"
              referrerPolicy="no-referrer"
              onError={() => setAbroadImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900 to-sky-700" />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-blue-950/75 to-slate-950/35"
          />

          <div className="relative z-10 p-6 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 w-full text-white">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold text-sky-300 inline-flex items-center gap-1.5 bangla-text">
                <Compass className="w-4 h-4" /> বিদেশে পড়াশোনা, চাকরি ও সাইপ্রাস প্রস্তুতি
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold bangla-text">
                বিমানবন্দর থেকে সাইপ্রাস — বাস্তব ইংরেজি কথোপকথন
              </h2>
              <p className="text-sm sm:text-base text-slate-200 bangla-text">
                বিদেশযাত্রার ১০টি জরুরি পরিস্থিতি—ইমিগ্রেশন, হোটেল, বিশ্ববিদ্যালয় ও দৈনন্দিন সংলাপ অডিও এবং রোল-প্লে সহ প্র্যাকটিস করুন।
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('/abroad')}
              className="min-h-[46px] px-6 py-3 rounded-xl bg-white hover:bg-blue-50 text-blue-900 font-bold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-md bangla-text"
            >
              <span>English Abroad শুরু করুন</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* 5. Popular Courses (6 Structured Levels) */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-blue-600 bangla-text">
              ৬-স্তরের ধারাবাহিক কারিকুলাম
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 bangla-text">
              জনপ্রিয় ইংরেজি কোর্সসমূহ
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/courses')}
            className="text-sm font-bold text-blue-600 hover:underline cursor-pointer whitespace-nowrap shrink-0 bangla-text"
          >
            সব লেভেল দেখুন →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COURSE_LEVELS.map((lvl, idx) => {
            const levelLessons = COURSE_LESSONS.filter(
              (l) => l.levelNumber === lvl.levelNumber
            );
            const doneCount = levelLessons.filter((l) =>
              completedLessonIds.includes(l.id)
            ).length;
            return (
              <motion.div
                key={lvl.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{
                  duration: 0.38,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: SMOOTH_EASE,
                }}
                whileHover={{ y: -2 }}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-mono-tabular">
                    <span className="font-bold text-blue-600">Level {lvl.levelNumber}</span>
                    <span>
                      {doneCount}/{levelLessons.length} সম্পন্ন · ফ্রি
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 bangla-text">
                    {lvl.titleBn}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">{lvl.titleEn}</p>
                  <p className="text-xs text-slate-600 bangla-text leading-relaxed">
                    {lvl.descriptionBn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('/courses')}
                  className="w-full min-h-[42px] py-2 px-4 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white text-xs font-bold transition-colors cursor-pointer bangla-text"
                >
                  লেভেল {lvl.levelNumber} শুরু করুন
                </button>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* 6. Student Testimonials */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div>
          <p className="text-xs font-bold text-blue-600 bangla-text">শিক্ষার্থীদের অভিজ্ঞতা</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 bangla-text">
            যারা ইংরেজির জড়তা কাটিয়েছেন
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STUDENT_TESTIMONIALS.map((t, idx) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.38, delay: idx * 0.06, ease: SMOOTH_EASE }}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between gap-4"
            >
              <p className="text-sm text-slate-700 bangla-text leading-relaxed">
                “{t.quoteBn}”
              </p>
              <div className="pt-3 border-t border-slate-100 space-y-0.5">
                <p className="text-sm font-bold text-slate-900 bangla-text">{t.name}</p>
                <p className="text-xs text-slate-500 bangla-text">{t.role}</p>
                <p className="text-xs font-semibold text-blue-600 bangla-text">
                  {t.outcomeBn}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* 7. FAQ & Learner Feedback */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900 bangla-text">
            সচরাচর জিজ্ঞাসা (FAQ)
          </h2>
          <div className="space-y-2.5">
            {HOMEPAGE_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.32, delay: idx * 0.04, ease: SMOOTH_EASE }}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="text-sm font-bold text-slate-900 bangla-text">
                      {faq.qBn}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="px-5 pb-4 text-sm text-slate-600 bangla-text leading-relaxed border-t border-slate-100 pt-3"
                      >
                        {faq.aBn}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Direct Feedback Box */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 bangla-text">
              আপনার মতামত বা পরামর্শ জানান
            </h3>
            <p className="text-xs text-slate-600 bangla-text mt-1">
              কোন নতুন টপিক বা ফিচার চান তা আমাদের লিখুন — অ্যাডমিন প্যানেলে সরাসরি পৌঁছে যাবে।
            </p>
          </div>
          <form onSubmit={handleFeedbackSubmit} className="space-y-3">
            <select
              value={feedbackCategory}
              onChange={(e) => setFeedbackCategory(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm bangla-text"
            >
              <option value="suggestion">নতুন পরামর্শ</option>
              <option value="content">কনটেন্ট অনুরোধ</option>
              <option value="bug">সমস্যা রিপোর্ট</option>
              <option value="other">অন্যান্য</option>
            </select>
            <textarea
              rows={3}
              value={feedbackMessage}
              onChange={(e) => setFeedbackMessage(e.target.value)}
              placeholder="আপনার মতামত বাংলায় বা ইংরেজিতে লিখুন..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 outline-none text-sm bangla-text"
            />
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer bangla-text"
            >
              <Send className="w-4 h-4" />
              <span>{isSignedIn ? 'মতামত পাঠান' : 'লগইন করে মতামত পাঠান'}</span>
            </motion.button>
            {feedbackSent && (
              <p className="text-xs font-bold text-emerald-700 bangla-text">
                ধন্যবাদ! আপনার মতামত সফলভাবে পাঠানো হয়েছে।
              </p>
            )}
          </form>
        </div>
      </motion.section>

      {/* 8. Clean Footer */}
      <footer className="border-t border-slate-200 bg-white pt-10 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <BrandLogo size={28} />
              <span>
                English <span className="text-blue-600">BD</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 bangla-text">
              বাংলায় শিখুন, ইংরেজিতে কথা বলুন। বাংলাদেশি শিক্ষার্থীদের জন্য সহজ, আধুনিক ও সম্পূর্ণ ফ্রি ইংরেজি শেখার প্ল্যাটফর্ম।
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900 bangla-text">প্রধান বিভাগ</p>
            <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-600 bangla-text">
              <button type="button" onClick={() => onNavigate('/courses')} className="text-left hover:text-blue-600 cursor-pointer">৬-স্তরের কোর্স</button>
              <button type="button" onClick={() => onNavigate('/pronunciation')} className="text-left hover:text-blue-600 cursor-pointer">প্রোনাউন্সিয়েশন</button>
              <button type="button" onClick={() => onNavigate('/translator')} className="text-left hover:text-blue-600 cursor-pointer">ট্রান্সলেটর</button>
              <button type="button" onClick={() => onNavigate('/vocabulary')} className="text-left hover:text-blue-600 cursor-pointer">ভোকাবুলারি</button>
              <button type="button" onClick={() => onNavigate('/spoken')} className="text-left hover:text-blue-600 cursor-pointer">স্পোকেন ইংলিশ</button>
              <button type="button" onClick={() => onNavigate('/abroad')} className="text-left hover:text-blue-600 cursor-pointer">English Abroad</button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-900 bangla-text">AI ও দক্ষতা উন্নয়ন</p>
            <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-600 bangla-text">
              <button type="button" onClick={() => onNavigate('/ai-teacher')} className="text-left hover:text-blue-600 cursor-pointer">AI শিক্ষক</button>
              <button type="button" onClick={() => onNavigate('/speaking')} className="text-left hover:text-blue-600 cursor-pointer">AI স্পিকিং</button>
              <button type="button" onClick={() => onNavigate('/listening')} className="text-left hover:text-blue-600 cursor-pointer">লিসেনিং</button>
              <button type="button" onClick={() => onNavigate('/reading')} className="text-left hover:text-blue-600 cursor-pointer">রিডিং</button>
              <button type="button" onClick={() => onNavigate('/writing')} className="text-left hover:text-blue-600 cursor-pointer">রাইটিং</button>
              <button type="button" onClick={() => onNavigate('/grammar')} className="text-left hover:text-blue-600 cursor-pointer">গ্রামার ও কুইজ</button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} English BD · বাংলায় শিখুন, ইংরেজিতে কথা বলুন।</span>
          <a href="/sitemap.xml" className="hover:text-blue-600">Sitemap</a>
        </div>
      </footer>
    </div>
  );
};
