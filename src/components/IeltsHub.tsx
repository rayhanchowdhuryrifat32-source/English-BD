import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Timer,
  RotateCcw,
  Sparkles,
  Bookmark,
  Mic,
  FileText,
  Loader2,
  AlertCircle,
  TrendingUp,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { IELTS_CUE_CARDS, IELTS_FLASHCARDS, MOCK_TEST_QUESTIONS } from '../data/courseData';
import { AudioPlayerButton } from './AudioPlayerButton';
import { CueCard, IeltsEssayEvaluation, VocabularyFlashcard } from '../types';

const ESSAY_SAMPLE_PROMPTS = [
  {
    id: 'social-media',
    labelBn: 'প্রযুক্তি ও তরুণ সমাজ',
    prompt:
      'Many young people spend several hours a day on social media platforms. Do the advantages of this trend outweigh the disadvantages?',
    sampleDraft:
      'Nowadays, many young people in Bangladesh use social media like Facebook and YouTube for a long time every day. On the one hand, social media is helpful because students can learn English, watch educational videos, and stay connected with friends who live abroad. For example, many learners follow online teachers to prepare for IELTS. On the other hand, spending too much time on phones can waste study time and reduce sleep quality. Sometimes young people also compare themselves with others and feel stressed. In my opinion, although social media gives good learning opportunities, the disadvantages are bigger if young people do not control their screen time.',
  },
  {
    id: 'urban-traffic',
    labelBn: 'শহুরে যানজট ও সমাধান',
    prompt:
      'Traffic congestion in major cities is worsening rapidly. What are the main causes of this problem, and what practical solutions can governments implement?',
    sampleDraft:
      'Traffic jam is a very big problem in big cities like Dhaka. Every day, office workers and students lose hours on the road. One main reason is that there are too many private cars and rickshaws, while public buses are not enough or comfortable. Another cause is poor traffic management and illegal parking on main roads. To solve this issue, the government should invest more in metro rail and modern buses so people leave their private cars at home. Moreover, strict traffic laws and better road planning can reduce congestion significantly.',
  },
  {
    id: 'study-abroad',
    labelBn: 'বিদেশে উচ্চশিক্ষা',
    prompt:
      'Some students prefer to pursue higher education abroad, while others believe local universities offer equal career prospects. Discuss both views and give your own opinion.',
    sampleDraft:
      'In recent years, thousands of Bangladeshi students go to the UK, Canada, or Australia for higher studies. People who support studying abroad say foreign universities have modern research facilities, practical teaching methods, and global job opportunities. Conversely, others argue that local public and private universities are much cheaper and help students build strong local networks inside the country. Personally, I believe studying abroad gives valuable international exposure, provided students choose a recognized degree and plan their finances wisely.',
  },
];

const IELTS_TABS = [
  { id: 'cue-cards', label: 'Speaking Cue Cards (ব্যান্ড ৮+ স্যাম্পল)' },
  { id: 'vocabulary', label: 'Band 7.5+ Vocabulary Flashcards' },
  { id: 'mock-test', label: 'IELTS Mini Mock Quiz' },
  { id: 'essay-evaluator', label: 'Essay Evaluator (AI ব্যান্ড)' },
] as const;

interface IeltsHubProps {
  onSaveWord: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
  onPracticeSpeechWithMic: (text: string) => void;
}

