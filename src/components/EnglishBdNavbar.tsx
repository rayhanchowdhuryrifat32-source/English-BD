import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  Menu,
  X,
  Home,
  GraduationCap,
  Volume2,
  Languages,
  LayoutGrid,
  UserCircle2,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AppRoute } from '../types';

interface EnglishBdNavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onGoBack: () => void;
  canGoBack: boolean;
  isSignedIn: boolean;
  isAdmin: boolean;
  userName?: string;
}

const MORE_MODULES: { route: AppRoute; labelBn: string; descBn: string }[] = [
  { route: '/vocabulary', labelBn: 'ভোকাবুলারি মাস্টার', descBn: '১২ ক্যাটাগরি, সার্চ ও কুইজ' },
  { route: '/spoken', labelBn: 'স্পোকেন কনভারসেশন', descBn: 'বাস্তব জীবনের ১২টি পরিস্থিতি' },
  { route: '/abroad', labelBn: 'English Abroad ও সাইপ্রাস', descBn: 'বিমানবন্দর, ইমিগ্রেশন ও সাইপ্রাস' },
  { route: '/ai-teacher', labelBn: 'AI ইংরেজি শিক্ষক', descBn: 'বাংলায় প্রশ্ন, সংশোধন ও অনুশীলন' },
  { route: '/speaking', labelBn: 'AI স্পিকিং প্র্যাকটিস', descBn: 'মাইক্রোফোন ও রোল-প্লে' },
  { route: '/listening', labelBn: 'লিসেনিং প্র্যাকটিস', descBn: 'অডিও শুনে MCQ ও শূন্যস্থান' },
  { route: '/reading', labelBn: 'ইংরেজি রিডিং', descBn: 'ক্লিকেবল বাংলা অর্থসহ প্যাসেজ' },
  { route: '/writing', labelBn: 'ইংরেজি রাইটিং', descBn: 'ইমেইল, প্যারাগ্রাফ ও AI ফিডব্যাক' },
  { route: '/grammar', labelBn: 'শূন্য থেকে বেসিক ও গ্রামার', descBn: '১৮টি গ্রামার, বাক্য গড়া ও প্রশংসা আইডিয়া' },
  { route: '/quizzes', labelBn: 'কুইজ ও পরীক্ষা সিস্টেম', descBn: 'ডেইলি, সাপ্তাহিক ও বিষয়ভিত্তিক' },
];

