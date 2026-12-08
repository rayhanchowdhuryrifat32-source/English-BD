import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpenCheck,
  X,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Bookmark,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { GrammarCategory, GrammarTopic } from '../types';
import { GRAMMAR_TOPICS } from '../data/grammarData';
import { AudioPlayerButton } from './AudioPlayerButton';

interface GrammarExplorerProps {
  onSaveExample: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
  onAskAiTutor?: (question: string) => void;
}

const CATEGORIES: ('All' | GrammarCategory)[] = [
  'All',
  'Articles',
  'Tenses',
  'Prepositions',
  'Modals & Structure',
];

const CATEGORY_LABELS_BN: Record<'All' | GrammarCategory, string> = {
  All: 'সবগুলো (All)',
  Articles: 'আর্টিকেল (A/An/The)',
  Tenses: 'টেন্স (Tense)',
  Prepositions: 'প্রিপজিশন (In/On/At)',
  'Modals & Structure': 'মডালস ও বাক্য গঠন',
};

export const GrammarExplorer: React.FC<GrammarExplorerProps> = ({
  onSaveExample,
  onAskAiTutor,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | GrammarCategory>('All');
  const [activeTopic, setActiveTopic] = useState<GrammarTopic | null>(null);

  const filteredTopics = useMemo(() => {
    if (selectedCategory === 'All') return GRAMMAR_TOPICS;
    return GRAMMAR_TOPICS.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const handleOpenNextTopic = () => {
    if (!activeTopic) return;
    const currentIndex = GRAMMAR_TOPICS.findIndex((t) => t.id === activeTopic.id);
    const nextTopic = GRAMMAR_TOPICS[(currentIndex + 1) % GRAMMAR_TOPICS.length];
    setActiveTopic(nextTopic);
  };

  return (
    <section
      id="grammar-explorer"
      className="py-14 bg-gradient-to-b from-white via-indigo-50/35 to-teal-50/35 border-b border-indigo-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
            <span>Grammar Explorer</span>
            <span aria-hidden="true">·</span>
            <span>Articles, Tenses &amp; Rules</span>
            <span aria-hidden="true">·</span>
            <span className="text-teal-700">Simple Bangla Guides</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
            সহজ গ্রামার ও আর্টিকেল এক্সপ্লোরার (Grammar Explorer)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text">
            কঠিন ব্যাকরণ মুখস্থ না করে আর্টিকেল (A, An, The), টেন্স এবং প্রিপজিশনের মূল নিয়মগুলো সহজ বাংলা উদাহরণ ও
            অডিওসহ শিখুন।
          </p>
        </div>

        {/* Category Filter Tabs (horizontally scrollable on small mobile screens) */}
        <div className="flex justify-start sm:justify-center overflow-x-auto pb-2 mb-7 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div
            role="tablist"
            aria-label="Grammar topic categories"
            className="inline-flex items-center gap-1.5 p-1.5 bg-white border border-indigo-200/80 rounded-2xl shadow-2xs shrink-0"
          >
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[40px] px-3.5 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-indigo-800 hover:bg-indigo-50/70'
                  }`}
                >
                  {CATEGORY_LABELS_BN[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grammar Topic Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredTopics.map((topic, idx) => (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-2xl border border-indigo-200/75 hover:border-indigo-400 shadow-xs hover:shadow-[0_14px_30px_-12px_rgba(79,70,229,0.22)] transition-all duration-150 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                  <span className="text-indigo-700">{topic.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-teal-700">{topic.difficulty}</span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                    {topic.title}
                  </h3>
                  <p className="text-xs font-bold text-indigo-800 bangla-text mt-0.5">
                    {topic.titleBn}
                  </p>
                </div>

                <p className="text-xs text-slate-600 bangla-text leading-relaxed">
                  {topic.shortSummaryBn}
                </p>

                <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] font-mono text-slate-700 leading-relaxed">
                  {topic.formula}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTopic(topic)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpenCheck className="w-4 h-4 shrink-0" />
                <span>Learn Now · এখনই শিখুন</span>
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Grammar Rule Explanation Modal */}
      <AnimatePresence>
        {activeTopic && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveTopic(null)}
            className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full sm:max-w-2xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl border border-indigo-200/80 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-indigo-700 via-blue-700 to-teal-600 text-white flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-indigo-100">
                    <span>{activeTopic.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTopic.difficulty}</span>
                  </div>
                  <h3 className="text-base sm:text-xl font-extrabold text-white truncate">
                    {activeTopic.title}
                  </h3>
                  <p className="text-xs text-teal-100 bangla-text truncate">
                    {activeTopic.titleBn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTopic(null)}
                  aria-label="Close grammar modal"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#F6F8FC]">
                {/* Quick Formula Box */}
                <div className="p-4 rounded-2xl bg-white border border-indigo-200/80 space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 block">
                    মূল সূত্র (Quick Formula)
                  </span>
                  <p className="text-xs sm:text-sm font-mono font-bold text-slate-900 leading-relaxed break-words">
                    {activeTopic.formula}
                  </p>
                </div>

                {/* Bangla Step-by-Step Rules */}
                <div className="bg-white rounded-2xl border border-indigo-100 p-4 sm:p-5 space-y-3">
                  <h4 className="text-sm font-extrabold text-slate-900 bangla-text">
                    সহজ বাংলায় নিয়মটি বুঝে নিন:
                  </h4>
                  <ul className="space-y-2.5">
                    {activeTopic.ruleExplanationBn.map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 bangla-text leading-relaxed"
                      >
                        <span className="w-5 h-5 rounded-md bg-indigo-100 text-indigo-800 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Common Mistake Fix */}
                <div className="bg-white rounded-2xl border border-amber-200/80 p-4 sm:p-5 space-y-2.5">
                  <span className="text-xs font-extrabold text-amber-900 block">
                    ⚠️ সাধারণ ভুল বনাম সঠিক ব্যবহার (Common Mistake Fix)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-900 flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[11px] font-bold block text-rose-700">ভুল (Avoid)</span>
                        <span className="font-semibold line-through">{activeTopic.commonMistake.wrong}</span>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-950 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[11px] font-bold block text-emerald-700">শুদ্ধ (Correct)</span>
                        <span className="font-bold">{activeTopic.commonMistake.right}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 bangla-text leading-relaxed">
                    {activeTopic.commonMistake.reasonBn}
                  </p>
                </div>

                {/* Simple Bangla Examples with Audio & Save */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    বাস্তব উদাহরণ (Examples with Audio)
                  </h4>
                  {activeTopic.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-white border border-indigo-100 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-sm sm:text-base font-bold text-slate-900">
                            "{ex.english}"
                          </p>
                          <p className="text-xs sm:text-sm font-semibold text-indigo-800 bangla-text">
                            {ex.bangla}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <AudioPlayerButton text={ex.english} size="sm" label="শুনুন" />
                          <button
                            type="button"
                            onClick={() =>
                              onSaveExample({
                                english: ex.english,
                                bangla: ex.bangla,
                                phoneticBangla: ex.phoneticBangla,
                              })
                            }
                            title="নোটবুকে সেভ করুন"
                            className="min-h-[36px] px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-indigo-800 bg-slate-100 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                            <span>সেভ</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-[11px] sm:text-xs text-teal-900 bg-teal-50/70 px-3 py-1.5 rounded-lg border border-teal-100 bangla-text">
                        <span className="font-bold">উচ্চারণ:</span> "{ex.phoneticBangla}"
                        {ex.noteBn && <span className="text-slate-600 ml-2">· {ex.noteBn}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-5 sm:px-6 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                {onAskAiTutor ? (
                  <button
                    type="button"
                    onClick={() => {
                      const topicTitle = activeTopic.title;
                      setActiveTopic(null);
                      onAskAiTutor(
                        `Please explain the English grammar topic "${topicTitle}" in simple Bangla with 2 easy everyday examples.`
                      );
                    }}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>AI টিউটরকে জিজ্ঞাসা করুন</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={handleOpenNextTopic}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>পরবর্তী টপিক</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