export const IeltsHub: React.FC<IeltsHubProps> = ({ onSaveWord, onPracticeSpeechWithMic }) => {
  const [activeIeltsTab, setActiveIeltsTab] = useState<
    'cue-cards' | 'vocabulary' | 'mock-test' | 'essay-evaluator'
  >('cue-cards');

  // Cue Cards state
  const [selectedCueIndex, setSelectedCueIndex] = useState(0);
  const [prepTimeLeft, setPrepTimeLeft] = useState(60); // 1 min prep
  const [isPrepRunning, setIsPrepRunning] = useState(false);
  const activeCue: CueCard = IELTS_CUE_CARDS[selectedCueIndex] || IELTS_CUE_CARDS[0];

  // Flashcards state
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const activeCard: VocabularyFlashcard = IELTS_FLASHCARDS[flashcardIndex] || IELTS_FLASHCARDS[0];

  // Mock Test state
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  // Essay Evaluator state
  const [selectedEssayPresetId, setSelectedEssayPresetId] = useState(ESSAY_SAMPLE_PROMPTS[0].id);
  const [essayTaskType, setEssayTaskType] = useState<'Task 2' | 'Task 1'>('Task 2');
  const [essayPrompt, setEssayPrompt] = useState(ESSAY_SAMPLE_PROMPTS[0].prompt);
  const [essayText, setEssayText] = useState('');
  const [isEvaluatingEssay, setIsEvaluatingEssay] = useState(false);
  const [essayError, setEssayError] = useState<string | null>(null);
  const [essayEvaluation, setEssayEvaluation] = useState<IeltsEssayEvaluation | null>(null);
  const [savedVocabWords, setSavedVocabWords] = useState<Record<string, boolean>>({});

  // 1-Minute Prep Timer
  useEffect(() => {
    let interval: any = null;
    if (isPrepRunning && prepTimeLeft > 0) {
      interval = setInterval(() => {
        setPrepTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (prepTimeLeft === 0 && isPrepRunning) {
      setIsPrepRunning(false);
      alert('১ মিনিটের প্রস্তুতি সময় শেষ! এখন একটানা ২ মিনিট কথা বলুন।');
    }
    return () => clearInterval(interval);
  }, [isPrepRunning, prepTimeLeft]);

  const handleStartPrep = () => {
    if (prepTimeLeft === 0) setPrepTimeLeft(60);
    setIsPrepRunning(true);
  };

  const handleResetPrep = () => {
    setIsPrepRunning(false);
    setPrepTimeLeft(60);
  };

  // Mock quiz handler
  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    if (isQuizSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    let correctCount = 0;
    MOCK_TEST_QUESTIONS.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswerIndex) {
        correctCount++;
      }
    });
    setScore(correctCount);
    setIsQuizSubmitted(true);

    if (correctCount >= 4) {
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  };

  const handleResetQuiz = () => {
    setUserAnswers({});
    setIsQuizSubmitted(false);
    setScore(0);
  };

  // Band score estimation from quiz
  const estimatedBand =
    score === 5 ? 'Band 8.5' : score === 4 ? 'Band 7.5' : score === 3 ? 'Band 6.5' : 'Band 5.5';

  // Essay word count & handler
  const essayWordCount = essayText.trim() ? essayText.trim().split(/\s+/).filter(Boolean).length : 0;

  const handleSelectEssayPreset = (presetId: string) => {
    const found = ESSAY_SAMPLE_PROMPTS.find((item) => item.id === presetId);
    if (!found) return;
    setSelectedEssayPresetId(presetId);
    setEssayPrompt(found.prompt);
    setEssayError(null);
  };

  const handleLoadSampleEssay = () => {
    const found =
      ESSAY_SAMPLE_PROMPTS.find((item) => item.id === selectedEssayPresetId) || ESSAY_SAMPLE_PROMPTS[0];
    setEssayPrompt(found.prompt);
    setEssayText(found.sampleDraft);
    setEssayError(null);
    setEssayEvaluation(null);
  };

  const handleEvaluateEssay = async () => {
    if (essayWordCount < 15) {
      setEssayError('অনুগ্রহ করে মূল্যায়নের জন্য অন্তত ১৫টি শব্দের একটি ছোট রচনা (essay) লিখুন।');
      return;
    }

    setIsEvaluatingEssay(true);
    setEssayError(null);

    try {
      const response = await fetch('/api/ielts-essay-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: essayPrompt,
          essay: essayText,
          taskType: essayTaskType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || data?.details || 'Failed to evaluate essay.');
      }

      setEssayEvaluation(data);
      if (typeof data?.overallBand === 'number' && data.overallBand >= 7) {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    } catch (err: any) {
      setEssayError(
        err?.message || 'রচনা মূল্যায়ন করতে সমস্যা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'
      );
    } finally {
      setIsEvaluatingEssay(false);
    }
  };

  return (
    <section id="ielts" className="py-16 bg-gradient-to-b from-sky-50/65 to-indigo-50/45 border-b border-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
            <span>Complete IELTS Masterclass</span>
            <span aria-hidden="true">·</span>
            <span>Band 8+ Target</span>
            <span aria-hidden="true">·</span>
            <span className="text-teal-700">British Council & IDP Aligned</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            IELTS কমপ্লিট মাস্টারক্লাস (Speaking, Vocab & Mock)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text">
            আইইএলটিএস পরীক্ষায় সর্বোচ্চ ব্যান্ড স্কোর অর্জনের জন্য প্রস্তুতকৃত সম্পূর্ণ মডিউল। কিউ কার্ড স্যাম্পল অডিও
            উত্তর, ব্যান্ড ৭+ ভোকাবুলারি ফ্ল্যাশকার্ড এবং তাৎক্ষণিক ব্যান্ড স্কোরসহ রিয়েল মক টেস্ট।
          </p>
        </div>

        {/* Tab Controls with spring layoutId pill */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 bg-white rounded-2xl border border-indigo-200/80 shadow-xs max-w-full overflow-x-auto gap-1">
            {IELTS_TABS.map((tab) => {
              const isActive = activeIeltsTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveIeltsTab(tab.id)}
                  className={`relative px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    isActive ? 'text-white' : 'text-slate-600 hover:text-indigo-800'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="ielts-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-teal-600 rounded-xl shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animated Tab Views */}
        <AnimatePresence mode="wait">
          {/* TAB 1: CUE CARDS */}
          {activeIeltsTab === 'cue-cards' && (
            <motion.div
              key="tab-cue-cards"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6 max-w-5xl mx-auto"
            >
              {/* Card selector */}
              <div className="flex flex-wrap gap-2 justify-center">
                {IELTS_CUE_CARDS.map((card, idx) => (
                  <motion.button
                    key={card.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    onClick={() => {
                      setSelectedCueIndex(idx);
                      handleResetPrep();
                    }}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                      selectedCueIndex === idx
                        ? 'bg-indigo-50 text-indigo-900 border-indigo-400 font-extrabold ring-1 ring-indigo-300'
                        : 'bg-white text-slate-700 hover:bg-indigo-50/40 border-slate-200'
                    }`}
                  >
                    <span>টপিক {idx + 1}: {card.topic.slice(0, 28)}...</span>
                  </motion.button>
                ))}
              </div>

              {/* Cue Card Container */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCue.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.24 }}
                  className="bg-white rounded-3xl border border-indigo-200/80 shadow-sm p-6 sm:p-8 space-y-6"
                >
                  {/* Question & 1-Minute Prep Box */}
                  <div className="p-5 rounded-2xl bg-indigo-50/65 border border-indigo-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-200/70 pb-3">
                      <div>
                        <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider block mb-1">
                          Candidate Task Card (IELTS Speaking Part 2)
                        </span>
                        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                          {activeCue.topic}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-0.5">
                          {activeCue.topicBn}
                        </p>
                      </div>

                      {/* 1-Min Prep Timer Component */}
                      <div className="flex items-center gap-3 bg-white px-3.5 py-2 rounded-xl border border-emerald-200 shrink-0 shadow-xs">
                        <Timer className={`w-4 h-4 ${isPrepRunning ? 'text-green-600 animate-pulse' : 'text-emerald-600'}`} />
                        <div>
                          <span className="text-[10px] text-slate-400 block uppercase font-bold">১ মিনিট প্রস্তুতি</span>
                          <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                            {prepTimeLeft}s বাকি
                          </span>
                        </div>
                        {!isPrepRunning ? (
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleStartPrep}
                            className="px-2.5 py-1 text-xs bg-emerald-600 text-white font-bold rounded-md hover:bg-emerald-700 transition-colors cursor-pointer"
                          >
                            শুরু
                          </motion.button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleResetPrep}
                            className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                            title="Reset"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Sub-prompts */}
                    <div className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                      <span className="font-bold text-slate-900 block">You should say:</span>
                      <ul className="list-disc list-inside space-y-1 text-slate-700">
                        {activeCue.prompts.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Band 8+ Sample Answer */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-emerald-600" />
                        Examiner Certified Band 8.5 Model Answer
                      </span>

                      <div className="flex items-center gap-2">
                        <AudioPlayerButton
                          text={activeCue.band8SampleAnswer}
                          showSpeedToggle={true}
                          label="সম্পূর্ণ উত্তর অডিও শুনুন"
                          size="md"
                        />

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => onPracticeSpeechWithMic(activeCue.band8SampleAnswer.slice(0, 120))}
                          className="flex items-center gap-1 px-3 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>মাইকে প্র্যাকটিস</span>
                        </motion.button>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-emerald-50/35 border border-emerald-200/70 text-slate-900 text-sm sm:text-base leading-relaxed space-y-3 font-serif">
                      <p>{activeCue.band8SampleAnswer}</p>
                    </div>

                    {/* Bengali Meaning of Sample Answer */}
                    <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-200/80 text-xs sm:text-sm text-slate-800 bangla-text leading-relaxed">
                      <span className="font-bold text-emerald-900 block mb-1">বাংলা ভাবার্থ ও সারসংক্ষেপ:</span>
                      {activeCue.sampleAnswerBn}
                    </div>
                  </div>

                  {/* Band 8+ High Scoring Vocabulary from this Cue Card */}
                  <div className="p-4 rounded-xl bg-emerald-50/30 border border-emerald-200/70">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2.5">
                      এই উত্তরের ৫টি ব্যান্ড ৮+ শব্দ ও অর্থ (Lexical Resource):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {activeCue.keyVocabulary.map((item, idx) => (
                        <motion.div
                          key={idx}
                          whileHover={{ y: -2 }}
                          transition={{ duration: 0.16 }}
                          className="p-2.5 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 text-xs transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-emerald-900">{item.word}</span>
                            <AudioPlayerButton text={item.word} size="sm" />
                          </div>
                          <p className="text-slate-600 bangla-text mt-0.5">{item.meaningBn}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Examiner Secrets */}
                  <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 bangla-text">
                    <span className="font-bold text-amber-900 block mb-1">
                      💡 এক্সামিনারদের সিক্রেট টিপস (Band 8 Criteria):
                    </span>
                    {activeCue.examinerTipsBn}
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {/* TAB 2: VOCABULARY FLASHCARDS */}
          {activeIeltsTab === 'vocabulary' && (
            <motion.div
              key="tab-vocabulary"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="tabular-nums font-medium">
                  Card {flashcardIndex + 1} of {IELTS_FLASHCARDS.length}
                </span>
                <span className="font-bold text-emerald-700">{activeCard.targetBand} Focus</span>
              </div>

              {/* Interactive Flashcard */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCard.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.22 }}
                  whileHover={{ y: -3 }}
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="bg-white rounded-3xl border border-slate-200 shadow-md p-8 sm:p-10 min-h-[300px] flex flex-col justify-between cursor-pointer hover:border-emerald-400 transition-colors text-center relative"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-bold uppercase tracking-wider text-slate-500">
                      {activeCard.partOfSpeech}
                    </span>
                    <span className="text-emerald-700 font-semibold">ক্লিক করে উল্টান (Flip Card)</span>
                  </div>

                  <AnimatePresence mode="wait">
                    {!isFlipped ? (
                      /* Front Side */
                      <motion.div
                        key="front"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="py-6 space-y-3"
                      >
                        <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                          {activeCard.word}
                        </h3>
                        <p className="text-sm font-mono text-slate-500">{activeCard.phonetic}</p>
                        <p className="text-xs text-emerald-800 font-semibold bangla-text">
                          বাংলা উচ্চারণ: "{activeCard.phoneticBangla}"
                        </p>
                        <div className="pt-2" onClick={(e) => e.stopPropagation()}>
                          <AudioPlayerButton text={activeCard.word} showSpeedToggle={true} label="শুনুন" size="md" />
                        </div>
                      </motion.div>
                    ) : (
                      /* Back Side */
                      <motion.div
                        key="back"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="py-6 space-y-4"
                      >
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase">খাঁটি বাংলা অর্থ:</span>
                          <p className="text-xl sm:text-2xl font-bold text-emerald-900 bangla-text mt-1">
                            {activeCard.meaningBn}
                          </p>
                        </div>

                        <div className="p-3.5 bg-[#FCFBF7] rounded-xl border border-slate-200 text-left text-xs sm:text-sm space-y-1">
                          <p className="font-bold text-slate-900">"{activeCard.exampleEnglish}"</p>
                          <p className="text-slate-600 bangla-text">{activeCard.exampleBn}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSaveWord({
                          english: activeCard.word,
                          bangla: activeCard.meaningBn,
                          phoneticBangla: activeCard.phoneticBangla,
                        });
                      }}
                      className="flex items-center gap-1 text-xs text-slate-600 hover:text-emerald-700 font-semibold cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>নোটবুকে সেভ করুন</span>
                    </motion.button>
                    <span className="text-xs text-slate-400">Tap to see translation</span>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Flashcard Navigation */}
              <div className="flex items-center justify-between gap-4">
                <motion.button
                  type="button"
                  whileHover={flashcardIndex > 0 ? { scale: 1.03 } : undefined}
                  whileTap={flashcardIndex > 0 ? { scale: 0.97 } : undefined}
                  disabled={flashcardIndex === 0}
                  onClick={() => {
                    setFlashcardIndex((prev) => prev - 1);
                    setIsFlipped(false);
                  }}
                  className="px-4 py-2 text-xs font-bold bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors disabled:opacity-40 cursor-pointer"
                >
                  পূর্ববর্তী কার্ড
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={flashcardIndex < IELTS_FLASHCARDS.length - 1 ? { scale: 1.03 } : undefined}
                  whileTap={flashcardIndex < IELTS_FLASHCARDS.length - 1 ? { scale: 0.97 } : undefined}
                  disabled={flashcardIndex === IELTS_FLASHCARDS.length - 1}
                  onClick={() => {
                    setFlashcardIndex((prev) => prev + 1);
                    setIsFlipped(false);
                  }}
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl transition-colors disabled:opacity-40 cursor-pointer shadow-xs"
                >
                  পরবর্তী শব্দ কার্ড
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* TAB 3: MINI MOCK QUIZ */}
          {activeIeltsTab === 'mock-test' && (
            <motion.div
              key="tab-mock-test"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl mx-auto space-y-6"
            >
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="border-b border-slate-100 pb-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      IELTS Interactive Diagnostic Quiz
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 bangla-text">
                      লিসেনিং, রিডিং, স্পিকিং ও গ্রামারের ৫টি বাস্তবধর্মী প্রশ্ন
                    </p>
                  </div>

                  <AnimatePresence>
                    {isQuizSubmitted && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                        className="text-right bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-200"
                      >
                        <span className="text-[11px] text-emerald-700 font-semibold block">
                          আনুমানিক ব্যান্ড স্কোর
                        </span>
                        <span className="text-xl font-extrabold text-emerald-700 font-mono">
                          {estimatedBand}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Questions List */}
                <div className="space-y-6">
                  {MOCK_TEST_QUESTIONS.map((q, qIdx) => {
                    const selected = userAnswers[q.id];
                    const isCorrect = isQuizSubmitted && selected === q.correctAnswerIndex;

                    return (
                      <motion.div
                        key={q.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: qIdx * 0.05 }}
                        className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-[#FCFBF7] space-y-3"
                      >
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-bold text-emerald-700 uppercase">
                            প্রশ্ন {qIdx + 1} ({q.section})
                          </span>
                          <AudioPlayerButton text={q.question} size="sm" />
                        </div>

                        <p className="text-sm sm:text-base font-bold text-slate-900">
                          {q.question}
                        </p>
                        <p className="text-xs text-slate-600 bangla-text">
                          {q.questionBn}
                        </p>

                        {/* Options */}
                        <div className="space-y-2 pt-1">
                          {q.options.map((opt, optIdx) => {
                            const isOptionSelected = selected === optIdx;
                            let optStyle = 'bg-white hover:bg-emerald-50/40 border-slate-200 text-slate-800';

                            if (isQuizSubmitted) {
                              if (optIdx === q.correctAnswerIndex) {
                                optStyle = 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                              } else if (isOptionSelected) {
                                optStyle = 'bg-rose-100 border-rose-400 text-rose-950 line-through';
                              }
                            } else if (isOptionSelected) {
                              optStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-1 ring-emerald-300';
                            }

                            return (
                              <motion.button
                                key={optIdx}
                                type="button"
                                whileHover={!isQuizSubmitted ? { x: 2 } : undefined}
                                whileTap={!isQuizSubmitted ? { scale: 0.985 } : undefined}
                                onClick={() => handleSelectAnswer(q.id, optIdx)}
                                className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition-colors cursor-pointer ${optStyle}`}
                              >
                                <span className="font-mono font-bold mr-2">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span>{opt}</span>
                              </motion.button>
                            );
                          })}
                        </div>

                        {/* Post-submission explanation */}
                        <AnimatePresence>
                          {isQuizSubmitted && (
                            <motion.div
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.22 }}
                              className="p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-700 bangla-text mt-2"
                            >
                              <span className="font-bold text-slate-900 block mb-0.5">
                                {isCorrect ? '✅ সঠিক উত্তর!' : '❌ ভুল উত্তর। সঠিক উত্তর ও ব্যাখ্যা:'}
                              </span>
                              {q.explanationBn}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  {!isQuizSubmitted ? (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSubmitQuiz}
                      disabled={Object.keys(userAnswers).length === 0}
                      className="px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                    >
                      কুইজ সাবমিট করুন ও ব্যান্ড দেখুন
                    </motion.button>
                  ) : (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleResetQuiz}
                      className="flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>আবার কুইজ দিন</span>
                    </motion.button>
                  )}

                  <span className="text-xs text-slate-400 tabular-nums">
                    {Object.keys(userAnswers).length} / {MOCK_TEST_QUESTIONS.length} উত্তর দেওয়া হয়েছে
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: AI IELTS ESSAY EVALUATOR */}
          {activeIeltsTab === 'essay-evaluator' && (
            <motion.div
              key="tab-essay-evaluator"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-4xl mx-auto space-y-6"
            >
              {/* Prompt Selection & Composer Card */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                      <FileText className="w-3.5 h-3.5" />
                      <span>IELTS Writing Band Simulator</span>
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      IELTS Essay Evaluator (রাইটিং টেস্ট ও ব্যান্ড স্কোর)
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-0.5">
                      একটি ছোট প্যারাগ্রাফ বা সম্পূর্ণ Essay লিখুন — ৪টি অফিশিয়াল IELTS মানদণ্ডে সম্ভাব্য ব্যান্ড স্কোর, ভুল সংশোধন এবং Band 8+ আপগ্রেড পাবেন।
                    </p>
                  </div>

                  {/* Task Type Toggle */}
                  <div className="inline-flex p-1 bg-[#FAF9F5] rounded-xl border border-slate-200 shrink-0 self-start sm:self-center">
                    {(['Task 2', 'Task 1'] as const).map((task) => (
                      <motion.button
                        key={task}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setEssayTaskType(task)}
                        className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          essayTaskType === task
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {task}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Sample Topic Presets */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      জনপ্রিয় টপিক বেছে নিন অথবা নিজের প্রশ্ন লিখুন:
                    </span>
                    <button
                      type="button"
                      onClick={handleLoadSampleEssay}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2 cursor-pointer whitespace-nowrap"
                    >
                      স্যাম্পল উত্তর লোড করুন (Try Demo Essay)
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ESSAY_SAMPLE_PROMPTS.map((preset) => (
                      <motion.button
                        key={preset.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSelectEssayPreset(preset.id)}
                        className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap bangla-text ${
                          selectedEssayPresetId === preset.id
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-400 ring-1 ring-emerald-200'
                            : 'bg-[#FCFBF7] text-slate-700 border-slate-200 hover:bg-emerald-50/40'
                        }`}
                      >
                        {preset.labelBn}
                      </motion.button>
                    ))}
                  </div>

                  <textarea
                    value={essayPrompt}
                    onChange={(e) => setEssayPrompt(e.target.value)}
                    rows={2}
                    placeholder="Write or paste your IELTS essay question here..."
                    className="w-full rounded-xl border border-slate-200 bg-[#FCFBF7] px-4 py-3 text-xs sm:text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-colors"
                  />
                </div>

                {/* Essay Editor */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="ielts-essay-input" className="font-bold text-slate-800">
                      আপনার লেখা ({essayTaskType} Essay / Paragraph):
                    </label>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        essayWordCount >= 60
                          ? 'text-emerald-700'
                          : essayWordCount >= 15
                            ? 'text-green-600'
                            : 'text-slate-500'
                      }`}
                    >
                      {essayWordCount} words
                    </span>
                  </div>

                  <textarea
                    id="ielts-essay-input"
                    value={essayText}
                    onChange={(e) => {
                      setEssayText(e.target.value);
                      if (essayError) setEssayError(null);
                    }}
                    rows={8}
                    placeholder="Type your English essay or paragraph here (at least 15 words). Example: Nowadays, many young people spend hours on social media..."
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm sm:text-base text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors"
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <p className="text-xs text-slate-500 bangla-text">
                      টিপস: কমপক্ষে ৬০–২৫০ শব্দের মধ্যে লিখলে ৪টি মানদণ্ডে (TR, CC, LR, GRA) সবচেয়ে নির্ভুল মূল্যায়ন পাওয়া যায়।
                    </p>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {essayText.trim().length > 0 && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            setEssayText('');
                            setEssayEvaluation(null);
                            setEssayError(null);
                          }}
                          disabled={isEvaluatingEssay}
                          className="px-4 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                        >
                          মুছুন
                        </motion.button>
                      )}

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleEvaluateEssay}
                        disabled={isEvaluatingEssay || essayWordCount < 15}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isEvaluatingEssay ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>মূল্যায়ন চলছে...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>ব্যান্ড স্কোর চেক করুন</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </div>
                </div>

                {/* Error Banner */}
                <AnimatePresence>
                  {essayError && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-xs sm:text-sm text-rose-900 bangla-text"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{essayError}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Evaluation Results Card */}
              <AnimatePresence>
                {essayEvaluation && (
                  <motion.div
                    key={`${essayEvaluation.overallBand}-${essayEvaluation.wordCount}`}
                    initial={{ opacity: 0, y: 18, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6"
                  >
                    {/* Score Summary Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-6">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                          <Award className="w-4 h-4" />
                          <span>Simulated IELTS Writing Report</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{essayEvaluation.wordCount} Words</span>
                        </div>
                        <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                          এক্সামিনার রিপোর্ট ও উন্নতির পরামর্শ
                        </h4>
                      </div>

                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.08 }}
                        className="flex items-center gap-4 bg-emerald-50/90 border border-emerald-200 rounded-2xl px-5 py-3.5 shrink-0"
                      >
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block">
                            Overall Band
                          </span>
                          <span className="text-3xl font-extrabold text-emerald-900 font-mono tabular-nums">
                            {essayEvaluation.overallBand.toFixed(1)}
                          </span>
                        </div>
                        <div className="h-10 w-px bg-emerald-200" aria-hidden="true" />
                        <div className="text-xs text-emerald-900 bangla-text">
                          <span className="font-bold block">টার্গেট ৭.৫+</span>
                          <span className="text-emerald-700">নিচের টিপস অনুসরণ করুন</span>
                        </div>
                      </motion.div>
                    </div>

                    {/* 4 Official Criterion Scores */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      {[
                        {
                          label: 'Task Response',
                          bn: 'প্রশ্নের প্রাসঙ্গিকতা',
                          score: essayEvaluation.taskResponseScore,
                        },
                        {
                          label: 'Coherence & Cohesion',
                          bn: 'বাক্যের ধারাবাহিকতা',
                          score: essayEvaluation.coherenceScore,
                        },
                        {
                          label: 'Lexical Resource',
                          bn: 'শব্দভাণ্ডারের মান',
                          score: essayEvaluation.lexicalScore,
                        },
                        {
                          label: 'Grammar Accuracy',
                          bn: 'ব্যাকরণ ও বাক্যগঠন',
                          score: essayEvaluation.grammarScore,
                        },
                      ].map((criterion, idx) => (
                        <motion.div
                          key={criterion.label}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.28, delay: idx * 0.06 }}
                          whileHover={{ y: -2 }}
                          className="p-4 rounded-2xl bg-[#FCFBF7] border border-slate-200 flex flex-col justify-between gap-2"
                        >
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">
                              {criterion.label}
                            </span>
                            <span className="text-[11px] text-slate-500 bangla-text">
                              {criterion.bn}
                            </span>
                          </div>
                          <span className="text-2xl font-extrabold text-emerald-700 font-mono tabular-nums">
                            {criterion.score.toFixed(1)}
                          </span>
                        </motion.div>
                      ))}
                    </div>

                    {/* Overall Bengali Feedback */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs sm:text-sm text-slate-800 bangla-text leading-relaxed">
                      <span className="font-bold text-emerald-950 block mb-1">
                        এক্সামিনারের সার্বিক মূল্যায়ন (বাংলায়):
                      </span>
                      {essayEvaluation.overallFeedbackBn}
                    </div>

                    {/* Strengths & Improvements */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-5 rounded-2xl bg-[#FCFBF7] border border-slate-200 space-y-2.5">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>আপনার লেখার শক্তিশালী দিক (Strengths)</span>
                        </h5>
                        <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                          {essayEvaluation.strengths.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-emerald-600 font-bold mt-0.5">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-amber-700" />
                          <span>স্কোর বাড়াতে করণীয় (Actionable Improvements)</span>
                        </h5>
                        <ul className="space-y-2 text-xs sm:text-sm text-amber-950">
                          {essayEvaluation.improvements.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-amber-700 font-bold mt-0.5">→</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Criterion-by-Criterion Notes */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        {
                          title: 'Task Response Feedback',
                          text: essayEvaluation.criteriaFeedback.taskResponse,
                        },
                        {
                          title: 'Coherence & Cohesion Feedback',
                          text: essayEvaluation.criteriaFeedback.coherenceCohesion,
                        },
                        {
                          title: 'Lexical Resource Feedback',
                          text: essayEvaluation.criteriaFeedback.lexicalResource,
                        },
                        {
                          title: 'Grammatical Range & Accuracy Feedback',
                          text: essayEvaluation.criteriaFeedback.grammaticalRange,
                        },
                      ].map((item) => (
                        <div
                          key={item.title}
                          className="p-4 rounded-xl bg-white border border-slate-200 space-y-1"
                        >
                          <span className="text-xs font-bold text-emerald-900 block">{item.title}</span>
                          <p className="text-xs text-slate-700 leading-relaxed">{item.text}</p>
                        </div>
                      ))}
                    </div>

                    {/* Band 8.0+ Upgraded Rewrite */}
                    <div className="space-y-3 pt-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-emerald-600" />
                          Band 8.0+ Upgraded Rewrite (আপনার আইডিয়ার উন্নত রূপ)
                        </span>
                        <div className="flex items-center gap-2">
                          <AudioPlayerButton
                            text={essayEvaluation.upgradedParagraph}
                            showSpeedToggle={true}
                            label="উন্নত ভার্সন শুনুন"
                            size="sm"
                          />
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() =>
                              onPracticeSpeechWithMic(essayEvaluation.upgradedParagraph.slice(0, 140))
                            }
                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Mic className="w-3.5 h-3.5" />
                            <span>মাইকে পড়ুন</span>
                          </motion.button>
                        </div>
                      </div>
                      <div className="p-5 rounded-2xl bg-[#FCFBF7] border border-slate-200 text-sm sm:text-base text-slate-900 leading-relaxed font-serif">
                        {essayEvaluation.upgradedParagraph}
                      </div>
                    </div>

                    {/* Recommended Band 7.5+ Vocabulary */}
                    {essayEvaluation.recommendedVocabulary &&
                      essayEvaluation.recommendedVocabulary.length > 0 && (
                        <div className="p-5 rounded-2xl bg-[#FCFBF7] border border-slate-200 space-y-3">
                          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                            এই রচনায় ব্যবহারের উপযোগী Band 7.5+ শব্দ (নোটবুকে সেভ করুন):
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {essayEvaluation.recommendedVocabulary.map((vocab) => {
                              const isSaved = Boolean(savedVocabWords[vocab.word]);
                              return (
                                <motion.div
                                  key={vocab.word}
                                  whileHover={{ y: -2 }}
                                  transition={{ duration: 0.16 }}
                                  className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-extrabold text-emerald-900">
                                      {vocab.word}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                      <AudioPlayerButton text={vocab.word} size="sm" />
                                      <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.94 }}
                                        onClick={() => {
                                          onSaveWord({
                                            english: vocab.word,
                                            bangla: vocab.meaningBn,
                                            phoneticBangla: vocab.phoneticBangla,
                                          });
                                          setSavedVocabWords((prev) => ({
                                            ...prev,
                                            [vocab.word]: true,
                                          }));
                                        }}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                                          isSaved
                                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:text-emerald-800'
                                        }`}
                                      >
                                        {isSaved ? (
                                          <>
                                            <Check className="w-3 h-3" />
                                            <span>সেভ হয়েছে</span>
                                          </>
                                        ) : (
                                          <>
                                            <Bookmark className="w-3 h-3" />
                                            <span>সেভ</span>
                                          </>
                                        )}
                                      </motion.button>
                                    </div>
                                  </div>
                                  <p className="text-xs font-semibold text-emerald-800 bangla-text">
                                    {vocab.meaningBn} · উচ্চারণ: "{vocab.phoneticBangla}"
                                  </p>
                                  <p className="text-xs text-slate-600 italic">"{vocab.usageExample}"</p>
                                </motion.div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
