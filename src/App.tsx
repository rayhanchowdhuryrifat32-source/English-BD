import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { AppRoute } from './types';
import { useAuth } from './contexts/AuthContext';
import { loadVoices } from './utils/speech';
import {
  BookmarkRecord,
  VocabFolderRecord,
  VocabFolderColor,
  QuizResultRecord,
  SpeakingSessionRecord,
  TranslationHistoryRecord,
  SiteSettingsRecord,
  addBookmark,
  fetchUserBookmarks,
  assignBookmarkFolder,
  removeUserBookmark,
  fetchVocabFolders,
  createVocabFolder,
  updateVocabFolder,
  deleteVocabFolder,
  saveQuizResult,
  fetchUserQuizResults,
  saveTranslationEntry,
  fetchTranslationHistory,
  saveSpeakingSessionEntry,
  fetchSpeakingHistory,
  updateUserProgressFields,
  submitUserFeedback,
  fetchSiteSettings,
  fetchCmsCollection,
} from './services/firestoreService';
import { CourseLesson } from './data/englishBdCourses';
import { VocabularyWord } from './data/vocabularyMasterData';
import { GrammarCenterTopic } from './data/grammarCenterData';
import { ConversationModule } from './data/conversationsAndAbroadData';
import { QuizQuestionItem } from './data/skillsAndQuizData';

import { EnglishBdNavbar } from './components/EnglishBdNavbar';
import { EnglishBdHomePage } from './components/EnglishBdHomePage';
import { CoursesHubPage } from './components/CoursesHubPage';
import { EnglishPronunciationPage } from './components/EnglishPronunciationPage';
import { TwoWayTranslatorPage } from './components/TwoWayTranslatorPage';
import { VocabularyMasterPage } from './components/VocabularyMasterPage';
import { SpokenAndAbroadPage } from './components/SpokenAndAbroadPage';
import {
  AiTeacherPage,
  AiSpeakingPracticePage,
} from './components/AiTeacherAndSpeakingPages';
import {
  ListeningPracticePage,
  ReadingPracticePage,
  WritingPracticePage,
} from './components/SkillsLearningPages';
import {
  GrammarLearningCenterPage,
  QuizExamSystemPage,
} from './components/GrammarAndQuizPages';
import { StudentDashboardPage } from './components/StudentDashboardPage';
import { AdminPanelPage } from './components/AdminPanelPage';
import { WelcomeIntroOverlay } from './components/WelcomeIntroOverlay';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/courses',
  '/pronunciation',
  '/translator',
  '/vocabulary',
  '/spoken',
  '/abroad',
  '/ai-teacher',
  '/speaking',
  '/listening',
  '/reading',
  '/writing',
  '/grammar',
  '/quizzes',
  '/dashboard',
  '/admin',
];

function resolvePathRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return (VALID_ROUTES.includes(clean as AppRoute) ? clean : '/') as AppRoute;
}

