import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Circle,
  Mic,
  Bookmark,
  Award,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { CourseLevelId } from '../types';
import { LEVEL_1_LESSONS, LEVEL_2_CONVERSATIONS } from '../data/courseData';
import { AudioPlayerButton } from './AudioPlayerButton';
import { LevelProgressBadge } from './LevelProgressBadge';

const COMPLETED_MODULES_STORAGE_KEY = 'boloenglish_roadmap_completed_modules';

const LEVEL_3_MODULES = [
  { id: 'l3-speaking-part2', label: '01. Speaking Part 2' },
  { id: 'l3-band-vocab', label: '02. Band 7.5+ Vocabulary' },
  { id: 'l3-mock-test', label: '03. Interactive Mock Test' },
] as const;

interface RoadmapSectionProps {
  onPracticeSentenceWithMic: (sentence: string) => void;
  onSaveSentence: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
  onJumpToIelts: () => void;
  onJumpToSpeedSpeaking: () => void;
  onOpenPhoneticsCoach: (phonemeId?: string) => void;
}

export const RoadmapSection: React.FC<RoadmapSectionProps> = ({
  onPracticeSentenceWithMic,
  onSaveSentence,
  onJumpToIelts,
  onJumpToSpeedSpeaking,
  onOpenPhoneticsCoach,
}) => {
  const [activeLevel, setActiveLevel] = useState<CourseLevelId>('level-1');
  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [activeConversationIndex, setActiveConversationIndex] = useState(0);
  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_MODULES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((id): id is string => typeof id === 'string');
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const currentLesson = LEVEL_1_LESSONS[activeLessonIndex] || LEVEL_1_LESSONS[0];
  const currentConversation = LEVEL_2_CONVERSATIONS[activeConversationIndex] || LEVEL_2_CONVERSATIONS[0];

  const level1Ids = useMemo(() => LEVEL_1_LESSONS.map((l) => l.id), []);
  const level2Ids = useMemo(() => LEVEL_2_CONVERSATIONS.map((c) => c.id), []);
  const level3Ids = useMemo(() => LEVEL_3_MODULES.map((m) => m.id), []);
  const allRoadmapIds = useMemo(() => [...level1Ids, ...level2Ids, ...level3Ids], [level1Ids, level2Ids, level3Ids]);

  const levelMeta = useMemo(() => {
    if (activeLevel === 'level-1') {
      const completed = level1Ids.filter((id) => completedModuleIds.includes(id)).length;
      return {
        shortLabel: 'লেভেল ১',
        titleBn: 'শূন্য থেকে শুরু (Beginner)',
        ids: level1Ids,
        completed,
        total: level1Ids.length,
      };
    }
    if (activeLevel === 'level-2') {
      const completed = level2Ids.filter((id) => completedModuleIds.includes(id)).length;
      return {
        shortLabel: 'লেভেল ২',
        titleBn: 'ঝরঝরে ইংরেজি (Spoken Fluency)',
        ids: level2Ids,
        completed,
        total: level2Ids.length,
      };
    }
    const completed = level3Ids.filter((id) => completedModuleIds.includes(id)).length;
    return {
      shortLabel: 'লেভেল ৩',
      titleBn: 'IELTS মাস্টারক্লাস (Band 7+)',
      ids: level3Ids,
      completed,
      total: level3Ids.length,
    };
  }, [activeLevel, completedModuleIds, level1Ids, level2Ids, level3Ids]);

  const overallCompleted = useMemo(
    () => allRoadmapIds.filter((id) => completedModuleIds.includes(id)).length,
    [allRoadmapIds, completedModuleIds]
  );

  const toggleModuleComplete = (moduleId: string, levelModuleIds?: string[]) => {
    setCompletedModuleIds((prev) => {
      const exists = prev.includes(moduleId);
      const next = exists ? prev.filter((id) => id !== moduleId) : [...prev, moduleId];
      try {
        localStorage.setItem(COMPLETED_MODULES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }

      if (!exists && levelModuleIds) {
        const completedNow = levelModuleIds.filter((id) => next.includes(id)).length;
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReduced && completedNow === levelModuleIds.length) {
          confetti({
            particleCount: 45,
            spread: 60,
            origin: { y: 0.7 },
          });
        }
      }

      return next;
    });
  };

  return (
    <section id="roadmap" className="py-16 bg-gradient-to-b from-teal-50/55 via-emerald-50/35 to-sky-50/40 border-b border-teal-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700 mb-2">
            <span>Structured Curriculum</span>
            <span aria-hidden="true">·</span>
            <span>Step-by-Step Mastery</span>
            <span aria-hidden="true">·</span>
            <span className="text-indigo-700">Full Audio & Bengali Support</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            জিরো টু হিরো কমপ্লিট কোর্স রোডম্যাপ (Course Roadmap)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text">
            কখনো ইংরেজি না জানলেও শূন্য থেকে শুরু করুন। প্রতিটি বাক্যের অডিও শুনুন, বাংলা উচ্চারণ মিলিয়ে নিন এবং
            বাস্তব জীবনের ডায়ালগে কথা বলার জড়তা ভাঙুন।
          </p>
        </div>

        {/* Level Selector Tabs with spring layoutId pill */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mb-8">
          <div className="inline-flex p-1.5 bg-white rounded-2xl border border-indigo-200/80 shadow-xs max-w-full overflow-x-auto gap-1">
            {[
              { id: 'level-1' as const, label: 'লেভেল ১: শূন্য থেকে শুরু (Beginner)' },
              { id: 'level-2' as const, label: 'লেভেল ২: ঝরঝরে ইংরেজি (Spoken Fluency)' },
              { id: 'level-3' as const, label: 'লেভেল ৩: IELTS মাস্টারক্লাস (Band 7+)' },
            ].map((lvl) => {
              const isSelected = activeLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setActiveLevel(lvl.id)}
                  className={`relative px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-colors duration-150 cursor-pointer whitespace-nowrap z-10 ${
                    isSelected ? 'text-white' : 'text-slate-600 hover:text-indigo-800'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="roadmap-level-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className={`absolute inset-0 rounded-xl shadow-xs -z-10 ${
                        lvl.id === 'level-3'
                          ? 'bg-gradient-to-r from-indigo-600 to-blue-600'
                          : 'bg-gradient-to-r from-teal-600 to-emerald-600'
                      }`}
                    />
                  )}
                  <span>{lvl.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Level Progress Badge */}
        <LevelProgressBadge
          activeLevel={activeLevel}
          levelShortLabel={levelMeta.shortLabel}
          levelTitleBn={levelMeta.titleBn}
          completedInLevel={levelMeta.completed}
          totalInLevel={levelMeta.total}
          overallCompleted={overallCompleted}
          overallTotal={allRoadmapIds.length}
        />

        <AnimatePresence mode="wait">
        {/* LEVEL 1: Absolute Beginner */}
        {activeLevel === 'level-1' && (
          <motion.div
            key="level-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {/* Sub-lesson navigation */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {LEVEL_1_LESSONS.map((lesson, idx) => {
                const isLessonDone = completedModuleIds.includes(lesson.id);
                return (
                  <motion.button
                    key={lesson.id}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveLessonIndex(idx)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      activeLessonIndex === idx
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-300 font-bold shadow-2xs'
                        : 'bg-white text-slate-700 hover:bg-emerald-50/40 border-slate-200'
                    }`}
                  >
                    {isLessonDone && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                    <span className="text-emerald-700 font-bold">পাঠ {idx + 1}:</span>
                    <span>{lesson.titleBn}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Current Lesson Box */}
            <AnimatePresence mode="wait">
            <motion.div
              key={currentLesson.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-2xl border border-emerald-950/10 shadow-sm p-6 sm:p-8"
            >
              <div className="border-b border-slate-100 pb-5 mb-6">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span>Lesson {activeLessonIndex + 1} of {LEVEL_1_LESSONS.length}</span>
                  <span className="text-emerald-800 font-semibold">Audio Pronunciation Enabled</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                      {currentLesson.titleBn}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 bangla-text">
                      {currentLesson.descriptionBn}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
                    {currentLesson.id === 'l1-phonetics' && (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onOpenPhoneticsCoach('ipa-p')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>IPA ফোনেটিক্স কোচ খুলুন</span>
                      </motion.button>
                    )}

                    {(() => {
                      const isDone = completedModuleIds.includes(currentLesson.id);
                      return (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => toggleModuleComplete(currentLesson.id, level1Ids)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                            isDone
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : 'bg-white text-slate-700 hover:bg-emerald-50 border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span>{isDone ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন চিহ্নিত করুন'}</span>
                        </motion.button>
                      );
                    })()}
                  </div>
                </div>

                {/* Important BD learner tips box */}
                {currentLesson.tipsForBdLearners && (
                  <div className="mt-4 p-4 bg-emerald-50/70 rounded-xl border border-emerald-200/60">
                    <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      শিক্ষার্থীদের জন্য জরুরি নির্দেশিকা:
                    </h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700 bangla-text">
                      {currentLesson.tipsForBdLearners.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-700 font-bold">✔</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Sentences List */}
              <div className="space-y-4">
                {currentLesson.sentences.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.25), ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -2 }}
                    className="p-4 sm:p-5 rounded-xl border border-emerald-100 hover:border-emerald-300 bg-white hover:shadow-xs transition-colors space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-800 font-mono text-xs font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <p className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                            {item.english}
                          </p>
                        </div>
                        <p className="text-sm sm:text-base font-semibold text-slate-700 bangla-text pl-8">
                          {item.bangla}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 self-start sm:self-center shrink-0 pl-8 sm:pl-0">
                        <AudioPlayerButton
                          text={item.english}
                          showSpeedToggle={true}
                          label="শুনুন"
                          size="md"
                        />

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onPracticeSentenceWithMic(item.english)}
                          title="Practice speaking this sentence"
                          className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">মাইকে বলুন</span>
                        </motion.button>

                        <button
                          type="button"
                          onClick={() => onSaveSentence(item)}
                          title="Save to Notebook"
                          className="p-2 text-slate-500 hover:text-emerald-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Bengali Phonetic Transliteration */}
                    <div className="pl-8 flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 text-xs text-emerald-900 bg-emerald-50/80 p-2.5 rounded-lg border border-emerald-100">
                      <span className="font-bold text-emerald-800">বাংলা উচ্চারণ:</span>
                      <span className="font-semibold text-emerald-950 bangla-text">"{item.phoneticBangla}"</span>
                      {item.sylhetiNote && (
                        <span className="text-slate-600 bangla-text sm:border-l sm:border-emerald-200 sm:pl-3">
                          {item.sylhetiNote}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {/* LEVEL 2: Fluent Spoken English */}
        {activeLevel === 'level-2' && (
          <motion.div
            key="level-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {/* Scenario Navigator */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {LEVEL_2_CONVERSATIONS.map((scen, idx) => {
                const isScenDone = completedModuleIds.includes(scen.id);
                return (
                  <motion.button
                    key={scen.id}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveConversationIndex(idx)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      activeConversationIndex === idx
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-300 font-bold shadow-2xs'
                        : 'bg-white text-slate-700 hover:bg-emerald-50/40 border-slate-200'
                    }`}
                  >
                    {isScenDone && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                    <span>{scen.titleBn}</span>
                  </motion.button>
                );
              })}

              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={onJumpToSpeedSpeaking}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5"
              >
                <span>⚡ স্পিড স্পিকিং ও টং টুইস্টার</span>
              </motion.button>
            </div>

            {/* Conversation Viewer */}
            <AnimatePresence mode="wait">
            <motion.div
              key={currentConversation.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-2xl border border-emerald-950/10 shadow-sm p-6 sm:p-8"
            >
              <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {currentConversation.titleBn}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 bangla-text">
                    {currentConversation.contextBn}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs text-slate-500 font-mono">
                    {currentConversation.dialogues.length} টি কথোপকথন ধাপ
                  </span>
                  {(() => {
                    const isDone = completedModuleIds.includes(currentConversation.id);
                    return (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => toggleModuleComplete(currentConversation.id, level2Ids)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                          isDone
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white text-slate-700 hover:bg-emerald-50 border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span>{isDone ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন চিহ্নিত করুন'}</span>
                      </motion.button>
                    );
                  })()}
                </div>
              </div>

              {/* Dialogues */}
              <div className="space-y-4">
                {currentConversation.dialogues.map((dlg, idx) => {
                  const isOfficer = dlg.speaker.toLowerCase().includes('officer') || dlg.speaker.toLowerCase().includes('doctor') || dlg.speaker.toLowerCase().includes('waiter');
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: Math.min(idx * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
                      className={`p-4 sm:p-5 rounded-2xl border transition-colors ${
                        isOfficer
                          ? 'bg-white border-emerald-200/80'
                          : 'bg-emerald-50/70 border-emerald-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                              isOfficer ? 'bg-emerald-100 text-emerald-900' : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {dlg.speaker}
                          </span>
                          <span className="text-xs text-slate-500">({dlg.speakerRole})</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <AudioPlayerButton
                            text={dlg.english}
                            showSpeedToggle={true}
                            size="sm"
                          />
                          <button
                            type="button"
                            onClick={() => onPracticeSentenceWithMic(dlg.english)}
                            title="Speak this response"
                            className="p-1.5 text-emerald-700 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer text-xs flex items-center gap-1"
                          >
                            <Mic className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-snug">
                        "{dlg.english}"
                      </p>

                      <p className="text-sm font-semibold text-slate-700 bangla-text mt-1.5">
                        {dlg.bangla}
                      </p>

                      <div className="mt-2 text-xs text-slate-600 bg-white/80 p-2 rounded-lg border border-slate-200/60 bangla-text">
                        <span className="font-bold text-slate-800">বাংলা উচ্চারণ:</span> {dlg.phoneticBangla}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {/* LEVEL 3: IELTS Masterclass Overview Card */}
        {activeLevel === 'level-3' && (
          <motion.div
            key="level-3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl border border-emerald-950/10 shadow-sm p-6 sm:p-8 text-center space-y-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-teal-500 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/20">
              <Award className="w-8 h-8 text-white" />
            </div>

            <div className="max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold text-slate-900">
                IELTS Academic & General Masterclass (Band 8+ Target)
              </h3>
              <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text">
                লন্ডন বা কানাডায় স্টুডেন্ট বা ওয়ার্ক ভিসার জন্য IELTS-এ ভালো ব্যান্ড স্কোর অত্যন্ত জরুরি। কিউ কার্ড স্যাম্পল
                অ্যানসার, ব্যান্ড ৭+ ভোকাবুলারি ফ্ল্যাশকার্ড এবং তাৎক্ষণিক স্কোরসহ মিনি মক টেস্ট প্র্যাকটিস করুন।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
              {[
                {
                  id: 'l3-speaking-part2',
                  tag: '01. Speaking Part 2',
                  title: 'ফুল কিউ কার্ড ও ২ মিনিট স্পিচ',
                  desc: 'ব্যান্ড ৮ স্যাম্পল অডিও উত্তর, বাংলা অনুবাদ ও টাইমার',
                  cardClass: 'border-indigo-200/80 bg-indigo-50/45',
                  tagClass: 'text-indigo-800',
                },
                {
                  id: 'l3-band-vocab',
                  tag: '02. Band 7.5+ Vocabulary',
                  title: 'ভোকাবুলারি ফ্ল্যাশকার্ড',
                  desc: 'আইইএলটিএস হাই-ফ্রিকোয়েন্সি শব্দ, অর্থ ও বাক্য উদাহরণ',
                  cardClass: 'border-blue-200/80 bg-blue-50/45',
                  tagClass: 'text-blue-800',
                },
                {
                  id: 'l3-mock-test',
                  tag: '03. Interactive Mock Test',
                  title: '১০টি রিয়েল টেস্ট প্রশ্ন',
                  desc: 'তাৎক্ষণিক স্কোরিং ও বিস্তারিত বাংলা সমাধান',
                  cardClass: 'border-teal-200/80 bg-teal-50/45',
                  tagClass: 'text-teal-800',
                },
              ].map((card) => {
                const isDone = completedModuleIds.includes(card.id);
                return (
                  <motion.div
                    key={card.id}
                    whileHover={{ y: -3 }}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${card.cardClass}`}
                  >
                    <div>
                      <span className={`text-xs font-bold block mb-1 ${card.tagClass}`}>{card.tag}</span>
                      <p className="text-sm font-bold text-slate-900">{card.title}</p>
                      <p className="text-xs text-slate-500 mt-1 bangla-text">{card.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleModuleComplete(card.id, level3Ids)}
                      className={`self-start inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-colors cursor-pointer ${
                        isDone
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white/90 text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Circle className="w-3 h-3 text-slate-400" />
                      )}
                      <span>{isDone ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন চিহ্নিত করুন'}</span>
                    </button>
                  </motion.div>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onJumpToIelts}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 hover:from-indigo-700 hover:via-blue-700 hover:to-teal-600 rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-600/20"
            >
              <span>IELTS মাস্টারক্লাস মডিউলে প্রবেশ করুন</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </section>
  );
};
