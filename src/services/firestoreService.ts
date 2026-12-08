import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
  where,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';

export type VocabFolderColor = 'blue' | 'sky' | 'emerald' | 'amber' | 'indigo';

export interface VocabFolderRecord {
  id: string;
  uid: string;
  name: string;
  color: VocabFolderColor;
}

export interface BookmarkRecord {
  id: string;
  uid: string;
  itemType: 'word' | 'sentence' | 'lesson' | 'grammar';
  titleEn: string;
  meaningBn: string;
  pronunciationBn?: string;
  sourceRef?: string;
  folderId?: string;
}

export interface QuizResultRecord {
  id: string;
  uid: string;
  quizTitleBn: string;
  quizType:
    | 'daily'
    | 'weekly'
    | 'vocabulary'
    | 'grammar'
    | 'translation'
    | 'sentence'
    | 'listening'
    | 'reading';
  score: number;
  total: number;
  createdAtLabel?: string;
}

export interface TranslationHistoryRecord {
  id: string;
  uid: string;
  direction: 'bn_to_en' | 'en_to_bn';
  sourceText: string;
  translatedText: string;
  pronunciationBn?: string;
}

export interface SpeakingSessionRecord {
  id: string;
  uid: string;
  scenario: string;
  mode: 'beginner' | 'advanced';
  userTranscript: string;
  aiReply: string;
}

export interface FeedbackRecord {
  id: string;
  uid: string;
  userName: string;
  category: 'suggestion' | 'bug' | 'content' | 'other';
  message: string;
  status: 'open' | 'reviewed' | 'resolved';
}

export interface SiteSettingsRecord {
  siteName: string;
  taglineBn: string;
  translationEnabled: boolean;
  aiTeacherEnabled: boolean;
  freeAccessMode: boolean;
  premiumPreviewEnabled: boolean;
}

export interface CmsItemRecord {
  id: string;
  titleBn: string;
  titleEn?: string;
  subtitleBn?: string;
  category?: string;
  levelNumber?: number;
  accessTier?: 'free' | 'premium';
  published: boolean;
  payload?: Record<string, unknown>;
}

const sanitizeId = (raw: string) =>
  raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `item-${Date.now()}`;

