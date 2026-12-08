import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Languages, Volume2, Sparkles, Copy, Check, Bookmark, ArrowRight, RefreshCw } from 'lucide-react';
import { playEnglishAudio, stopEnglishAudio, SpeechRate } from '../utils/speech';
import { INSTANT_DICTIONARY, COMMON_BD_PHONETIC_PAIRS } from '../data/dictionaryData';

interface TranslatorSandboxProps {
  onSaveToNotebook: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
  onOpenPhoneticsCoach?: (phonemeId?: string) => void;
}

export const TranslatorSandbox: React.FC<TranslatorSandboxProps> = ({
  onSaveToNotebook,
  onOpenPhoneticsCoach,
}) => {
  const [inputText, setInputText] = useState('Hello, could you please tell me where the baggage claim area is?');
  const [rate, setRate] = useState<SpeechRate>('normal');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showAllPhrases, setShowAllPhrases] = useState(false);

  // Translation result state
  const [translationResult, setTranslationResult] = useState<{
    bangla: string;
    phoneticBangla: string;
    sylhetiNote?: string;
    breakdown?: { word: string; banglaMeaning: string; partOfSpeech: string }[];
    tips?: string;
  }>({
    bangla: 'হ্যালো, ব্যাগেজ সংগ্রহের এলাকাটি কোন দিকে দয়া করে বলবেন কি?',
    phoneticBangla: 'হ্যালো, কুড ইউ প্লিজ টেল মি হোয়্যার দ্য ব্যাগেজ ক্লেইম এরিয়া ইজ?',
    sylhetiNote: 'সিলেটি প্রবাসীরা লন্ডনে পৌঁছানোর পর বিমানবন্দরে এটি নিয়মিত ব্যবহার করেন।',
    breakdown: [
      { word: 'baggage claim', banglaMeaning: 'লাগেজ নেওয়ার বেল্ট/জায়গা', partOfSpeech: 'Noun' },
      { word: 'could you please', banglaMeaning: 'আপনি কি দয়া করে...', partOfSpeech: 'Polite Phrase' },
    ],
    tips: '\'Baggage\' উচ্চারণে \'জ\' স্পষ্ট রাখুন। \'Could you please\' অনুরোধকে বিনয়ী করে।',
  });

  // Handle translation lookup
  const handleTranslate = async (textToTranslate: string) => {
    const trimmed = textToTranslate.trim();
    if (!trimmed) return;

    // Check instant local dictionary first
    const localMatch = INSTANT_DICTIONARY.find(
      (item) => item.english.toLowerCase() === trimmed.toLowerCase()
    );

    if (localMatch) {
      setTranslationResult({
        bangla: localMatch.bangla,
        phoneticBangla: localMatch.phoneticBangla,
        sylhetiNote: localMatch.sylhetiNote,
        tips: 'শুদ্ধ উচ্চারণের জন্য স্পিকার আইকনে ক্লিক করে শুনুন ও সাথে সাথে পুনরাবৃত্তি করুন।',
      });
      return;
    }

    // Call server Gemini API
    setIsLoading(true);
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed }),
      });

      if (response.ok) {
        const data = await response.json();
        setTranslationResult({
          bangla: data.bangla || 'অনুবাদ পাওয়া গেছে।',
          phoneticBangla: data.phoneticBangla || trimmed,
          sylhetiNote: data.sylhetiNote,
          breakdown: data.breakdown,
          tips: data.tips,
        });
      } else {
        // Fallback
        setTranslationResult({
          bangla: 'অনুবাদ সম্পন্ন হয়েছে। অডিও শোনার জন্য স্পিকার আইকন চাপুন।',
          phoneticBangla: trimmed,
          tips: 'প্রতিটি শব্দ স্পষ্ট করে শুনুন ও মুখের জড়তা দূর করুন।',
        });
      }
    } catch (err) {
      console.warn('API translate failed, using local fallback:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAudioPlay = () => {
    if (isPlaying) {
      stopEnglishAudio();
      setIsPlaying(false);
      return;
    }

    playEnglishAudio(inputText, {
      rate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`${inputText}\n${translationResult.bangla}\nউচ্চারণ: ${translationResult.phoneticBangla}`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSave = () => {
    onSaveToNotebook({
      english: inputText,
      bangla: translationResult.bangla,
      phoneticBangla: translationResult.phoneticBangla,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <section id="translator" className="py-12 bg-white border-b border-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
            <span>Interactive Sandbox</span>
            <span aria-hidden="true">·</span>
            <span>Web Speech API Audio</span>
            <span aria-hidden="true">·</span>
            <span className="text-teal-700">Bengali Transliteration</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            স্মার্ট ট্রান্সলেটর ও উচ্চারণ বক্স (Smart Translator)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text">
            যেকোনো ইংরেজি বাক্য বা প্যারাগ্রাফ লিখুন বা পেস্ট করুন। সাথে সাথে শুদ্ধ ব্রিটিশ উচ্চারণে অডিও শুনুন (স্বাভাবিক
            বা স্লো স্পিডে) এবং খাঁটি বাংলা অর্থ ও উচ্চারণ সহায়িকা দেখুন।
          </p>
        </div>

        {/* Translation Card (Google Translate Style) */}
        <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-[0_10px_32px_-12px_rgba(49,46,129,0.12)] overflow-hidden">
          {/* Top Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 bg-gradient-to-r from-indigo-50/50 via-white to-teal-50/40 border-b border-indigo-100">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-indigo-600" />
                English ⇄ বাংলা
              </span>
              <span className="text-slate-300 hidden sm:inline">|</span>
              <span className="text-xs text-slate-500">স্পিড নির্বাচন:</span>
              <div className="inline-flex rounded-xl p-1 bg-indigo-50/80 border border-indigo-200/70">
                <button
                  type="button"
                  onClick={() => setRate('normal')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap ${
                    rate === 'normal' ? 'bg-white text-indigo-700 shadow-xs font-bold' : 'text-slate-600 hover:text-indigo-900'
                  }`}
                >
                  ১.০x স্বাভাবিক
                </button>
                <button
                  type="button"
                  onClick={() => setRate('slow')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap ${
                    rate === 'slow' ? 'bg-indigo-600 text-white shadow-xs font-bold' : 'text-slate-600 hover:text-indigo-900'
                  }`}
                >
                  ০.৭x ধীর (নতুনদের জন্য)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-emerald-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'text-emerald-600 fill-emerald-600' : ''}`} />
                <span>{isSaved ? 'নোটবুকে সংরক্ষিত!' : 'নোটবুকে সেভ করুন'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'কপি হয়েছে' : 'কপি করুন'}</span>
              </button>
            </div>
          </div>

          {/* Dual Box Body */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            {/* Left Box: English Input */}
            <div className="p-5 flex flex-col justify-between bg-white min-h-[220px]">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  ইংরেজি টেক্সট লিখুন বা পেস্ট করুন (Input English)
                </label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="যেমন: What is the purpose of your visit to the UK?"
                  rows={5}
                  className="w-full text-base sm:text-lg text-slate-900 bg-transparent border-0 focus:ring-0 p-0 resize-none placeholder-slate-400 font-sans outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleAudioPlay}
                    className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                      isPlaying
                        ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-300'
                        : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{isPlaying ? 'অডিও থামান' : `শুনুন (${rate === 'slow' ? '০.৭x ধীর' : 'স্বাভাবিক'})`}</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleTranslate(inputText)}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl shadow-xs transition-all duration-150 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>{isLoading ? 'অনুবাদ হচ্ছে...' : 'অনুবাদ ও উচ্চারণ দেখুন'}</span>
                  </motion.button>
                </div>

                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {inputText.length} বর্ণ
                </span>
              </div>
            </div>

            {/* Right Box: Bengali Translation & Phonetics */}
            <div className="p-5 flex flex-col justify-between bg-gradient-to-br from-indigo-50/50 via-sky-50/35 to-teal-50/40 min-h-[220px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${translationResult.bangla}-${translationResult.phoneticBangla}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          খাঁটি বাংলা অর্থ (Bengali Meaning)
                        </span>
                        <span className="text-xs text-emerald-800 font-medium">সহজ ও প্রাঞ্জল</span>
                      </div>
                      <p className="text-lg sm:text-xl font-bold text-slate-900 bangla-text leading-relaxed">
                        {translationResult.bangla}
                      </p>
                    </div>

                    {/* Bengali Phonetic Transliteration */}
                    <div className="p-3.5 bg-emerald-50/90 rounded-xl border border-emerald-200/80">
                      <span className="text-xs font-bold text-emerald-900 block mb-1">
                        🗣️ মুখের উচ্চারণ নির্দেশিকা (বাংলা হরফে পড়ুন):
                      </span>
                      <p className="text-base sm:text-lg font-semibold text-emerald-950 bangla-text tracking-wide leading-relaxed">
                        "{translationResult.phoneticBangla}"
                      </p>
                    </div>

                    {/* Sylheti / Bangladeshi Practical Note */}
                    {translationResult.sylhetiNote && (
                      <div className="p-3.5 bg-amber-50/80 rounded-xl border border-amber-200/70 text-xs text-amber-950 bangla-text leading-relaxed">
                        <span className="font-bold text-amber-900 block mb-0.5">📌 বাংলাদেশি ও সিলেটি শিক্ষার্থীদের জন্য টিপস:</span>
                        {translationResult.sylhetiNote}
                      </div>
                    )}
                  </div>

                  {translationResult.tips && (
                    <div className="pt-3 border-t border-slate-200/70 mt-3 text-xs text-slate-500 bangla-text">
                      💡 {translationResult.tips}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Quick-Click Everyday Scenario Phrases */}
          <div className="p-4 bg-indigo-50/40 border-t border-indigo-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold text-indigo-900">
                দ্রুত অনুশীলনের জন্য প্রয়োজনীয় বাক্য বেছে নিন (Click to Try · {INSTANT_DICTIONARY.length}টি):
              </span>
              <button
                type="button"
                onClick={() => setShowAllPhrases((prev) => !prev)}
                className="text-xs font-bold text-indigo-700 hover:text-indigo-900 underline underline-offset-2 cursor-pointer"
              >
                {showAllPhrases ? 'কম দেখুন' : `সবগুলো (${INSTANT_DICTIONARY.length}টি) দেখুন`}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(showAllPhrases ? INSTANT_DICTIONARY : INSTANT_DICTIONARY.slice(0, 8)).map((item, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setInputText(item.english);
                    setTranslationResult({
                      bangla: item.bangla,
                      phoneticBangla: item.phoneticBangla,
                      sylhetiNote: item.sylhetiNote,
                      tips: 'প্রতিটি শব্দ স্পষ্ট করে শুনুন ও মুখের জড়তা দূর করুন।',
                    });
                  }}
                  className="px-3.5 py-2 text-xs bg-white hover:bg-indigo-50 hover:text-indigo-900 hover:border-indigo-300 border border-indigo-100 rounded-xl text-slate-700 transition-colors cursor-pointer text-left font-medium shadow-2xs"
                >
                  <span className="font-semibold text-slate-900">{item.english}</span>
                  <span className="text-indigo-500 text-[11px] block bangla-text">({item.category})</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Phonetic Pitfall Quick Guide Strip */}
        <div className="mt-8 bg-gradient-to-r from-indigo-50/50 via-white to-teal-50/50 rounded-2xl border border-indigo-200/70 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span>⚠️ বাঙালি শিক্ষার্থীদের উচ্চারণের ৪টি গোল্ডেন রুলস (Avoid Common Pitfalls)</span>
            </h3>
            {onOpenPhoneticsCoach && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onOpenPhoneticsCoach('ipa-p')}
                className="text-xs font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                IPA চার্ট ও মাইকে অনুশীলন করুন
              </motion.button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
            {COMMON_BD_PHONETIC_PAIRS.map((pair, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -4, scale: 1.015 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                className="p-4 bg-white rounded-xl border border-indigo-100 hover:border-indigo-300 hover:shadow-md transition-all duration-150"
              >
                <span className="font-bold text-indigo-700 block text-sm mb-1">{pair.sound}</span>
                <p className="text-slate-700 font-medium">শুদ্ধ: <span className="text-teal-700 font-semibold">{pair.correct}</span></p>
                <p className="text-rose-600 line-through">ভুল: {pair.error}</p>
                <p className="text-slate-500 mt-1.5 bangla-text leading-relaxed">{pair.tip}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
