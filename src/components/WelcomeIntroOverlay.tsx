import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface WelcomeIntroOverlayProps {
  visible: boolean;
  onDismiss: () => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const WelcomeIntroOverlay: React.FC<WelcomeIntroOverlayProps> = ({
  visible,
  onDismiss,
}) => {
  useEffect(() => {
    if (!visible) return;

    const autoCloseTimer = setTimeout(() => {
      onDismiss();
    }, 2600);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(autoCloseTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to English BD"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.45, ease: SMOOTH_EASE }}
          onClick={onDismiss}
          className="fixed inset-0 z-50 flex items-center justify-center px-6 overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#2563EB] select-none cursor-pointer"
        >
          {/* Ambient radial glow orbs (compositor-only transform/opacity) */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.35, scale: 1.08 }}
            transition={{ duration: 1.6, ease: SMOOTH_EASE }}
            className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-sky-400/40 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.28, scale: 1.05 }}
            transition={{ duration: 1.8, ease: SMOOTH_EASE }}
            className="pointer-events-none absolute -bottom-28 -left-20 w-[380px] h-[380px] rounded-full bg-blue-300/35 blur-3xl"
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 max-w-4xl w-full text-center flex flex-col items-center space-y-6 cursor-default"
          >
            {/* Animated Brand Emblem */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="p-3 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl"
            >
              <BrandLogo size={68} />
            </motion.div>

            {/* Big Animated Headline: Welcome to English BD */}
            <div className="space-y-3">
              <motion.h1
                initial={{ opacity: 0, y: 26, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.14, ease: SMOOTH_EASE }}
                className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.08]"
              >
                Welcome to{' '}
                <span className="bg-gradient-to-r from-sky-200 via-white to-sky-300 bg-clip-text text-transparent">
                  English BD
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.34, ease: SMOOTH_EASE }}
                className="text-base sm:text-xl md:text-2xl font-semibold text-sky-100 bangla-text"
              >
                বাংলায় শিখুন, ইংরেজিতে কথা বলুন
              </motion.p>
            </div>

            {/* Smooth Animated Progress Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.42 }}
              className="w-56 sm:w-72 h-1.5 rounded-full bg-white/20 overflow-hidden"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.1, delay: 0.35, ease: 'easeOut' }}
                className="w-full h-full bg-gradient-to-r from-sky-300 to-white origin-left rounded-full"
              />
            </motion.div>

            {/* Immediate Enter Button */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.35, delay: 0.48, ease: SMOOTH_EASE }}
              onClick={onDismiss}
              className="min-h-[46px] px-7 py-2.5 rounded-2xl bg-white hover:bg-sky-50 text-blue-700 font-extrabold text-sm sm:text-base inline-flex items-center gap-2 shadow-xl cursor-pointer bangla-text"
            >
              <span>প্রবেশ করুন</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
