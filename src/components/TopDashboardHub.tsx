import React from 'react';
import { motion } from 'motion/react';
import {
  Flame,
  Languages,
  BookOpenCheck,
  Compass,
  Mic,
  AudioLines,
  BookOpen,
  Award,
  BarChart3,
  Bookmark,
  Sparkles,
  ArrowUpRight,
  Layers,
} from 'lucide-react';

interface TopDashboardHubProps {
  activeTab: string;
  streak: number;
  points: number;
  savedCount: number;
  wordsLast7Days: number;
  isTodayQuizDone: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenPhoneticsCoach: () => void;
  onOpenNotebook: () => void;
  onOpenAiTutor: () => void;
}

interface DashboardOption {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBoxClass: string;
  hoverBorderClass: string;
  action: 'section' | 'phonetics';
}

export const TopDashboardHub: React.FC<TopDashboardHubProps> = ({
  activeTab,
  streak,
  points,
  savedCount,
  wordsLast7Days,
  isTodayQuizDone,
  onNavigateSection,
  onOpenPhoneticsCoach,
  onOpenNotebook,
  onOpenAiTutor,
}) => {
  const options: DashboardOption[] = [
    {
      id: 'daily-quiz',
      titleBn: 'ডেইলি কুইজ',
      titleEn: 'Daily Quiz',
      descBn: isTodayQuizDone ? 'আজকের চ্যালেঞ্জ সম্পন্ন হয়েছে' : 'প্রতিদিন ৩টি নতুন শব্দ',
      icon: Flame,
      iconBoxClass: 'bg-amber-100 text-amber-700',
      hoverBorderClass: 'hover:border-amber-300',
      action: 'section',
    },
    {
      id: 'translator',
      titleBn: 'স্মার্ট ট্রান্সলেটর',
      titleEn: 'Translator',
      descBn: 'অর্থ, বাংলা উচ্চারণ ও অডিও',
      icon: Languages,
      iconBoxClass: 'bg-indigo-100 text-indigo-700',
      hoverBorderClass: 'hover:border-indigo-300',
      action: 'section',
    },
    {
      id: 'grammar-explorer',
      titleBn: 'গ্রামার ও আর্টিকেল',
      titleEn: 'Grammar Explorer',
      descBn: 'A/An/The, টেন্স ও সহজ নিয়ম',
      icon: BookOpenCheck,
      iconBoxClass: 'bg-blue-100 text-blue-700',
      hoverBorderClass: 'hover:border-blue-300',
      action: 'section',
    },
    {
      id: 'roadmap',
      titleBn: 'কোর্স রোডম্যাপ',
      titleEn: 'Course Roadmap',
      descBn: 'লেভেল ১ থেকে ৩ ধাপে ধাপে',
      icon: Compass,
      iconBoxClass: 'bg-teal-100 text-teal-700',
      hoverBorderClass: 'hover:border-teal-300',
      action: 'section',
    },
    {
      id: 'voice-practice',
      titleBn: 'মাইক প্র্যাকটিস',
      titleEn: 'Voice Studio',
      descBn: 'কথা বলে অ্যাকুরেসি স্কোর দেখুন',
      icon: Mic,
      iconBoxClass: 'bg-emerald-100 text-emerald-700',
      hoverBorderClass: 'hover:border-emerald-300',
      action: 'section',
    },
    {
      id: 'phonetics-coach',
      titleBn: 'ফোনেটিক্স কোচ',
      titleEn: 'IPA Chart & Mic',
      descBn: 'রিয়েল-টাইম উচ্চারণ ও রিভিজিট',
      icon: AudioLines,
      iconBoxClass: 'bg-violet-100 text-violet-700',
      hoverBorderClass: 'hover:border-violet-300',
      action: 'phonetics',
    },
    {
      id: 'bookshelf',
      titleBn: 'ডিজিটাল বুকশেলফ',
      titleEn: 'Smart Reader',
      descBn: 'ইংলিশ থেরাপি ও অডিও বই',
      icon: BookOpen,
      iconBoxClass: 'bg-sky-100 text-sky-700',
      hoverBorderClass: 'hover:border-sky-300',
      action: 'section',
    },
    {
      id: 'ielts',
      titleBn: 'IELTS মাস্টারক্লাস',
      titleEn: 'Band 7+ & Essay',
      descBn: 'কিউ কার্ড, মক টেস্ট ও Essay চেক',
      icon: Award,
      iconBoxClass: 'bg-indigo-100 text-indigo-800',
      hoverBorderClass: 'hover:border-indigo-400',
      action: 'section',
    },
  ];

  const handleOptionClick = (opt: DashboardOption) => {
    if (opt.action === 'phonetics') {
      onOpenPhoneticsCoach();
    } else {
      onNavigateSection(opt.id);
    }
  };

  return (
    <section
      id="dashboard-hub"
      aria-label="Learning Dashboard Quick Navigation"
      className="bg-gradient-to-b from-white via-[#F6F8FC] to-indigo-50/45 border-b border-indigo-100 py-5 sm:py-6"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {/* Top Summary & Utility Bar */}
        <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-xs px-4 py-3.5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
              <span>Quick Dashboard</span>
              <span aria-hidden="true">·</span>
              <span className="text-teal-700">যেকোনো অপশনে ক্লিক করে শুরু করুন</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-600">
              <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                আপনার লার্নিং হাব
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">|</span>
              <span className="tabular-nums">
                স্ট্রিক: <strong className="text-amber-600">{streak} দিন</strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="tabular-nums">
                পয়েন্ট: <strong className="text-indigo-700">{points} pts</strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="tabular-nums">
                ৭ দিনে শব্দ: <strong className="text-teal-700">{wordsLast7Days}</strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="tabular-nums">
                নোটবুক: <strong className="text-slate-900">{savedCount}</strong>
              </span>
            </div>
          </div>

          {/* Fast Dashboard Tools */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateSection('spoken-topics')}
              className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'spoken-topics'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border-indigo-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>২৪টি স্পোকেন টপিক</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('learning-progress')}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
              <span>অগ্রগতি চার্ট</span>
            </button>

            <button
              type="button"
              onClick={onOpenNotebook}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bookmark className="w-3.5 h-3.5 text-teal-700" />
              <span>নোটবুক ({savedCount})</span>
            </button>

            <button
              type="button"
              onClick={onOpenAiTutor}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI টিউটর</span>
            </button>
          </div>
        </div>

        {/* 8 Interactive Destination Option Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isSelected = activeTab === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                whileHover={{ y: -3, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => handleOptionClick(opt)}
                className={`group text-left bg-white rounded-2xl border p-3.5 sm:p-4 transition-all duration-150 cursor-pointer flex flex-col justify-between gap-2.5 shadow-2xs hover:shadow-md ${
                  isSelected
                    ? 'border-indigo-500 ring-1 ring-indigo-500/30 bg-indigo-50/20'
                    : `border-indigo-100 ${opt.hoverBorderClass}`
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${opt.iconBoxClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug truncate">
                    {opt.titleBn}
                  </p>
                  <p className="text-[11px] font-semibold text-indigo-700 truncate">
                    {opt.titleEn}
                  </p>
                  <p className="text-[11px] text-slate-500 bangla-text mt-0.5 line-clamp-1">
                    {opt.descBn}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
