import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Bookmark,
  Mic,
  HelpCircle,
  GraduationCap,
} from 'lucide-react';
import { COURSE_LEVELS, COURSE_LESSONS, CourseLesson } from '../data/englishBdCourses';
import { AudioPlayer } from './AudioPlayer';
import { ScrollReveal } from './ScrollReveal';
import { AppRoute } from '../types';

interface CoursesHubPageProps {
  completedLessonIds: string[];
  onToggleLessonComplete: (lessonId: string) => void;
  onSaveBookmark: (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => void;
  onTrackRecentlyViewed: (lessonId: string) => void;
  onNavigate: (route: AppRoute) => void;
  extraCmsLessons?: CourseLesson[];
}

export const CoursesHubPage: React.FC<CoursesHubPageProps> = ({
  completedLessonIds,
  onToggleLessonComplete,
  onSaveBookmark,
  onTrackRecentlyViewed,
  onNavigate,
  extraCmsLessons = [],
}) => {
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const allLessons = useMemo(() => {
    const merged = [...COURSE_LESSONS];
    for (const extra of extraCmsLessons) {
      if (!merged.some((m) => m.id === extra.id)) merged.push(extra);
    }
    return merged.sort((a, b) => a.orderIndex - b.orderIndex);
  }, [extraCmsLessons]);

  const levelLessons = useMemo(
    () => allLessons.filter((l) => l.levelNumber === selectedLevel),
    [allLessons, selectedLevel]
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string>(levelLessons[0]?.id || 'l1-alphabet');
  const activeLesson =
    levelLessons.find((l) => l.id === selectedLessonId) || levelLessons[0] || allLessons[0];

  const [quizSelections, setQuizSelections] = useState<Record<number, number>>({});
  const [speedRate, setSpeedRate] = useState<number>(1);

  const handleSelectLevel = (lvlNum: number) => {
    setSelectedLevel(lvlNum);
    setQuizSelections({});
    const first = allLessons.find((l) => l.levelNumber === lvlNum);
    if (first) {
      setSelectedLessonId(first.id);
      onTrackRecentlyViewed(first.id);
    }
  };

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setQuizSelections({});
    onTrackRecentlyViewed(lessonId);
  };

  const activeLevelInfo = COURSE_LEVELS.find((c) => c.levelNumber === selectedLevel)!;
  const isDone = activeLesson ? completedLessonIds.includes(activeLesson.id) : false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 bangla-text">
            <GraduationCap className="w-4 h-4" />
            <span>৬-স্তরের ধারাবাহিক ইংরেজি কোর্স</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 bangla-text mt-1">
            ধাপে ধাপে ইংরেজি শিখুন (Level 1 – Level 6)
          </h1>
        </div>
        <p className="text-xs sm:text-sm font-bold text-slate-600 font-mono-tabular">
          সম্পন্ন: {completedLessonIds.length}/{allLessons.length} লেসন
        </p>
      </div>

      {/* 6 Level Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {COURSE_LEVELS.map((lvl) => {
          const active = selectedLevel === lvl.levelNumber;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => handleSelectLevel(lvl.levelNumber)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors bangla-text ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              লেভেল {lvl.levelNumber}: {lvl.titleEn}
            </button>
          );
        })}
      </div>

      {/* Level Banner */}
      <div className="bg-blue-50/70 rounded-2xl border border-blue-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 bangla-text">
            {activeLevelInfo.titleBn}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 bangla-text mt-0.5">
            {activeLevelInfo.descriptionBn}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs font-semibold text-blue-800 bangla-text">
            মূল বিষয়: {activeLevelInfo.topicsSummaryBn.join(' · ')}
          </div>
          {selectedLevel <= 2 && (
            <button
              type="button"
              onClick={() => onNavigate('/grammar')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap cursor-pointer bangla-text"
            >
              শূন্য থেকে বেসিক, গ্রামার ও প্রশংসা স্টুডিও →
            </button>
          )}
        </div>
      </div>

      {/* 2-Column Interactive Workspace: Lesson List + Lesson Player */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Lessons in Selected Level */}
        <div className="lg:col-span-4 space-y-2.5">
          {levelLessons.map((lesson, idx) => {
            const active = activeLesson?.id === lesson.id;
            const completed = completedLessonIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleSelectLesson(lesson.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-white border-blue-600 ring-1 ring-blue-600/20 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                  <span className="font-bold text-blue-600">Lesson {idx + 1}</span>
                  {completed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bangla-text">
                      <CheckCircle2 className="w-3.5 h-3.5" /> সম্পন্ন
                    </span>
                  ) : (
                    <span className="text-slate-400 bangla-text">বাকি আছে</span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 bangla-text leading-snug">
                  {lesson.titleBn}
                </h3>
                <p className="text-xs text-slate-500">{lesson.titleEn}</p>
              </button>
            );
          })}
        </div>

        {/* Right: Active Lesson Content */}
        {activeLesson && (
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 bangla-text">
                  {activeLesson.titleBn}
                </h2>
                <p className="text-sm font-semibold text-blue-600">{activeLesson.titleEn}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onSaveBookmark({
                      itemType: 'lesson',
                      titleEn: activeLesson.titleEn,
                      meaningBn: activeLesson.titleBn,
                      pronunciationBn: activeLesson.banglaPronunciation,
                    })
                  }
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer bangla-text"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>সেভ</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLessonComplete(activeLesson.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer bangla-text transition-colors ${
                    isDone
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                  <span>{isDone ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন চিহ্নিত করুন'}</span>
                </button>
              </div>
            </div>

            {/* Core English Content + Audio Controls */}
            <div className="bg-blue-50/60 rounded-2xl border border-blue-100 p-4 sm:p-5 space-y-4">
              <span className="text-xs font-bold text-blue-700 bangla-text block">
                মূল ইংরেজি পাঠ
              </span>
              <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                {activeLesson.englishContent}
              </p>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm text-blue-800 bangla-text">
                  <strong>বাংলা উচ্চারণ:</strong> {activeLesson.banglaPronunciation}
                </p>
                <p className="text-xs sm:text-sm text-slate-700 bangla-text">
                  <strong>বাংলা অর্থ:</strong> {activeLesson.banglaMeaning}
                </p>
              </div>
              <AudioPlayer
                text={activeLesson.englishContent}
                labelBn="মূল পাঠ অডিও (০.৫x – ১.৫x গতি)"
                speed={speedRate}
                onSpeedChange={setSpeedRate}
              />
            </div>

            {/* Simple Bengali Explanation */}
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 bangla-text">সহজ বাংলা ব্যাখ্যা</h3>
              <p className="text-sm text-slate-700 bangla-text leading-relaxed">
                {activeLesson.explanationBn}
              </p>
            </div>

            {/* Practical Examples */}
            <ScrollReveal>
              <div className="space-y-2.5">
                <h3 className="text-sm font-extrabold text-slate-900 bangla-text">ব্যবহারিক উদাহরণ</h3>
                <div className="space-y-2">
                  {activeLesson.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-slate-900">{ex.english}</p>
                        <p className="text-xs text-blue-700 bangla-text">উচ্চারণ: {ex.pronunciationBn}</p>
                        <p className="text-xs text-slate-600 bangla-text">অর্থ: {ex.bangla}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <AudioPlayer
                          compact
                          text={ex.english}
                          speed={speedRate}
                          onSpeedChange={setSpeedRate}
                          stopOnUnmount={false}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onSaveBookmark({
                              itemType: 'sentence',
                              titleEn: ex.english,
                              meaningBn: ex.bangla,
                              pronunciationBn: ex.pronunciationBn,
                            })
                          }
                          aria-label="Save example"
                          className="min-h-[38px] w-9 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 flex items-center justify-center cursor-pointer"
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Practice Exercise Box */}
            <ScrollReveal delay={0.04}>
              <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-sky-900 bangla-text">নিজে অনুশীলন করুন</p>
                  <p className="text-sm text-slate-800 bangla-text">{activeLesson.practicePromptBn}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/speaking')}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer bangla-text"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>স্পিকিং প্র্যাকটিস</span>
                </button>
              </div>
            </ScrollReveal>

            {/* Lesson Mini Quiz */}
            {activeLesson.quiz.length > 0 && (
              <ScrollReveal delay={0.06}>
                <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 bangla-text">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                  <span>পাঠ যাচাই কুইজ</span>
                </div>
                {activeLesson.quiz.map((q, qIdx) => {
                  const chosen = quizSelections[qIdx];
                  return (
                    <div key={qIdx} className="space-y-2 rounded-xl border border-slate-200 p-4">
                      <p className="text-sm font-bold text-slate-900 bangla-text">{q.questionBn}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isCorrect = oIdx === q.correctIndex;
                          const isPicked = chosen === oIdx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setQuizSelections((prev) => ({ ...prev, [qIdx]: oIdx }))
                              }
                              className={`px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                                chosen === undefined
                                  ? 'border-slate-200 hover:border-blue-400 hover:bg-blue-50/50'
                                  : isCorrect
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold'
                                    : isPicked
                                      ? 'border-rose-400 bg-rose-50 text-rose-900'
                                      : 'border-slate-200 text-slate-500'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {chosen !== undefined && (
                        <p className="text-xs text-slate-700 bg-blue-50 rounded-lg p-2.5 bangla-text">
                          ব্যাখ্যা: {q.explanationBn}
                        </p>
                      )}
                    </div>
                  );
                })}
                </div>
              </ScrollReveal>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