export async function updateUserProgressFields(
  uid: string,
  updates: {
    displayName?: string;
    learningGoal?: string;
    currentLevel?: number;
    streakDays?: number;
    totalPoints?: number;
    lastActiveDate?: string;
    completedLessonIds?: string[];
    learnedWordIds?: string[];
    recentlyViewedIds?: string[];
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const clean: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.displayName !== undefined) clean.displayName = updates.displayName.slice(0, 120);
    if (updates.learningGoal !== undefined) clean.learningGoal = updates.learningGoal.slice(0, 120);
    if (updates.currentLevel !== undefined)
      clean.currentLevel = Math.min(6, Math.max(1, Math.round(updates.currentLevel)));
    if (updates.streakDays !== undefined) clean.streakDays = Math.max(0, Math.round(updates.streakDays));
    if (updates.totalPoints !== undefined) clean.totalPoints = Math.max(0, Math.round(updates.totalPoints));
    if (updates.lastActiveDate !== undefined) clean.lastActiveDate = updates.lastActiveDate.slice(0, 20);
    if (updates.completedLessonIds !== undefined)
      clean.completedLessonIds = updates.completedLessonIds.slice(0, 500);
    if (updates.learnedWordIds !== undefined)
      clean.learnedWordIds = updates.learnedWordIds.slice(0, 2000);
    if (updates.recentlyViewedIds !== undefined)
      clean.recentlyViewedIds = updates.recentlyViewedIds.slice(0, 30);

    await updateDoc(doc(db, 'users', uid), clean);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function addBookmark(
  uid: string,
  item: Omit<BookmarkRecord, 'id' | 'uid'>
): Promise<string> {
  const id = sanitizeId(`${item.itemType}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${uid}/bookmarks/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'bookmarks', id), {
      uid,
      itemType: item.itemType,
      titleEn: item.titleEn.trim().slice(0, 300),
      meaningBn: item.meaningBn.trim().slice(0, 400),
      pronunciationBn: (item.pronunciationBn || '').trim().slice(0, 300),
      sourceRef: (item.sourceRef || 'English BD').trim().slice(0, 120),
      folderId: (item.folderId || '').trim().slice(0, 128),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchUserBookmarks(uid: string): Promise<BookmarkRecord[]> {
  const path = `users/${uid}/bookmarks`;
  try {
    const q = query(
      collection(db, 'users', uid, 'bookmarks'),
      where('uid', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const tsMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : 0;
        return {
          tsMs,
          record: {
            id: d.id,
            uid: data.uid,
            itemType: data.itemType,
            titleEn: data.titleEn,
            meaningBn: data.meaningBn,
            pronunciationBn: data.pronunciationBn,
            sourceRef: data.sourceRef,
            folderId: data.folderId || '',
          } as BookmarkRecord,
        };
      })
      .sort((a, b) => b.tsMs - a.tsMs)
      .map((item) => item.record);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function assignBookmarkFolder(
  uid: string,
  bookmarkId: string,
  folderId: string
): Promise<void> {
  const path = `users/${uid}/bookmarks/${bookmarkId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'bookmarks', bookmarkId), {
      folderId: folderId.trim().slice(0, 128),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeUserBookmark(uid: string, bookmarkId: string): Promise<void> {
  const path = `users/${uid}/bookmarks/${bookmarkId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', bookmarkId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchVocabFolders(uid: string): Promise<VocabFolderRecord[]> {
  const path = `users/${uid}/vocab_folders`;
  try {
    const q = query(
      collection(db, 'users', uid, 'vocab_folders'),
      where('uid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const tsMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : 0;
        const color: VocabFolderColor = ['blue', 'sky', 'emerald', 'amber', 'indigo'].includes(
          data.color
        )
          ? data.color
          : 'blue';
        return {
          tsMs,
          record: {
            id: d.id,
            uid: data.uid,
            name: data.name,
            color,
          } as VocabFolderRecord,
        };
      })
      .sort((a, b) => a.tsMs - b.tsMs)
      .map((item) => item.record);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createVocabFolder(
  uid: string,
  name: string,
  color: VocabFolderColor = 'blue'
): Promise<VocabFolderRecord> {
  const id = sanitizeId(`folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const cleanName = name.trim().slice(0, 60);
  const path = `users/${uid}/vocab_folders/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'vocab_folders', id), {
      uid,
      name: cleanName,
      color,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id,
      uid,
      name: cleanName,
      color,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateVocabFolder(
  uid: string,
  folderId: string,
  updates: { name: string; color: VocabFolderColor }
): Promise<void> {
  const path = `users/${uid}/vocab_folders/${folderId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'vocab_folders', folderId), {
      name: updates.name.trim().slice(0, 60),
      color: updates.color,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteVocabFolder(
  uid: string,
  folderId: string,
  affectedBookmarkIds: string[]
): Promise<void> {
  const path = `users/${uid}/vocab_folders/${folderId}`;
  try {
    const batch = writeBatch(db);
    for (const bmId of affectedBookmarkIds) {
      batch.update(doc(db, 'users', uid, 'bookmarks', bmId), { folderId: '' });
    }
    batch.delete(doc(db, 'users', uid, 'vocab_folders', folderId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveQuizResult(
  uid: string,
  result: Omit<QuizResultRecord, 'id' | 'uid'>
): Promise<void> {
  const id = sanitizeId(`quiz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${uid}/quiz_results/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'quiz_results', id), {
      uid,
      quizTitleBn: result.quizTitleBn.trim().slice(0, 160),
      quizType: result.quizType,
      score: Math.max(0, Math.min(200, Math.round(result.score))),
      total: Math.max(1, Math.min(200, Math.round(result.total))),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchUserQuizResults(uid: string): Promise<QuizResultRecord[]> {
  const path = `users/${uid}/quiz_results`;
  try {
    const q = query(
      collection(db, 'users', uid, 'quiz_results'),
      where('uid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
        const tsMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : 0;
        return {
          tsMs,
          record: {
            id: d.id,
            uid: data.uid,
            quizTitleBn: data.quizTitleBn,
            quizType: data.quizType,
            score: data.score,
            total: data.total,
            createdAtLabel: ts ? ts.toLocaleDateString('bn-BD') : 'আজ',
          } as QuizResultRecord,
        };
      })
      .sort((a, b) => b.tsMs - a.tsMs)
      .map((item) => item.record);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveTranslationEntry(
  uid: string,
  entry: Omit<TranslationHistoryRecord, 'id' | 'uid'>
): Promise<void> {
  const id = sanitizeId(`tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${uid}/translation_history/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'translation_history', id), {
      uid,
      direction: entry.direction,
      sourceText: entry.sourceText.trim().slice(0, 1000),
      translatedText: entry.translatedText.trim().slice(0, 1500),
      pronunciationBn: (entry.pronunciationBn || '').trim().slice(0, 1500),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchTranslationHistory(
  uid: string
): Promise<TranslationHistoryRecord[]> {
  const path = `users/${uid}/translation_history`;
  try {
    const q = query(
      collection(db, 'users', uid, 'translation_history'),
      where('uid', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const tsMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : 0;
        return {
          tsMs,
          record: {
            id: d.id,
            uid: data.uid,
            direction: data.direction,
            sourceText: data.sourceText,
            translatedText: data.translatedText,
            pronunciationBn: data.pronunciationBn,
          } as TranslationHistoryRecord,
        };
      })
      .sort((a, b) => b.tsMs - a.tsMs)
      .map((item) => item.record);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveSpeakingSessionEntry(
  uid: string,
  entry: Omit<SpeakingSessionRecord, 'id' | 'uid'>
): Promise<void> {
  const id = sanitizeId(`spk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${uid}/speaking_sessions/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'speaking_sessions', id), {
      uid,
      scenario: entry.scenario.trim().slice(0, 160),
      mode: entry.mode,
      userTranscript: entry.userTranscript.trim().slice(0, 2000),
      aiReply: entry.aiReply.trim().slice(0, 2000),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchSpeakingHistory(uid: string): Promise<SpeakingSessionRecord[]> {
  const path = `users/${uid}/speaking_sessions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'speaking_sessions'),
      where('uid', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const tsMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : 0;
        return {
          tsMs,
          record: {
            id: d.id,
            uid: data.uid,
            scenario: data.scenario,
            mode: data.mode,
            userTranscript: data.userTranscript,
            aiReply: data.aiReply,
          } as SpeakingSessionRecord,
        };
      })
      .sort((a, b) => b.tsMs - a.tsMs)
      .map((item) => item.record);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function submitUserFeedback(
  uid: string,
  userName: string,
  category: FeedbackRecord['category'],
  message: string
): Promise<void> {
  const id = sanitizeId(`fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const path = `feedback/${id}`;
  try {
    await setDoc(doc(db, 'feedback', id), {
      uid,
      userName: userName.trim().slice(0, 120),
      category,
      message: message.trim().slice(0, 1200),
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettingsRecord | null> {
  const path = 'site_settings/global';
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'global'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      siteName: data.siteName || 'English BD',
      taglineBn: data.taglineBn || 'বাংলায় শিখুন, ইংরেজিতে কথা বলুন।',
      translationEnabled: Boolean(data.translationEnabled ?? true),
      aiTeacherEnabled: Boolean(data.aiTeacherEnabled ?? true),
      freeAccessMode: Boolean(data.freeAccessMode ?? true),
      premiumPreviewEnabled: Boolean(data.premiumPreviewEnabled ?? false),
    };
  } catch {
    return null;
  }
}

export async function saveSiteSettings(settings: SiteSettingsRecord): Promise<void> {
  const path = 'site_settings/global';
  try {
    await setDoc(doc(db, 'site_settings', 'global'), {
      siteName: settings.siteName.trim().slice(0, 80),
      taglineBn: settings.taglineBn.trim().slice(0, 180),
      translationEnabled: settings.translationEnabled,
      aiTeacherEnabled: settings.aiTeacherEnabled,
      freeAccessMode: settings.freeAccessMode,
      premiumPreviewEnabled: settings.premiumPreviewEnabled,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// Admin CMS generic helpers
export async function fetchCmsCollection(
  collectionName:
    | 'courses'
    | 'lessons'
    | 'vocabulary'
    | 'grammar_topics'
    | 'conversations'
    | 'quizzes',
  includeUnpublished: boolean
): Promise<CmsItemRecord[]> {
  try {
    const colRef = collection(db, collectionName);
    const q = includeUnpublished
      ? query(colRef, limit(100))
      : query(colRef, where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        titleBn: data.titleBn || data.word || d.id,
        titleEn: data.titleEn || data.word || '',
        subtitleBn: data.summaryBn || data.meaningBn || data.descriptionBn || '',
        category: data.category || data.quizType || '',
        levelNumber: data.levelNumber,
        accessTier: data.accessTier === 'premium' ? 'premium' : 'free',
        published: Boolean(data.published),
        payload: data,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionName);
  }
}

export async function upsertCmsDocument(
  collectionName:
    | 'courses'
    | 'lessons'
    | 'vocabulary'
    | 'grammar_topics'
    | 'conversations'
    | 'quizzes',
  docId: string,
  payload: Record<string, unknown>
): Promise<void> {
  const safeId = sanitizeId(docId);
  const path = `${collectionName}/${safeId}`;
  try {
    await setDoc(doc(db, collectionName, safeId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCmsDocument(
  collectionName:
    | 'courses'
    | 'lessons'
    | 'vocabulary'
    | 'grammar_topics'
    | 'conversations'
    | 'quizzes'
    | 'feedback',
  docId: string
): Promise<void> {
  const path = `${collectionName}/${docId}`;
  try {
    await deleteDoc(doc(db, collectionName, docId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchAdminUsers(): Promise<
  Array<{
    uid: string;
    displayName: string;
    email: string;
    currentLevel: number;
    streakDays: number;
    totalPoints: number;
    subscriptionTier: 'free' | 'premium';
  }>
> {
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        displayName: data.displayName || 'Learner',
        email: data.email || '',
        currentLevel: Number(data.currentLevel || 1),
        streakDays: Number(data.streakDays || 0),
        totalPoints: Number(data.totalPoints || 0),
        subscriptionTier: data.subscriptionTier === 'premium' ? 'premium' : 'free',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function fetchAllFeedback(): Promise<FeedbackRecord[]> {
  try {
    const q = query(collection(db, 'feedback'), limit(60));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const tsMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : 0;
        return {
          tsMs,
          record: {
            id: d.id,
            uid: data.uid,
            userName: data.userName,
            category: data.category,
            message: data.message,
            status: data.status,
          } as FeedbackRecord,
        };
      })
      .sort((a, b) => b.tsMs - a.tsMs)
      .map((item) => item.record);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'feedback');
  }
}

export async function updateFeedbackStatus(
  feedbackId: string,
  status: FeedbackRecord['status']
): Promise<void> {
  const path = `feedback/${feedbackId}`;
  try {
    await updateDoc(doc(db, 'feedback', feedbackId), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
