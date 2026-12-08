import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Volume2,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Award,
  Sparkles,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  isSpeechRecognitionSupported,
  compareTranscripts,
  SpeechRecognitionResultData,
  playEnglishAudio,
} from '../utils/speech';
import { AudioPlayerButton } from './AudioPlayerButton';

const SAMPLE_PRACTICE_SENTENCES = [
  {
    english: 'People love to travel all over the world.',
    bangla: 'মানুষ সারা পৃথিবী ভ্রমণ করতে পছন্দ করে।',
    phoneticBangla: 'পিপল লাভ টু ট্রাভেল অল ওভার দ্য ওয়ার্ল্ড।',
    difficulty: 'Beginner',
  },
  {
    english: 'Could you please help me find the nearest metro station?',
    bangla: 'সবচেয়ে কাছের মেট্রো স্টেশনটি খুঁজে পেতে আমাকে সাহায্য করবেন কি?',
    phoneticBangla: 'কুড ইউ প্লিজ হেল্প মি ফাইন্ড দ্য নিয়ারেস্ট মেট্রো স্টেশন?',
    difficulty: 'Everyday',
  },
  {
    english: 'What is the primary purpose of your visit to the UK?',
    bangla: 'যুক্তরাজ্যে আপনার সফরের মূল উদ্দেশ্য কী?',
    phoneticBangla: 'হোয়াট ইজ দ্য প্রাইমারি পারপাস অব ইয়োর ভিজিট টু দ্য ইউকে?',
    difficulty: 'Immigration',
  },
  {
    english: 'I have arrived to pursue my Master\'s degree in London.',
    bangla: 'আমি লন্ডনে মাস্টার্স ডিগ্রি করার জন্য এসেছি।',
    phoneticBangla: 'আই হ্যাভ অ্যারাইভড টু পারসিউ মাই মাস্টার্স ডিগ্রি ইন লন্ডন।',
    difficulty: 'Academic',
  },
  {
    english: 'Fluency is about speaking without constant hesitation.',
    bangla: 'ফ্লুয়েন্সি মানে বারবার না থেমে স্বাভাবিকভাবে কথা বলা।',
    phoneticBangla: 'ফ্লুয়েন্সি ইজ অ্যাবাউট স্পিকিং উইদাউট কনস্ট্যান্ট হেজিটেশন।',
    difficulty: 'Fluency',
  },
];

interface VoicePracticeStudioProps {
  initialSentence?: string;
  onOpenAiTutorWithContext?: (question: string) => void;
  onOpenPhoneticsCoach?: (phonemeId?: string) => void;
}

