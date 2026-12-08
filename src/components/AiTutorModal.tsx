import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AudioPlayerButton } from './AudioPlayerButton';

interface AiTutorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuestion?: string;
}

const PRESET_QUESTIONS = [
  'P আর F উচ্চারণের প্যাঁচ কীভাবে দূর করব?',
  'হিথ্রো বিমানবন্দরে ইমিগ্রেশন অফিসার কী কী প্রশ্ন করেন?',
  '"How are you" না বলে আরও ৫টি স্মার্ট অভিবাদন কী হতে পারে?',
  'IELTS Speaking Part 2-তে ২ মিনিট একটানা কথা বলার কৌশল কী?',
  'দৈনন্দিন বাসে বা রেস্তোরাঁয় ইংরেজিতে কথা বলতে গিয়ে লজ্জা কাটাব কীভাবে?',
];

export const AiTutorModal: React.FC<AiTutorModalProps> = ({
  isOpen,
  onClose,
  initialQuestion,
}) => {
  const [question, setQuestion] = useState(initialQuestion || '');
  const [messages, setMessages] = useState<
    { role: 'user' | 'tutor'; text: string; id: string }[]
  >([
    {
      id: 'welcome',
      role: 'tutor',
      text: 'আসসালামু আলাইকুম! আমি BoloEnglish BD-র AI টিউটর। উচ্চারণ, ব্যাকরণ, ইউকে ভিসা বা IELTS নিয়ে আপনার যেকোনো দ্বিধা বা প্রশ্ন আমাকে সরাসরি বাংলায় বা ইংরেজিতে করতে পারেন। নিচে দেওয়া যেকোনো প্রশ্নে ক্লিক করেও শুরু করতে পারেন!',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleAsk = async (queryText?: string) => {
    const q = (queryText || question).trim();
    if (!q || isLoading) return;

    const userMsgId = Date.now().toString();
    setMessages((prev) => [...prev, { role: 'user', text: q, id: userMsgId }]);
    setQuestion('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages((prev) => [
          ...prev,
          { role: 'tutor', text: data.answer || 'দুঃখিত, কোনো উত্তর পাওয়া যায়নি।', id: (Date.now() + 1).toString() },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'tutor',
            text: 'প্রতিদিন অন্তত ২০ মিনিট জোরে জোরে পড়ুন ও শুনুন। BoloEnglish BD-র স্পিড স্পিকিং ড্রিল এবং স্মার্ট রিডার ব্যবহার করুন!',
            id: (Date.now() + 1).toString(),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'tutor',
          text: 'ইংরেজি শেখার ক্ষেত্রে সবচেয়ে গুরুত্বপূর্ণ হলো দ্বিধা না করে নিয়মিত কথা বলা। আপনি আমাদের রোডম্যাপের লেভেল ১ ও ২ প্রতিদিন চর্চা করুন।',
          id: (Date.now() + 1).toString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialQuestion) {
      setQuestion(initialQuestion);
      handleAsk(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion, isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading, isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-emerald-800 to-emerald-700 text-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white leading-tight">
                    BoloEnglish BD - AI টিউটর
                  </h3>
                  <p className="text-xs text-emerald-100">
                    বাংলা ও ইংরেজিতে স্পোকেন ও IELTS সহায়তা
                  </p>
                </div>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Preset quick questions */}
            <div className="p-3 bg-[#FAF9F5] border-b border-slate-200 overflow-x-auto flex gap-2 shrink-0">
              {PRESET_QUESTIONS.map((pq, idx) => (
                <motion.button
                  key={idx}
                  type="button"
                  whileHover={{ y: -1, scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleAsk(pq)}
                  className="px-3 py-1.5 text-xs bg-white hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 border border-slate-200 rounded-xl text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 text-left"
                >
                  <span>{pq}</span>
                </motion.button>
              ))}
            </div>

            {/* Chat message stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FCFBF7]/40">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[11px] font-semibold text-slate-400 mb-1 px-1">
                    {m.role === 'user' ? 'আপনি' : 'AI টিউটর'}
                  </span>
                  <div
                    className={`max-w-[88%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed bangla-text shadow-xs ${
                      m.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-tr-xs'
                        : 'bg-white text-slate-800 rounded-tl-xs border border-slate-200/80'
                    }`}
                  >
                    <div className="whitespace-pre-line">{m.text}</div>
                    {m.role === 'tutor' && m.id !== 'welcome' && (
                      <div className="mt-3 pt-2 border-t border-slate-200/70 flex justify-end">
                        <AudioPlayerButton
                          text={m.text.replace(/[\u0980-\u09FF]/g, '') || 'Keep practicing English every day.'}
                          size="sm"
                          label="ইংরেজি অংশ শুনুন"
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Animated 3-dot Typing Indicator */}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="flex flex-col items-start"
                  >
                    <span className="text-[11px] font-semibold text-slate-400 mb-1 px-1">
                      AI টিউটর
                    </span>
                    <div className="px-4 py-3 rounded-2xl rounded-tl-xs bg-white border border-slate-200/80 flex items-center gap-2.5 shadow-xs">
                      <div className="flex items-center gap-1" aria-hidden="true">
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            animate={{ y: [0, -4, 0] }}
                            transition={{
                              duration: 0.6,
                              repeat: Infinity,
                              delay: dot * 0.14,
                              ease: 'easeInOut',
                            }}
                            className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-slate-500 bangla-text">উত্তর লিখছে...</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>

            {/* Input box */}
            <div className="p-4 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                placeholder="আপনার প্রশ্ন লিখুন (যেমন: 'Advice' আর 'Advise'-এর পার্থক্য কী?)"
                className="flex-1 px-4 py-2.5 bg-[#FAF9F5] border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bangla-text"
              />
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleAsk()}
                disabled={!question.trim() || isLoading}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5 text-xs sm:text-sm"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">পাঠান</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
