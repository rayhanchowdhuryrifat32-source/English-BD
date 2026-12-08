import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Volume2,
  Bookmark,
  CheckCircle2,
  HeartHandshake,
  Blocks,
  BookOpen,
  Award,
  Check,
  RefreshCw,
  Lightbulb,
} from 'lucide-react';
import {
  VOWEL_PHONICS,
  CONFUSING_SOUND_PAIRS,
  WORD_READING_STARTERS,
  BUILDER_SUBJECTS,
  BE_COMPLEMENTS,
  ACTION_VERBS_STARTER,
  HAVE_OBJECTS_STARTER,
  ZERO_GRAMMAR_DRILLS,
  APPRECIATION_HABIT_IDEAS,
  ENGLISH_APPRECIATION_PHRASES,
  CONFIDENCE_PRAISE_MESSAGES,
} from '../data/beginnerFoundationData';
import { playEnglishAudio } from '../utils/speech';

interface BeginnerFoundationStudioProps {
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
  onJumpToGrammarTopics?: () => void;
}

type StudioTab = 'phonics' | 'builder' | 'drills' | 'appreciation';
type FormulaMode = 'be' | 'action' | 'have';

function readStoredIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export const BeginnerFoundationStudio: React.FC<BeginnerFoundationStudioProps> = ({
  onSaveBookmark,
  onJumpToGrammarTopics,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('phonics');

  // Sentence Lab State
  const [formulaMode, setFormulaMode] = useState<FormulaMode>('be');
  const [subjectId, setSubjectId] = useState<string>(BUILDER_SUBJECTS[0].id);
  const [beComplementId, setBeComplementId] = useState<string>(BE_COMPLEMENTS[0].id);
  const [actionVerbId, setActionVerbId] = useState<string>(ACTION_VERBS_STARTER[0].id);
  const [haveObjId, setHaveObjId] = useState<string>(HAVE_OBJECTS_STARTER[0].id);

  // Beginner Drills State
  const [drillSelections, setDrillSelections] = useState<Record<string, string>>({});
  const [completedDrills, setCompletedDrills] = useState<string[]>(() =>
    readStoredIds('englishbd_zero_drills_done'),
  );

  // Appreciation Habits & Celebration Card
  const [checkedHabits, setCheckedHabits] = useState<string[]>(() =>
    readStoredIds('englishbd_appreciation_habits'),
  );
  const [praiseIndex, setPraiseIndex] = useState<number>(0);
  const [activePraiseBanner, setActivePraiseBanner] = useState<{
    titleBn: string;
    bodyBn: string;
  } | null>(null);

  const triggerPraise = (customTitle?: string, customBody?: string) => {
    if (customTitle && customBody) {
      setActivePraiseBanner({ titleBn: customTitle, bodyBn: customBody });
      return;
    }
    const nextIdx = (praiseIndex + 1) % CONFIDENCE_PRAISE_MESSAGES.length;
    setPraiseIndex(nextIdx);
    setActivePraiseBanner(CONFIDENCE_PRAISE_MESSAGES[nextIdx]);
  };

  // Sentence Builder Computed Result
  const builtSentence = useMemo(() => {
    const subj =
      BUILDER_SUBJECTS.find((s) => s.id === subjectId) || BUILDER_SUBJECTS[0];

    if (formulaMode === 'be') {
      const comp =
        BE_COMPLEMENTS.find((c) => c.id === beComplementId) || BE_COMPLEMENTS[0];
      const english = `${subj.en} ${subj.beVerb} ${comp.en}.`;
      const bePron =
        subj.beVerb === 'am' ? 'অ্যাম' : subj.beVerb === 'is' ? 'ইজ' : 'আর';
      const pronBn = `${subj.pronBn} ${bePron} ${comp.pronBn}।`;
      const bangla = `${subj.bn} ${comp.bn}।`;
      const ruleNoteBn =
        subj.beVerb === 'am'
          ? 'নিজেকে (I) বোঝাতে সবসময় am বসে।'
          : subj.beVerb === 'is'
            ? `একজন (${subj.en}) হলে সবসময় is বসে।`
            : `${subj.en}-এর সাথে সবসময় are বসে।`;
      return { english, pronBn, bangla, ruleNoteBn };
    }

    if (formulaMode === 'action') {
      const act =
        ACTION_VERBS_STARTER.find((a) => a.id === actionVerbId) ||
        ACTION_VERBS_STARTER[0];
      const verbEn = subj.takesS ? act.sForm : act.base;
      const verbPron = subj.takesS ? act.pronS : act.pronBase;
      const english = `${subj.en} ${verbEn} ${act.objectEn}.`;
      const pronBn = `${subj.pronBn} ${verbPron} ${act.objectPronBn}।`;
      const bangla = `${subj.bn} ${act.actionBn}।`;
      const ruleNoteBn = subj.takesS
        ? `${subj.en} (একজন) বর্তমান কাজ করলে Verb-এর শেষে s/es যোগ হয় (${act.base} → ${act.sForm})।`
        : `${subj.en}-এর সাথে মূল Verb (${act.base}) কোনো s ছাড়াই বসে।`;
      return { english, pronBn, bangla, ruleNoteBn };
    }

    const obj =
      HAVE_OBJECTS_STARTER.find((o) => o.id === haveObjId) || HAVE_OBJECTS_STARTER[0];
    const havePron = subj.haveVerb === 'has' ? 'হ্যাজ' : 'হ্যাভ';
    const english = `${subj.en} ${subj.haveVerb} ${obj.en}.`;
    const pronBn = `${subj.pronBn} ${havePron} ${obj.pronBn}।`;
    const bangla = `${subj.bn} ${obj.bn} (অধিকার)।`;
    const ruleNoteBn =
      subj.haveVerb === 'has'
        ? `${subj.en} (একজন)-এর কোনো কিছু "আছে" বোঝাতে has বসে।`
        : `${subj.en}-এর কোনো কিছু "আছে" বোঝাতে have বসে।`;
    return { english, pronBn, bangla, ruleNoteBn };
  }, [formulaMode, subjectId, beComplementId, actionVerbId, haveObjId]);

  const handleAnswerDrill = (drillId: string, option: string, correct: string, praiseBn: string) => {
    setDrillSelections((prev) => ({ ...prev, [drillId]: option }));
    if (option === correct) {
      playEnglishAudio(
        ZERO_GRAMMAR_DRILLS.find((d) => d.id === drillId)?.fullExampleEn || '',
        { rate: 0.85 },
      );
      if (!completedDrills.includes(drillId)) {
        const updated = [...completedDrills, drillId];
        setCompletedDrills(updated);
        try {
          localStorage.setItem('englishbd_zero_drills_done', JSON.stringify(updated));
        } catch {
          // ignore storage quota errors
        }
      }
      triggerPraise('শাবাশ! সঠিক উত্তর দিয়েছেন!', praiseBn);
    }
  };

  const handleToggleHabit = (habitId: string, titleBn: string, praiseMessageBn: string) => {
    const exists = checkedHabits.includes(habitId);
    const updated = exists
      ? checkedHabits.filter((id) => id !== habitId)
      : [...checkedHabits, habitId];
    setCheckedHabits(updated);
    try {
      localStorage.setItem('englishbd_appreciation_habits', JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
    if (!exists) {
      triggerPraise(`অসাধারণ! (${titleBn})`, praiseMessageBn);
    }
  };

  const totalEarnedActions = completedDrills.length + checkedHabits.length;
  const maxActions = ZERO_GRAMMAR_DRILLS.length + APPRECIATION_HABIT_IDEAS.length;
  const confidenceRankBn =
    totalEarnedActions >= 10
      ? 'বেসিক ও গ্রামার চ্যাম্পিয়ন'
      : totalEarnedActions >= 5
        ? 'সাহসী শিক্ষার্থী'
        : totalEarnedActions >= 1
          ? 'দারুণ শুরু করেছেন'
          : 'নবীন অভিযাত্রী (শূন্য থেকে শুরু)';

  return (
    <div className="space-y-6">
      {/* Confidence & Appreciation Hero Strip */}
      <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-emerald-50/70 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-blue-700 bangla-text">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>যারা একদম শুরু থেকে শিখছেন · Zero-to-Strong Foundation</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 bangla-text">
              ভয় নয়, একদম শূন্য থেকে সহজ ইংরেজি ও গ্রামার শিখুন
            </h2>
            <p className="text-sm text-slate-600 bangla-text max-w-2xl">
              ইংরেজি অক্ষর পড়া, ছোট শব্দ বানান, হাতে-কলমে বাক্য তৈরি এবং নিজেকে উৎসাহ দেওয়ার কার্যকর আইডিয়া—সবকিছু এক জায়গায়।
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="bg-white rounded-xl border border-blue-100 px-4 py-2.5 text-left shadow-xs">
              <p className="text-[11px] font-bold text-slate-500 bangla-text">আপনার বর্তমান ধাপ</p>
              <p className="text-sm font-extrabold text-blue-700 bangla-text flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{confidenceRankBn}</span>
              </p>
              <p className="text-[11px] font-mono-tabular text-slate-500 mt-0.5 bangla-text">
                অর্জিত মাইলফলক: {totalEarnedActions}/{maxActions}
              </p>
            </div>

            <button
              type="button"
              onClick={() => triggerPraise()}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs whitespace-nowrap bangla-text transition"
            >
              <HeartHandshake className="w-4 h-4" />
              নিজেকে Appreciate করুন
            </button>
          </div>
        </div>

        {/* Celebratory Appreciation Pop Card */}
        <AnimatePresence mode="wait">
          {activePraiseBanner && (
            <motion.div
              key={activePraiseBanner.titleBn}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="rounded-xl bg-emerald-600 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
            >
              <div className="space-y-1">
                <p className="text-sm sm:text-base font-extrabold bangla-text flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
                  {activePraiseBanner.titleBn}
                </p>
                <p className="text-xs sm:text-sm text-emerald-50 bangla-text leading-relaxed">
                  {activePraiseBanner.bodyBn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePraiseBanner(null)}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold shrink-0 cursor-pointer bangla-text self-start sm:self-center"
              >
                ধন্যবাদ!
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 4 Foundation Studio Sub-Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {[
            {
              id: 'phonics' as StudioTab,
              labelBn: '১. অক্ষর ও শব্দ পড়া (শূন্য ধাপ)',
              icon: BookOpen,
            },
            {
              id: 'builder' as StudioTab,
              labelBn: '২. নিজেই বাক্য বানান',
              icon: Blocks,
            },
            {
              id: 'drills' as StudioTab,
              labelBn: '৩. সহজ গ্রামার অনুশীলন',
              icon: CheckCircle2,
            },
            {
              id: 'appreciation' as StudioTab,
              labelBn: '৪. প্রশংসা ও উৎসাহ আইডিয়া',
              icon: HeartHandshake,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition inline-flex items-center gap-1.5 bangla-text ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.labelBn}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: PHONICS & ZERO-LEVEL WORD READING */}
      {activeTab === 'phonics' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 bangla-text">
                ৫টি স্বরবর্ণ (A, E, I, O, U) দিয়ে শব্দ পড়ার সহজ নিয়ম
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-1">
                যেকোনো ইংরেজি শব্দ বানান করে পড়তে চাইলে নিচের উদাহরণগুলোতে ক্লিক করে উচ্চারণ শুনুন।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {VOWEL_PHONICS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg font-extrabold text-blue-700">{item.symbol}</span>
                    <span className="text-xs font-bold text-slate-600 bangla-text">
                      {item.banglaSound}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 bangla-text leading-relaxed">
                    {item.tipBn}
                  </p>
                  <div className="space-y-1.5">
                    {item.examples.map((ex) => (
                      <button
                        key={ex.word}
                        type="button"
                        onClick={() => playEnglishAudio(ex.word, { rate: 0.75 })}
                        className="w-full flex items-center justify-between gap-2 rounded-lg bg-white border border-slate-200 hover:border-blue-400 px-3 py-2 text-left cursor-pointer transition"
                      >
                        <div className="text-xs">
                          <span className="font-extrabold text-slate-900">{ex.word}</span>{' '}
                          <span className="text-blue-700 bangla-text">({ex.pronunciationBn})</span>
                          <span className="text-slate-500 bangla-text"> — {ex.meaningBn}</span>
                        </div>
                        <Volume2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Confusing Sound Pairs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 bangla-text">
              বাঙালি শিক্ষার্থীদের সাধারণ ভুল ও সঠিক ধ্বনি (P/F, B/V, Sh/Ch/Th)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CONFUSING_SOUND_PAIRS.map((pair) => (
                <div
                  key={pair.id}
                  className="rounded-xl border border-blue-100 bg-blue-50/40 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-blue-800 bangla-text">
                      {pair.symbol} · {pair.titleBn}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-700 bangla-text leading-relaxed">{pair.tipBn}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pair.examples.map((ex) => (
                      <button
                        key={ex.word}
                        type="button"
                        onClick={() => playEnglishAudio(ex.word, { rate: 0.75 })}
                        className="px-3 py-1.5 rounded-lg bg-white border border-blue-200 hover:bg-blue-600 hover:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition group"
                      >
                        <span>{ex.word}</span>
                        <span className="text-[11px] opacity-80 bangla-text">
                          ({ex.pronunciationBn} · {ex.meaningBn})
                        </span>
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Two & Three Letter Word Starters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 bangla-text">
                  ২ ও ৩ অক্ষরের ছোট শব্দ দিয়ে পড়া শুরু করুন
                </h3>
                <p className="text-xs text-slate-600 bangla-text">
                  যেকোনো কার্ডে চাপ দিলে শব্দটির উচ্চারণ শুনতে পাবেন।
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('builder')}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer self-start bangla-text"
              >
                পরের ধাপ: নিজে বাক্য বানান →
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {WORD_READING_STARTERS.map((w) => (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => playEnglishAudio(w.word, { rate: 0.75 })}
                  className="rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/60 p-3 text-left transition cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-base font-extrabold text-slate-900">{w.word}</span>
                    <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <p className="text-xs font-bold text-blue-700 bangla-text">{w.pronunciationBn}</p>
                  <p className="text-[11px] text-slate-500 bangla-text">{w.meaningBn}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE FORMULA SENTENCE BUILDER */}
      {activeTab === 'builder' && (
        <div className="bg-white rounded-2xl border border-blue-100 p-5 sm:p-7 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 bangla-text">
                হাতে-কলমে বাক্য বানানোর স্টুডিও (Sentence Builder)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-1">
                নিচের বাটনগুলোতে ক্লিক করে ১ ক্লিকে নিজের ইংরেজি বাক্য বানান এবং গ্রামার নিয়ম বুঝুন।
              </p>
            </div>
            <div className="inline-flex bg-slate-100 p-1 rounded-xl shrink-0 self-start">
              {[
                { id: 'be' as FormulaMode, label: 'Am / Is / Are' },
                { id: 'action' as FormulaMode, label: 'কাজ (Verb)' },
                { id: 'have' as FormulaMode, label: 'Have / Has' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setFormulaMode(m.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap bangla-text transition ${
                    formulaMode === m.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 hover:text-blue-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Step A: Subject Picker */}
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold text-slate-700 bangla-text">
                ধাপ ১: কে কাজ করছে বা কার কথা বলছেন? (Subject)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {BUILDER_SUBJECTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSubjectId(s.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                      subjectId === s.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-300'
                    }`}
                  >
                    <p className="text-sm font-extrabold">{s.en}</p>
                    <p
                      className={`text-xs bangla-text ${
                        subjectId === s.id ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {s.bn}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step B: Ending Picker */}
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold text-slate-700 bangla-text">
                ধাপ ২: কী বলতে চান তা বেছে নিন
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {formulaMode === 'be' &&
                  BE_COMPLEMENTS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setBeComplementId(c.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                        beComplementId === c.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-emerald-300'
                      }`}
                    >
                      <p className="text-sm font-extrabold">{c.en}</p>
                      <p
                        className={`text-xs bangla-text ${
                          beComplementId === c.id ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      >
                        {c.bn}
                      </p>
                    </button>
                  ))}

                {formulaMode === 'action' &&
                  ACTION_VERBS_STARTER.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setActionVerbId(a.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                        actionVerbId === a.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-emerald-300'
                      }`}
                    >
                      <p className="text-sm font-extrabold">
                        {a.base} {a.objectEn}
                      </p>
                      <p
                        className={`text-xs bangla-text ${
                          actionVerbId === a.id ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      >
                        {a.actionBn}
                      </p>
                    </button>
                  ))}

                {formulaMode === 'have' &&
                  HAVE_OBJECTS_STARTER.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setHaveObjId(o.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                        haveObjId === o.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-emerald-300'
                      }`}
                    >
                      <p className="text-sm font-extrabold">{o.en}</p>
                      <p
                        className={`text-xs bangla-text ${
                          haveObjId === o.id ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      >
                        {o.bn}
                      </p>
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Live Formed Sentence Output */}
          <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/70 p-5 sm:p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-blue-700 bangla-text">
                  আপনার তৈরি নির্ভুল ইংরেজি বাক্য:
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {builtSentence.english}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => playEnglishAudio(builtSentence.english, { rate: 0.85 })}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text"
                >
                  <Volume2 className="w-4 h-4" /> শুনুন
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSaveBookmark({
                      itemType: 'sentence',
                      titleEn: builtSentence.english,
                      meaningBn: builtSentence.bangla,
                      pronunciationBn: builtSentence.pronBn,
                    })
                  }
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-blue-200 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap bangla-text"
                >
                  <Bookmark className="w-4 h-4" /> সেভ করুন
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="bg-white rounded-xl p-3 border border-blue-100">
                <p className="text-[11px] font-bold text-slate-500 bangla-text">বাংলা উচ্চারণ</p>
                <p className="text-sm font-bold text-blue-800 bangla-text mt-0.5">
                  {builtSentence.pronBn}
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-blue-100">
                <p className="text-[11px] font-bold text-slate-500 bangla-text">বাংলা অর্থ</p>
                <p className="text-sm font-bold text-slate-900 bangla-text mt-0.5">
                  {builtSentence.bangla}
                </p>
              </div>
            </div>

            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 bangla-text">
              <strong>গ্রামার কারণ:</strong> {builtSentence.ruleNoteBn}
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: BEGINNER FRIENDLY GRAMMAR DRILLS */}
      {activeTab === 'drills' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 bangla-text">
                একদম সহজ ৮টি গ্রামার অনুশীলন (ভুল হলেও শেখা যাবে)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-1">
                সঠিক উত্তর দিলে সাথে সাথে উচ্চারণ ও প্রশংসা পাবেন। সম্পূর্ণ হয়েছে:{' '}
                <strong className="font-mono-tabular text-blue-700">
                  {completedDrills.length}/{ZERO_GRAMMAR_DRILLS.length}
                </strong>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrillSelections({})}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer bangla-text"
              >
                <RefreshCw className="w-3.5 h-3.5" /> আবার প্র্যাকটিস
              </button>
              {onJumpToGrammarTopics && (
                <button
                  type="button"
                  onClick={onJumpToGrammarTopics}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer bangla-text"
                >
                  ১৮টি পূর্ণাঙ্গ গ্রামার দেখুন →
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ZERO_GRAMMAR_DRILLS.map((drill, idx) => {
              const picked = drillSelections[drill.id];
              const isCorrect = picked === drill.correctAnswer;
              const isAlreadyDone = completedDrills.includes(drill.id);
              return (
                <div
                  key={drill.id}
                  className={`rounded-xl border p-4 space-y-3 transition ${
                    isCorrect
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-blue-600 font-mono-tabular">
                        প্রশ্ন #{idx + 1} {isAlreadyDone ? '· সম্পন্ন ✓' : ''}
                      </span>
                      <p className="text-base font-extrabold text-slate-900 mt-0.5">
                        {drill.promptEn}
                      </p>
                      <p className="text-xs text-slate-600 bangla-text mt-0.5">
                        {drill.promptBn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playEnglishAudio(drill.fullExampleEn, { rate: 0.85 })}
                      className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-blue-700 flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label="Listen sentence"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {drill.options.map((opt) => {
                      const active = picked === opt;
                      let btnCls =
                        'bg-white border-slate-200 text-slate-800 hover:border-blue-400';
                      if (picked) {
                        if (opt === drill.correctAnswer) {
                          btnCls = 'bg-emerald-600 border-emerald-600 text-white';
                        } else if (active) {
                          btnCls = 'bg-rose-500 border-rose-500 text-white';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            handleAnswerDrill(drill.id, opt, drill.correctAnswer, drill.praiseBn)
                          }
                          className={`min-h-[40px] px-3 py-2 rounded-lg border text-sm font-bold cursor-pointer transition ${btnCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {picked && (
                    <p
                      className={`text-xs font-semibold bangla-text ${
                        isCorrect ? 'text-emerald-800' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? drill.praiseBn : `চিন্তা নেই! সহজ টিপস: ${drill.hintBn}`}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: APPRECIATION & MOTIVATION IDEAS HUB */}
      {activeTab === 'appreciation' && (
        <div className="space-y-6">
          {/* Daily Appreciation Ideas Checklist */}
          <div className="bg-white rounded-2xl border border-amber-200/80 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 bangla-text flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  শিক্ষার্থীদের উৎসাহ ও প্রশংসা ধরে রাখার ৬টি দারুণ আইডিয়া
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-1">
                  নিজেকে বা সহপাঠীকে প্রতিনিয়ত appreciate করলে শেখার ভয় দূর হয়। আজ যেটি করেছেন তাতে টিক দিন!
                </p>
              </div>
              <span className="text-xs font-bold text-amber-700 font-mono-tabular bangla-text">
                সম্পন্ন: {checkedHabits.length}/{APPRECIATION_HABIT_IDEAS.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {APPRECIATION_HABIT_IDEAS.map((idea) => {
                const checked = checkedHabits.includes(idea.id);
                return (
                  <div
                    key={idea.id}
                    className={`rounded-xl border p-4 space-y-2.5 transition ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <h4 className="text-sm font-extrabold text-slate-900 bangla-text">
                      {idea.titleBn}
                    </h4>
                    <p className="text-xs text-slate-700 bangla-text leading-relaxed">
                      {idea.ideaBn}
                    </p>
                    <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 bangla-text">
                      {idea.rewardTipBn}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleHabit(idea.id, idea.titleBn, idea.praiseMessageBn)
                      }
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer bangla-text transition ${
                        checked
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-800 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {checked ? 'আজ এটি করেছি ✓' : 'আজ এটি করব / করেছি'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* English Phrases to Appreciate Others & Yourself */}
          <div className="bg-white rounded-2xl border border-blue-100 p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 bangla-text">
                ইংরেজিতে অন্যকে ও নিজেকে Appreciate (প্রশংসা) করার ৮টি সহজ বাক্য
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-1">
                প্রতিদিন অন্তত ২টি বাক্য জোরে বলুন এবং প্রিয়জন বা সহপাঠীকে শুনিয়ে উৎসাহ দিন।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {ENGLISH_APPRECIATION_PHRASES.map((phrase) => (
                <div
                  key={phrase.id}
                  className="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-3 hover:border-blue-200 transition"
                >
                  <div className="space-y-1">
                    <p className="text-base font-extrabold text-slate-900">{phrase.english}</p>
                    <p className="text-xs font-semibold text-blue-700 bangla-text">
                      উচ্চারণ: {phrase.pronunciationBn}
                    </p>
                    <p className="text-sm text-slate-700 bangla-text">অর্থ: {phrase.meaningBn}</p>
                    <p className="text-[11px] text-slate-500 bangla-text">
                      কখন বলবেন: {phrase.whenToUseBn}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => playEnglishAudio(phrase.english, { rate: 0.85 })}
                      className="w-9 h-9 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center cursor-pointer"
                      aria-label="Listen appreciation phrase"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveBookmark({
                          itemType: 'sentence',
                          titleEn: phrase.english,
                          meaningBn: phrase.meaningBn,
                          pronunciationBn: phrase.pronunciationBn,
                        })
                      }
                      className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                      aria-label="Bookmark phrase"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