const LOCAL_KEYS = {
  completedLessons: 'englishbd_completed_lessons',
  learnedWords: 'englishbd_learned_words',
  recentLessons: 'englishbd_recent_lessons',
  bookmarks: 'englishbd_bookmarks',
  vocabFolders: 'englishbd_vocab_folders',
  quizzes: 'englishbd_quiz_history',
  translations: 'englishbd_translation_history',
  speaking: 'englishbd_speaking_history',
  streak: 'englishbd_streak_days',
  points: 'englishbd_total_points',
};

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const {
    user,
    profile,
    isAdmin,
    authError,
    signInWithGoogle,
    logout,
  } = useAuth();

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    resolvePathRoute(window.location.pathname)
  );
  const [routeHistory, setRouteHistory] = useState<AppRoute[]>(() => [
    resolvePathRoute(window.location.pathname),
  ]);
  const [showWelcomeIntro, setShowWelcomeIntro] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Guest / offline fallback states (synced to Firestore when signed in)
  const [localCompletedLessons, setLocalCompletedLessons] = useState<string[]>(() =>
    readLocalJson(LOCAL_KEYS.completedLessons, [])
  );
  const [localLearnedWords, setLocalLearnedWords] = useState<string[]>(() =>
    readLocalJson(LOCAL_KEYS.learnedWords, [])
  );
  const [localRecentLessons, setLocalRecentLessons] = useState<string[]>(() =>
    readLocalJson(LOCAL_KEYS.recentLessons, [])
  );
  const [localBookmarks, setLocalBookmarks] = useState<BookmarkRecord[]>(() =>
    readLocalJson(LOCAL_KEYS.bookmarks, [])
  );
  const [localVocabFolders, setLocalVocabFolders] = useState<VocabFolderRecord[]>(() =>
    readLocalJson(LOCAL_KEYS.vocabFolders, [])
  );
  const [localQuizHistory, setLocalQuizHistory] = useState<QuizResultRecord[]>(() =>
    readLocalJson(LOCAL_KEYS.quizzes, [])
  );
  const [localTranslationHistory, setLocalTranslationHistory] = useState<
    TranslationHistoryRecord[]
  >(() => readLocalJson(LOCAL_KEYS.translations, []));
  const [localSpeakingHistory, setLocalSpeakingHistory] = useState<
    SpeakingSessionRecord[]
  >(() => readLocalJson(LOCAL_KEYS.speaking, []));
  const [localStreak, setLocalStreak] = useState<number>(() =>
    readLocalJson(LOCAL_KEYS.streak, 1)
  );
  const [localPoints, setLocalPoints] = useState<number>(() =>
    readLocalJson(LOCAL_KEYS.points, 20)
  );

  // Cloud Firestore states for logged-in learners
  const [cloudBookmarks, setCloudBookmarks] = useState<BookmarkRecord[]>([]);
  const [cloudVocabFolders, setCloudVocabFolders] = useState<VocabFolderRecord[]>([]);
  const [cloudQuizHistory, setCloudQuizHistory] = useState<QuizResultRecord[]>([]);
  const [cloudTranslationHistory, setCloudTranslationHistory] = useState<
    TranslationHistoryRecord[]
  >([]);
  const [cloudSpeakingHistory, setCloudSpeakingHistory] = useState<
    SpeakingSessionRecord[]
  >([]);

  // Public CMS & Site Settings
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRecord>({
    siteName: 'English BD',
    taglineBn: 'বাংলায় শিখুন, ইংরেজিতে কথা বলুন।',
    translationEnabled: true,
    aiTeacherEnabled: true,
    freeAccessMode: true,
    premiumPreviewEnabled: false,
  });
  const [cmsLessons, setCmsLessons] = useState<CourseLesson[]>([]);
  const [cmsVocabulary, setCmsVocabulary] = useState<VocabularyWord[]>([]);
  const [cmsGrammar, setCmsGrammar] = useState<GrammarCenterTopic[]>([]);
  const [cmsConversations, setCmsConversations] = useState<ConversationModule[]>([]);
  const [cmsQuizzes, setCmsQuizzes] = useState<QuizQuestionItem[]>([]);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, 3000);
  }, []);

  // Load TTS voices + browser popstate routing
  useEffect(() => {
    loadVoices();
    const onPopState = () => {
      const nextRoute = resolvePathRoute(window.location.pathname);
      setCurrentRoute(nextRoute);
      setRouteHistory((prev) => {
        if (prev[prev.length - 1] === nextRoute) return prev;
        return [...prev.slice(-19), nextRoute];
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const navigate = useCallback((route: AppRoute) => {
    setCurrentRoute(route);
    setRouteHistory((prev) => {
      if (prev[prev.length - 1] === route) return prev;
      return [...prev.slice(-19), route];
    });
    if (window.location.pathname !== route) {
      window.history.pushState({}, '', route);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoBack = useCallback(() => {
    setRouteHistory((prev) => {
      if (prev.length > 1) {
        const nextHistory = prev.slice(0, -1);
        const targetRoute = nextHistory[nextHistory.length - 1];
        setCurrentRoute(targetRoute);
        if (window.location.pathname !== targetRoute) {
          window.history.pushState({}, '', targetRoute);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return nextHistory;
      }
      if (currentRoute !== '/') {
        setCurrentRoute('/');
        if (window.location.pathname !== '/') {
          window.history.pushState({}, '', '/');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return ['/'];
      }
      return prev;
    });
  }, [currentRoute]);

  // Fetch public site settings and published CMS overlays
  const loadPublicCms = useCallback(async () => {
    try {
      const settings = await fetchSiteSettings();
      if (settings) setSiteSettings(settings);

      const [lessonsRaw, vocabRaw, grammarRaw, convRaw, quizRaw] = await Promise.all([
        fetchCmsCollection('lessons', false).catch(() => []),
        fetchCmsCollection('vocabulary', false).catch(() => []),
        fetchCmsCollection('grammar_topics', false).catch(() => []),
        fetchCmsCollection('conversations', false).catch(() => []),
        fetchCmsCollection('quizzes', false).catch(() => []),
      ]);

      setCmsLessons(
        lessonsRaw
          .map((item) => item.payload as unknown as CourseLesson)
          .filter((l) => Boolean(l && l.id && l.titleBn))
      );
      setCmsVocabulary(
        vocabRaw
          .map((item) => item.payload as unknown as VocabularyWord)
          .filter((v) => Boolean(v && v.id && v.word))
      );
      setCmsGrammar(
        grammarRaw
          .map((item) => item.payload as unknown as GrammarCenterTopic)
          .filter((g) => Boolean(g && g.id && g.titleBn))
      );
      setCmsConversations(
        convRaw
          .map((item) => item.payload as unknown as ConversationModule)
          .filter((c) => Boolean(c && c.id && Array.isArray(c.dialogue)))
      );
      setCmsQuizzes(
        quizRaw
          .map((item) => item.payload as unknown as QuizQuestionItem)
          .filter((q) => Boolean(q && q.id && q.questionBn && Array.isArray(q.options)))
      );
    } catch {
      // keep bundled curriculum if public CMS is empty/unavailable
    }
  }, []);

  useEffect(() => {
    loadPublicCms();
  }, [loadPublicCms]);

  // Load user-owned Firestore data upon Google Sign-In
  useEffect(() => {
    if (!user) {
      setCloudBookmarks([]);
      setCloudVocabFolders([]);
      setCloudQuizHistory([]);
      setCloudTranslationHistory([]);
      setCloudSpeakingHistory([]);
      return;
    }

    const uid = user.uid;
    Promise.all([
      fetchUserBookmarks(uid).catch(() => []),
      fetchVocabFolders(uid).catch(() => []),
      fetchUserQuizResults(uid).catch(() => []),
      fetchTranslationHistory(uid).catch(() => []),
      fetchSpeakingHistory(uid).catch(() => []),
    ]).then(([bms, folders, quizzes, trs, spks]) => {
      setCloudBookmarks(bms);
      setCloudVocabFolders(folders);
      setCloudQuizHistory(quizzes);
      setCloudTranslationHistory(trs);
      setCloudSpeakingHistory(spks);
    });
  }, [user]);

  const completedLessonIds = user && profile ? profile.completedLessonIds : localCompletedLessons;
  const learnedWordIds = user && profile ? profile.learnedWordIds : localLearnedWords;
  const recentlyViewedIds = user && profile ? profile.recentlyViewedIds : localRecentLessons;
  const streakDays = user && profile ? profile.streakDays : localStreak;
  const totalPoints = user && profile ? profile.totalPoints : localPoints;
  const bookmarks = user ? cloudBookmarks : localBookmarks;
  const vocabFolders = user ? cloudVocabFolders : localVocabFolders;
  const quizHistory = user ? cloudQuizHistory : localQuizHistory;
  const translationHistory = user ? cloudTranslationHistory : localTranslationHistory;
  const speakingHistory = user ? cloudSpeakingHistory : localSpeakingHistory;

  const weeklyProgressSeries = useMemo(() => {
    const days = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'আজ'];
    return days.map((dayLabel, idx) => ({
      dayLabel,
      lessons: idx === 6 ? completedLessonIds.length : idx % 2 === 0 ? 1 : 0,
      words: idx === 6 ? learnedWordIds.length : idx + 2,
    }));
  }, [completedLessonIds.length, learnedWordIds.length]);

  const handleToggleLessonComplete = async (lessonId: string) => {
    const exists = completedLessonIds.includes(lessonId);
    const next = exists
      ? completedLessonIds.filter((id) => id !== lessonId)
      : [...completedLessonIds, lessonId];
    const nextPoints = exists ? totalPoints : totalPoints + 15;

    try {
      if (user) {
        await updateUserProgressFields(user.uid, {
          completedLessonIds: next,
          totalPoints: nextPoints,
          streakDays: Math.max(1, streakDays),
          lastActiveDate: new Date().toISOString().slice(0, 10),
        });
      } else {
        setLocalCompletedLessons(next);
        setLocalPoints(nextPoints);
        localStorage.setItem(LOCAL_KEYS.completedLessons, JSON.stringify(next));
        localStorage.setItem(LOCAL_KEYS.points, JSON.stringify(nextPoints));
      }
      showToast(
        exists ? 'লেসনটি অসম্পন্ন হিসেবে আপডেট হয়েছে।' : 'দারুণ! লেসনটি সম্পন্ন (+১৫ পয়েন্ট)।'
      );
    } catch {
      showToast('প্রগ্রেস সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।');
    }
  };

  const handleToggleLearnedWord = async (wordId: string) => {
    const exists = learnedWordIds.includes(wordId);
    const next = exists
      ? learnedWordIds.filter((id) => id !== wordId)
      : [...learnedWordIds, wordId];
    const nextPoints = exists ? totalPoints : totalPoints + 5;

    try {
      if (user) {
        await updateUserProgressFields(user.uid, {
          learnedWordIds: next,
          totalPoints: nextPoints,
        });
      } else {
        setLocalLearnedWords(next);
        setLocalPoints(nextPoints);
        localStorage.setItem(LOCAL_KEYS.learnedWords, JSON.stringify(next));
        localStorage.setItem(LOCAL_KEYS.points, JSON.stringify(nextPoints));
      }
    } catch {
      showToast('শব্দ প্রগ্রেস আপডেট করা যায়নি।');
    }
  };

  const handleTrackRecentlyViewed = async (lessonId: string) => {
    const next = [lessonId, ...recentlyViewedIds.filter((id) => id !== lessonId)].slice(0, 10);
    if (user) {
      await updateUserProgressFields(user.uid, { recentlyViewedIds: next }).catch(() => {});
    } else {
      setLocalRecentLessons(next);
      localStorage.setItem(LOCAL_KEYS.recentLessons, JSON.stringify(next));
    }
  };

  const handleSaveBookmark = async (item: {
    itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
    titleEn: string;
    meaningBn: string;
    pronunciationBn?: string;
  }) => {
    const duplicate = bookmarks.some(
      (b) => b.titleEn.toLowerCase() === item.titleEn.toLowerCase()
    );
    if (duplicate) {
      showToast('এটি ইতিমধ্যে আপনার বুকমার্কে সেভ করা আছে।');
      return;
    }

    try {
      if (user) {
        const id = await addBookmark(user.uid, item);
        setCloudBookmarks((prev) => [{ ...item, id, uid: user.uid }, ...prev]);
      } else {
        const record: BookmarkRecord = {
          ...item,
          id: `local-bm-${Date.now()}`,
          uid: 'guest',
        };
        const next = [record, ...localBookmarks];
        setLocalBookmarks(next);
        localStorage.setItem(LOCAL_KEYS.bookmarks, JSON.stringify(next));
      }
      showToast('বুকমার্কে সফলভাবে সেভ করা হয়েছে!');
    } catch {
      showToast('বুকমার্ক সেভ করা যায়নি। আবার চেষ্টা করুন।');
    }
  };

  const handleRemoveBookmark = async (id: string) => {
    try {
      if (user) {
        await removeUserBookmark(user.uid, id);
        setCloudBookmarks((prev) => prev.filter((b) => b.id !== id));
      } else {
        const next = localBookmarks.filter((b) => b.id !== id);
        setLocalBookmarks(next);
        localStorage.setItem(LOCAL_KEYS.bookmarks, JSON.stringify(next));
      }
    } catch {
      showToast('বুকমার্ক মুছে ফেলা যায়নি।');
    }
  };

  const handleCreateVocabFolder = async (
    name: string,
    color: VocabFolderColor = 'blue'
  ): Promise<VocabFolderRecord | null> => {
    const cleanName = name.trim().slice(0, 60);
    if (!cleanName) return null;
    const duplicate = vocabFolders.some(
      (f) => f.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      showToast('এই নামে একটি ফোল্ডার ইতিমধ্যে রয়েছে।');
      return null;
    }

    try {
      if (user) {
        const created = await createVocabFolder(user.uid, cleanName, color);
        setCloudVocabFolders((prev) => [...prev, created]);
        showToast(`"${cleanName}" ফোল্ডার তৈরি হয়েছে!`);
        return created;
      } else {
        const created: VocabFolderRecord = {
          id: `local-folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          uid: 'guest',
          name: cleanName,
          color,
        };
        const next = [...localVocabFolders, created];
        setLocalVocabFolders(next);
        localStorage.setItem(LOCAL_KEYS.vocabFolders, JSON.stringify(next));
        showToast(`"${cleanName}" ফোল্ডার তৈরি হয়েছে!`);
        return created;
      }
    } catch {
      showToast('ফোল্ডার তৈরি করা যায়নি। আবার চেষ্টা করুন।');
      return null;
    }
  };

  const handleUpdateVocabFolder = async (
    folderId: string,
    name: string,
    color: VocabFolderColor
  ) => {
    const cleanName = name.trim().slice(0, 60);
    if (!cleanName) return;
    const duplicate = vocabFolders.some(
      (f) => f.id !== folderId && f.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      showToast('এই নামে অন্য একটি ফোল্ডার রয়েছে।');
      return;
    }

    try {
      if (user) {
        await updateVocabFolder(user.uid, folderId, { name: cleanName, color });
        setCloudVocabFolders((prev) =>
          prev.map((f) => (f.id === folderId ? { ...f, name: cleanName, color } : f))
        );
      } else {
        const next = localVocabFolders.map((f) =>
          f.id === folderId ? { ...f, name: cleanName, color } : f
        );
        setLocalVocabFolders(next);
        localStorage.setItem(LOCAL_KEYS.vocabFolders, JSON.stringify(next));
      }
      showToast('ফোল্ডার আপডেট হয়েছে!');
    } catch {
      showToast('ফোল্ডার আপডেট করা যায়নি।');
    }
  };

  const handleDeleteVocabFolder = async (folderId: string) => {
    const affectedBookmarkIds = bookmarks
      .filter((b) => b.folderId === folderId)
      .map((b) => b.id);
    try {
      if (user) {
        await deleteVocabFolder(user.uid, folderId, affectedBookmarkIds);
        setCloudVocabFolders((prev) => prev.filter((f) => f.id !== folderId));
        setCloudBookmarks((prev) =>
          prev.map((b) => (b.folderId === folderId ? { ...b, folderId: '' } : b))
        );
      } else {
        const nextFolders = localVocabFolders.filter((f) => f.id !== folderId);
        const nextBookmarks = localBookmarks.map((b) =>
          b.folderId === folderId ? { ...b, folderId: '' } : b
        );
        setLocalVocabFolders(nextFolders);
        setLocalBookmarks(nextBookmarks);
        localStorage.setItem(LOCAL_KEYS.vocabFolders, JSON.stringify(nextFolders));
        localStorage.setItem(LOCAL_KEYS.bookmarks, JSON.stringify(nextBookmarks));
      }
      showToast('ফোল্ডার মুছে ফেলা হয়েছে।');
    } catch {
      showToast('ফোল্ডার মুছে ফেলা যায়নি।');
    }
  };

  const handleAssignBookmarkFolder = async (bookmarkId: string, folderId: string) => {
    try {
      if (user) {
        await assignBookmarkFolder(user.uid, bookmarkId, folderId);
        setCloudBookmarks((prev) =>
          prev.map((b) => (b.id === bookmarkId ? { ...b, folderId } : b))
        );
      } else {
        const next = localBookmarks.map((b) =>
          b.id === bookmarkId ? { ...b, folderId } : b
        );
        setLocalBookmarks(next);
        localStorage.setItem(LOCAL_KEYS.bookmarks, JSON.stringify(next));
      }
      showToast(folderId ? 'শব্দটি ফোল্ডারে যোগ হয়েছে!' : 'ফোল্ডার থেকে সরানো হয়েছে।');
    } catch {
      showToast('ফোল্ডার পরিবর্তন করা যায়নি।');
    }
  };

  const handleSaveQuizResult = async (result: Omit<QuizResultRecord, 'id' | 'uid'>) => {
    const bonusPoints = result.score * 10;
    const nextPoints = totalPoints + bonusPoints;
    const nextStreak = Math.max(1, streakDays);

    try {
      if (user) {
        await saveQuizResult(user.uid, result);
        await updateUserProgressFields(user.uid, {
          totalPoints: nextPoints,
          streakDays: nextStreak,
          lastActiveDate: new Date().toISOString().slice(0, 10),
        });
        const refreshed = await fetchUserQuizResults(user.uid);
        setCloudQuizHistory(refreshed);
      } else {
        const rec: QuizResultRecord = {
          ...result,
          id: `local-q-${Date.now()}`,
          uid: 'guest',
          createdAtLabel: 'আজ',
        };
        const next = [rec, ...localQuizHistory].slice(0, 30);
        setLocalQuizHistory(next);
        setLocalPoints(nextPoints);
        setLocalStreak(nextStreak);
        localStorage.setItem(LOCAL_KEYS.quizzes, JSON.stringify(next));
        localStorage.setItem(LOCAL_KEYS.points, JSON.stringify(nextPoints));
        localStorage.setItem(LOCAL_KEYS.streak, JSON.stringify(nextStreak));
      }
      showToast(`কুইজ জমা হয়েছে! +${bonusPoints} পয়েন্ট অর্জিত।`);
    } catch {
      showToast('কুইজ ফলাফল সংরক্ষণ করা যায়নি।');
    }
  };

  const handleSaveTranslationHistory = async (entry: {
    direction: 'bn_to_en' | 'en_to_bn';
    sourceText: string;
    translatedText: string;
    pronunciationBn?: string;
  }) => {
    try {
      if (user) {
        await saveTranslationEntry(user.uid, entry);
        setCloudTranslationHistory((prev) => [
          { ...entry, id: `tr-${Date.now()}`, uid: user.uid },
          ...prev,
        ]);
      } else {
        const rec: TranslationHistoryRecord = {
          ...entry,
          id: `local-tr-${Date.now()}`,
          uid: 'guest',
        };
        const next = [rec, ...localTranslationHistory].slice(0, 25);
        setLocalTranslationHistory(next);
        localStorage.setItem(LOCAL_KEYS.translations, JSON.stringify(next));
      }
    } catch {
      // ignore non-blocking history write error
    }
  };

  const handleSaveSpeakingSession = async (entry: {
    scenario: string;
    mode: 'beginner' | 'advanced';
    userTranscript: string;
    aiReply: string;
  }) => {
    try {
      if (user) {
        await saveSpeakingSessionEntry(user.uid, entry);
        setCloudSpeakingHistory((prev) => [
          { ...entry, id: `spk-${Date.now()}`, uid: user.uid },
          ...prev,
        ]);
      } else {
        const rec: SpeakingSessionRecord = {
          ...entry,
          id: `local-spk-${Date.now()}`,
          uid: 'guest',
        };
        const next = [rec, ...localSpeakingHistory].slice(0, 25);
        setLocalSpeakingHistory(next);
        localStorage.setItem(LOCAL_KEYS.speaking, JSON.stringify(next));
      }
    } catch {
      // ignore non-blocking history write error
    }
  };

  const handleSubmitFeedback = async (
    category: 'suggestion' | 'bug' | 'content' | 'other',
    message: string
  ) => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    try {
      await submitUserFeedback(
        user.uid,
        profile?.displayName || user.displayName || 'Learner',
        category,
        message
      );
      showToast('আপনার মতামত অ্যাডমিনের কাছে পাঠানো হয়েছে!');
    } catch {
      showToast('মতামত পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      throw new Error('feedback-failed');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 pb-16 md:pb-0">
        <WelcomeIntroOverlay
          visible={showWelcomeIntro}
          onDismiss={() => setShowWelcomeIntro(false)}
        />

        <EnglishBdNavbar
          currentRoute={currentRoute}
          onNavigate={navigate}
          onGoBack={handleGoBack}
          canGoBack={routeHistory.length > 1 || currentRoute !== '/'}
          isSignedIn={Boolean(user)}
          isAdmin={isAdmin}
          userName={profile?.displayName || user?.displayName || undefined}
        />

        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-20 right-4 sm:right-6 z-50 bg-blue-950 text-white px-4 py-3 rounded-2xl shadow-lg border border-blue-400/40 flex items-center gap-2 text-xs font-bold max-w-[calc(100vw-2rem)] bangla-text"
            >
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentRoute}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentRoute === '/' && (
                <EnglishBdHomePage
                  onNavigate={navigate}
                  completedLessonIds={completedLessonIds}
                  learnedWordIds={learnedWordIds}
                  streakDays={streakDays}
                  totalPoints={totalPoints}
                  weeklyProgressSeries={weeklyProgressSeries}
                  onSaveBookmark={handleSaveBookmark}
                  onSubmitFeedback={handleSubmitFeedback}
                  isSignedIn={Boolean(user)}
                  onRequireSignIn={() => {
                    signInWithGoogle().catch(() => {});
                  }}
                />
              )}

              {currentRoute === '/courses' && (
                <CoursesHubPage
                  completedLessonIds={completedLessonIds}
                  onToggleLessonComplete={handleToggleLessonComplete}
                  onSaveBookmark={handleSaveBookmark}
                  onTrackRecentlyViewed={handleTrackRecentlyViewed}
                  onNavigate={navigate}
                  extraCmsLessons={cmsLessons}
                />
              )}

              {currentRoute === '/pronunciation' && (
                <EnglishPronunciationPage onSaveBookmark={handleSaveBookmark} />
              )}

              {currentRoute === '/translator' && (
                <TwoWayTranslatorPage
                  isSignedIn={Boolean(user)}
                  translationEnabled={siteSettings.translationEnabled}
                  history={translationHistory}
                  onSaveTranslationHistory={handleSaveTranslationHistory}
                  onSaveBookmark={handleSaveBookmark}
                />
              )}

              {currentRoute === '/vocabulary' && (
                <VocabularyMasterPage
                  learnedWordIds={learnedWordIds}
                  onToggleLearnedWord={handleToggleLearnedWord}
                  onSaveBookmark={handleSaveBookmark}
                  extraCmsWords={cmsVocabulary}
                />
              )}

              {currentRoute === '/spoken' && (
                <SpokenAndAbroadPage
                  mode="spoken"
                  onSaveBookmark={handleSaveBookmark}
                  extraCmsConversations={cmsConversations}
                />
              )}

              {currentRoute === '/abroad' && (
                <SpokenAndAbroadPage
                  mode="abroad"
                  onSaveBookmark={handleSaveBookmark}
                  extraCmsConversations={cmsConversations}
                />
              )}

              {currentRoute === '/ai-teacher' && (
                <AiTeacherPage aiTeacherEnabled={siteSettings.aiTeacherEnabled} />
              )}

              {currentRoute === '/speaking' && (
                <AiSpeakingPracticePage
                  isSignedIn={Boolean(user)}
                  speakingHistory={speakingHistory}
                  onSaveSpeakingSession={handleSaveSpeakingSession}
                />
              )}

              {currentRoute === '/listening' && <ListeningPracticePage />}

              {currentRoute === '/reading' && (
                <ReadingPracticePage onSaveBookmark={handleSaveBookmark} />
              )}

              {currentRoute === '/writing' && <WritingPracticePage />}

              {currentRoute === '/grammar' && (
                <GrammarLearningCenterPage
                  onSaveBookmark={handleSaveBookmark}
                  extraCmsGrammar={cmsGrammar}
                />
              )}

              {currentRoute === '/quizzes' && (
                <QuizExamSystemPage
                  quizHistory={quizHistory}
                  onSaveQuizResult={handleSaveQuizResult}
                  extraCmsQuizzes={cmsQuizzes}
                />
              )}

              {currentRoute === '/dashboard' && (
                <StudentDashboardPage
                  isSignedIn={Boolean(user)}
                  isAdmin={isAdmin}
                  authError={authError}
                  profile={profile}
                  completedLessonIds={completedLessonIds}
                  learnedWordIds={learnedWordIds}
                  recentlyViewedIds={recentlyViewedIds}
                  streakDays={streakDays}
                  totalPoints={totalPoints}
                  bookmarks={bookmarks}
                  vocabFolders={vocabFolders}
                  quizHistory={quizHistory}
                  speakingHistory={speakingHistory}
                  translationHistory={translationHistory}
                  onSignInGoogle={signInWithGoogle}
                  onLogout={logout}
                  onUpdateGoalAndLevel={async (displayName, learningGoal, currentLevel) => {
                    if (!user) return;
                    await updateUserProgressFields(user.uid, {
                      displayName,
                      learningGoal,
                      currentLevel,
                    });
                    showToast('প্রোফাইল আপডেট হয়েছে!');
                  }}
                  onRemoveBookmark={handleRemoveBookmark}
                  onCreateVocabFolder={handleCreateVocabFolder}
                  onUpdateVocabFolder={handleUpdateVocabFolder}
                  onDeleteVocabFolder={handleDeleteVocabFolder}
                  onAssignBookmarkFolder={handleAssignBookmarkFolder}
                  onNavigate={navigate}
                />
              )}

              {currentRoute === '/admin' && (
                <AdminPanelPage
                  isSignedIn={Boolean(user)}
                  isAdmin={isAdmin}
                  siteSettings={siteSettings}
                  onSiteSettingsUpdated={(next) => {
                    setSiteSettings(next);
                    showToast('প্ল্যাটফর্ম সেটিংস সংরক্ষিত হয়েছে!');
                  }}
                  onCmsChanged={loadPublicCms}
                  onSignInGoogle={signInWithGoogle}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
