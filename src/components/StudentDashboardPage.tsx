import React, { useState, useEffect } from 'react';
import {
  UserCircle2,
  LogOut,
  Flame,
  Trophy,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Save,
  GraduationCap,
} from 'lucide-react';
import { AppRoute } from '../types';
import { COURSE_LEVELS, COURSE_LESSONS } from '../data/englishBdCourses';
import {
  BookmarkRecord,
  VocabFolderColor,
  VocabFolderRecord,
  QuizResultRecord,
  SpeakingSessionRecord,
  TranslationHistoryRecord,
} from '../services/firestoreService';
import { UserProfileData } from '../contexts/AuthContext';
import { VocabularyFolderSection } from './VocabularyFolderSection';

interface StudentDashboardPageProps {
  isSignedIn: boolean;
  isAdmin: boolean;
  authError: string | null;
  profile: UserProfileData | null;
  completedLessonIds: string[];
  learnedWordIds: string[];
  recentlyViewedIds: string[];
  streakDays: number;
  totalPoints: number;
  bookmarks: BookmarkRecord[];
  vocabFolders: VocabFolderRecord[];
  quizHistory: QuizResultRecord[];
  speakingHistory: SpeakingSessionRecord[];
  translationHistory: TranslationHistoryRecord[];
  onSignInGoogle: () => Promise<void>;
  onLogout: () => Promise<void>;
  onUpdateGoalAndLevel: (displayName: string, learningGoal: string, currentLevel: number) => Promise<void>;
  onRemoveBookmark: (id: string) => void;
  onCreateVocabFolder: (name: string, color: VocabFolderColor) => Promise<VocabFolderRecord | null>;
  onUpdateVocabFolder: (folderId: string, name: string, color: VocabFolderColor) => Promise<void>;
  onDeleteVocabFolder: (folderId: string) => Promise<void>;
  onAssignBookmarkFolder: (bookmarkId: string, folderId: string) => Promise<void>;
  onNavigate: (route: AppRoute) => void;
}

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({
  isSignedIn,
  isAdmin,
  authError,
  profile,
  completedLessonIds,
  learnedWordIds,
  recentlyViewedIds,
  streakDays,
  totalPoints,
  bookmarks,
  vocabFolders,
  quizHistory,
  speakingHistory,
  translationHistory,
  onSignInGoogle,
  onLogout,
  onUpdateGoalAndLevel,
  onRemoveBookmark,
  onCreateVocabFolder,
  onUpdateVocabFolder,
  onDeleteVocabFolder,
  onAssignBookmarkFolder,
  onNavigate,
}) => {
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [learningGoal, setLearningGoal] = useState(
    profile?.learningGoal || 'দৈনন্দিন ও কর্মক্ষেত্রের ইংরেজি'
  );
  const [currentLevel, setCurrentLevel] = useState<number>(profile?.currentLevel || 1);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setLearningGoal(profile.learningGoal || 'দৈনন্দিন ও কর্মক্ষেত্রের ইংরেজি');
      setCurrentLevel(profile.currentLevel || 1);
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) return;
    setSavingProfile(true);
    setProfileSavedMsg(false);
    setProfileError(null);
    try {
      await onUpdateGoalAndLevel(
        displayName.trim() || profile?.displayName || 'English BD Learner',
        learningGoal.trim() || 'দৈনন্দিন ইংরেজি',
        currentLevel
      );
      setProfileSavedMsg(true);
      setTimeout(() => setProfileSavedMsg(false), 2500);
    } catch {
      setProfileError('প্রোফাইল আপডেট করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setSavingProfile(false);
    }
  };

  const completedLessonsList = COURSE_LESSONS.filter((l) =>
    completedLessonIds.includes(l.id)
  );
  const recentLessonsList = recentlyViewedIds
    .map((id) => COURSE_LESSONS.find((l) => l.id === id))
    .filter((l): l is (typeof COURSE_LESSONS)[number] => Boolean(l));

  const overallCoursePercent = Math.round(
    (completedLessonIds.length / Math.max(1, COURSE_LESSONS.length)) * 100
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header / Auth Card */}
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <UserCircle2 className="w-8 h-8" />
          </div>
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Student Dashboard
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 bangla-text">
              {isSignedIn
                ? `স্বাগতম, ${profile?.displayName || 'শিক্ষার্থী'}!`
                : 'আপনার শেখার ড্যাশবোর্ড'}
            </h1>
            <p className="text-sm text-slate-600 bangla-text mt-1">
              {isSignedIn
                ? `${profile?.email} · আপনার প্রগ্রেস ও বুকমার্ক ক্লাউডে সুরক্ষিত আছে।`
                : 'লগইন ছাড়াই আপনার ব্রাউজারে প্রগ্রেস সেভ হচ্ছে। সব ডিভাইসে সেভ রাখতে Google দিয়ে সাইন-ইন করুন।'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer bangla-text"
            >
              <ShieldCheck className="w-4 h-4" /> অ্যাডমিন প্যানেল
            </button>
          )}

          {isSignedIn ? (
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 hover:border-rose-300 hover:text-rose-700 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer bangla-text"
            >
              <LogOut className="w-4 h-4" /> লগআউট
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-sm bangla-text"
            >
              <UserCircle2 className="w-4 h-4" /> Google দিয়ে লগইন করুন
            </button>
          )}
        </div>
      </div>

      {authError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 bangla-text">
          {authError}
        </div>
      )}

      {/* Key Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 bangla-text">
            <span>দৈনিক স্ট্রিক</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 font-mono-tabular">
            {streakDays} <span className="text-sm font-semibold text-slate-500 bangla-text">দিন</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 bangla-text">
            <span>মোট পয়েন্ট</span>
            <Trophy className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-blue-700 font-mono-tabular">{totalPoints}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 bangla-text">
            <span>সম্পন্ন লেসন</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 font-mono-tabular">
            {completedLessonIds.length} / {COURSE_LESSONS.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 bangla-text">
            <span>শেখা শব্দ ও বুকমার্ক</span>
            <Bookmark className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 font-mono-tabular">
            {learnedWordIds.length} · {bookmarks.length}
          </p>
        </div>
      </div>

      {/* Course Progress & Profile Goal Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-blue-100 p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 inline-flex items-center gap-2 bangla-text">
              <GraduationCap className="w-5 h-5 text-blue-600" /> ৬-স্তরের কোর্স অগ্রগতি
            </h2>
            <span className="text-sm font-extrabold text-blue-700 font-mono-tabular">
              {overallCoursePercent}%
            </span>
          </div>

          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${overallCoursePercent}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COURSE_LEVELS.map((lvl) => {
              const lvlLessons = COURSE_LESSONS.filter(
                (l) => l.levelNumber === lvl.levelNumber
              );
              const doneCount = lvlLessons.filter((l) =>
                completedLessonIds.includes(l.id)
              ).length;
              return (
                <div
                  key={lvl.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-blue-600">Level {lvl.levelNumber}</p>
                    <p className="text-sm font-bold text-slate-900 bangla-text">{lvl.titleBn}</p>
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 font-mono-tabular shrink-0">
                    {doneCount}/{lvlLessons.length}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/courses')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer bangla-text"
            >
              কোর্স চালিয়ে যান →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/quizzes')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold cursor-pointer bangla-text"
            >
              ডেইলি কুইজ দিন
            </button>
          </div>
        </div>

        {/* Profile Editor */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 bangla-text">
            শেখার লক্ষ্য ও প্রোফাইল
          </h2>
          {isSignedIn ? (
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 bangla-text">
                  আপনার নাম
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 bangla-text">
                  শেখার লক্ষ্য (Goal)
                </label>
                <input
                  type="text"
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm bangla-text"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 bangla-text">
                  বর্তমান লেভেল (১–৬)
                </label>
                <select
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {COURSE_LEVELS.map((l) => (
                    <option key={l.levelNumber} value={l.levelNumber}>
                      Level {l.levelNumber} — {l.titleEn}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span className="bangla-text">
                  {savingProfile ? 'সংরক্ষণ হচ্ছে...' : 'তথ্য সংরক্ষণ করুন'}
                </span>
              </button>
              {profileSavedMsg && (
                <p className="text-xs font-bold text-emerald-700 bangla-text">
                  প্রোফাইল সফলভাবে আপডেট হয়েছে!
                </p>
              )}
              {profileError && (
                <p className="text-xs font-bold text-rose-700 bangla-text">
                  {profileError}
                </p>
              )}
            </form>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-600 bangla-text">
                আপনার নাম, শেখার লক্ষ্য এবং সব ডিভাইসে প্রগ্রেস সেভ রাখতে Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।
              </p>
              <button
                type="button"
                onClick={onSignInGoogle}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer bangla-text"
              >
                Google দিয়ে সাইন-ইন করুন
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Vocabulary Folders + Recently Viewed + Quiz History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <VocabularyFolderSection
            bookmarks={bookmarks}
            vocabFolders={vocabFolders}
            onCreateFolder={onCreateVocabFolder}
            onUpdateFolder={onUpdateVocabFolder}
            onDeleteFolder={onDeleteVocabFolder}
            onAssignBookmarkFolder={onAssignBookmarkFolder}
            onRemoveBookmark={onRemoveBookmark}
            onNavigate={onNavigate}
          />
        </div>

        {/* Quiz & Speaking & Recent Lessons */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 inline-flex items-center gap-2 bangla-text">
              <Clock className="w-5 h-5 text-blue-600" /> সাম্প্রতিক দেখা ও সম্পন্ন লেসন
            </h2>
            {recentLessonsList.length === 0 && completedLessonsList.length === 0 ? (
              <p className="text-sm text-slate-500 bangla-text">
                কোর্স শুরু করলে আপনার সাম্প্রতিক ও সম্পন্ন লেসনগুলো এখানে দেখা যাবে।
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(recentLessonsList.length > 0 ? recentLessonsList : completedLessonsList)
                  .slice(0, 6)
                  .map((lesson) => (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onNavigate('/courses')}
                      className="px-3.5 py-2 rounded-xl bg-blue-50 text-blue-800 text-xs font-bold cursor-pointer bangla-text"
                    >
                      Level {lesson.levelNumber}: {lesson.titleBn}
                    </button>
                  ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 inline-flex items-center gap-2 bangla-text">
              <BookOpen className="w-5 h-5 text-blue-600" /> কুইজ, অনুবাদ ও স্পিকিং সারসংক্ষেপ
            </h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 bangla-text">কুইজ দিয়েছেন</p>
                <p className="text-lg font-extrabold text-slate-900 font-mono-tabular">
                  {quizHistory.length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 bangla-text">স্পিকিং সেশন</p>
                <p className="text-lg font-extrabold text-slate-900 font-mono-tabular">
                  {speakingHistory.length}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 bangla-text">অনুবাদ ইতিহাস</p>
                <p className="text-lg font-extrabold text-slate-900 font-mono-tabular">
                  {translationHistory.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
