import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Flame, Timer } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { TONGUE_TWISTERS } from '../data/courseData';
import { AudioPlayerButton } from './AudioPlayerButton';

export const SpeedSpeakingTimer: React.FC = () => {
  const [selectedTwisterIndex, setSelectedTwisterIndex] = useState(0);
  const [drillDuration, setDrillDuration] = useState<number>(15); // 15, 30, or 60s
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const [isRunning, setIsRunning] = useState(false);

  const activeTwister = TONGUE_TWISTERS[selectedTwisterIndex] || TONGUE_TWISTERS[0];
  const timerRef = useRef<any>(null);

  // Timer countdown effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            confetti({
              particleCount: 60,
              spread: 70,
              origin: { y: 0.6 },
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const handleStart = () => {
    if (timeLeft === 0) {
      setTimeLeft(drillDuration);
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(drillDuration);
  };

  const handleSelectDuration = (sec: number) => {
    setIsRunning(false);
    setDrillDuration(sec);
    setTimeLeft(sec);
  };

  const progressPercent = Math.round(((drillDuration - timeLeft) / drillDuration) * 100);

  return (
    <section id="speed-speaking" className="py-16 bg-gradient-to-b from-indigo-50/60 to-sky-50/40 border-b border-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
            <span>Fluency Conditioning</span>
            <span aria-hidden="true">·</span>
            <span>Tongue Twister Therapy</span>
            <span aria-hidden="true">·</span>
            <span className="text-teal-700">Hesitation Breaker</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            স্পিড স্পিকিং টাইমার ও টং টুইস্টার থেরাপি (Speed Speaking)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text">
            ইংরেজি বলার সময় আটকে যাওয়া এবং অতিরিক্ত চিন্তা করার জড়তা দূর করার বৈজ্ঞানিক পদ্ধতি। টাইমার অন করে
            নির্দিষ্ট সময়ের মধ্যে না থেমে বাক্যটি যতবার পারেন দ্রুত ও স্পষ্ট করে পড়ুন!
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Main Card */}
          <div className="bg-white rounded-3xl border border-indigo-200/80 shadow-sm p-6 sm:p-8 space-y-6">
            {/* Twister Selection Tabs */}
            <div className="flex flex-wrap gap-2 justify-center border-b border-indigo-100 pb-5">
              {TONGUE_TWISTERS.map((t, idx) => {
                const isSelected = selectedTwisterIndex === idx;
                return (
                  <motion.button
                    key={t.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    onClick={() => {
                      setSelectedTwisterIndex(idx);
                      handleReset();
                    }}
                    className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 border-slate-200'
                    }`}
                  >
                    <span>ড্রিল {idx + 1}: {t.focusSound.split(' ')[0]}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Active Twister Display */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTwister.id}
                initial={{ opacity: 0, y: 10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.985 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="p-6 rounded-2xl bg-gradient-to-br from-indigo-50/70 to-sky-50/70 border border-indigo-200/80 text-center space-y-4"
              >
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-indigo-800 uppercase tracking-wider">
                  <Flame className="w-4 h-4 text-amber-500" />
                  <span>ফোকাস সাউন্ড: {activeTwister.focusSound}</span>
                </div>

                <p className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                  "{activeTwister.english}"
                </p>

                <div className="p-3 bg-white/95 rounded-xl border border-indigo-200/70 max-w-xl mx-auto text-xs sm:text-sm font-semibold text-indigo-950 bangla-text">
                  বাংলা উচ্চারণ: {activeTwister.phoneticBangla}
                </div>

                <p className="text-xs text-slate-600 bangla-text max-w-lg mx-auto">
                  💡 {activeTwister.banglaExplanation}
                </p>

                <div className="pt-2 flex justify-center">
                  <AudioPlayerButton
                    text={activeTwister.english}
                    showSpeedToggle={true}
                    label="আগে অডিও শুনে নিন"
                    size="md"
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Countdown Speed Timer Arena */}
            <div className="p-6 sm:p-7 bg-gradient-to-br from-indigo-900 via-blue-800 to-teal-700 rounded-2xl text-white flex flex-col items-center justify-center space-y-5 relative overflow-hidden shadow-md">
              <div className="flex items-center gap-2.5">
                <Timer className={`w-5 h-5 ${isRunning ? 'text-teal-300 animate-pulse' : 'text-indigo-200'}`} />
                <span className="text-xs uppercase font-bold tracking-wider text-indigo-100">
                  র‍্যাপিড স্পিকিং টাইমার (Speed Challenge)
                </span>
              </div>

              {/* Duration Selector */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {[15, 30, 60].map((sec) => (
                  <motion.button
                    key={sec}
                    type="button"
                    whileHover={!isRunning ? { scale: 1.04 } : undefined}
                    whileTap={!isRunning ? { scale: 0.96 } : undefined}
                    onClick={() => handleSelectDuration(sec)}
                    disabled={isRunning}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${
                      drillDuration === sec
                        ? 'bg-white text-indigo-900 shadow-xs'
                        : 'bg-indigo-950/40 text-indigo-100 hover:bg-indigo-950/60 border border-indigo-400/40'
                    }`}
                  >
                    {sec} সেকেন্ড ড্রিল
                  </motion.button>
                ))}
              </div>

              {/* Digital Countdown Gauge */}
              <div className="flex flex-col items-center">
                <motion.div
                  key={isRunning ? timeLeft : 'idle'}
                  initial={isRunning ? { scale: 1.07 } : false}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.18 }}
                  className="text-5xl sm:text-6xl font-mono font-black tabular-nums tracking-tight text-white"
                >
                  {timeLeft.toString().padStart(2, '0')}
                  <span className="text-xl sm:text-2xl text-teal-200 ml-1.5 font-sans">সেকেন্ড</span>
                </motion.div>

                {/* Progress bar */}
                <div className="w-64 sm:w-72 h-2.5 bg-indigo-950/50 rounded-full overflow-hidden mt-3">
                  <motion.div
                    className="h-full bg-gradient-to-r from-teal-300 to-white rounded-full"
                    initial={false}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  />
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-3 pt-2">
                {!isRunning ? (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleStart}
                    className="flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold text-indigo-900 bg-white hover:bg-indigo-50 rounded-xl transition-colors shadow-sm cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-indigo-800 text-indigo-800" />
                    <span>{timeLeft === 0 ? 'আবার ড্রিল শুরু করুন' : 'স্পিড ড্রিল স্টার্ট'}</span>
                  </motion.button>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handlePause}
                    className="flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-indigo-950/50 hover:bg-indigo-950/70 border border-indigo-300/40 rounded-xl transition-colors cursor-pointer"
                  >
                    <Pause className="w-4 h-4" />
                    <span>পজ (Pause)</span>
                  </motion.button>
                )}

                <motion.button
                  type="button"
                  whileHover={{ rotate: -45, scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.18 }}
                  onClick={handleReset}
                  className="p-2.5 text-indigo-100 hover:text-white bg-indigo-950/40 hover:bg-indigo-950/60 border border-indigo-400/30 rounded-xl transition-colors cursor-pointer"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </motion.button>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={isRunning ? 'running' : timeLeft === 0 ? 'done' : 'ready'}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-center text-xs text-indigo-100 bangla-text max-w-sm"
                >
                  {isRunning ? (
                    <span className="text-white font-semibold">
                      ⚡ না থেমে একটানা বলুন! নিজের গতি মাপুন...
                    </span>
                  ) : timeLeft === 0 ? (
                    <span className="text-white font-bold">
                      🎉 অভিনন্দন! দারুণ চেষ্টা করেছেন। প্রতিদিন অন্তত ৩ বার এই ড্রিল করুন।
                    </span>
                  ) : (
                    'স্টার্ট বাটনে চাপ দিয়ে জোরে জোরে বাক্যটি টানা পড়ার চেষ্টা করুন।'
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
