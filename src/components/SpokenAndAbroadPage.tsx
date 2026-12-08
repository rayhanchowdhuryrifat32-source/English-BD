import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Volume2,
  Mic,
  MicOff,
  Play,
  Square,
  Eye,
  EyeOff,
  Bookmark,
  Plane,
  MessageSquare,
  MessageCircleQuestion,
  CheckCircle2,
} from 'lucide-react';
import {
  SPOKEN_CATEGORIES,
  ABROAD_CATEGORIES,
  CONVERSATION_MODULES,
  ConversationModule,
} from '../data/conversationsAndAbroadData';
import { DailyConversationQaSection } from './DailyConversationQaSection';
import {
  playEnglishAudio,
  stopEnglishAudio,
  isSpeechRecognitionSupported,
  compareTranscripts,
  SpeechRecognitionResultData,
} from '../utils/speech';

interface SpokenAndAbroadPageProps {
  mode: 'spoken' | 'abroad';
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
  extraCmsConversations?: ConversationModule[];
}

export const SpokenAndAbroadPage: React.FC<SpokenAndAbroadPageProps> = ({
  mode,
  onSaveBookmark,
  extraCmsConversations = [],
}) => {
  const categories = mode === 'abroad' ? ABROAD_CATEGORIES : SPOKEN_CATEGORIES;
  const allModules = useMemo(() => {
    const base = CONVERSATION_MODULES.filter((c) =>
      mode === 'abroad' ? c.isAbroad : !c.isAbroad
    );
    const extras = extraCmsConversations.filter((c) =>
      mode === 'abroad' ? c.isAbroad : !c.isAbroad
    );
    return [...base, ...extras];
  }, [mode, extraCmsConversations]);

  const [spokenTab, setSpokenTab] = useState<'dialogues' | 'qa300'>('dialogues');
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0]);
  const [rolePlayMode, setRolePlayMode] = useState(false);
  const [revealedLineIds, setRevealedLineIds] = useState<number[]>([]);
  const [isPlayingFull, setIsPlayingFull] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);

  // Repeat-after-speaker state
  const [practiceLineIdx, setPracticeLineIdx] = useState<number | null>(null);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [speechComparison, setSpeechComparison] = useState<SpeechRecognitionResultData | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const dialogueRunIdRef = useRef<number>(0);
  const dialogueTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelDialoguePlayback = () => {
    dialogueRunIdRef.current += 1;
    if (dialogueTimerRef.current) {
      clearTimeout(dialogueTimerRef.current);
      dialogueTimerRef.current = null;
    }
    stopEnglishAudio();
  };

  useEffect(() => {
    setSelectedCategory(categories[0]);
    if (mode === 'abroad') {
      setSpokenTab('dialogues');
    }
    cancelDialoguePlayback();
    setIsPlayingFull(false);
    setActiveLineIdx(null);
  }, [mode, categories]);

  useEffect(() => {
    return () => {
      cancelDialoguePlayback();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore mic cleanup errors
      }
    };
  }, []);

  const activeModule = useMemo(() => {
    return (
      allModules.find((m) => m.category === selectedCategory) ||
      allModules[0]
    );
  }, [allModules, selectedCategory]);

  const handleSelectCategory = (cat: string) => {
    cancelDialoguePlayback();
    setIsPlayingFull(false);
    setActiveLineIdx(null);
    setSelectedCategory(cat);
    setRevealedLineIds([]);
    setSpeechComparison(null);
    setPracticeLineIdx(null);
  };

  const handlePlayFullDialogue = (rate: number) => {
    if (!activeModule) return;
    if (isPlayingFull) {
      cancelDialoguePlayback();
      setIsPlayingFull(false);
      setActiveLineIdx(null);
      return;
    }

    cancelDialoguePlayback();
    const runId = dialogueRunIdRef.current;
    setIsPlayingFull(true);
    let idx = 0;

    const speakNext = () => {
      if (runId !== dialogueRunIdRef.current) return;
      if (idx >= activeModule.dialogue.length) {
        setIsPlayingFull(false);
        setActiveLineIdx(null);
        return;
      }
      setActiveLineIdx(idx);
      const line = activeModule.dialogue[idx];
      idx += 1;
      playEnglishAudio(line.english, {
        rate,
        onEnd: () => {
          if (runId !== dialogueRunIdRef.current) return;
          dialogueTimerRef.current = setTimeout(() => {
            dialogueTimerRef.current = null;
            speakNext();
          }, 250);
        },
        onError: () => {
          if (runId !== dialogueRunIdRef.current) return;
          setIsPlayingFull(false);
          setActiveLineIdx(null);
        },
      });
    };

    speakNext();
  };

  const startRepeatAfterSpeaker = (lineIdx: number, targetText: string) => {
    setMicError(null);
    setPracticeLineIdx(lineIdx);
    setSpeechComparison(null);

    if (!isSpeechRecognitionSupported()) {
      setMicError('আপনার ব্রাউজারে সরাসরি মাইক্রোফোন রিকগনিশন সাপোর্ট করছে না। অডিও শুনে নিজে জোরে বলার অনুশীলন করুন।');
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    try {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      setIsListeningMic(true);
      recognition.onresult = (event: any) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        setSpeechComparison(compareTranscripts(targetText, spoken));
        setIsListeningMic(false);
      };
      recognition.onerror = () => {
        setMicError('ভয়েস শনাক্ত করা যায়নি। মাইক্রোফোন অনুমতি দিয়ে আবার বলুন।');
        setIsListeningMic(false);
      };
      recognition.onend = () => {
        setIsListeningMic(false);
      };
      recognition.start();
    } catch {
      setMicError('মাইক্রোফোন চালু করতে সমস্যা হয়েছে।');
      setIsListeningMic(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            {mode === 'abroad' ? (
              <>
                <Plane className="w-4 h-4" /> English Abroad · বিদেশযাত্রা ও সাইপ্রাস প্র্যাকটিস
              </>
            ) : (
              <>
                <MessageSquare className="w-4 h-4" /> Spoken English · ১২টি বাস্তব পরিস্থিতি
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
            {mode === 'abroad'
              ? 'বিদেশে ও সাইপ্রাসে ব্যবহারের বাস্তব ইংরেজি কথোপকথন'
              : 'দৈনন্দিন স্পোকেন ইংলিশ কথোপকথন প্র্যাকটিস'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text max-w-2xl">
            ধীরে ও স্বাভাবিক গতিতে অডিও শুনুন, রোল-প্লে মোডে নিজে উত্তর বলার চেষ্টা করুন এবং স্পিকারের সাথে সাথে উচ্চারণ মিলিয়ে নিন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {mode === 'spoken' && (
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setSpokenTab('dialogues')}
                className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition bangla-text inline-flex items-center gap-1.5 ${
                  spokenTab === 'dialogues'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-blue-700'
                }`}
              >
                <MessageSquare className="w-4 h-4" /> সংলাপ অনুশীলন
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelDialoguePlayback();
                  setIsPlayingFull(false);
                  setSpokenTab('qa300');
                }}
                className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition bangla-text inline-flex items-center gap-1.5 ${
                  spokenTab === 'qa300'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-blue-700'
                }`}
              >
                <MessageCircleQuestion className="w-4 h-4" /> ৩০০ প্রশ্ন ও উত্তর
              </button>
            </div>
          )}

          {(mode === 'abroad' || spokenTab === 'dialogues') && (
            <button
              type="button"
              onClick={() => setRolePlayMode((v) => !v)}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition ${
                rolePlayMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              {rolePlayMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="bangla-text">
                {rolePlayMode ? 'রোল-প্লে চালু (আপনার অংশ লুকানো)' : 'রোল-প্লে প্র্যাকটিস'}
              </span>
            </button>
          )}
        </div>
      </div>

      {mode === 'spoken' && spokenTab === 'qa300' ? (
        <DailyConversationQaSection onSaveBookmark={onSaveBookmark} />
      ) : (
        <>
          {/* Category Selector */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Active Conversation Workspace */}
          {activeModule && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Dialogue Main Panel */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-blue-100 p-6 sm:p-7 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-blue-600">{activeModule.category}</span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 bangla-text">
                  {activeModule.titleBn}
                </h2>
                <p className="text-sm text-slate-600 bangla-text mt-1">{activeModule.contextBn}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handlePlayFullDialogue(1)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  {isPlayingFull ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span className="bangla-text">{isPlayingFull ? 'থামান' : 'সম্পূর্ণ শুনুন'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePlayFullDialogue(0.75)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Volume2 className="w-4 h-4" /> <span className="bangla-text">ধীরে</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {activeModule.dialogue.map((line, idx) => {
                const isYou = line.speaker === 'You';
                const isHiddenInRolePlay =
                  rolePlayMode && isYou && !revealedLineIds.includes(idx);
                const isActive = activeLineIdx === idx;

                return (
                  <div
                    key={idx}
                    className={`rounded-2xl p-4 sm:p-5 border transition ${
                      isActive
                        ? 'border-blue-500 bg-blue-50/70 shadow-sm'
                        : isYou
                          ? 'border-blue-100 bg-blue-50/35'
                          : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg bangla-text ${
                          isYou ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {line.speakerBn} ({line.speaker})
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => playEnglishAudio(line.english, { rate: 1 })}
                          className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-blue-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> 1x
                        </button>
                        <button
                          type="button"
                          onClick={() => playEnglishAudio(line.english, { rate: 0.75 })}
                          className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-sky-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer bangla-text"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> ধীরে
                        </button>
                        <button
                          type="button"
                          onClick={() => startRepeatAfterSpeaker(idx, line.english)}
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                            isListeningMic && practiceLineIdx === idx
                              ? 'bg-rose-600 text-white'
                              : 'bg-white border border-slate-200 hover:border-blue-300 text-slate-700'
                          }`}
                        >
                          {isListeningMic && practiceLineIdx === idx ? (
                            <MicOff className="w-3.5 h-3.5" />
                          ) : (
                            <Mic className="w-3.5 h-3.5" />
                          )}
                          <span className="bangla-text">বলে দেখুন</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onSaveBookmark({
                              itemType: 'sentence',
                              titleEn: line.english,
                              meaningBn: line.bangla,
                              pronunciationBn: line.pronunciationBn,
                            })
                          }
                          aria-label="Save sentence"
                          className="min-h-[36px] w-9 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-slate-600 hover:text-blue-700 flex items-center justify-center cursor-pointer"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isHiddenInRolePlay ? (
                      <div className="bg-white rounded-xl p-4 border border-dashed border-blue-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-blue-700 bangla-text">
                            বাংলা অর্থ দেখে ইংরেজিতে বলার চেষ্টা করুন:
                          </p>
                          <p className="text-sm font-bold text-slate-800 bangla-text mt-1">
                            “{line.bangla}”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setRevealedLineIds((prev) => [...prev, idx])}
                          className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold shrink-0 cursor-pointer bangla-text"
                        >
                          উত্তর দেখুন
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p className="text-base sm:text-lg font-bold text-slate-900">
                          {line.english}
                        </p>
                        <p className="text-xs sm:text-sm text-blue-700 font-medium bangla-text">
                          উচ্চারণ: {line.pronunciationBn}
                        </p>
                        <p className="text-sm text-slate-600 bangla-text">অর্থ: {line.bangla}</p>
                      </div>
                    )}

                    {/* Repeat After Speaker Comparison Result */}
                    {practiceLineIdx === idx && (speechComparison || micError) && (
                      <div className="mt-3 pt-3 border-t border-slate-200">
                        {micError ? (
                          <p className="text-xs text-rose-700 font-semibold bangla-text">{micError}</p>
                        ) : speechComparison ? (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className="text-slate-700 bangla-text">
                                আপনি বলেছেন: “{speechComparison.transcript}”
                              </span>
                              <span className="text-emerald-700 inline-flex items-center gap-1 font-mono-tabular">
                                <CheckCircle2 className="w-3.5 h-3.5" /> মিল: {speechComparison.accuracy}%
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {speechComparison.matchedWords.map((mw, mIdx) => (
                                <span
                                  key={mIdx}
                                  className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
                                    mw.isMatched
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {mw.word}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sidebar: Key Phrases & Tip */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900 bangla-text">
                গুরুত্বপূর্ণ ফ্রেজসমূহ
              </h3>
              <div className="space-y-3">
                {activeModule.keyPhrases.map((kp, kIdx) => (
                  <div key={kIdx} className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">{kp.english}</p>
                      <button
                        type="button"
                        onClick={() => playEnglishAudio(kp.english, { rate: 0.85 })}
                        className="text-blue-600 hover:text-blue-800 p-1 cursor-pointer shrink-0"
                        aria-label="Listen phrase"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-blue-700 bangla-text">উচ্চারণ: {kp.pronunciationBn}</p>
                    <p className="text-xs text-slate-600 bangla-text">অর্থ: {kp.bangla}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 rounded-2xl border border-blue-100 p-5 space-y-2">
              <h3 className="text-sm font-extrabold text-blue-900 bangla-text">
                কথোপকথনের জরুরি টিপস
              </h3>
              <p className="text-sm text-blue-900/90 leading-relaxed bangla-text">
                {activeModule.tipBn}
              </p>
            </div>
          </div>
        </div>
          )}
        </>
      )}
    </div>
  );
};
