import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mic, Languages, Award, ArrowRight, CheckCircle2, BookOpen } from 'lucide-react';
import { AudioPlayerButton } from './AudioPlayerButton';
import heroStudyImg from '../assets/images/hero_bolo_english_study_1794492501128.jpg';

interface HeroSectionProps {
  onStartLearning: () => void;
  onOpenTranslator: () => void;
  onOpenVoicePractice: () => void;
}

const heroEase = [0.16, 1, 0.3, 1] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartLearning,
  onOpenTranslator,
  onOpenVoicePractice,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const featureHighlights = [
    {
      icon: CheckCircle2,
      iconBg: 'bg-indigo-100 text-indigo-700',
      borderHover: 'hover:border-indigo-300',
      title: 'শূন্য থেকে শুরু (Beginner)',
      desc: 'অ্যালফাবেট, P vs F, V vs B উচ্চারণ ও দৈনন্দিন বাক্য',
    },
    {
      icon: Languages,
      iconBg: 'bg-teal-100 text-teal-700',
      borderHover: 'hover:border-teal-300',
      title: 'স্মার্ট ট্রান্সলেটর ও অডিও',
      desc: 'যেকোনো বাক্য লিখুন, ০.৭x স্লো ও ১.০x অডিও শুনুন',
    },
    {
      icon: Mic,
      iconBg: 'bg-blue-100 text-blue-700',
      borderHover: 'hover:border-blue-300',
      title: 'ভয়েস স্পিকিং প্র্যাকটিস',
      desc: 'মাইক্রোফোনে কথা বলে তাৎক্ষণিক অ্যাকুরেসি স্কোর দেখুন',
    },
    {
      icon: Award,
      iconBg: 'bg-amber-100 text-amber-700',
      borderHover: 'hover:border-amber-300',
      title: 'IELTS Band 7+ ও রাইটিং',
      desc: 'কিউ কার্ড অডিও, ভোকাবুলারি, মক টেস্ট ও Essay চেকার',
    },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-sky-50/75 to-teal-50/70 pt-10 pb-16 border-b border-indigo-100">
      {/* Lightweight ambient floating gradient orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-200/45 animate-float-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-200/40 animate-float-reverse"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Heading and CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            {/* Editorial category marker with live indicator */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: heroEase }}
              className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700"
            >
              <span className="relative flex h-2.5 w-2.5 mr-0.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-500" />
              </span>
              <span>Bilingual EdTech Platform</span>
              <span aria-hidden="true">·</span>
              <span>For Bangladeshi & Sylheti Learners</span>
              <span aria-hidden="true">·</span>
              <span className="text-teal-700">Zero-to-Hero Coaching</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.06, ease: heroEase }}
              className="text-3xl sm:text-4xl lg:text-[2.95rem] font-extrabold text-slate-900 tracking-tight leading-[1.16] text-balance"
            >
              শুদ্ধ উচ্চারণে ইংরেজি বলুন ও{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-600">
                IELTS-এ Band 7+ অর্জন করুন
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.12, ease: heroEase }}
              className="text-base sm:text-lg text-slate-600 leading-relaxed bangla-text max-w-2xl"
            >
              ইংরেজি ভীতি ও মুখের জড়তা ভাঙার সম্পূর্ণ কোচিং বিকল্প। শূন্য ইংরেজি জ্ঞান থাকলেও প্রতিটি শব্দের অডিও শুনুন,
              বাংলা উচ্চারণ ও অর্থ দেখুন, এবং মাইক্রোফোনে কথা বলে নিজের উচ্চারণ যাচাই করুন।
            </motion.p>

            {/* Quick interactive audio demo right in hero */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.18, ease: heroEase }}
              whileHover={{ y: -3, scale: 1.01 }}
              className="p-4 sm:p-5 bg-white/95 rounded-2xl border border-indigo-200/80 shadow-sm hover:border-indigo-400 hover:shadow-[0_12px_28px_-10px_rgba(79,70,229,0.2)] transition-all duration-200 max-w-xl"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="font-bold text-indigo-700">শুনে দেখুন · Interactive Demo</span>
                <span className="text-teal-700 font-semibold">British Accent · Audio Support</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                <div>
                  <p className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                    "Consistent daily practice makes you speak English fluently."
                  </p>
                  <p className="text-xs text-indigo-700 font-medium bangla-text mt-1">
                    বাংলা উচ্চারণ: কনসিস্টেন্ট ডেইলি প্র্যাকটিস মেকস ইউ স্পিক ইংলিশ ফ্লুয়েন্টলি।
                  </p>
                </div>
                <AudioPlayerButton
                  text="Consistent daily practice makes you speak English fluently."
                  showSpeedToggle={true}
                  label="শুনুন"
                  size="md"
                />
              </div>
            </motion.div>

            {/* Primary Action Hierarchy */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.24, ease: heroEase }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onStartLearning}
                className="flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 hover:from-indigo-700 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-md shadow-indigo-600/25 transition-all duration-150 whitespace-nowrap cursor-pointer"
              >
                <span>কোর্স শুরু করুন (শূন্য থেকে শুরু)</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenTranslator}
                className="flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-indigo-900 bg-white hover:bg-indigo-50 hover:border-indigo-400 rounded-xl border border-indigo-200 transition-colors duration-150 whitespace-nowrap cursor-pointer shadow-xs"
              >
                <Languages className="w-4 h-4 text-indigo-600" />
                <span>স্মার্ট ট্রান্সলেটর</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenVoicePractice}
                className="flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-teal-800 hover:text-teal-950 hover:bg-teal-100/70 rounded-xl transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <Mic className="w-4 h-4 text-teal-600" />
                <span>মাইকে প্র্যাকটিস</span>
              </motion.button>
            </motion.div>
          </div>

          {/* Right Column: Visual Study Space */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.14, ease: heroEase }}
            whileHover={{ y: -4 }}
            className="lg:col-span-5 flex flex-col"
          >
            <div className="relative flex-1 flex flex-col rounded-2xl overflow-hidden border border-indigo-200/80 shadow-[0_18px_44px_-14px_rgba(49,46,129,0.22)] bg-white group">
              <div className="relative flex-1 min-h-[280px] sm:min-h-[340px] bg-gradient-to-br from-indigo-50 via-sky-50 to-teal-50 overflow-hidden">
                {!heroImgFailed ? (
                  <img
                    src={heroStudyImg}
                    alt="Bangladeshi students studying English and IELTS together with books and audio gear"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-teal-500 text-white flex items-center justify-center shadow-sm">
                      <BookOpen className="w-7 h-7" />
                    </div>
                    <p className="text-base font-bold text-slate-900">BoloEnglish BD Study Studio</p>
                    <p className="text-xs text-slate-600 bangla-text max-w-xs">
                      সিলেট ও বাংলাদেশের শিক্ষার্থীদের জন্য পূর্ণাঙ্গ স্পোকেন ও আইইএলটিএস কোচিং প্ল্যাটফর্ম।
                    </p>
                  </div>
                )}
              </div>
              <div className="px-5 py-3.5 bg-white border-t border-indigo-100">
                <div className="flex items-center justify-between gap-3 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Sylhet & Dhaka Direct Coaching Method</span>
                  <span className="text-indigo-700 font-bold whitespace-nowrap">100% Free Interactive</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4-Item Feature Strip (Staggered Entrance + Interactive Hover) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-indigo-200/70">
          {featureHighlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: 0.28 + idx * 0.06, ease: heroEase }}
                whileHover={{ y: -4, scale: 1.015 }}
                className={`flex items-start gap-3 p-3.5 rounded-2xl bg-white/80 border border-indigo-100/80 ${item.borderHover} hover:bg-white hover:shadow-sm transition-all duration-150`}
              >
                <div className={`p-2.5 rounded-xl shrink-0 ${item.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
