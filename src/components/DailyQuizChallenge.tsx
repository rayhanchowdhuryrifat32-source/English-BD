import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame,
  Trophy,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Bookmark,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DailyQuizQuestion } from '../types';
import { generateRandomQuizQuestions } from '../data/dailyQuizData';
import { AudioPlayerButton } from './AudioPlayerButton';

interface DailyQuizChallengeProps {
  streak: number;
  points: number;
  isTodayCompleted: boolean;
  onCompleteRound: (correctCount: number, pointsEarned: number) => boolean; // returns true if daily streak incremented
  onEarnQuestionPoint: (pts: number) => void;
  onSaveWord: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
}

export const DailyQuizChallenge: React.FC<DailyQuizChallengeProps> = ({
  streak,
  points,
  isTodayCompleted,
  onCompleteRound,
  onEarnQuestionPoint,
  onSaveWord,
}) => {
  const [questions, setQuestions] = useState<DailyQuizQuestion[]>(() =>
    generateRandomQuizQuestions(3)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answersHistory, setAnswersHistory] = useState<
    { question: DailyQuizQuestion; selectedIndex: number; isCorrect: boolean }[]
  >([]);
  const [roundPoints, setRoundPoints] = useState(0);
  const [isRoundFinished, setIsRoundFinished] = useState(false);
  const [justIncrementedStreak, setJustIncrementedStreak] = useState(false);

  const activeQuestion = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrectSelection = isAnswered && selectedOption === activeQuestion.correctIndex;

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered) return;

    const isCorrect = optionIndex === activeQuestion.correctIndex;
    setSelectedOption(optionIndex);

    if (isCorrect) {
      setRoundPoints((prev) => prev + 10);
      onEarnQuestionPoint(10);
    }

    setAnswersHistory((prev) => [
      ...prev,
      {
        question: activeQuestion,
        selectedIndex: optionIndex,
        isCorrect,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      const correctCount = answersHistory.filter((a) => a.isCorrect).length;
      const bonus = correctCount === questions.length ? 10 : 0;
      if (bonus > 0) {
        setRoundPoints((prev) => prev + bonus);
        onEarnQuestionPoint(bonus);
      }

      const streakIncreased = onCompleteRound(correctCount, bonus);
      setJustIncrementedStreak(streakIncreased);
      setIsRoundFinished(true);

      if (correctCount >= 2 || streakIncreased) {
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.65 },
        });
      }
    }
  };

  const handleStartNewRound = () => {
    const usedIds = questions.map((q) => q.id);
    setQuestions(generateRandomQuizQuestions(3, usedIds));
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswersHistory([]);
    setRoundPoints(0);
    setIsRoundFinished(false);
    setJustIncrementedStreak(false);
  };

  const correctTotal = answersHistory.filter((a) => a.isCorrect).length;

  return (
    <section id="daily-quiz" className="py-14 bg-gradient-to-b from-blue-50/75 to-indigo-50/40 border-b border-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 max-w-4xl mx-auto mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
              <span>Daily Vocabulary Challenge</span>
              <span aria-hidden="true">·</span>
              <span>3 Random Questions</span>
              <span aria-hidden="true">·</span>
              <span>English to Bangla</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              দৈনিক ভোকাবুলারি কুইজ চ্যালেঞ্জ
            </h2>
            <p className="text-sm text-slate-600 mt-1 bangla-text">
              প্রতিদিন ৩টি এলোমেলো ইংরেজি শব্দের সঠিক বাংলা অর্থ বেছে নিয়ে পয়েন্ট অর্জন করুন এবং আপনার স্ট্রিক ধরে রাখুন।
            </p>
          </div>

          {/* Live Stats Strip */}
          <div className="flex items-center gap-6 py-2.5 px-4 bg-white rounded-2xl border border-indigo-200/70 shadow-xs shrink-0 self-start md:self-auto">
            <div className="flex items-center gap-2">
              <Flame
                className={`w-5 h-5 ${streak > 0 ? 'text-amber-500 fill-amber-500 animate-pulse' : 'text-indigo-300'}`}
              />
              <div>
                <span className="text-[11px] text-slate-500 block leading-none">দৈনিক স্ট্রিক</span>
                <motion.span
                  key={streak}
                  initial={{ scale: 0.85 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  className="text-base font-extrabold text-slate-900 tabular-nums inline-block"
                >
                  {streak} দিন
                </motion.span>
              </div>
            </div>

            <div className="w-px h-7 bg-indigo-100" aria-hidden="true" />

            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-indigo-600" />
              <div>
                <span className="text-[11px] text-slate-500 block leading-none">মোট পয়েন্ট</span>
                <motion.span
                  key={points}
                  initial={{ scale: 0.85 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  className="text-base font-extrabold text-indigo-700 tabular-nums inline-block"
                >
                  {points} pts
                </motion.span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Quiz Card */}
        <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-indigo-200/80 shadow-[0_10px_32px_-12px_rgba(49,46,129,0.14)] overflow-hidden">
          <AnimatePresence mode="wait">
          {!isRoundFinished ? (
            <motion.div
              key={activeQuestion.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 sm:p-8 space-y-6"
            >
              {/* Top Progress Row */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-bold text-slate-800 tabular-nums">
                    প্রশ্ন {currentIndex + 1} / {questions.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <span>{isTodayCompleted ? 'অতিরিক্ত প্র্যাকটিস রাউন্ড' : 'আজকের দৈনিক চ্যালেঞ্জ'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-indigo-700 tabular-nums">
                      এই রাউন্ডে: +{roundPoints} pts
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 bg-indigo-100/80 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-600 via-blue-500 to-teal-500 rounded-full"
                    initial={false}
                    animate={{
                      width: `${((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100}%`,
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  />
                </div>
              </div>

              {/* Word Prompt Area */}
              <div className="py-5 px-5 sm:px-6 bg-gradient-to-r from-indigo-50/80 to-sky-50/70 rounded-xl border border-indigo-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{activeQuestion.partOfSpeech}</span>
                    <span aria-hidden="true">·</span>
                    <span className="bangla-text font-semibold text-indigo-700">
                      উচ্চারণ: "{activeQuestion.phoneticBangla}"
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {activeQuestion.english}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 bangla-text">
                    নিচের কোনটি এই শব্দটির সঠিক বাংলা অর্থ?
                  </p>
                </div>

                <AudioPlayerButton
                  text={activeQuestion.english}
                  showSpeedToggle={true}
                  label="শুনুন"
                  size="md"
                />
              </div>

              {/* 4 Bengali Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeQuestion.options.map((optionText, idx) => {
                  const isThisSelected = selectedOption === idx;
                  const isThisCorrect = idx === activeQuestion.correctIndex;

                  let btnClass =
                    'bg-white hover:bg-indigo-50/60 border-slate-200 text-slate-800 hover:border-indigo-400';

                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnClass =
                        'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-1 ring-emerald-400';
                    } else if (isThisSelected && !isThisCorrect) {
                      btnClass =
                        'bg-rose-50 border-rose-400 text-rose-950 font-semibold';
                    } else {
                      btnClass = 'bg-slate-50/70 border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <motion.button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      whileHover={!isAnswered ? { y: -2, scale: 1.008 } : undefined}
                      whileTap={!isAnswered ? { scale: 0.985 } : undefined}
                      onClick={() => handleSelectOption(idx)}
                      className={`min-h-[54px] px-4 py-3 rounded-xl border text-left text-sm sm:text-base transition-colors duration-150 flex items-center justify-between gap-3 bangla-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${btnClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 transition-colors ${
                            isAnswered && isThisCorrect
                              ? 'bg-emerald-600 text-white'
                              : isAnswered && isThisSelected
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{optionText}</span>
                      </div>

                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Instant Answer Explanation & Next Action */}
              <AnimatePresence>
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="pt-4 border-t border-slate-200 space-y-4"
                >
                  <div
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isCorrectSelection
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50/80 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div className="space-y-1 bangla-text">
                      <p className="text-sm font-bold flex items-center gap-1.5">
                        {isCorrectSelection ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                            <span>সঠিক উত্তর! +১০ পয়েন্ট যোগ হয়েছে।</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                            <span>
                              ভুল উত্তর — "{activeQuestion.english}" অর্থ "{activeQuestion.correctBangla}"
                            </span>
                          </>
                        )}
                      </p>
                      <p className="text-xs text-slate-700 font-sans">
                        Example: "{activeQuestion.exampleEnglish}"
                      </p>
                      <p className="text-xs text-slate-600">{activeQuestion.exampleBangla}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <AudioPlayerButton text={activeQuestion.exampleEnglish} size="sm" label="বাক্য শুনুন" />
                      <button
                        type="button"
                        onClick={() =>
                          onSaveWord({
                            english: activeQuestion.english,
                            bangla: activeQuestion.correctBangla,
                            phoneticBangla: activeQuestion.phoneticBangla,
                          })
                        }
                        title="Save word to notebook"
                        className="p-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {currentIndex < questions.length - 1
                          ? 'পরবর্তী প্রশ্ন (Next)'
                          : 'ফলাফল দেখুন (Finish)'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              )}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* Round Summary Screen */
            <motion.div
              key="round-summary"
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    {justIncrementedStreak
                      ? 'দৈনিক চ্যালেঞ্জ সম্পন্ন · স্ট্রিক +১ বেড়েছে'
                      : 'কুইজ রাউন্ড সম্পন্ন'}
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    {correctTotal === 3
                      ? 'অসাধারণ! ৩টির মধ্যে ৩টিই সঠিক হয়েছে!'
                      : correctTotal === 2
                      ? 'দারুণ হয়েছে! ৩টির মধ্যে ২টি সঠিক।'
                      : 'ভালো প্রচেষ্টা! প্রতিদিন অনুশীলনে উন্নতি হবে।'}
                  </h3>
                  <p className="text-sm text-slate-600 bangla-text">
                    {correctTotal === 3
                      ? 'পারফেক্ট স্কোরের জন্য অতিরিক্ত +১০ বোনাস পয়েন্ট পেয়েছেন!'
                      : 'নিচের শব্দগুলোর উচ্চারণ শুনে নোটবুকে সেভ করে রাখতে পারেন।'}
                  </p>
                </div>

                <div className="flex items-center gap-4 bg-slate-50 px-5 py-3 rounded-xl border border-slate-200 shrink-0">
                  <div className="text-center">
                    <span className="text-[11px] text-slate-500 block">স্কোর</span>
                    <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                      {correctTotal}/{questions.length}
                    </span>
                  </div>
                  <div className="w-px h-8 bg-slate-200" aria-hidden="true" />
                  <div className="text-center">
                    <span className="text-[11px] text-slate-500 block">অর্জিত পয়েন্ট</span>
                    <span className="text-xl font-extrabold text-emerald-700 tabular-nums">
                      +{roundPoints}
                    </span>
                  </div>
                  <div className="w-px h-8 bg-slate-200" aria-hidden="true" />
                  <div className="text-center">
                    <span className="text-[11px] text-slate-500 block">স্ট্রিক</span>
                    <span className="text-xl font-extrabold text-amber-600 tabular-nums">
                      {streak}d
                    </span>
                  </div>
                </div>
              </div>

              {/* 3-Word Review List */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  আজকের ৩টি শব্দের রিভিউ (Word Review)
                </span>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                  {answersHistory.map((entry, idx) => (
                    <div
                      key={entry.question.id}
                      className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {entry.isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-500" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-slate-900">
                              {idx + 1}. {entry.question.english}
                            </span>
                            <span className="text-xs text-slate-400">
                              ({entry.question.partOfSpeech})
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-emerald-800 bangla-text">
                            {entry.question.correctBangla}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {entry.question.exampleEnglish}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                        <AudioPlayerButton text={entry.question.english} size="sm" />
                        <button
                          type="button"
                          onClick={() =>
                            onSaveWord({
                              english: entry.question.english,
                              bangla: entry.question.correctBangla,
                              phoneticBangla: entry.question.phoneticBangla,
                            })
                          }
                          title="Save to Notebook"
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          <span>সেভ</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Round CTA */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-xs text-slate-500 bangla-text">
                  {isTodayCompleted
                    ? '✅ আজকের দৈনিক স্ট্রিক নিশ্চিত হয়েছে! আরও পয়েন্ট পেতে নতুন সেট খেলতে পারেন।'
                    : 'প্রতিদিন অন্তত ১টি কুইজ শেষ করলে স্ট্রিক বজায় থাকবে।'}
                </span>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleStartNewRound}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>নতুন ৩টি শব্দ দিয়ে খেলুন (New Set)</span>
                </motion.button>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
