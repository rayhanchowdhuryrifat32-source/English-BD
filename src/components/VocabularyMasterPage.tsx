import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Volume2,
  Bookmark,
  CheckCircle2,
  Circle,
  Sparkles,
  BookOpen,
  Award,
  RotateCcw,
  Layers,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RefreshCw,
} from 'lucide-react';
import {
  VOCABULARY_CATEGORIES,
  VOCABULARY_MASTER_LIST,
  VocabularyWord,
} from '../data/vocabularyMasterData';
import { playEnglishAudio } from '../utils/speech';

interface VocabularyMasterPageProps {
  learnedWordIds: string[];
  onToggleLearnedWord: (wordId: string) => void;
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
  extraCmsWords?: VocabularyWord[];
}

const ALPHABET_LETTERS = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

export const VocabularyMasterPage: React.FC<VocabularyMasterPageProps> = ({
  learnedWordIds,
  onToggleLearnedWord,
  onSaveBookmark,
  extraCmsWords = [],
}) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'flashcards' | 'quiz'>('browse');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLetter, setSelectedLetter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('englishbd_vocab_favs');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Flashcard state
  const [flashcardCategory, setFlashcardCategory] = useState<string>('All');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [shuffledWordIds, setShuffledWordIds] = useState<string[] | null>(null);

  // Mini quiz state (rotating 10-word rounds across entire vocabulary bank)
  const [quizRound, setQuizRound] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const allWords = useMemo(() => {
    const merged = [...VOCABULARY_MASTER_LIST];
    for (const extra of extraCmsWords) {
      if (!merged.some((w) => w.id === extra.id)) {
        merged.push(extra);
      }
    }
    return merged;
  }, [extraCmsWords]);

  const dailyChallengeWord = useMemo(() => {
    const dayIndex = new Date().getDate() % allWords.length;
    return allWords[dayIndex] || allWords[0];
  }, [allWords]);

  const toggleFavorite = (wordItem: VocabularyWord) => {
    setFavoriteIds((prev) => {
      const exists = prev.includes(wordItem.id);
      const next = exists ? prev.filter((id) => id !== wordItem.id) : [...prev, wordItem.id];
      try {
        localStorage.setItem('englishbd_vocab_favs', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      if (!exists) {
        onSaveBookmark({
          itemType: 'word',
          titleEn: wordItem.word,
          meaningBn: wordItem.meaningBn,
          pronunciationBn: wordItem.pronunciationBn,
        });
      }
      return next;
    });
  };

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allWords.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedLetter !== 'All' && !item.word.toUpperCase().startsWith(selectedLetter)) {
        return false;
      }
      if (showOnlyFavorites && !favoriteIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaningBn.toLowerCase().includes(q) ||
        item.pronunciationBn.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allWords, selectedCategory, selectedLetter, showOnlyFavorites, favoriteIds, searchQuery]);

  // 10-question rotating vocabulary quiz covering all words across rounds
  const quizQuestions = useMemo(() => {
    const roundSize = 10;
    const total = allWords.length;
    const startOffset = (quizRound * roundSize) % Math.max(1, total);
    const slice: VocabularyWord[] = [];
    for (let i = 0; i < Math.min(roundSize, total); i++) {
      slice.push(allWords[(startOffset + i) % total]);
    }
    return slice.map((target, idx) => {
      const distractors: string[] = [];
      for (let step = 1; step < total && distractors.length < 3; step++) {
        const candidate = allWords[(startOffset + idx + step * 5) % total];
        if (candidate.id !== target.id && candidate.meaningBn !== target.meaningBn && !distractors.includes(candidate.meaningBn)) {
          distractors.push(candidate.meaningBn);
        }
      }
      const options = [target.meaningBn, ...distractors];
      const shift = (idx * 3 + 1 + quizRound) % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      return {
        word: target,
        options: rotated,
        correctIndex: rotated.indexOf(target.meaningBn),
      };
    });
  }, [allWords, quizRound]);

  const currentQuiz = quizQuestions[quizIndex];

  const handleSelectQuizOption = (optionIdx: number) => {
    if (quizSelected !== null) return;
    setQuizSelected(optionIdx);
    if (optionIdx === currentQuiz.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizIndex + 1 >= quizQuestions.length) {
      setQuizFinished(true);
    } else {
      setQuizIndex((i) => i + 1);
      setQuizSelected(null);
    }
  };

  const handleRestartQuiz = (nextRound = false) => {
    if (nextRound) {
      setQuizRound((r) => r + 1);
    }
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  // Flashcard deck pool
  const flashcardWords = useMemo(() => {
    const base = allWords.filter((item) => {
      if (flashcardCategory === 'Favorites') return favoriteIds.includes(item.id);
      if (flashcardCategory !== 'All' && item.category !== flashcardCategory) return false;
      return true;
    });
    if (!shuffledWordIds) return base;
    const rank = new Map(shuffledWordIds.map((id, i) => [id, i]));
    return [...base].sort((a, b) => (rank.get(a.id) ?? 9999) - (rank.get(b.id) ?? 9999));
  }, [allWords, flashcardCategory, favoriteIds, shuffledWordIds]);

  const safeFlashcardIndex =
    flashcardWords.length > 0 ? flashcardIndex % flashcardWords.length : 0;
  const activeFlashcard = flashcardWords[safeFlashcardIndex] || null;

  const handleShuffleFlashcards = () => {
    const ids = flashcardWords.map((w) => w.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledWordIds(ids);
    setFlashcardIndex(0);
    setIsCardFlipped(false);
  };

  const handleStepFlashcard = (delta: number) => {
    if (flashcardWords.length === 0) return;
    setIsCardFlipped(false);
    setFlashcardIndex((prev) => (prev + delta + flashcardWords.length) % flashcardWords.length);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            Vocabulary Master · ১২টি ক্যাটাগরি
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
            ভোকাবুলারি মাস্টার ও প্রতিদিনের শব্দভাণ্ডার
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text max-w-2xl">
            বাংলা অর্থ, IPA, বাংলা উচ্চারণ, সমার্থক শব্দ এবং অডিও শুনে প্রতিটি ইংরেজি শব্দ আয়ত্ত করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 text-center min-w-[115px]">
            <p className="text-xs text-blue-700 font-semibold bangla-text">শেখা হয়েছে</p>
            <p className="text-xl font-extrabold text-blue-900 font-mono-tabular">
              {learnedWordIds.length} / {allWords.length}
            </p>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('browse')}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                activeTab === 'browse'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-700'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 bangla-text">
                <BookOpen className="w-4 h-4" /> শব্দ ব্রাউজ
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('flashcards')}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                activeTab === 'flashcards'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-700'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 bangla-text">
                <Layers className="w-4 h-4" /> ফ্ল্যাশকার্ড
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                activeTab === 'quiz'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-blue-700'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 bangla-text">
                <Award className="w-4 h-4" /> শব্দ কুইজ
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Daily Word Challenge Banner */}
      {dailyChallengeWord && (
        <div className="bg-gradient-to-r from-blue-600 to-sky-600 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-100">
              <Sparkles className="w-4 h-4" /> আজকের বিশেষ শব্দ চ্যালেঞ্জ (Daily Word Challenge)
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold">{dailyChallengeWord.word}</h2>
              <span className="text-sm text-sky-100 font-mono">{dailyChallengeWord.ipa}</span>
              <span className="text-sm bg-white/20 px-2.5 py-0.5 rounded-lg font-semibold bangla-text">
                উচ্চারণ: {dailyChallengeWord.pronunciationBn}
              </span>
            </div>
            <p className="text-base font-bold text-white bangla-text">
              অর্থ: {dailyChallengeWord.meaningBn} ({dailyChallengeWord.partOfSpeech})
            </p>
            <p className="text-sm text-sky-100">
              “{dailyChallengeWord.exampleEn}” — <span className="bangla-text">{dailyChallengeWord.exampleBn}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => playEnglishAudio(dailyChallengeWord.word, { rate: 0.75 })}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Volume2 className="w-4 h-4" /> <span className="bangla-text">ধীরে শুনুন</span>
            </button>
            <button
              type="button"
              onClick={() => playEnglishAudio(dailyChallengeWord.exampleEn, { rate: 1 })}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Volume2 className="w-4 h-4" /> <span className="bangla-text">বাক্য শুনুন</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'browse' ? (
        <div className="space-y-6">
          {/* Search + Favorites Toggle */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ইংরেজি শব্দ, বাংলা অর্থ বা উচ্চারণ লিখে খুঁজুন..."
                  className="w-full min-h-[44px] pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm bangla-text"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowOnlyFavorites((v) => !v)}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition ${
                  showOnlyFavorites
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span className="bangla-text">প্রিয় শব্দ ({favoriteIds.length})</span>
              </button>
            </div>

            {/* 12 Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                  selectedCategory === 'All'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                সব ক্যাটাগরি ({allWords.length})
              </button>
              {VOCABULARY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* A-Z Index */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-100">
              {ALPHABET_LETTERS.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setSelectedLetter(letter)}
                  className={`min-w-[34px] h-9 px-2 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition ${
                    selectedLetter === letter
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>

          {/* Vocabulary Grid */}
          {filteredWords.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-slate-600 font-semibold bangla-text">
                আপনার অনুসন্ধান অনুযায়ী কোনো শব্দ পাওয়া যায়নি।
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedLetter('All');
                  setSearchQuery('');
                  setShowOnlyFavorites(false);
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer bangla-text"
              >
                সব ফিল্টার রিসেট করুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWords.map((item, idx) => {
                const isLearned = learnedWordIds.includes(item.id);
                const isFav = favoriteIds.includes(item.id);
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min((idx % 3) * 0.05, 0.15),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`bg-white rounded-2xl border p-5 flex flex-col justify-between gap-4 transition hover:shadow-md ${
                      isLearned ? 'border-blue-300 bg-blue-50/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wide">
                            {item.category} · {item.partOfSpeech}
                          </span>
                          <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                            {item.word}
                          </h3>
                          <p className="text-xs text-slate-500 font-mono">
                            {item.ipa} · <span className="bangla-text text-blue-700 font-sans font-semibold">উচ্চারণ: {item.pronunciationBn}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => playEnglishAudio(item.word, { rate: 0.75 })}
                            title="ধীরে শুনুন"
                            aria-label={`Play ${item.word} slowly`}
                            className="w-10 h-10 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center cursor-pointer transition"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item)}
                            title="সংরক্ষণ করুন"
                            aria-label={`Bookmark ${item.word}`}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition ${
                              isFav
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <p className="text-sm font-bold text-slate-900 bangla-text">
                          অর্থ: {item.meaningBn}
                        </p>
                      </div>

                      <div className="space-y-1 text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-slate-800 font-medium">{item.exampleEn}</p>
                          <button
                            type="button"
                            onClick={() => playEnglishAudio(item.exampleEn, { rate: 1 })}
                            className="text-blue-600 hover:text-blue-800 shrink-0 p-1 cursor-pointer"
                            aria-label="Play example sentence"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-600 bangla-text">{item.exampleBn}</p>
                      </div>

                      {item.synonyms.length > 0 && (
                        <p className="text-xs text-slate-500">
                          <span className="font-bold text-slate-700">Synonyms:</span>{' '}
                          {item.synonyms.join(', ')}
                          {item.relatedWords.length > 0 && ` · Related: ${item.relatedWords.join(', ')}`}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleLearnedWord(item.id)}
                      className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition ${
                        isLearned
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      {isLearned ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="bangla-text">শেখা সম্পন্ন</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4" />
                          <span className="bangla-text">শেখা হয়েছে হিসেবে চিহ্নিত করুন</span>
                        </>
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      ) : activeTab === 'flashcards' ? (
        /* Interactive Flashcard Mode */
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Deck Filter & Shuffle Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="flashcard-deck-select"
                className="text-xs font-bold text-slate-600 bangla-text"
              >
                কার্ড সেট:
              </label>
              <select
                id="flashcard-deck-select"
                value={flashcardCategory}
                onChange={(e) => {
                  setFlashcardCategory(e.target.value);
                  setShuffledWordIds(null);
                  setFlashcardIndex(0);
                  setIsCardFlipped(false);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-bold text-slate-800 cursor-pointer bangla-text"
              >
                <option value="All">সব শব্দ ({allWords.length})</option>
                <option value="Favorites">প্রিয় শব্দ ({favoriteIds.length})</option>
                {VOCABULARY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="text-xs font-bold text-blue-700 font-mono-tabular">
                কার্ড {flashcardWords.length > 0 ? safeFlashcardIndex + 1 : 0} / {flashcardWords.length}
              </span>
              <button
                type="button"
                onClick={handleShuffleFlashcards}
                disabled={flashcardWords.length < 2}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 disabled:opacity-50 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer bangla-text transition"
              >
                <Shuffle className="w-3.5 h-3.5" /> এলোমেলো করুন
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          {flashcardWords.length > 0 && (
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(((safeFlashcardIndex + 1) / flashcardWords.length) * 100)}%`,
                }}
              />
            </div>
          )}

          {activeFlashcard ? (
            <>
              {/* 3D Flip Flashcard */}
              <div
                className="w-full [perspective:1200px]"
                onClick={() => setIsCardFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setIsCardFlipped((f) => !f);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={
                  isCardFlipped
                    ? `${activeFlashcard.word} বাংলা অর্থ: ${activeFlashcard.meaningBn}। উল্টাতে ক্লিক করুন।`
                    : `${activeFlashcard.word}। বাংলা অর্থ দেখতে ক্লিক করুন।`
                }
              >
                <motion.div
                  animate={{ rotateY: isCardFlipped ? 180 : 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full min-h-[340px] sm:min-h-[380px] [transform-style:preserve-3d] cursor-pointer"
                >
                  {/* Front Side: English Word */}
                  <div className="absolute inset-0 [backface-visibility:hidden] bg-white rounded-2xl border border-blue-200 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-slate-500">
                        {activeFlashcard.category} · {activeFlashcard.partOfSpeech} · ইংরেজি শব্দ
                      </span>
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => playEnglishAudio(activeFlashcard.word, { rate: 0.85 })}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          aria-label={`Listen to ${activeFlashcard.word}`}
                        >
                          <Volume2 className="w-4 h-4" /> শুনুন
                        </button>
                        <button
                          type="button"
                          onClick={() => playEnglishAudio(activeFlashcard.word, { rate: 0.65 })}
                          className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 text-xs font-bold cursor-pointer bangla-text"
                          aria-label={`Listen slowly to ${activeFlashcard.word}`}
                        >
                          ধীরে
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(activeFlashcard)}
                          aria-label={`Bookmark ${activeFlashcard.word}`}
                          className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition ${
                            favoriteIds.includes(activeFlashcard.id)
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-center space-y-3 my-auto py-4">
                      <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                        {activeFlashcard.word}
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 font-mono">
                        {activeFlashcard.ipa}{' '}
                        <span className="bangla-text text-blue-700 font-sans font-bold">
                          · উচ্চারণ: {activeFlashcard.pronunciationBn}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-blue-600 bangla-text pt-2 border-t border-slate-100">
                      <RefreshCw className="w-3.5 h-3.5" />
                      বাংলা অর্থ দেখতে কার্ডে ক্লিক করুন
                    </div>
                  </div>

                  {/* Back Side: Bangla Meaning */}
                  <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] bg-gradient-to-br from-blue-600 to-sky-700 text-white rounded-2xl p-6 sm:p-8 shadow-md flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-sky-100">
                        {activeFlashcard.word} · বাংলা অর্থ ও ব্যবহার
                      </span>
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            playEnglishAudio(activeFlashcard.exampleEn, { rate: 0.9 })
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text"
                        >
                          <Volume2 className="w-4 h-4" /> উদাহরণ শুনুন
                        </button>
                      </div>
                    </div>

                    <div className="text-center space-y-4 my-auto py-2">
                      <h2 className="text-2xl sm:text-4xl font-extrabold text-white bangla-text">
                        {activeFlashcard.meaningBn}
                      </h2>

                      <div className="bg-white/15 rounded-xl p-4 text-left space-y-1 max-w-xl mx-auto">
                        <p className="text-sm sm:text-base font-semibold text-white">
                          “{activeFlashcard.exampleEn}”
                        </p>
                        <p className="text-xs sm:text-sm text-sky-100 bangla-text">
                          {activeFlashcard.exampleBn}
                        </p>
                      </div>

                      {activeFlashcard.synonyms.length > 0 && (
                        <p className="text-xs text-sky-100">
                          Synonyms: {activeFlashcard.synonyms.join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-sky-100 bangla-text pt-2 border-t border-white/15">
                      <RefreshCw className="w-3.5 h-3.5" />
                      ইংরেজি শব্দে ফিরতে আবার ক্লিক করুন
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Flashcard Navigation & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-4">
                <button
                  type="button"
                  onClick={() => handleStepFlashcard(-1)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 hover:border-blue-300 text-slate-700 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer bangla-text"
                >
                  <ChevronLeft className="w-4 h-4" /> আগের কার্ড
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCardFlipped((f) => !f)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer bangla-text"
                  >
                    <RefreshCw className="w-4 h-4" /> কার্ড উল্টান
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLearnedWord(activeFlashcard.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer transition bangla-text ${
                      learnedWordIds.includes(activeFlashcard.id)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700'
                    }`}
                  >
                    {learnedWordIds.includes(activeFlashcard.id) ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> শেখা সম্পন্ন
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" /> শেখা হিসেবে চিহ্নিত করুন
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleStepFlashcard(1)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer bangla-text"
                >
                  পরের কার্ড <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-600 bangla-text">
                এই ক্যাটাগরিতে কোনো শব্দ নেই। অনুগ্রহ করে অন্য একটি কার্ড সেট নির্বাচন করুন।
              </p>
              <button
                type="button"
                onClick={() => setFlashcardCategory('All')}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer bangla-text"
              >
                সব শব্দ দেখুন
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Vocabulary Quiz Tab */
        <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 max-w-2xl mx-auto shadow-sm">
          {quizFinished ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 bangla-text">
                ভোকাবুলারি কুইজ সম্পন্ন!
              </h2>
              <p className="text-lg font-bold text-blue-700 font-mono-tabular">
                স্কোর: {quizScore} / {quizQuestions.length}
              </p>
              <p className="text-sm text-slate-600 bangla-text">
                মোট {allWords.length}টি শব্দ থেকে নতুন সেট খেলে আরও অনেক শব্দের অনুশীলন করতে পারবেন।
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleRestartQuiz(false)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 hover:border-blue-300 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> <span className="bangla-text">একই সেট আবার দিন</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRestartQuiz(true)}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> <span className="bangla-text">নতুন ১০টি শব্দের কুইজ →</span>
                </button>
              </div>
            </div>
          ) : (
            currentQuiz && (
              <div className="space-y-5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span className="bangla-text">
                    প্রশ্ন {quizIndex + 1} / {quizQuestions.length}
                  </span>
                  <span className="font-mono-tabular text-blue-600">স্কোর: {quizScore}</span>
                </div>

                <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-blue-700 bangla-text">
                      এই ইংরেজি শব্দটির সঠিক বাংলা অর্থ কোনটি?
                    </p>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                      {currentQuiz.word.word}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5 bangla-text">
                      উচ্চারণ: {currentQuiz.word.pronunciationBn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playEnglishAudio(currentQuiz.word.word, { rate: 0.85 })}
                    className="w-11 h-11 rounded-xl bg-white text-blue-600 border border-blue-200 flex items-center justify-center cursor-pointer"
                    aria-label="Listen word"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {currentQuiz.options.map((opt, idx) => {
                    const isSelected = quizSelected === idx;
                    const isCorrect = idx === currentQuiz.correctIndex;
                    let cls = 'border-slate-200 bg-white hover:border-blue-300 text-slate-800';
                    if (quizSelected !== null) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                      else if (isSelected) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                      else cls = 'border-slate-200 bg-slate-50 text-slate-400';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectQuizOption(idx)}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm font-bold bangla-text transition cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {quizSelected !== null && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuizQuestion}
                      className="min-h-[44px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer bangla-text"
                    >
                      {quizIndex + 1 >= quizQuestions.length ? 'ফলাফল দেখুন' : 'পরবর্তী প্রশ্ন →'}
                    </button>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};
