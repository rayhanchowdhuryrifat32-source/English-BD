import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Volume2,
  Mic,
  MicOff,
  Loader2,
  Sparkles,
  History,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import {
  playEnglishAudio,
  stopEnglishAudio,
  isSpeechRecognitionSupported,
} from '../utils/speech';
import { SpeakingSessionRecord } from '../services/firestoreService';

interface AiTeacherMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface AiTeacherPageProps {
  aiTeacherEnabled?: boolean;
}

const TEACHER_QUICK_PROMPTS = [
  'আমি কীভাবে ইংরেজিতে বলব, "আমি প্রতিদিন ইংরেজি শিখছি"?',
  '"I am go to market yesterday" — এই বাক্যে ভুল কী? বাংলায় বুঝিয়ে দিন।',
  'At, In, On প্রিপোজিশনের সহজ ব্যবহার উদাহরণসহ শেখান।',
  'চাকরির ইন্টারভিউতে নিজের পরিচয় দেওয়ার ৫টি সহজ বাক্য দিন।',
];

export const AiTeacherPage: React.FC<AiTeacherPageProps> = ({
  aiTeacherEnabled = true,
}) => {
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiTeacherMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'আসসালামু আলাইকুম! আমি আপনার English BD AI শিক্ষক। বাংলা বা ইংরেজিতে যেকোনো প্রশ্ন করুন — আমি সহজ বাংলায় উদাহরণ, উচ্চারণ ও সঠিক বাক্য গঠন বুঝিয়ে দেব।',
    },
  ]);

  const handleAskTeacher = async (customText?: string, isRetry = false) => {
    const promptText = (customText ?? question).trim();
    if (!promptText || loading) return;

    setError(null);
    setLastFailedQuestion(null);

    let nextMessages = messages;
    if (!isRetry) {
      const userMsg: AiTeacherMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: promptText,
      };
      nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      if (!customText) setQuestion('');
    }
    setLoading(true);

    try {
      const res = await fetch('/api/ai-teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: promptText,
          level,
          history: nextMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI শিক্ষকের উত্তর পাওয়া যায়নি।');
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer || 'উত্তর তৈরি করা যায়নি।',
        },
      ]);
    } catch (err: any) {
      setLastFailedQuestion(promptText);
      setError(err?.message || 'নেটওয়ার্ক সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1.5">
            <Bot className="w-4 h-4" /> AI English Teacher
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
            বাংলায় AI ইংরেজি শিক্ষক
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 bangla-text">
            যেকোনো গ্রামার নিয়ম, বাক্য সংশোধন, অনুবাদ বা কথোপকথন সহজ বাংলায় জেনে নিন।
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
          {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                level === lvl ? 'bg-blue-600 text-white' : 'text-slate-700 hover:text-blue-700'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Starters */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {TEACHER_QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => handleAskTeacher(qp)}
            disabled={!aiTeacherEnabled || loading}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-800 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer bangla-text transition disabled:opacity-50"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-5 sm:p-6 space-y-4 max-h-[520px] overflow-y-auto bg-slate-50/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 space-y-2 ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-blue-100 text-slate-800 shadow-sm'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-line bangla-text">
                  {msg.text}
                </p>
                {msg.role === 'assistant' && (
                  <button
                    type="button"
                    onClick={() => playEnglishAudio(msg.text, { rate: 0.9 })}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer bangla-text"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> শুনুন
                  </button>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-blue-100 rounded-2xl px-4 py-3 text-sm text-blue-700 inline-flex items-center gap-2 bangla-text">
                <Loader2 className="w-4 h-4 animate-spin" /> শিক্ষক উত্তর প্রস্তুত করছেন...
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="px-5 py-3 bg-rose-50 border-t border-rose-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs font-semibold text-rose-700 bangla-text">
            <span>{error}</span>
            {lastFailedQuestion && (
              <button
                type="button"
                onClick={() => handleAskTeacher(lastFailedQuestion, true)}
                disabled={loading}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" /> আবার চেষ্টা করুন
              </button>
            )}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskTeacher();
          }}
          className="p-4 bg-white border-t border-slate-200 flex gap-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={!aiTeacherEnabled}
            placeholder={
              aiTeacherEnabled
                ? 'বাংলা বা ইংরেজিতে প্রশ্ন লিখুন (যেমন: "আমি কীভাবে বলব...")'
                : 'AI শিক্ষক সাময়িকভাবে অ্যাডমিন কর্তৃক বন্ধ রাখা হয়েছে।'
            }
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-sm bangla-text"
          />
          <button
            type="submit"
            disabled={!aiTeacherEnabled || loading || !question.trim()}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" /> <span className="bangla-text">জিজ্ঞাসা</span>
          </button>
        </form>
      </div>
    </div>
  );
};

interface AiSpeakingFeedback {
  aiReplyEn: string;
  aiReplyBn: string;
  aiReplyPronunciationBn: string;
  correctionBn: string;
  betterSentence: string;
  practiceHintBn: string;
}

interface AiSpeakingPracticePageProps {
  isSignedIn: boolean;
  speakingHistory: SpeakingSessionRecord[];
  onSaveSpeakingSession: (entry: {
    scenario: string;
    mode: 'beginner' | 'advanced';
    userTranscript: string;
    aiReply: string;
  }) => void;
}

const SPEAKING_SCENARIOS = [
  'Daily Self-Introduction',
  'Airport & Immigration Counter',
  'Ordering Food at a Restaurant',
  'Job Interview Practice',
  'Living & Studying in Cyprus',
];

export const AiSpeakingPracticePage: React.FC<AiSpeakingPracticePageProps> = ({
  isSignedIn,
  speakingHistory,
  onSaveSpeakingSession,
}) => {
  const [scenario, setScenario] = useState(SPEAKING_SCENARIOS[0]);
  const [mode, setMode] = useState<'beginner' | 'advanced'>('beginner');
  const [userSpeech, setUserSpeech] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AiSpeakingFeedback | null>(null);
  const [turns, setTurns] = useState<{ role: 'user' | 'partner'; text: string }[]>([]);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      stopEnglishAudio();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore mic cleanup errors
      }
    };
  }, []);

  const handleToggleMic = () => {
    setError(null);
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setError('এই ব্রাউজারে মাইক্রোফোন স্পিচ-টু-টেক্সট সমর্থিত নয়; নিচের বক্সে ইংরেজি লিখে প্র্যাকটিস করতে পারবেন।');
      return;
    }

    try {
      const SpeechRec =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = true;
      recognitionRef.current = rec;
      setIsRecording(true);

      rec.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join(' ');
        setUserSpeech(transcript);
      };
      rec.onerror = () => {
        setError('ভয়েস গ্রহণ করা যায়নি। মাইক্রোফোন অনুমতি দিয়ে আবার চেষ্টা করুন।');
        setIsRecording(false);
      };
      rec.onend = () => {
        setIsRecording(false);
      };
      rec.start();
    } catch {
      setError('মাইক্রোফোন চালু করতে সমস্যা হয়েছে।');
      setIsRecording(false);
    }
  };

  const handleSubmitSpeech = async () => {
    const clean = userSpeech.trim();
    if (!clean || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai-speaking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario,
          mode,
          userSpeech: clean,
          history: turns.slice(-6),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ফিডব্যাক তৈরি করা যায়নি।');

      setFeedback(data);
      setTurns((prev) => [
        ...prev,
        { role: 'user', text: clean },
        { role: 'partner', text: data.aiReplyEn },
      ]);
      playEnglishAudio(data.aiReplyEn, { rate: mode === 'beginner' ? 0.85 : 1 });

      onSaveSpeakingSession({
        scenario,
        mode,
        userTranscript: clean,
        aiReply: data.aiReplyEn,
      });
      setUserSpeech('');
    } catch (err: any) {
      setError(err?.message || 'AI স্পিকিং সেশনে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> AI Speaking Partner
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
            মাইক্রোফোন ও AI স্পিকিং প্র্যাকটিস
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 bangla-text max-w-2xl">
            ইংরেজিতে কথা বলুন — AI আপনার বলা বাক্যের ব্যাকরণ, প্রাকৃতিক গঠন ও বাংলা অর্থসহ পরবর্তী উত্তর দেবে।
          </p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setMode('beginner')}
            className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition bangla-text ${
              mode === 'beginner' ? 'bg-blue-600 text-white' : 'text-slate-700'
            }`}
          >
            Beginner (সহজ ও ধীরে)
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition bangla-text ${
              mode === 'advanced' ? 'bg-blue-600 text-white' : 'text-slate-700'
            }`}
          >
            Advanced (সাবলীল)
          </button>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {SPEAKING_SCENARIOS.map((sc) => (
          <button
            key={sc}
            type="button"
            onClick={() => {
              if (isRecording) {
                try {
                  recognitionRef.current?.stop();
                } catch {
                  // ignore
                }
                setIsRecording(false);
              }
              stopEnglishAudio();
              setScenario(sc);
              setTurns([]);
              setFeedback(null);
            }}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition ${
              scenario === sc
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-blue-50'
            }`}
          >
            {sc}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Practice Input + Feedback */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-blue-100 p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900 bangla-text">
                মাইক্রোফোনে বলুন অথবা লিখুন ({scenario})
              </h2>
              {turns.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setTurns([]);
                    setFeedback(null);
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-blue-600 inline-flex items-center gap-1 cursor-pointer bangla-text"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> নতুন সেশন
                </button>
              )}
            </div>

            <textarea
              rows={3}
              value={userSpeech}
              onChange={(e) => setUserSpeech(e.target.value)}
              placeholder="মাইক্রোফোন বাটনে চাপ দিয়ে ইংরেজিতে বলুন, যেমন: Hello, my name is Hasan. I want to practice English."
              className="w-full p-4 rounded-xl border border-slate-200 focus:border-blue-500 outline-none text-sm"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleToggleMic}
                className={`min-h-[44px] px-5 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition ${
                  isRecording
                    ? 'bg-rose-600 text-white'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="bangla-text">
                  {isRecording ? 'রেকর্ডিং থামান' : 'মাইক্রোফোনে বলুন'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSubmitSpeech}
                disabled={loading || !userSpeech.trim()}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span className="bangla-text">AI ফিডব্যাক নিন</span>
              </button>
            </div>

            <p className="text-xs text-slate-500 bangla-text">
              নোট: এই টুল আপনার কথার লিখিত রূপ (transcript), গ্রামার ও প্রাকৃতিক বাক্য গঠন মূল্যায়ন করে।
            </p>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 bangla-text">
                {error}
              </div>
            )}
          </div>

          {feedback && (
            <div className="bg-white rounded-2xl border border-blue-200 p-6 space-y-5 shadow-sm">
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-700 bangla-text">
                    AI পার্টনারের উত্তর:
                  </span>
                  <button
                    type="button"
                    onClick={() => playEnglishAudio(feedback.aiReplyEn, { rate: 0.9 })}
                    className="px-3 py-1 rounded-lg bg-white text-blue-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer border border-blue-200"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> শুনুন
                  </button>
                </div>
                <p className="text-base font-extrabold text-slate-900">{feedback.aiReplyEn}</p>
                <p className="text-xs text-blue-800 bangla-text">
                  উচ্চারণ: {feedback.aiReplyPronunciationBn}
                </p>
                <p className="text-sm text-slate-700 bangla-text">অর্থ: {feedback.aiReplyBn}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-1.5">
                  <p className="text-xs font-bold text-slate-500 bangla-text">ব্যাকরণ ও ভুল সংশোধন</p>
                  <p className="text-sm text-slate-800 bangla-text">{feedback.correctionBn}</p>
                </div>

                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 bangla-text">
                      <CheckCircle2 className="w-3.5 h-3.5" /> আরও ভালো ইংরেজি বাক্য
                    </p>
                    <button
                      type="button"
                      onClick={() => playEnglishAudio(feedback.betterSentence, { rate: 0.85 })}
                      className="text-emerald-700 p-1 cursor-pointer"
                      aria-label="Play better sentence"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-emerald-950">{feedback.betterSentence}</p>
                </div>
              </div>

              <div className="text-xs text-slate-600 bg-sky-50 border border-sky-100 rounded-xl p-3.5 bangla-text">
                <strong>টিপস:</strong> {feedback.practiceHintBn}
              </div>
            </div>
          )}
        </div>

        {/* Conversation History */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
          <h3 className="text-base font-extrabold text-slate-900 inline-flex items-center gap-2 bangla-text">
            <History className="w-4 h-4 text-blue-600" /> সাম্প্রতিক স্পিকিং ইতিহাস
          </h3>
          {!isSignedIn && (
            <p className="text-xs text-slate-500 bangla-text">
              Google দিয়ে লগইন করলে আপনার সব স্পিকিং সেশন স্থায়ীভাবে সেভ থাকবে।
            </p>
          )}
          {speakingHistory.length === 0 ? (
            <p className="text-xs text-slate-500 bangla-text py-4">
              এখনো কোনো স্পিকিং সেশন সংরক্ষিত নেই। উপরে কথা বলে প্রথম সেশন শুরু করুন!
            </p>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto">
              {speakingHistory.slice(0, 8).map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[11px] font-bold text-blue-600">{item.scenario}</span>
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                    আপনি: {item.userTranscript}
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-2">AI: {item.aiReply}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
