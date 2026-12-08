import React, { useState, useEffect, useRef } from 'react';
import {
  Bookmark,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  SpeechAccent,
  SpeechGender,
  EnglishVoiceInfo,
  loadVoices,
  getAvailableEnglishVoices,
  stopEnglishAudio,
} from '../utils/speech';
import { AudioPlayer } from './AudioPlayer';
import { ScrollReveal } from './ScrollReveal';
import { VOCABULARY_MASTER_LIST } from '../data/vocabularyMasterData';

interface PronunciationAnalysis {
  englishText: string;
  banglaPronunciation: string;
  banglaMeaning: string;
  ipa: string;
  exampleSentence: string;
  exampleTranslationBn: string;
  articulationTipBn: string;
}

interface EnglishPronunciationPageProps {
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
}

const QUICK_EXAMPLES = [
  'Beautiful',
  'Education',
  'Opportunity',
  'How are you?',
  'I want to learn English.',
];

export const EnglishPronunciationPage: React.FC<EnglishPronunciationPageProps> = ({
  onSaveBookmark,
}) => {
  const [inputText, setInputText] = useState('Opportunity');
  const [speed, setSpeed] = useState<number>(1);
  const [accent, setAccent] = useState<SpeechAccent>('auto');
  const [gender, setGender] = useState<SpeechGender>('any');
  const [voices, setVoices] = useState<EnglishVoiceInfo[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  const [analysis, setAnalysis] = useState<PronunciationAnalysis | null>({
    englishText: 'Opportunity',
    banglaPronunciation: 'অ-পর-চু-নি-টি',
    banglaMeaning: 'সুযোগ',
    ipa: '/ˌɒpəˈtjuːnəti/',
    exampleSentence: 'Thank you for giving me this great opportunity.',
    exampleTranslationBn: 'আমাকে এই দারুণ সুযোগ দেওয়ার জন্য ধন্যবাদ।',
    articulationTipBn: 'তৃতীয় সিলেবল "চু" (tu)-এর ওপর জোর দিয়ে স্পষ্টভাবে বলুন।',
  });
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const analysisCacheRef = useRef<Map<string, PronunciationAnalysis>>(
    new Map([
      [
        'opportunity',
        {
          englishText: 'Opportunity',
          banglaPronunciation: 'অ-পর-চু-নি-টি',
          banglaMeaning: 'সুযোগ',
          ipa: '/ˌɒpəˈtjuːnəti/',
          exampleSentence: 'Thank you for giving me this great opportunity.',
          exampleTranslationBn: 'আমাকে এই দারুণ সুযোগ দেওয়ার জন্য ধন্যবাদ।',
          articulationTipBn: 'তৃতীয় সিলেবল "চু" (tu)-এর ওপর জোর দিয়ে স্পষ্টভাবে বলুন।',
        },
      ],
    ])
  );
  const inFlightTargetRef = useRef<string | null>(null);

  useEffect(() => {
    loadVoices().then(() => {
      setVoices(getAvailableEnglishVoices());
    });
    return () => {
      stopEnglishAudio();
    };
  }, []);

  const filteredVoices = voices.filter((v) => {
    if (accent === 'en-GB' && v.accent !== 'British') return false;
    if (accent === 'en-US' && v.accent !== 'American') return false;
    if (gender !== 'any' && v.genderHint !== 'neutral' && v.genderHint !== gender) return false;
    return true;
  });

  const handleAnalyze = async (textOverride?: string) => {
    const target = (textOverride ?? inputText).trim();
    if (!target) return;

    const normalized = target.toLowerCase();

    // Skip network request if analysis is already showing for this exact text
    if (analysis && analysis.englishText.trim().toLowerCase() === normalized) {
      setAnalyzeError(null);
      return;
    }

    // Check session cache first
    const cached = analysisCacheRef.current.get(normalized);
    if (cached) {
      setAnalysis(cached);
      setAnalyzeError(null);
      return;
    }

    // Fast check local vocabulary database first for instant response
    const localHit = VOCABULARY_MASTER_LIST.find(
      (v) => v.word.toLowerCase() === normalized
    );
    if (localHit) {
      const localResult: PronunciationAnalysis = {
        englishText: localHit.word,
        banglaPronunciation: localHit.pronunciationBn,
        banglaMeaning: localHit.meaningBn,
        ipa: localHit.ipa,
        exampleSentence: localHit.exampleEn,
        exampleTranslationBn: localHit.exampleBn,
        articulationTipBn: `Part of speech: ${localHit.partOfSpeech}. প্রতিটি অক্ষর স্পষ্ট করে ধীরে শুনুন ও ৩ বার বলুন।`,
      };
      analysisCacheRef.current.set(normalized, localResult);
      setAnalysis(localResult);
      setAnalyzeError(null);
      return;
    }

    if (inFlightTargetRef.current === normalized) return;
    inFlightTargetRef.current = normalized;
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const resp = await fetch('/api/pronunciation-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: target }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'বিশ্লেষণ ব্যর্থ হয়েছে');
      }
      analysisCacheRef.current.set(normalized, data);
      setAnalysis(data);
    } catch (err: any) {
      setAnalyzeError(err?.message || 'বাংলা উচ্চারণ ও অর্থ লোড করতে সমস্যা হয়েছে।');
    } finally {
      if (inFlightTargetRef.current === normalized) {
        inFlightTargetRef.current = null;
      }
      setAnalyzing(false);
    }
  };

  const handleSelectExample = (text: string) => {
    setInputText(text);
    handleAnalyze(text);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      {/* Page Title */}
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-blue-600 bangla-text">
          শব্দ, বাক্য বা অনুচ্ছেদ লিখে প্রকৃত অডিও শুনুন
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          English Pronunciation
        </h1>
        <p className="text-sm text-slate-600 bangla-text">
          যেকোনো ইংরেজি শব্দ, বাক্য বা প্যারাগ্রাফ লিখে ০.৫x থেকে ১.৫x গতিতে শুনুন, চলার সময়ই গতি বদলান এবং বাংলা উচ্চারণ ও IPA দেখুন।
        </p>
      </div>

      {/* Main Two-Zone Interactive Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Top Stage: Text Input & Quick Examples */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="pronunciation-input" className="text-sm font-bold text-slate-900 bangla-text">
              ইংরেজি শব্দ, বাক্য বা অনুচ্ছেদ লিখুন
            </label>
            <button
              type="button"
              onClick={() => handleAnalyze()}
              disabled={analyzing || !inputText.trim()}
              className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 bangla-text"
            >
              {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>বাংলা উচ্চারণ ও অর্থ দেখুন</span>
            </button>
          </div>

          <textarea
            id="pronunciation-input"
            rows={4}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              if (analyzeError) setAnalyzeError(null);
            }}
            placeholder="যেমন: Beautiful, Education, Opportunity, How are you?, I want to learn English."
            className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none text-base sm:text-lg font-semibold text-slate-900"
          />

          {/* Quick Example Chips */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-500 bangla-text">দ্রুত অনুশীলনের উদাহরণ:</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleSelectExample(ex)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    inputText.trim() === ex
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Reusable Audio Player (0.5x to 1.5x Variable Speed) */}
          <AudioPlayer
            text={inputText}
            labelBn="অডিও প্লেয়ার ও গতি নিয়ন্ত্রণ (০.৫x – ১.৫x)"
            speed={speed}
            onSpeedChange={setSpeed}
            accent={accent}
            voiceGender={gender}
            voiceURI={selectedVoiceURI || undefined}
            onBeforePlay={() => handleAnalyze()}
          />
        </div>

        {/* Right Control Deck: Accent & Voice Selection */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          {/* Accent Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 bangla-text block">
              অ্যাকসেন্ট নির্বাচন (Accent)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'auto' as SpeechAccent, label: 'স্বাভাবিক' },
                { val: 'en-GB' as SpeechAccent, label: 'British (UK)' },
                { val: 'en-US' as SpeechAccent, label: 'American (US)' },
              ].map((acc) => (
                <button
                  key={acc.val}
                  type="button"
                  onClick={() => {
                    setAccent(acc.val);
                    setSelectedVoiceURI('');
                  }}
                  className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors bangla-text ${
                    accent === acc.val
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Gender & Specific System Voice */}
          <div className="space-y-2.5 pt-3 border-t border-slate-100">
            <label className="text-xs font-bold text-slate-800 bangla-text block">
              কণ্ঠস্বর নির্বাচন (Voice Selection)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'any' as SpeechGender, label: 'যেকোনো' },
                { val: 'female' as SpeechGender, label: 'Female (নারী)' },
                { val: 'male' as SpeechGender, label: 'Male (পুরুষ)' },
              ].map((g) => (
                <button
                  key={g.val}
                  type="button"
                  onClick={() => {
                    setGender(g.val);
                    setSelectedVoiceURI('');
                  }}
                  className={`min-h-[40px] px-2 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors bangla-text ${
                    gender === g.val
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {filteredVoices.length > 0 ? (
              <select
                value={selectedVoiceURI}
                onChange={(e) => setSelectedVoiceURI(e.target.value)}
                aria-label="Select regional English voice"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800"
              >
                <option value="">স্বয়ংক্রিয় সেরা ভয়েস ({filteredVoices.length}টি পাওয়া গেছে)</option>
                {filteredVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang} · {v.accent})
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-[11px] text-slate-500 bangla-text">
                ডিভাইসের ডিফল্ট ইংরেজি ভয়েস ব্যবহৃত হবে (এই ব্রাউজারে অতিরিক্ত আঞ্চলিক ভয়েস ইনস্টল করা নেই)।
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Pronunciation Breakdown Card (English, Bengali pronunciation, Meaning, IPA, Example) */}
      {analyzeError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-sm bangla-text">
          {analyzeError}
        </div>
      )}

      {analysis && (
        <ScrollReveal>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-blue-600 bangla-text">উচ্চারণ ও অর্থ বিশ্লেষণ</p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {analysis.englishText}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-sm pt-1">
                  <span className="bangla-text text-blue-700 font-bold">
                    বাংলা উচ্চারণ: {analysis.banglaPronunciation}
                  </span>
                  {analysis.ipa && (
                    <span className="font-mono-tabular text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg">
                      IPA: {analysis.ipa}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSaveBookmark({
                    itemType: 'word',
                    titleEn: analysis.englishText,
                    meaningBn: analysis.banglaMeaning,
                    pronunciationBn: analysis.banglaPronunciation,
                  })
                }
                className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer bangla-text"
              >
                <Bookmark className="w-4 h-4" />
                <span>বুকমার্কে সেভ করুন</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-slate-500 bangla-text">বাংলা অর্থ</p>
                <p className="text-base font-bold text-slate-900 bangla-text">
                  {analysis.banglaMeaning}
                </p>
                <p className="text-xs text-slate-600 bangla-text pt-1">
                  <strong>টিপস:</strong> {analysis.articulationTipBn}
                </p>
              </div>

              <div className="bg-blue-50/60 rounded-xl border border-blue-100 p-4 space-y-2.5">
                <p className="text-xs font-bold text-blue-700 bangla-text">উদাহরণ বাক্য</p>
                <p className="text-sm font-bold text-slate-900">{analysis.exampleSentence}</p>
                <p className="text-xs text-slate-700 bangla-text">{analysis.exampleTranslationBn}</p>
                <AudioPlayer
                  compact
                  text={analysis.exampleSentence}
                  speed={speed}
                  onSpeedChange={setSpeed}
                  accent={accent}
                  voiceGender={gender}
                  voiceURI={selectedVoiceURI || undefined}
                  stopOnUnmount={false}
                />
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}
    </div>
  );
};