export const EnglishBdNavbar: React.FC<EnglishBdNavbarProps> = ({
  currentRoute,
  onNavigate,
  onGoBack,
  canGoBack,
  isSignedIn,
  isAdmin,
  userName,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const primaryLinks: { route: AppRoute; labelBn: string }[] = [
    { route: '/', labelBn: 'হোম' },
    { route: '/courses', labelBn: 'কোর্স' },
    { route: '/pronunciation', labelBn: 'উচ্চারণ' },
    { route: '/translator', labelBn: 'অনুবাদক' },
  ];

  const handleGo = (route: AppRoute) => {
    setMoreOpen(false);
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Back Arrow + Single-line Brand Wordmark */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <motion.button
              type="button"
              whileTap={canGoBack ? { scale: 0.94 } : undefined}
              onClick={() => {
                if (!canGoBack) return;
                setMoreOpen(false);
                setMobileMenuOpen(false);
                onGoBack();
              }}
              disabled={!canGoBack}
              title={canGoBack ? 'আগের পেজে ফিরে যান' : 'এটিই মূল পেজ'}
              aria-label="পেছনে যান"
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                canGoBack
                  ? 'border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-slate-700 hover:text-blue-700 cursor-pointer'
                  : 'border-slate-100 bg-slate-50/50 text-slate-300 cursor-default'
              }`}
            >
              <ArrowLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </motion.button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleGo('/');
              }}
              className="flex items-center gap-2.5 text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
            >
              <BrandLogo size={34} />
              <span>
                English <span className="text-blue-600">BD</span>
              </span>
            </a>
          </div>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600"
          >
            {primaryLinks.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleGo(item.route)}
                  className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer bangla-text ${
                    active ? 'text-blue-600' : 'hover:text-blue-600'
                  }`}
                >
                  {item.labelBn}
                  {active && (
                    <motion.span
                      layoutId="eb-nav-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-600 rounded-full"
                    />
                  )}
                </button>
              );
            })}

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                className={`relative inline-flex items-center gap-1 py-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer bangla-text ${
                  MORE_MODULES.some((m) => m.route === currentRoute)
                    ? 'text-blue-600'
                    : 'hover:text-blue-600'
                }`}
              >
                <span>আরও মডিউল</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
                {MORE_MODULES.some((m) => m.route === currentRoute) && (
                  <motion.span
                    layoutId="eb-nav-underline"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-600 rounded-full"
                  />
                )}
              </button>

              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 grid grid-cols-1 gap-1 z-50"
                  >
                    {MORE_MODULES.map((m) => (
                      <button
                        key={m.route}
                        type="button"
                        onClick={() => handleGo(m.route)}
                        className={`w-full text-left px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                          currentRoute === m.route
                            ? 'bg-blue-50 text-blue-700'
                            : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <p className="text-sm font-bold bangla-text">{m.labelBn}</p>
                        <p className="text-xs text-slate-500 bangla-text">{m.descBn}</p>
                      </button>
                    ))}
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleGo('/admin')}
                        className="w-full text-left px-3 py-2 rounded-xl bg-blue-50/70 hover:bg-blue-100 text-blue-800 cursor-pointer flex items-center gap-2 mt-1 border-t border-slate-100"
                      >
                        <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="text-sm font-bold bangla-text">অ্যাডমিন প্যানেল</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Zone 3: Single Primary Action (+ mobile menu trigger) */}
          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => handleGo('/dashboard')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 bangla-text shadow-xs"
            >
              <UserCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-[130px]">
                {isSignedIn ? userName || 'ড্যাশবোর্ড' : 'ড্যাশবোর্ড'}
              </span>
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'সব মেনু দেখুন'}
              className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Full Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden border-t border-slate-200 bg-white max-h-[75vh] overflow-y-auto px-4 py-3 space-y-1.5"
            >
              {primaryLinks.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleGo(item.route)}
                  className={`w-full min-h-[44px] text-left px-3.5 py-2 rounded-xl text-sm font-bold bangla-text cursor-pointer ${
                    currentRoute === item.route
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {item.labelBn}
                </button>
              ))}
              <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {MORE_MODULES.map((m) => (
                  <button
                    key={m.route}
                    type="button"
                    onClick={() => handleGo(m.route)}
                    className={`w-full min-h-[44px] text-left px-3.5 py-2 rounded-xl text-sm font-semibold bangla-text cursor-pointer ${
                      currentRoute === m.route
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {m.labelBn}
                  </button>
                ))}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleGo('/admin')}
                    className="w-full min-h-[44px] text-left px-3.5 py-2 rounded-xl text-sm font-bold text-blue-700 bg-blue-50 bangla-text cursor-pointer"
                  >
                    অ্যাডমিন প্যানেল
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-14 items-center px-1"
      >
        {[
          { route: '/' as AppRoute, label: 'হোম', icon: Home },
          { route: '/courses' as AppRoute, label: 'কোর্স', icon: GraduationCap },
          { route: '/pronunciation' as AppRoute, label: 'উচ্চারণ', icon: Volume2 },
          { route: '/translator' as AppRoute, label: 'অনুবাদক', icon: Languages },
        ].map((item) => {
          const Icon = item.icon;
          const active = currentRoute === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => handleGo(item.route)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold bangla-text cursor-pointer transition-colors ${
                active ? 'text-blue-600' : 'text-slate-600'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-slate-600 bangla-text cursor-pointer"
        >
          <LayoutGrid className="w-4 h-4 shrink-0" />
          <span>সব</span>
        </button>
      </nav>
    </>
  );
};
