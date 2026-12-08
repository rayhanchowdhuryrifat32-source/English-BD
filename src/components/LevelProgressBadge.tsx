import React from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, Sparkles, TrendingUp } from 'lucide-react';
import { CourseLevelId } from '../types';

interface LevelProgressBadgeProps {
  activeLevel: CourseLevelId;
  levelTitleBn: string;
  levelShortLabel: string;
  completedInLevel: number;
  totalInLevel: number;
  overallCompleted: number;
  overallTotal: number;
}

export const LevelProgressBadge: React.FC<LevelProgressBadgeProps> = ({
  activeLevel,
  levelTitleBn,
  levelShortLabel,
  completedInLevel,
  totalInLevel,
  overallCompleted,
  overallTotal,
}) => {
  const safeTotal = Math.max(totalInLevel, 1);
  const levelPercent = Math.min(100, Math.round((completedInLevel / safeTotal) * 100));
  const safeOverallTotal = Math.max(overallTotal, 1);
  const overallPercent = Math.min(100, Math.round((overallCompleted / safeOverallTotal) * 100));

  // SVG circle geometry
  const size = 76;
  const strokeWidth = 6.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (levelPercent / 100) * circumference;

  const isLevelThree = activeLevel === 'level-3';
  const gradientId = `level-progress-grad-${activeLevel}`;

  const getEncouragement = () => {
    if (levelPercent === 100) {
      return {
        headline: 'লেভেল সম্পন্ন! অভিনন্দন',
        subtext: 'এই ধাপের সব মডিউল শেষ করেছেন। পরবর্তী ধাপে এগিয়ে যান!',
        toneClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      };
    }
    if (levelPercent >= 50) {
      return {
        headline: 'অসাধারণ গতি! প্রায় শেষের পথে',
        subtext: `আর মাত্র ${safeTotal - completedInLevel}টি মডিউল বাকি আছে। ধারাবাহিকতা ধরে রাখুন!`,
        toneClass: 'text-indigo-700 bg-indigo-50 border-indigo-200',
      };
    }
    if (levelPercent > 0) {
      return {
        headline: 'দারুণ শুরু! নিয়মিত এগিয়ে চলুন',
        subtext: 'প্রতিদিন অন্তত ১টি মডিউল সম্পন্ন করলে দ্রুত আত্মবিশ্বাস বাড়বে।',
        toneClass: 'text-teal-700 bg-teal-50 border-teal-200',
      };
    }
    return {
      headline: 'শেখার যাত্রা শুরু করুন',
      subtext: 'পাঠ অনুশীলন শেষে "সম্পন্ন চিহ্নিত করুন" বাটনে ক্লিক করে অগ্রগতি ট্র্যাক করুন।',
      toneClass: 'text-slate-700 bg-slate-50 border-slate-200',
    };
  };

  const encouragement = getEncouragement();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto mb-7"
      aria-label="Level Progress Badge"
    >
      <div className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-sm border border-indigo-100/90 shadow-sm px-4 py-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Subtle decorative corner glow */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full blur-2xl opacity-25 ${
            isLevelThree ? 'bg-indigo-400' : 'bg-teal-400'
          }`}
        />

        {/* Left: Circular Progress Indicator + Level Summary */}
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
              <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  {isLevelThree ? (
                    <>
                      <stop offset="0%" stopColor="#4f46e5" />
                      <stop offset="50%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#14b8a6" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#0d9488" />
                      <stop offset="55%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#4f46e5" />
                    </>
                  )}
                </linearGradient>
              </defs>

              {/* Background Track Circle */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={strokeWidth}
              />

              {/* Animated Progress Ring */}
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>

            {/* Center Percentage & Count */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
              <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                {levelPercent}%
              </span>
              <span className="text-[10px] font-bold text-slate-500 tabular-nums mt-0.5">
                {completedInLevel}/{safeTotal}
              </span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${encouragement.toneClass}`}
              >
                {levelPercent === 100 ? (
                  <Award className="w-3 h-3" />
                ) : (
                  <TrendingUp className="w-3 h-3" />
                )}
                <span>{levelShortLabel} প্রগ্রেস</span>
              </span>
              <span className="text-xs font-bold text-slate-800 truncate">
                {levelTitleBn}
              </span>
            </div>

            <p className="text-xs sm:text-sm font-bold text-slate-900 bangla-text flex items-center gap-1.5">
              <span>{encouragement.headline}</span>
              {levelPercent === 100 && (
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              )}
            </p>
            <p className="text-xs text-slate-600 bangla-text">
              {encouragement.subtext}
            </p>
          </div>
        </div>

        {/* Right: Overall Roadmap Progress Summary */}
        <div className="w-full sm:w-52 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 sm:border-l border-slate-100 sm:pl-5 flex flex-col justify-center gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
              <span>মোট কোর্স অগ্রগতি</span>
            </span>
            <span className="font-extrabold text-indigo-700 tabular-nums">
              {overallCompleted}/{safeOverallTotal}
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 via-blue-500 to-indigo-600"
              initial={{ width: 0 }}
              animate={{ width: `${overallPercent}%` }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span className="bangla-text">ধারাবাহিকতা বজায় রাখুন</span>
            <span className="font-mono font-bold text-slate-700 tabular-nums">{overallPercent}%</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
