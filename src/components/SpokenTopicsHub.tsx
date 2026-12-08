import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  X,
  CheckCircle2,
  Circle,
  BookOpen,
  Mic,
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Award,
  Lightbulb,
  Layers,
  MessageSquare,
  ListChecks,
  ArrowRight,
} from 'lucide-react';
import { SpokenTopic, SpokenTopicCategory, DailyBankSentence } from '../types';
import { SPOKEN_TOPIC_CATEGORIES, SPOKEN_TOPICS } from '../data/spokenTopicsData';
import { FIFTY_ESSENTIAL_SENTENCES, TWO_HUNDRED_DAILY_SENTENCES } from '../data/daily200Data';
import { AudioPlayerButton } from './AudioPlayerButton';

const COMPLETED_TOPICS_KEY = 'boloenglish_spoken_topics_completed';

interface SpokenTopicsHubProps {
  onSaveSentence: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
  onPracticeSentenceWithMic: (sentence: string) => void;
  onAskAiTutor?: (question: string) => void;
}

export const SpokenTopicsHub: React.FC<SpokenTopicsHubProps> = ({
  onSaveSentence,
  onPracticeSentenceWithMic,
  onAskAiTutor,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'সবগুলো টপিক / All' | SpokenTopicCategory>(
    'সবগুলো টপিক / All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_TOPICS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (e) {
      console.warn('Failed to load completed spoken topics:', e);
    }
    return [];
  });

  // Internal 50/200 sentence bank explorer states
  const [bankSearch, setBankSearch] = useState('');
  const [bankSubCategory, setBankSubCategory] = useState('সবগুলো');
  const [bankVisibleCount, setBankVisibleCount] = useState(25);

  const modalScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_TOPICS_KEY, JSON.stringify(completedIds));
    } catch (e) {
      console.warn('Failed to persist completed spoken topics:', e);
    }
  }, [completedIds]);

  const activeTopicIndex = useMemo(
    () => SPOKEN_TOPICS.findIndex((t) => t.id === activeTopicId),
    [activeTopicId]
  );

  const activeTopic: SpokenTopic | null =
    activeTopicIndex >= 0 ? SPOKEN_TOPICS[activeTopicIndex] : null;

  // Reset bank filters & scroll modal to top when switching topics
  useEffect(() => {
    setBankSearch('');
    setBankSubCategory('সবগুলো');
    setBankVisibleCount(25);
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
    }
  }, [activeTopicId]);

  // ESC key closes active lesson modal
  useEffect(() => {
    if (!activeTopicId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTopicId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTopicId]);

  const toggleTopicCompleted = (topicId: string) => {
    setCompletedIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'সবগুলো টপিক / All': SPOKEN_TOPICS.length,
    };
    for (const topic of SPOKEN_TOPICS) {
      counts[topic.category] = (counts[topic.category] || 0) + 1;
    }
    return counts;
  }, []);

  // Filter topics by category & search query
  const filteredTopics = useMemo(() => {
    return SPOKEN_TOPICS.filter((topic) => {
      const matchesCategory =
        selectedCategory === 'সবগুলো টপিক / All' || topic.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const basicMatch =
        topic.titleEn.toLowerCase().includes(normalizedQuery) ||
        topic.titleBn.toLowerCase().includes(normalizedQuery) ||
        topic.summaryBn.toLowerCase().includes(normalizedQuery) ||
        topic.category.toLowerCase().includes(normalizedQuery) ||
        String(topic.topicNumber) === normalizedQuery;

      if (basicMatch) return true;

      const vocabMatch = topic.keyVocabulary.some(
        (v) =>
          v.phrase.toLowerCase().includes(normalizedQuery) ||
          v.meaningBn.toLowerCase().includes(normalizedQuery)
      );
      if (vocabMatch) return true;

      const dialogueMatch = topic.dialoguesOrExamples.some(
        (d) =>
          d.english.toLowerCase().includes(normalizedQuery) ||
          d.bangla.toLowerCase().includes(normalizedQuery)
      );
      if (dialogueMatch) return true;

      if (topic.sentenceBankRef === 'fifty') {
        return FIFTY_ESSENTIAL_SENTENCES.some(
          (s) =>
            s.english.toLowerCase().includes(normalizedQuery) ||
            s.bangla.toLowerCase().includes(normalizedQuery)
        );
      }

      if (topic.sentenceBankRef === 'two-hundred') {
        return TWO_HUNDRED_DAILY_SENTENCES.some(
          (s) =>
            s.english.toLowerCase().includes(normalizedQuery) ||
            s.bangla.toLowerCase().includes(normalizedQuery)
        );
      }

      return false;
    });
  }, [selectedCategory, normalizedQuery]);

  // Direct phrase matches when user types >= 2 characters in search bar
  const directPhraseMatches = useMemo(() => {
    if (normalizedQuery.length < 2) return [];
    const results: {
      id: string;
      english: string;
      bangla: string;
      pronunciationBn: string;
      sourceLabel: string;
      topicId: string;
    }[] = [];

    for (const s of FIFTY_ESSENTIAL_SENTENCES) {
      if (
        s.english.toLowerCase().includes(normalizedQuery) ||
        s.bangla.toLowerCase().includes(normalizedQuery)
      ) {
        results.push({
          id: `match-${s.id}`,
          english: s.english,
          bangla: s.bangla,
          pronunciationBn: s.pronunciationBn,
          sourceLabel: '৫০টি প্রয়োজনীয় বাক্য (টপিক ৪)',
          topicId: 'topic-04-50-essential-sentences',
        });
        if (results.length >= 8) return results;
      }
    }

    for (const s of TWO_HUNDRED_DAILY_SENTENCES) {
      if (
        s.english.toLowerCase().includes(normalizedQuery) ||
        s.bangla.toLowerCase().includes(normalizedQuery)
      ) {
        results.push({
          id: `match-${s.id}`,
          english: s.english,
          bangla: s.bangla,
          pronunciationBn: s.pronunciationBn,
          sourceLabel: '২০০টি ডেইলি বাক্য (টপিক ১৩)',
          topicId: 'topic-13-200-daily-sentences',
        });
        if (results.length >= 8) return results;
      }
    }

    for (const topic of SPOKEN_TOPICS) {
      for (let i = 0; i < topic.dialoguesOrExamples.length; i++) {
        const d = topic.dialoguesOrExamples[i];
        if (
          d.english.toLowerCase().includes(normalizedQuery) ||
          d.bangla.toLowerCase().includes(normalizedQuery)
        ) {
          results.push({
            id: `match-${topic.id}-${i}`,
            english: d.english,
            bangla: d.bangla,
            pronunciationBn: d.pronunciationBn,
            sourceLabel: `টপিক ${topic.topicNumber}: ${topic.titleBn}`,
            topicId: topic.id,
          });
          if (results.length >= 8) return results;
        }
      }
    }

    return results;
  }, [normalizedQuery]);

  // Active topic sentence bank data (for Topic #4 or Topic #13)
  const activeBankSentences: DailyBankSentence[] = useMemo(() => {
    if (!activeTopic?.sentenceBankRef) return [];
    return activeTopic.sentenceBankRef === 'fifty'
      ? FIFTY_ESSENTIAL_SENTENCES
      : TWO_HUNDRED_DAILY_SENTENCES;
  }, [activeTopic]);

  const activeBankSubCategories = useMemo(() => {
    if (activeBankSentences.length === 0) return [];
    const unique = Array.from(new Set(activeBankSentences.map((s) => s.subCategoryBn)));
    return ['সবগুলো', ...unique];
  }, [activeBankSentences]);

  const filteredBankSentences = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    return activeBankSentences.filter((s) => {
      const subMatch = bankSubCategory === 'সবগুলো' || s.subCategoryBn === bankSubCategory;
      if (!subMatch) return false;
      if (!q) return true;
      return (
        s.english.toLowerCase().includes(q) ||
        s.bangla.toLowerCase().includes(q) ||
        s.pronunciationBn.toLowerCase().includes(q)
      );
    });
  }, [activeBankSentences, bankSearch, bankSubCategory]);

  const completedCount = completedIds.length;
  const totalTopics = SPOKEN_TOPICS.length;
  const progressPercentage = Math.round((completedCount / totalTopics) * 100);

  const prevTopic = activeTopicIndex > 0 ? SPOKEN_TOPICS[activeTopicIndex - 1] : null;
  const nextTopic =
    activeTopicIndex >= 0 && activeTopicIndex < SPOKEN_TOPICS.length - 1
      ? SPOKEN_TOPICS[activeTopicIndex + 1]
      : null;

  return (
    <section
      id="spoken-topics"
      aria-label="২৪টি স্পোকেন ইংলিশ ও ডেইলি কনভারসেশন টপিক"
      className="py-12 sm:py-16 bg-gradient-to-b from-white via-[#F6F8FC] to-white border-y border-indigo-100/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Section Header + Completion Progress Card */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-3 py-1 rounded-full">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>স্পোকেন ইংলিশ ও IELTS মাস্টার কারিকুলাম</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight bangla-text">
              ২৪টি জরুরি স্পোকেন ইংলিশ ও ডেইলি কনভারসেশন টপিক
            </h2>
            <p className="text-sm sm:text-base text-slate-600 bangla-text leading-relaxed">
              সময় বলা, নিজের পরিচয়, দরদাম, মা-বাবার সাথে কথা, ফার্মেসি থেকে শুরু করে ২৫০টি ডেইলি ইউজ বাক্য—প্রতিটি টপিকে উচ্চারণ, অডিও ও IELTS টিপস।
            </p>
          </div>

          {/* Progress Tracker Summary */}
          <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-xs p-4 sm:min-w-[290px] space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-700 bangla-text">
                আপনার শেখার অগ্রগতি
              </span>
              <span className="text-xs font-extrabold text-indigo-700 tabular-nums">
                {completedCount}/{totalTopics} টপিক ({progressPercentage}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-indigo-50 rounded-full overflow-hidden border border-indigo-100">
              <motion.div
                initial={false}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500"
              />
            </div>
            <p className="text-[11px] text-slate-500 bangla-text">
              {completedCount === totalTopics
                ? 'অসাধারণ! আপনি ২৪টি টপিকই সম্পন্ন করেছেন!'
                : 'যেকোনো টপিক শিখে "সম্পন্ন" চিহ্নিত করে ট্র্যাক রাখুন।'}
            </p>
          </div>
        </div>

        {/* Search Bar + Category Filter Tabs */}
        <div className="bg-white rounded-2xl border border-indigo-100 shadow-xs p-3.5 sm:p-4 space-y-3.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="টপিক বা বাক্য খুঁজুন (যেমন: Time, Bargain, Pharmacy, দরদাম, সময়, মা)..."
              aria-label="Search spoken English topics or phrases"
              className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50/80 hover:bg-white focus:bg-white border border-indigo-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl outline-none transition-all bangla-text text-slate-900 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Horizontal scrollable category filter tabs */}
          <div
            role="tablist"
            aria-label="Topic categories"
            className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
          >
            {SPOKEN_TOPIC_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              const count = categoryCounts[category] || 0;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer border flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-200'
                  }`}
                >
                  <span className="bangla-text">{category}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Phrase Search Matches Strip (when typing >= 2 chars) */}
        {directPhraseMatches.length > 0 && (
          <div className="bg-indigo-50/70 rounded-2xl border border-indigo-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-indigo-900 bangla-text">
                “{searchQuery.trim()}” এর সাথে মিলে যাওয়া কিছু বাক্য:
              </p>
              <span className="text-[11px] font-semibold text-indigo-700 tabular-nums">
                {directPhraseMatches.length}টি ফলাফল
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {directPhraseMatches.map((m) => (
                <div
                  key={m.id}
                  className="bg-white rounded-xl border border-indigo-100 p-3 flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">{m.english}</p>
                      <AudioPlayerButton text={m.english} size="sm" />
                    </div>
                    <p className="text-xs text-slate-700 bangla-text">{m.bangla}</p>
                    <p className="text-[11px] text-indigo-700 bangla-text">
                      উচ্চারণ: {m.pronunciationBn}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setActiveTopicId(m.topicId)}
                      className="text-[11px] font-semibold text-indigo-700 hover:underline bangla-text truncate cursor-pointer"
                    >
                      {m.sourceLabel} →
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPracticeSentenceWithMic(m.english)}
                        title="Practice with mic"
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      >
                        <Mic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveSentence({
                            english: m.english,
                            bangla: m.bangla,
                            phoneticBangla: m.pronunciationBn,
                          })
                        }
                        title="Save to notebook"
                        className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-indigo-100 hover:text-indigo-800 cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 24 Topic Cards Grid */}
        {filteredTopics.length === 0 ? (
          <div className="bg-white rounded-2xl border border-indigo-100 p-10 text-center space-y-3">
            <p className="text-base font-bold text-slate-800 bangla-text">
              দুঃখিত, এই অনুসন্ধানে কোনো টপিক পাওয়া যায়নি।
            </p>
            <p className="text-sm text-slate-500 bangla-text">
              অন্য কোনো শব্দ দিয়ে খুঁজুন অথবা “সবগুলো টপিক / All” ট্যাবে ফিরে যান।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('সবগুলো টপিক / All');
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
            >
              সব টপিক দেখুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTopics.map((topic) => {
              const isCompleted = completedIds.includes(topic.id);
              return (
                <div
                  key={topic.id}
                  onClick={() => setActiveTopicId(topic.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveTopicId(topic.id);
                    }
                  }}
                  className={`group text-left bg-white rounded-2xl border p-4 sm:p-5 transition-all duration-150 cursor-pointer flex flex-col justify-between gap-3.5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    isCompleted
                      ? 'border-teal-300 bg-teal-50/20 hover:border-teal-400'
                      : 'border-indigo-100 hover:border-indigo-300'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Top row: Topic # + Category + Mark Complete toggle */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                            isCompleted
                              ? 'bg-teal-600 text-white'
                              : 'bg-indigo-100 text-indigo-800'
                          }`}
                        >
                          {String(topic.topicNumber).padStart(2, '0')}
                        </span>
                        <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md truncate bangla-text">
                          {topic.category}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTopicCompleted(topic.id);
                        }}
                        aria-label={
                          isCompleted ? 'Mark topic incomplete' : 'Mark topic completed'
                        }
                        title={isCompleted ? 'সম্পন্ন হয়েছে (ক্লিক করে সরান)' : 'সম্পন্ন চিহ্নিত করুন'}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition-colors shrink-0 cursor-pointer ${
                          isCompleted
                            ? 'bg-teal-100 text-teal-800 hover:bg-teal-200'
                            : 'bg-slate-100 text-slate-600 hover:bg-indigo-100 hover:text-indigo-800'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
                            <span>সম্পন্ন</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">চিহ্নিত</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Titles */}
                    <div className="space-y-0.5">
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug bangla-text">
                        {topic.titleBn}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500">{topic.titleEn}</p>
                    </div>

                    {/* Summary */}
                    <p className="text-xs text-slate-600 bangla-text line-clamp-2 leading-relaxed">
                      {topic.summaryBn}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 tabular-nums">
                      <span>{topic.keyVocabulary.length} শব্দ</span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.dialoguesOrExamples.length} উদাহরণ</span>
                      {topic.sentenceBankRef && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-teal-700 font-bold">
                            +{topic.sentenceBankRef === 'fifty' ? '৫০' : '২০০'} বাক্য
                          </span>
                        </>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                      <span>পাঠ শিখুন</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed Step-by-Step Topic Lesson Modal */}
      <AnimatePresence>
        {activeTopic && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveTopicId(null)}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="spoken-lesson-modal-title"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[92vh] sm:max-h-[90vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-indigo-100 flex flex-col overflow-hidden"
            >
              {/* Sticky Modal Header */}
              <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/70 border-b border-indigo-100 flex items-start justify-between gap-3 shrink-0">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white tabular-nums">
                      টপিক {String(activeTopic.topicNumber).padStart(2, '0')} / {totalTopics}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 bangla-text">
                      {activeTopic.category}
                    </span>
                  </div>
                  <h3
                    id="spoken-lesson-modal-title"
                    className="text-lg sm:text-xl font-extrabold text-slate-900 bangla-text leading-snug"
                  >
                    {activeTopic.titleBn}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-indigo-700">
                    {activeTopic.titleEn}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleTopicCompleted(activeTopic.id)}
                    className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                      completedIds.includes(activeTopic.id)
                        ? 'bg-teal-600 text-white border-teal-600 hover:bg-teal-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-300'
                    }`}
                  >
                    {completedIds.includes(activeTopic.id) ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="hidden sm:inline">সম্পন্ন হয়েছে</span>
                        <span className="sm:hidden">সম্পন্ন</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        <span className="hidden sm:inline">সম্পন্ন চিহ্নিত করুন</span>
                        <span className="sm:hidden">চিহ্নিত</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTopicId(null)}
                    aria-label="Close lesson modal"
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Lesson Content */}
              <div
                ref={modalScrollRef}
                className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-6 bg-[#F8FAFC]"
              >
                {/* Overview Summary */}
                <p className="text-sm sm:text-base text-slate-700 bangla-text bg-white rounded-2xl border border-indigo-100 p-4 leading-relaxed">
                  {activeTopic.summaryBn}
                </p>

                {/* Section 1: Key Vocabulary & Useful Phrases */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 bangla-text">
                      ১. মূল শব্দ ও প্রয়োজনীয় ফ্রেজ (Key Vocabulary & Phrases)
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeTopic.keyVocabulary.map((vocab, idx) => (
                      <div
                        key={idx}
                        className="bg-white rounded-2xl border border-indigo-100 p-3.5 flex flex-col justify-between gap-2.5 shadow-2xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm sm:text-base font-extrabold text-slate-900">
                              {vocab.phrase}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <AudioPlayerButton text={vocab.phrase} size="sm" />
                              <button
                                type="button"
                                onClick={() =>
                                  onSaveSentence({
                                    english: vocab.phrase,
                                    bangla: vocab.meaningBn,
                                    phoneticBangla: vocab.pronunciationBn,
                                  })
                                }
                                title="নোটবুকে সেভ করুন"
                                className="p-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-indigo-100 hover:text-indigo-800 cursor-pointer"
                              >
                                <BookmarkPlus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-indigo-700 font-semibold bangla-text">
                              উচ্চারণ: {vocab.pronunciationBn}
                            </span>
                            {vocab.ipa && (
                              <span className="font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                {vocab.ipa}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 bangla-text">
                            অর্থ: {vocab.meaningBn}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 2: Step-by-Step Rules / Structures */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <ListChecks className="w-4 h-4 text-teal-600" />
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 bangla-text">
                      ২. ধাপে ধাপে নিয়ম ও বাক্য গঠন (Step-by-Step Rules)
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {activeTopic.stepsOrRules.map((step, idx) => (
                      <div
                        key={idx}
                        className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-2 shadow-2xs"
                      >
                        <h5 className="text-sm font-extrabold text-indigo-800 bangla-text">
                          {step.stepTitleBn}
                        </h5>
                        <p className="text-xs sm:text-sm text-slate-700 bangla-text leading-relaxed">
                          {step.explanationBn}
                        </p>
                        <div className="bg-indigo-50/60 rounded-xl border border-indigo-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <p className="text-sm font-bold text-slate-900">{step.exampleEn}</p>
                            <p className="text-xs text-slate-600 bangla-text">{step.exampleBn}</p>
                          </div>
                          <AudioPlayerButton text={step.exampleEn} size="sm" label="শুনুন" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 3: Real-Life Dialogues & Examples */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 bangla-text">
                      ৩. বাস্তব জীবনের কথোপকথন ও উদাহরণ (Real-Life Dialogues & Examples)
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {activeTopic.dialoguesOrExamples.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-white rounded-2xl border border-indigo-100 p-4 space-y-2.5 shadow-2xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {item.speaker ? (
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200/80 bangla-text">
                              {item.speaker}
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                              উদাহরণ {idx + 1}
                            </span>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5">
                            <AudioPlayerButton
                              text={item.english}
                              size="sm"
                              showSpeedToggle={true}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTopicId(null);
                                onPracticeSentenceWithMic(item.english);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold cursor-pointer"
                            >
                              <Mic className="w-3.5 h-3.5" />
                              <span>বলুন</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onSaveSentence({
                                  english: item.english,
                                  bangla: item.bangla,
                                  phoneticBangla: item.pronunciationBn,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-800 text-xs font-semibold cursor-pointer"
                            >
                              <BookmarkPlus className="w-3.5 h-3.5" />
                              <span>সেভ</span>
                            </button>
                          </div>
                        </div>

                        <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                          {item.english}
                        </p>

                        <div className="space-y-1 text-xs sm:text-sm">
                          <p className="text-indigo-700 font-medium bangla-text">
                            উচ্চারণ: {item.pronunciationBn}
                            {item.ipa && (
                              <span className="ml-2 font-mono text-xs text-slate-500">
                                {item.ipa}
                              </span>
                            )}
                          </p>
                          <p className="text-slate-700 font-semibold bangla-text">
                            অর্থ: {item.bangla}
                          </p>
                          {item.noteBn && (
                            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200/70 rounded-lg px-2.5 py-1.5 mt-1.5 bangla-text">
                              নোট: {item.noteBn}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 4 (Optional): 50 / 200 Daily Sentence Bank Explorer */}
                {activeTopic.sentenceBankRef && (
                  <div className="bg-white rounded-2xl border border-indigo-200 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="text-base font-extrabold text-slate-900 bangla-text">
                          {activeTopic.sentenceBankRef === 'fifty'
                            ? '৫০টি প্রতিদিনের প্রয়োজনীয় ইংরেজি বাক্য ব্যাংক'
                            : '২০০টি ডেইলি ইউজ ইংরেজি বাক্য ব্যাংক'}
                        </h4>
                        <p className="text-xs text-slate-500 bangla-text tabular-nums">
                          মোট {filteredBankSentences.length}টি বাক্য পাওয়া গেছে — অডিও শুনুন, মাইকে অনুশীলন করুন বা নোটবুকে সেভ করুন।
                        </p>
                      </div>
                    </div>

                    {/* Bank Search & Sub-Category Filters */}
                    <div className="space-y-2.5">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={bankSearch}
                          onChange={(e) => {
                            setBankSearch(e.target.value);
                            setBankVisibleCount(25);
                          }}
                          placeholder="এই তালিকা থেকে বাক্য খুঁজুন (ইংরেজি বা বাংলায়)..."
                          className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl outline-none bangla-text"
                        />
                        {bankSearch && (
                          <button
                            type="button"
                            onClick={() => setBankSearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                        {activeBankSubCategories.map((sub) => {
                          const isSelected = bankSubCategory === sub;
                          return (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => {
                                setBankSubCategory(sub);
                                setBankVisibleCount(25);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors bangla-text ${
                                isSelected
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50'
                              }`}
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sentence Bank List */}
                    <div className="space-y-2.5">
                      {filteredBankSentences.slice(0, bankVisibleCount).map((sent, idx) => (
                        <div
                          key={sent.id}
                          className="rounded-xl border border-slate-200/90 hover:border-indigo-200 bg-slate-50/50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 tabular-nums shrink-0">
                                #{idx + 1}
                              </span>
                              <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded bangla-text">
                                {sent.subCategoryBn}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-slate-900">{sent.english}</p>
                            <p className="text-xs text-slate-700 bangla-text">{sent.bangla}</p>
                            <p className="text-[11px] text-indigo-700 bangla-text">
                              উচ্চারণ: {sent.pronunciationBn}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <AudioPlayerButton text={sent.english} size="sm" />
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTopicId(null);
                                onPracticeSentenceWithMic(sent.english);
                              }}
                              title="মাইকে অনুশীলন করুন"
                              className="p-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
                            >
                              <Mic className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onSaveSentence({
                                  english: sent.english,
                                  bangla: sent.bangla,
                                  phoneticBangla: sent.pronunciationBn,
                                })
                              }
                              title="নোটবুকে সেভ করুন"
                              className="p-1.5 rounded-xl bg-white text-slate-700 hover:bg-indigo-100 hover:text-indigo-800 border border-slate-200 cursor-pointer"
                            >
                              <BookmarkPlus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination Controls for 50/200 sentences */}
                    {filteredBankSentences.length > bankVisibleCount && (
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setBankVisibleCount((c) => c + 25)}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer tabular-nums"
                        >
                          আরও ২৫টি দেখুন ({filteredBankSentences.length - bankVisibleCount}টি বাকি)
                        </button>
                        <button
                          type="button"
                          onClick={() => setBankVisibleCount(filteredBankSentences.length)}
                          className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold border border-indigo-200 cursor-pointer"
                        >
                          সবগুলো দেখুন ({filteredBankSentences.length})
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Section 5: Speaking Practice Tip + IELTS Tip Box */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="bg-amber-50/80 rounded-2xl border border-amber-200/80 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm bangla-text">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>কুইক স্পিকিং প্র্যাকটিস টিপস</span>
                    </div>
                    <p className="text-xs sm:text-sm text-amber-950 bangla-text leading-relaxed">
                      {activeTopic.speakingTipBn}
                    </p>
                    {onAskAiTutor && (
                      <button
                        type="button"
                        onClick={() => {
                          const title = activeTopic.titleEn;
                          setActiveTopicId(null);
                          onAskAiTutor(
                            `Please give me a short 2-minute spoken English roleplay practice on "${title}" with simple Bangla hints.`
                          );
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 pt-1 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI টিউটরের সাথে রোলপ্লে করুন →</span>
                      </button>
                    )}
                  </div>

                  {activeTopic.ieltsTipBn && (
                    <div className="bg-indigo-50/80 rounded-2xl border border-indigo-200/80 p-4 space-y-2">
                      <div className="flex items-center gap-2 text-indigo-900 font-extrabold text-sm bangla-text">
                        <Award className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>IELTS Speaking & Spoken টিপস</span>
                      </div>
                      <p className="text-xs sm:text-sm text-indigo-950 bangla-text leading-relaxed">
                        {activeTopic.ieltsTipBn}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Modal Footer: Previous / Next Topic Navigation */}
              <div className="px-4 sm:px-6 py-3.5 bg-white border-t border-indigo-100 flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  disabled={!prevTopic}
                  onClick={() => prevTopic && setActiveTopicId(prevTopic.id)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-200 disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span className="bangla-text truncate max-w-[110px] sm:max-w-[190px]">
                    {prevTopic ? `পূর্ববর্তী: ${prevTopic.titleBn}` : 'প্রথম টপিক'}
                  </span>
                </button>

                <span className="text-xs font-bold text-slate-500 tabular-nums shrink-0">
                  {activeTopic.topicNumber} / {totalTopics}
                </span>

                <button
                  type="button"
                  disabled={!nextTopic}
                  onClick={() => nextTopic && setActiveTopicId(nextTopic.id)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                >
                  <span className="bangla-text truncate max-w-[110px] sm:max-w-[190px]">
                    {nextTopic ? `পরবর্তী: ${nextTopic.titleBn}` : 'শেষ টপিক'}
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