export const VoicePracticeStudio: React.FC<VoicePracticeStudioProps> = ({
  initialSentence,
  onOpenAiTutorWithContext,
  onOpenPhoneticsCoach,
}) => {
  const [targetSentence, setTargetSentence] = useState(
    initialSentence || 'People love to travel all over the world.'
  );
  const [isListening, setIsListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [resultData, setResultData] = useState<SpeechRecognitionResultData | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (initialSentence) {
      setTargetSentence(initialSentence);
      setResultData(null);
      setRecognizedText('');
    }
  }, [initialSentence]);

  useEffect(() => {
    setSpeechSupported(isSpeechRecognitionSupported());
  }, []);

  const startListening = () => {
    setErrorMsg(null);
    setRecognizedText('');
    setResultData(null);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMsg(
        'আপনার ব্রাউজারে স্পিচ রিকগনিশন সাপোর্ট নেই। গুগল ক্রোম (Google Chrome) ব্রাউজার ব্যবহার করার অনুরোধ করা হচ্ছে।'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((res: any) => res[0].transcript)
          .join('');
        setRecognizedText(transcript);
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === 'aborted') {
          return;
        }
        if (event.error === 'not-allowed') {
          setErrorMsg('মাইক্রোফোন পারমিশন ব্লক করা আছে। ব্রাউজার সেটিংসে গিয়ে মাইক্রোফোন এলাউ (Allow) করুন।');
        } else if (event.error === 'no-speech') {
          setErrorMsg('কোনো কথা শোনা যায়নি। অনুগ্রহ করে মাইক্রোফোনের কাছে স্পষ্ট ও একটু জোরে কথা বলুন।');
        } else {
          setErrorMsg(`শব্দ গ্রহণে সমস্যা হয়েছে (${event.error})। আবার চেষ্টা করুন।`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e: any) {
      console.error(e);
      setIsListening(false);
      setErrorMsg('মাইক্রোফোন চালু করা যায়নি। আবার চেষ্টা করুন।');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  // Evaluate speech when recognition finishes
  useEffect(() => {
    if (!isListening && recognizedText.trim()) {
      const evaluation = compareTranscripts(targetSentence, recognizedText);
      setResultData(evaluation);

      // Celebrate high score
      if (evaluation.accuracy >= 80) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      }
    }
  }, [isListening, recognizedText, targetSentence]);

  return (
    <section id="voice-practice" className="py-14 bg-white border-b border-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
            <span>AI Voice Practice Studio</span>
            <span aria-hidden="true">·</span>
            <span>Microphone Speech Recognition</span>
            <span aria-hidden="true">·</span>
            <span className="text-teal-700">Real-time Accuracy Scoring</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            মাইক্রোফোন স্পিকিং টেস্ট ও অ্যাকুরেসি স্টুডিও (Voice Practice)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text">
            শুধু পড়া নয়, সরাসরি মুখে বলুন। প্রথমে সঠিক অডিও শুনে নিন, তারপর মাইক অন করে কথা বলুন। আমাদের সিস্টেম
            শব্দে শব্দে মিলিয়ে আপনার উচ্চারণ নির্ভুলতা শতকরা হিসেবে নির্ধারণ করবে।
          </p>
          {onOpenPhoneticsCoach && (
            <div className="pt-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onOpenPhoneticsCoach('ipa-p')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 hover:border-indigo-400 rounded-xl transition-colors cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Mic className="w-4 h-4 text-indigo-600" />
                <span>ইন্টারেক্টিভ IPA ফোনেটিক্স চার্ট ও ধ্বনি কোচ খুলুন</span>
              </motion.button>
            </div>
          )}
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Main Practice Container */}
          <div className="bg-gradient-to-br from-indigo-50/55 via-white to-sky-50/55 rounded-2xl border border-indigo-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            {/* Target Sentence Box */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  অনুশীলনের লক্ষ্য বাক্য (Target English Sentence):
                </span>
                <span className="text-xs text-emerald-800 font-semibold">আগে অডিও শুনে নিন</span>
              </div>

              <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
                <p className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
                  "{targetSentence}"
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <AudioPlayerButton
                      text={targetSentence}
                      showSpeedToggle={true}
                      label="আদর্শ ব্রিটিশ অডিও শুনুন"
                      size="md"
                    />
                  </div>
                  <span className="text-xs text-slate-400 font-medium">
                    শুনে ৩ বার মনে মনে বলুন, তারপর মাইকে বলুন
                  </span>
                </div>
              </div>
            </div>

            {/* Error Message if any */}
            {errorMsg && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-xs text-rose-800 bangla-text">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">সতর্কবার্তা:</p>
                  <p>{errorMsg}</p>
                </div>
              </div>
            )}

            {/* Speech Recognition Studio Center */}
            <div className="py-6 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative flex items-center justify-center">
                {/* Concentric animated pulse rings while listening */}
                <AnimatePresence>
                  {isListening && (
                    <>
                      <motion.span
                        initial={{ scale: 0.9, opacity: 0.65 }}
                        animate={{ scale: 1.75, opacity: 0 }}
                        transition={{ duration: 1.25, repeat: Infinity, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full bg-indigo-400"
                      />
                      <motion.span
                        initial={{ scale: 0.9, opacity: 0.5 }}
                        animate={{ scale: 1.45, opacity: 0 }}
                        transition={{ duration: 1.25, repeat: Infinity, delay: 0.4, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full bg-teal-400"
                      />
                    </>
                  )}
                </AnimatePresence>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={isListening ? stopListening : startListening}
                  className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-colors duration-200 cursor-pointer ${
                    isListening
                      ? 'bg-rose-600 text-white ring-4 ring-rose-200'
                      : 'bg-gradient-to-tr from-indigo-600 via-blue-600 to-teal-500 hover:from-indigo-700 hover:via-blue-700 hover:to-teal-600 text-white shadow-indigo-600/35'
                  }`}
                  title={isListening ? 'Stop recording' : 'Click to speak'}
                >
                  {isListening ? (
                    <MicOff className="w-8 h-8" />
                  ) : (
                    <Mic className="w-8 h-8" />
                  )}
                </motion.button>
              </div>

              {/* Live Animated Waveform Bars */}
              <div
                className="h-8 flex items-center justify-center gap-1"
                aria-hidden="true"
              >
                {[0.35, 0.7, 0.5, 0.95, 0.6, 0.85, 0.45, 0.9, 0.55, 0.75, 0.4].map((peak, i) => (
                  <motion.span
                    key={i}
                    className={`w-1.5 h-7 rounded-full origin-center ${
                      isListening
                        ? i % 2 === 0
                          ? 'bg-indigo-500'
                          : 'bg-teal-500'
                        : 'bg-indigo-200/80'
                    }`}
                    animate={
                      isListening
                        ? { scaleY: [0.22, peak, 0.3, peak * 0.85, 0.22] }
                        : { scaleY: 0.2 }
                    }
                    transition={
                      isListening
                        ? {
                            duration: 0.9 + (i % 3) * 0.18,
                            repeat: Infinity,
                            delay: i * 0.06,
                            ease: 'easeInOut',
                          }
                        : { duration: 0.2 }
                    }
                  />
                ))}
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  {isListening ? 'শুনছি... এখন ইংরেজিতে স্পষ্ট করে বলুন' : 'মাইক্রোফোনে ক্লিক করে কথা বলুন'}
                </p>
                <p className="text-xs text-slate-500 bangla-text mt-0.5">
                  {isListening
                    ? 'বলা শেষ হলে স্বয়ংক্রিয়ভাবে ফলাফল আসবে অথবা আবার বাটন চাপুন'
                    : 'ল্যাপটপ বা মোবাইলের মাইক অন করুন ও স্বাভাবিক গতিতে বলুন'}
                </p>
              </div>

              {/* Live interim spoken transcript */}
              <AnimatePresence>
                {isListening && recognizedText && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="w-full max-w-lg p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950 text-sm font-medium"
                  >
                    <span className="text-xs text-emerald-700 block mb-1 font-bold">লাইভ ভয়েস ট্র্যাকার:</span>
                    "{recognizedText}..."
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Evaluation & Word-by-Word Scoring Result */}
            <AnimatePresence>
            {resultData && !isListening && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="p-6 bg-white rounded-2xl border border-emerald-950/10 shadow-sm space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      উচ্চারণ ফলাফল (Pronunciation Analysis)
                    </span>
                    <h4 className="text-lg font-bold text-slate-900">
                      {resultData.accuracy >= 80 ? (
                        <span className="text-emerald-700 flex items-center gap-1.5">
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                          চমৎকার! আপনার উচ্চারণ অত্যন্ত সাবলীল ও নির্ভুল।
                        </span>
                      ) : resultData.accuracy >= 50 ? (
                        <span className="text-amber-800 flex items-center gap-1.5">
                          <Award className="w-5 h-5 text-amber-600" />
                          ভালো হয়েছে! আরও দু-একবার অনুশীলন করলে শতভাগ নিখুঁত হবে।
                        </span>
                      ) : (
                        <span className="text-slate-800 flex items-center gap-1.5">
                          <AlertCircle className="w-5 h-5 text-emerald-600" />
                          চেষ্টা চালিয়ে যান! প্রতিটি শব্দ আরেকটু স্পষ্ট করে শুনুন।
                        </span>
                      )}
                    </h4>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs text-slate-500 block">নির্ভুলতা স্কোর</span>
                      <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
                        {resultData.accuracy}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* You Spoke */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    আপনার বলা বাক্য (You Spoke):
                  </span>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 italic">
                    "{resultData.transcript || 'কোনো শব্দ চিহ্নিত হয়নি'}"
                  </div>
                </div>

                {/* Word by word breakdown match */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                    শব্দভিত্তিক বিশ্লেষণ (Word-by-Word Matching):
                  </span>
                  <div className="flex flex-wrap gap-2 p-4 bg-emerald-50/40 rounded-xl border border-emerald-100">
                    {resultData.matchedWords.map((item, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2, delay: Math.min(idx * 0.035, 0.3) }}
                        className={`px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1 ${
                          item.isMatched
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : 'bg-rose-100 text-rose-900 border border-rose-300'
                        }`}
                      >
                        {item.word}
                        {item.isMatched ? ' ✓' : ' ✕'}
                      </motion.span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                    <span className="flex items-center gap-1 font-medium text-emerald-800">
                      <span aria-hidden="true">✓</span> সবুজ = সঠিক উচ্চারণ
                    </span>
                    <span className="flex items-center gap-1 font-medium text-rose-800">
                      <span aria-hidden="true">✕</span> লাল = মিস হওয়া বা অস্পষ্ট শব্দ
                    </span>
                  </div>
                </div>

                {/* Bottom retry / action bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={startListening}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>আবার বলুন (Try Again)</span>
                  </motion.button>

                  {onOpenAiTutorWithContext && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAiTutorWithContext(
                          `আমার উচ্চারণের লক্ষ্য বাক্য ছিল: "${targetSentence}", কিন্তু আমি বলেছি: "${resultData.transcript}"। আমার ভুল কীভাবে শুধরাব?`
                        )
                      }
                      className="flex items-center gap-1.5 text-xs text-indigo-700 hover:text-indigo-800 font-semibold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI টিউটরের পরামর্শ নিন</span>
                    </button>
                  )}
                </div>
              </motion.div>
            )}
            </AnimatePresence>

            {/* Sample Sentences Quick Selector */}
            <div className="pt-4 border-t border-indigo-100">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2.5">
                অন্য বাক্য অনুশীলন করতে ক্লিক করুন (Select Practice Sentence):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SAMPLE_PRACTICE_SENTENCES.map((s, idx) => (
                  <motion.button
                    key={idx}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      setTargetSentence(s.english);
                      setResultData(null);
                      setRecognizedText('');
                    }}
                    className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${
                      targetSentence === s.english
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-semibold ring-1 ring-indigo-300'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase">{s.difficulty}</span>
                      <span className="text-[11px] text-indigo-700 font-medium">ক্লিক করে প্র্যাকটিস</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">{s.english}</p>
                    <p className="text-xs text-slate-500 bangla-text mt-1">{s.bangla}</p>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
