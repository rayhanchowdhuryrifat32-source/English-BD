import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Bookmark, Flame } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  savedCount: number;
  streak: number;
  points: number;
  isTodayQuizDone: boolean;
  onOpenDailyQuiz: () => void;
  onOpenNotebook: () => void;
  onOpenAiTutor: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedCount,
  streak,
  points,
  isTodayQuizDone,
  onOpenDailyQuiz,
  onOpenNotebook,
  onOpenAiTutor,
}) => {
  const navItems = [
    { id: 'spoken-topics', label: '24 Topics' },
    { id: 'daily-quiz', label: 'Daily Quiz' },
    { id: 'translator', label: 'Translator' },
    { id: 'grammar-explorer', label: 'Grammar' },
    { id: 'roadmap', label: 'Roadmap' },
    { id: 'voice-practice', label: 'Mic' },
    { id: 'bookshelf', label: 'Bookshelf' },
    { id: 'ielts', label: 'IELTS' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 border-b border-indigo-100 shadow-[0_2px_10px_rgba(49,46,129,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Zone 1: Brand wordmark */}
          <motion.a
            href="#home"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-lg"
          >
            <BrandLogo
              size={38}
              className="drop-shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3"
            />
            <span>
              BoloEnglish{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-teal-600">
                BD
              </span>
            </span>
          </motion.a>

          {/* Zone 2: Clean single-line text navigation links with spring layoutId underline */}
          <nav className="hidden lg:flex items-center gap-4 text-sm font-medium text-slate-600">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-md ${
                    isActive ? 'text-indigo-700 font-bold' : 'hover:text-indigo-700'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-indigo-600 to-teal-500"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Streak Counter, Notebook & Primary CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenDailyQuiz}
              title={`Daily Quiz Streak: ${streak} days · ${points} total points`}
              aria-label={`Daily quiz streak ${streak} days, ${points} points`}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                isTodayQuizDone
                  ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                  : 'bg-indigo-50/70 text-slate-800 border-indigo-200 hover:bg-indigo-100/70 hover:border-indigo-300'
              }`}
            >
              <Flame
                className={`w-4 h-4 shrink-0 ${
                  streak > 0 || isTodayQuizDone
                    ? 'text-amber-500 fill-amber-500 animate-pulse'
                    : 'text-indigo-400'
                }`}
              />
              <span className="tabular-nums">{streak}d</span>
              <span className="hidden sm:inline text-slate-400 font-normal" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline text-indigo-700 tabular-nums">{points} pts</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenNotebook}
              title="Saved Notebook"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100/90 hover:bg-indigo-50 hover:text-indigo-800 rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bookmark className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="hidden sm:inline">Notebook</span>
              {savedCount > 0 && (
                <motion.span
                  key={savedCount}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold tabular-nums"
                >
                  {savedCount}
                </motion.span>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenAiTutor}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 hover:from-indigo-700 hover:via-blue-700 hover:to-teal-600 rounded-xl shadow-sm shadow-indigo-600/25 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Ask AI Tutor</span>
            </motion.button>
          </div>
        </div>
      </div>
    </header>
  );
};
