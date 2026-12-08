import React, { useState, useRef } from 'react';
import {
  ArrowLeftRight,
  Trash2,
  Copy,
  Check,
  Volume2,
  Loader2,
  Bookmark,
  History,
} from 'lucide-react';
import { playEnglishAudio } from '../utils/speech';
import { TranslationHistoryRecord } from '../services/firestoreService';
import { ScrollReveal } from './ScrollReveal';

interface DifficultWordItem {
  word: string;
  meaningBn: string;
  pronunciationBn: string;
  partOfSpeech: string;
}

interface TranslationOutput {
  direction: 'bn_to_en' | 'en_to_bn';
  sourceText: string;
  translatedText: string;
  pronunciationBn: string;
  alternatives: string[];
  structureExplanationBn: string;
  difficultWords: DifficultWordItem[];
  tipsBn: string;
}

interface TwoWayTranslatorPageProps {
  isSignedIn: boolean;
  translationEnabled?: boolean;
  history: TranslationHistoryRecord[];
  onSaveTranslationHistory: (entry: {
    direction: 'bn_to_en' | 'en_to_bn';
    sourceText: string;
    translatedText: string;
    pronunciationBn?: string;
  }) => void;
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
}

export const TwoWayTranslatorPage: React.FC<TwoWayTranslatorPageProps> = ({
  isSignedIn,
  translationEnabled = true,
  history,
  onSaveTranslationHistory,
  onSaveBookmark,
}) => {
  const [direction, setDirection] = useState<'bn_to_en' | 'en_to_bn'>('bn_to_en');
  const [sourceText, setSourceText] = useState('');
  const [result, setResult] = useState<TranslationOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const translationCacheRef = useRef<Map<string, TranslationOutput>>(new Map());

  const handleSwap = () => {
    const nextDir = direction === 'bn_to_en' ? 'en_to_bn' : 'bn_to_en';
    setDirection(nextDir);
    setError(null);
    if (result?.translatedText) {
      setSourceText(result.translatedText);
      setResult(null);
    }
  };

  const handleTranslate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!translationEnabled) {
      setError('অনুবাদক সেবা সাময়িকভাবে অ্যাডমিন কর্তৃক বন্ধ রাখা হয়েছে।');
      return;
    }
    const clean = sourceText.trim();
    if (!clean) return;

    const cacheKey = `${direction}:${clean.toLowerCase()}`;
    const cached = translationCacheRef.current.get(cacheKey);
    if (cached) {
      setResult(cached);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, direction }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'অনুবাদ সম্পন্ন হয়নি');
      }
      translationCacheRef.current.set(cacheKey, data);
      setResult(data);
      onSaveTranslationHistory({
        direction,
        sourceText: clean,
        translatedText: data.translatedText,
        pronunciationBn: data.pronunciationBn,
      });
    } catch (err: any) {
      setError(err?.message || 'অনুবাদ সেবায় সাময়িক সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.translatedText) return;
    try {
      await navigator.clipboard.writeText(result.translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const englishToSpeak =
    result?.direction === 'bn_to_en' ? result.translatedText : result?.sourceText || '';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-blue-600 bangla-text">
          দ্বিমুখী স্মার্ট ট্রান্সলেটর · শব্দ, বাক্য ও অনুচ্ছেদ
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 bangla-text">
          বাংলা ↔ ইংরেজি অনুবাদক (Translator)
        </h1>
        <p className="text-sm text-slate-600 bangla-text">
          বাংলা লিখলে প্রাকৃতিক ইংরেজি, বাংলা উচ্চারণ ও বাক্য গঠন ব্যাখ্যা পাবেন; আর ইংরেজি লিখলে স্পষ্ট বাংলা অর্থ ও কঠিন শব্দের বিশ্লেষণ পাবেন।
        </p>
      </div>

      {/* Mode Switch Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bangla-text ${
              direction === 'bn_to_en'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {direction === 'bn_to_en' ? 'বাংলা' : 'ইংরেজি'}
          </span>
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap translation direction"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 hover:bg-blue-50 text-blue-600 flex items-center justify-center cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <span
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bangla-text ${
              direction === 'en_to_bn'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {direction === 'bn_to_en' ? 'ইংরেজি' : 'বাংলা'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setSourceText(
                direction === 'bn_to_en'
                  ? 'আমি প্রতিদিন ইংরেজি বলার অনুশীলন করছি যাতে আত্মবিশ্বাসের সাথে কথা বলতে পারি।'
                  : 'Consistent daily practice helps you speak English clearly and confidently.'
              )
            }
            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold cursor-pointer bangla-text"
          >
            উদাহরণ বসান
          </button>
          {sourceText && (
            <button
              type="button"
              onClick={() => {
                setSourceText('');
                setResult(null);
                setError(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>মুছুন</span>
            </button>
          )}
        </div>
      </div>

      {/* Input & Result Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form
          onSubmit={handleTranslate}
          className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <label htmlFor="translator-source" className="text-xs font-bold text-slate-600 bangla-text block">
              {direction === 'bn_to_en'
                ? 'এখানে বাংলা শব্দ, বাক্য বা অনুচ্ছেদ লিখুন:'
                : 'এখানে ইংরেজি শব্দ, বাক্য বা অনুচ্ছেদ লিখুন:'}
            </label>
            <textarea
              id="translator-source"
              rows={6}
              value={sourceText}
              disabled={!translationEnabled}
              onChange={(e) => {
                setSourceText(e.target.value);
                if (error) setError(null);
              }}
              placeholder={
                !translationEnabled
                  ? 'অনুবাদক সেবা সাময়িকভাবে অ্যাডমিন কর্তৃক বন্ধ রাখা হয়েছে।'
                  : direction === 'bn_to_en'
                    ? 'যেমন: আমি কীভাবে ইংরেজিতে নিজের পরিচয় দেব?'
                    : 'e.g., Could you tell me how to reach the nearest bus station?'
              }
              className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none text-base bangla-text text-slate-900 disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={!translationEnabled || loading || !sourceText.trim()}
            className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 bangla-text"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{loading ? 'অনুবাদ হচ্ছে...' : 'অনুবাদ করুন'}</span>
          </button>
        </form>

        {/* Result Box */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 min-h-[260px]">
          {error ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 bangla-text">
              {error}
            </div>
          ) : result ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-bold text-blue-600 bangla-text">
                  {result.direction === 'bn_to_en' ? 'ইংরেজি অনুবাদ' : 'বাংলা অর্থ'}
                </span>
                <div className="flex items-center gap-1.5">
                  {englishToSpeak && (
                    <button
                      type="button"
                      onClick={() => playEnglishAudio(englishToSpeak)}
                      aria-label="Play English audio"
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>শুনুন</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'কপি হয়েছে' : 'কপি'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveBookmark({
                        itemType: 'sentence',
                        titleEn: englishToSpeak || result.translatedText,
                        meaningBn:
                          result.direction === 'bn_to_en' ? result.sourceText : result.translatedText,
                        pronunciationBn: result.pronunciationBn,
                      })
                    }
                    aria-label="Save translation to bookmark"
                    className="min-h-[36px] min-w-[36px] rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 flex items-center justify-center cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {result.translatedText}
              </p>

              <p className="text-sm text-blue-700 font-semibold bangla-text">
                বাংলা উচ্চারণ: {result.pronunciationBn}
              </p>

              {result.alternatives?.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <p className="text-xs font-bold text-slate-500 bangla-text">বিকল্প রূপ:</p>
                  <ul className="text-xs sm:text-sm text-slate-700 space-y-1">
                    {result.alternatives.map((alt, i) => (
                      <li key={i}>• {alt}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="bg-blue-50/70 rounded-xl border border-blue-100 p-3.5 space-y-1">
                <p className="text-xs font-bold text-blue-800 bangla-text">বাক্যের গঠন ও ব্যাখ্যা</p>
                <p className="text-xs sm:text-sm text-slate-700 bangla-text leading-relaxed">
                  {result.structureExplanationBn}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 p-6 space-y-2">
              <p className="text-sm font-bold text-slate-600 bangla-text">
                বাম পাশে বাংলা বা ইংরেজি লিখে “অনুবাদ করুন” চাপুন
              </p>
              <p className="text-xs text-slate-500 bangla-text">
                বাক্য গঠন ব্যাখ্যা, বিকল্প অনুবাদ ও উচ্চারণ এখানে দেখা যাবে।
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Difficult Word Breakdown */}
      {result?.difficultWords && result.difficultWords.length > 0 && (
        <ScrollReveal>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 bangla-text">
              গুরুত্বপূর্ণ ও কঠিন শব্দের ব্যাখ্যা
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {result.difficultWords.map((w, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-slate-900">{w.word}</p>
                    <p className="text-[11px] text-slate-500">{w.partOfSpeech}</p>
                    <p className="text-xs text-blue-700 bangla-text">উচ্চারণ: {w.pronunciationBn}</p>
                    <p className="text-xs font-semibold text-slate-700 bangla-text">অর্থ: {w.meaningBn}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playEnglishAudio(w.word)}
                    aria-label={`Play ${w.word}`}
                    className="p-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            {result.tipsBn && (
              <p className="text-xs text-slate-600 bangla-text pt-1">টিপস: {result.tipsBn}</p>
            )}
          </div>
        </ScrollReveal>
      )}

      {/* Logged-in Translation History */}
      <ScrollReveal delay={0.05}>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 bangla-text">
              <History className="w-4 h-4 text-blue-600" />
              <span>অনুবাদ হিস্ট্রি</span>
            </div>
            {!isSignedIn && (
              <span className="text-xs text-slate-500 bangla-text">
                স্থায়ীভাবে সংরক্ষণ করতে ড্যাশবোর্ড থেকে লগইন করুন
              </span>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500 bangla-text">
              এখনো কোনো অনুবাদ হিস্ট্রি সংরক্ষিত হয়নি।
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {history.slice(0, 8).map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 p-3 space-y-1">
                  <p className="text-xs text-slate-500 bangla-text">{item.sourceText}</p>
                  <p className="text-sm font-bold text-slate-900">{item.translatedText}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollReveal>
    </div>
  );
};
