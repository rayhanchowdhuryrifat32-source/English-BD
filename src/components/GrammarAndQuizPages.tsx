import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Volume2,
  Bookmark,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { GRAMMAR_CENTER_TOPICS, GrammarCenterTopic } from '../data/grammarCenterData';
import { QUIZ_SYSTEM_QUESTIONS, QuizQuestionItem } from '../data/skillsAndQuizData';
import { playEnglishAudio } from '../utils/speech';
import { QuizResultRecord } from '../services/firestoreService';
import { BeginnerFoundationStudio } from './BeginnerFoundationStudio';

/* =========================================================
 * 1. GRAMMAR LEARNING CENTER PAGE (14 Topics)
 * =======================================================*/
interface GrammarLearningCenterPageProps {
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
  extraCmsGrammar?: GrammarCenterTopic[];
}

export const GrammarLearningCenterPage: React.FC<GrammarLearningCenterPageProps> = ({
  onSaveBookmark,
  extraCmsGrammar = [],
}) => {
  const allTopics = useMemo(() => {
    const merged = [...GRAMMAR_CENTER_TOPICS];
    for (const extra of extraCmsGrammar) {
      if (!merged.some((t) => t.id === extra.id)) merged.push(extra);
    }
    return merged.sort((a, b) => a.order - b.order);
  }, [extraCmsGrammar]);

  const [grammarView, setGrammarView] = useState<'foundation' | 'topics'>('foundation');
  const [selectedId, setSelectedId] = useState(allTopics[0].id);
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});

  const activeTopic = allTopics.find((t) => t.id === selectedId) || allTopics[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> Zero-to-Grammar Center · {allTopics.length}টি টপিক
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
              শূন্য থেকে বেসিক ও সহজ ইংরেজি গ্রামার
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 bangla-text">
              যারা একদম শুরু থেকে শিখছেন তাঁদের জন্য সহজ ফাউন্ডেশন, বাক্য গড়ার স্টুডিও, {allTopics.length}টি গ্রামার টপিক এবং উৎসাহ ও প্রশংসা আইডিয়া।
            </p>
          </div>

          <div className="inline-flex bg-slate-100 p-1 rounded-xl shrink-0 self-start">
            <button
              type="button"
              onClick={() => setGrammarView('foundation')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition bangla-text ${
                grammarView === 'foundation'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-700'
              }`}
            >
              শূন্য থেকে বেসিক ও প্রশংসা
            </button>
            <button
              type="button"
              onClick={() => setGrammarView('topics')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition bangla-text ${
                grammarView === 'topics'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-700'
              }`}
            >
              {allTopics.length}টি গ্রামার টপিক
            </button>
          </div>
        </div>
      </div>

      {grammarView === 'foundation' ? (
        <BeginnerFoundationStudio
          onSaveBookmark={onSaveBookmark}
          onJumpToGrammarTopics={() => setGrammarView('topics')}
        />
      ) : (
        <>
          {/* Mobile horizontal pills */}
          <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {allTopics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedId(topic.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  topic.id === activeTopic.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {topic.order}. {topic.titleEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5 h-fit">
              <p className="text-xs font-bold text-slate-500 px-2 pb-1 bangla-text">
                {allTopics.length}টি গ্রামার টপিক (শূন্য থেকে ধাপে ধাপে)
              </p>
              {allTopics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedId(topic.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer bangla-text ${
                    topic.id === activeTopic.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  <span className="block">{topic.order}. {topic.titleBn}</span>
                  {topic.levelTag === 'Zero Basic' && (
                    <span
                      className={`text-[11px] font-semibold ${
                        topic.id === activeTopic.id ? 'text-blue-100' : 'text-emerald-700'
                      }`}
                    >
                      · বেসিক ভিত্তি
                    </span>
                  )}
                </button>
              ))}
            </aside>

            {/* Active Topic Detail */}
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-7 space-y-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold text-blue-600">
                      Topic #{activeTopic.order} · {activeTopic.titleEn}
                      {activeTopic.levelTag === 'Zero Basic' ? ' · Zero Basic Foundation' : ''}
                    </span>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5 bangla-text">
                  {activeTopic.titleBn}
                </h2>
                <p className="text-sm text-slate-600 mt-1 bangla-text">{activeTopic.summaryBn}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSaveBookmark({
                    itemType: 'grammar',
                    titleEn: activeTopic.titleEn,
                    meaningBn: activeTopic.summaryBn,
                  })
                }
                className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer bangla-text"
              >
                <Bookmark className="w-4 h-4" /> বুকমার্ক করুন
              </button>
            </div>

            <div className="bg-blue-50/70 rounded-xl p-4 border border-blue-100">
              <p className="text-xs font-bold text-blue-700 bangla-text mb-1">সহজ বাংলা ব্যাখ্যা</p>
              <p className="text-sm text-slate-800 leading-relaxed bangla-text">
                {activeTopic.explanationBn}
              </p>
            </div>

            {/* Rules & Formulas */}
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 bangla-text">
                মূল নিয়ম ও সূত্র (Formulas)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {activeTopic.rules.map((r, idx) => (
                  <div key={idx} className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-1.5">
                    <p className="text-sm font-bold text-slate-900 bangla-text">{r.titleBn}</p>
                    <p className="text-xs font-mono bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-blue-800 font-semibold">
                      {r.formula}
                    </p>
                    <p className="text-xs text-slate-600 bangla-text">{r.noteBn}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Examples */}
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 bangla-text">
                বাস্তব উদাহরণ ও উচ্চারণ
              </h3>
              <div className="space-y-3">
                {activeTopic.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl p-4 border border-slate-200 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-base font-bold text-slate-900">{ex.english}</p>
                      <p className="text-xs text-blue-700 font-medium bangla-text">
                        উচ্চারণ: {ex.pronunciationBn}
                      </p>
                      <p className="text-sm text-slate-600 bangla-text">অর্থ: {ex.bangla}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playEnglishAudio(ex.english, { rate: 0.85 })}
                      className="w-10 h-10 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label="Listen example"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Practice Prompt */}
            <div className="bg-sky-50 border border-sky-100 rounded-xl p-4">
              <p className="text-xs font-bold text-sky-800 bangla-text mb-1">নিজের অনুশীলন</p>
              <p className="text-sm text-slate-800 bangla-text">{activeTopic.practicePromptBn}</p>
            </div>

            {/* Mini Quiz */}
            {activeTopic.quiz.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <h3 className="text-base font-extrabold text-slate-900 bangla-text">
                  টপিক কুইজ
                </h3>
                {activeTopic.quiz.map((q, qIdx) => {
                  const key = `${activeTopic.id}-${qIdx}`;
                  const selected = quizChoice[key];
                  return (
                    <div key={key} className="space-y-2.5">
                      <p className="text-sm font-bold text-slate-900 bangla-text">
                        {q.questionBn}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, oIdx) => {
                          const isSel = selected === oIdx;
                          const isCorr = oIdx === q.correctIndex;
                          let cls = 'border-slate-200 bg-white hover:border-blue-300 text-slate-800';
                          if (selected !== undefined) {
                            if (isCorr) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                            else if (isSel) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setQuizChoice((prev) => ({ ...prev, [key]: oIdx }))}
                              className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-sm font-semibold cursor-pointer transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {selected !== undefined && (
                        <div className="space-y-1.5">
                          {selected === q.correctIndex && (
                            <p className="text-xs font-extrabold text-emerald-700 bangla-text">
                              অভিনন্দন! আপনার প্রচেষ্টা ও মনোযোগ সত্যিই প্রশংসনীয়—এভাবেই এগিয়ে যান!
                            </p>
                          )}
                          <p className="text-xs text-slate-600 bangla-text">
                            <strong>ব্যাখ্যা:</strong> {q.explanationBn}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

/* =========================================================
 * 2. DAILY QUIZ & EXAM SYSTEM PAGE (8 Modes)
 * =======================================================*/
const QUIZ_MODES: {
  id: QuizQuestionItem['quizType'];
  labelBn: string;
}[] = [
  { id: 'daily', labelBn: 'Daily Quiz' },
  { id: 'weekly', labelBn: 'Weekly Test' },
  { id: 'vocabulary', labelBn: 'Vocabulary Test' },
  { id: 'grammar', labelBn: 'Grammar Test' },
  { id: 'translation', labelBn: 'Translation Test' },
  { id: 'sentence', labelBn: 'Sentence Building Test' },
  { id: 'listening', labelBn: 'Listening Test' },
  { id: 'reading', labelBn: 'Reading Test' },
];

interface QuizExamSystemPageProps {
  quizHistory: QuizResultRecord[];
  onSaveQuizResult: (result: Omit<QuizResultRecord, 'id' | 'uid'>) => void;
  extraCmsQuizzes?: QuizQuestionItem[];
}

export const QuizExamSystemPage: React.FC<QuizExamSystemPageProps> = ({
  quizHistory,
  onSaveQuizResult,
  extraCmsQuizzes = [],
}) => {
  const [selectedMode, setSelectedMode] = useState<QuizQuestionItem['quizType']>('daily');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allQuestions = useMemo(() => {
    return [...QUIZ_SYSTEM_QUESTIONS, ...extraCmsQuizzes];
  }, [extraCmsQuizzes]);

  const modeQuestions = useMemo(
    () => allQuestions.filter((q) => q.quizType === selectedMode),
    [allQuestions, selectedMode]
  );

  const activeModeLabel =
    QUIZ_MODES.find((m) => m.id === selectedMode)?.labelBn || 'Quiz';

  const score = modeQuestions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSubmitExam = () => {
    if (modeQuestions.length === 0) return;
    setSubmitted(true);
    onSaveQuizResult({
      quizTitleBn: activeModeLabel,
      quizType: selectedMode,
      score,
      total: modeQuestions.length,
    });
  };

  const handleSelectMode = (modeId: QuizQuestionItem['quizType']) => {
    setSelectedMode(modeId);
    setAnswers({});
    setSubmitted(false);
  };

  const percentage =
    modeQuestions.length > 0 ? Math.round((score / modeQuestions.length) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1.5">
          <Trophy className="w-4 h-4" /> Quiz & Exam System · ৮টি পরীক্ষার ধরন
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
          দৈনিক কুইজ, সাপ্তাহিক টেস্ট ও পূর্ণাঙ্গ মূল্যায়ন
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 bangla-text">
          আপনার পছন্দমতো বিষয় বেছে নিয়ে পরীক্ষা দিন — সাথে সাথে সঠিক/ভুল উত্তর, বাংলা ব্যাখ্যা ও উন্নতির পরামর্শ দেখুন।
        </p>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-5 pb-1">
          {QUIZ_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMode(m.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                selectedMode === m.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              {m.labelBn}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-blue-100 p-6 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-xl font-extrabold text-slate-900">{activeModeLabel}</h2>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg font-mono-tabular">
              মোট প্রশ্ন: {modeQuestions.length}
            </span>
          </div>

          {submitted && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-blue-950 bangla-text">
                  পরীক্ষার ফলাফল: {score} / {modeQuestions.length} ({percentage}%)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-white border border-blue-200 text-blue-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> আবার দিন
                </button>
              </div>
              <p className="text-sm text-blue-900 bangla-text">
                {percentage >= 80
                  ? 'দারুণ সাফল্য! আপনার এই টপিকে প্রস্তুতি বেশ শক্তিশালী। এখন পরের লেভেলে প্র্যাকটিস করুন।'
                  : 'ভালো চেষ্টা! ভুল উত্তরগুলোর নিচের বাংলা ব্যাখ্যা পড়ে নিন এবং সংশ্লিষ্ট লেসন আরেকবার রিভিশন দিন।'}
              </p>
            </div>
          )}

          <div className="space-y-6">
            {modeQuestions.map((q, idx) => {
              const chosen = answers[q.id];
              return (
                <div key={q.id} className="space-y-3 pb-5 border-b border-slate-100 last:border-b-0">
                  {q.audioText && (
                    <div className="bg-blue-50 rounded-xl p-3.5 border border-blue-100 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-blue-800 bangla-text">
                        প্রশ্নের অডিওটি মনোযোগ দিয়ে শুনুন:
                      </span>
                      <button
                        type="button"
                        onClick={() => playEnglishAudio(q.audioText!, { rate: 0.85 })}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" /> অডিও প্লে
                      </button>
                    </div>
                  )}

                  {q.passageText && (
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-sm text-slate-800 leading-relaxed">
                      {q.passageText}
                    </div>
                  )}

                  <p className="text-base font-bold text-slate-900 bangla-text">
                    {idx + 1}. {q.questionBn}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oIdx) => {
                      const isSel = chosen === oIdx;
                      const isCorr = oIdx === q.correctIndex;
                      let cls = 'border-slate-200 bg-white hover:border-blue-300 text-slate-800';
                      if (submitted) {
                        if (isCorr) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                        else if (isSel) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else if (isSel) {
                        cls = 'border-blue-600 bg-blue-50 text-blue-900';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left text-sm font-semibold cursor-pointer transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div className="text-xs bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1 bangla-text">
                      <p className="font-bold inline-flex items-center gap-1">
                        {chosen === q.correctIndex ? (
                          <span className="text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> সঠিক উত্তর
                          </span>
                        ) : (
                          <span className="text-rose-700 inline-flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> ভুল হয়েছে · সঠিক: {q.options[q.correctIndex]}
                          </span>
                        )}
                      </p>
                      <p className="text-slate-600">{q.explanationBn}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted && modeQuestions.length > 0 && (
            <button
              type="button"
              onClick={handleSubmitExam}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> <span className="bangla-text">পরীক্ষা জমা দিন</span>
            </button>
          )}
        </div>

        {/* Quiz History Sidebar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
          <h3 className="text-base font-extrabold text-slate-900 bangla-text">
            আপনার সাম্প্রতিক কুইজ ফলাফল
          </h3>
          {quizHistory.length === 0 ? (
            <p className="text-xs text-slate-500 bangla-text">
              এখনো কোনো পরীক্ষা জমা দেওয়া হয়নি। আজকের কুইজ দিয়ে শুরু করুন!
            </p>
          ) : (
            <div className="space-y-2.5">
              {quizHistory.slice(0, 10).map((qh) => (
                <div
                  key={qh.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{qh.quizTitleBn}</p>
                    <p className="text-[11px] text-slate-500 bangla-text">
                      {qh.createdAtLabel || 'আজ'}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-blue-700 font-mono-tabular">
                    {qh.score}/{qh.total}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
