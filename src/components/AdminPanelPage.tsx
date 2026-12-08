import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  BookOpen,
  MessageSquare,
  Settings,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Save,
  BarChart3,
} from 'lucide-react';
import {
  CmsItemRecord,
  FeedbackRecord,
  SiteSettingsRecord,
  fetchAdminUsers,
  fetchAllFeedback,
  fetchCmsCollection,
  upsertCmsDocument,
  deleteCmsDocument,
  updateFeedbackStatus,
  saveSiteSettings,
} from '../services/firestoreService';

type CmsCollectionName =
  | 'courses'
  | 'lessons'
  | 'vocabulary'
  | 'grammar_topics'
  | 'conversations'
  | 'quizzes';

interface AdminPanelPageProps {
  isSignedIn: boolean;
  isAdmin: boolean;
  siteSettings: SiteSettingsRecord;
  onSiteSettingsUpdated: (next: SiteSettingsRecord) => void;
  onCmsChanged: () => void;
  onSignInGoogle: () => Promise<void>;
}

const CMS_TABS: { id: CmsCollectionName; labelBn: string }[] = [
  { id: 'lessons', labelBn: 'লেসন (Lessons)' },
  { id: 'vocabulary', labelBn: 'শব্দভাণ্ডার (Vocabulary)' },
  { id: 'grammar_topics', labelBn: 'গ্রামার (Grammar)' },
  { id: 'conversations', labelBn: 'কথোপকথন (Conversations)' },
  { id: 'quizzes', labelBn: 'কুইজ (Quizzes)' },
  { id: 'courses', labelBn: 'কোর্স (Courses)' },
];

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({
  isSignedIn,
  isAdmin,
  siteSettings,
  onSiteSettingsUpdated,
  onCmsChanged,
  onSignInGoogle,
}) => {
  const [activeSection, setActiveSection] = useState<
    'analytics' | 'cms' | 'users' | 'feedback' | 'settings'
  >('analytics');
  const [cmsCollection, setCmsCollection] = useState<CmsCollectionName>('lessons');
  const [cmsItems, setCmsItems] = useState<CmsItemRecord[]>([]);
  const [usersList, setUsersList] = useState<
    Array<{
      uid: string;
      displayName: string;
      email: string;
      currentLevel: number;
      streakDays: number;
      totalPoints: number;
      subscriptionTier: 'free' | 'premium';
    }>
  >([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Add/Edit CMS Form State
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [subtitleBn, setSubtitleBn] = useState('');
  const [category, setCategory] = useState('Daily Use Words');
  const [levelNumber, setLevelNumber] = useState(1);
  const [pronunciationBn, setPronunciationBn] = useState('');
  const [exampleEn, setExampleEn] = useState('');
  const [published, setPublished] = useState(true);
  const [submittingCms, setSubmittingCms] = useState(false);

  // Site settings local form
  const [settingsForm, setSettingsForm] = useState<SiteSettingsRecord>(siteSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setAdminError(null);
    try {
      const [cms, users, fb] = await Promise.all([
        fetchCmsCollection(cmsCollection, true),
        fetchAdminUsers(),
        fetchAllFeedback(),
      ]);
      setCmsItems(cms);
      setUsersList(users);
      setFeedbackList(fb);
    } catch (err) {
      console.error('Admin load error:', err);
      setAdminError('অ্যাডমিন ডেটা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, cmsCollection]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (!isSignedIn || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 bangla-text">
            অ্যাডমিন প্যানেল সংরক্ষিত এলাকা
          </h1>
          <p className="text-sm text-slate-600 bangla-text">
            এই অংশটি শুধুমাত্র অনুমোদিত English BD অ্যাডমিনের জন্য। অনুগ্রহ করে অনুমোদিত Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।
          </p>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-pointer bangla-text"
            >
              অ্যাডমিন Google লগইন
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleAddCmsItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBn.trim() || submittingCms) return;
    setSubmittingCms(true);
    try {
      const id = `${cmsCollection}-${Date.now()}`;
      let payload: Record<string, unknown> = {
        id,
        titleBn: titleBn.trim(),
        titleEn: titleEn.trim() || titleBn.trim(),
        summaryBn: subtitleBn.trim() || titleBn.trim(),
        category: category.trim(),
        levelNumber,
        accessTier: 'free',
        published,
      };

      if (cmsCollection === 'vocabulary') {
        payload = {
          id,
          word: titleEn.trim() || titleBn.trim(),
          meaningBn: titleBn.trim(),
          pronunciationBn: pronunciationBn.trim() || 'বাংলা উচ্চারণ',
          ipa: '/.../',
          partOfSpeech: 'Word',
          category: category || 'Daily Use Words',
          exampleEn: exampleEn.trim() || `${titleEn.trim() || 'This'} is useful.`,
          exampleBn: subtitleBn.trim() || titleBn.trim(),
          synonyms: [],
          relatedWords: [],
          published,
        };
      } else if (cmsCollection === 'lessons') {
        payload = {
          id,
          levelNumber,
          orderIndex: 100,
          titleBn: titleBn.trim(),
          titleEn: titleEn.trim() || 'Custom Lesson',
          summaryBn: subtitleBn.trim() || titleBn.trim(),
          englishContent: exampleEn.trim() || titleEn.trim(),
          banglaPronunciation: pronunciationBn.trim() || 'বাংলা উচ্চারণ',
          banglaMeaning: subtitleBn.trim() || titleBn.trim(),
          explanationBn: subtitleBn.trim() || titleBn.trim(),
          examples: [
            {
              english: exampleEn.trim() || titleEn.trim() || 'Hello!',
              pronunciationBn: pronunciationBn.trim() || 'হ্যালো',
              bangla: subtitleBn.trim() || titleBn.trim(),
            },
          ],
          practicePromptBn: 'উদাহরণ বাক্যটি ৩ বার জোরে পড়ুন।',
          quiz: [],
          accessTier: 'free',
          published,
        };
      } else if (cmsCollection === 'grammar_topics') {
        payload = {
          id,
          order: 50,
          titleBn: titleBn.trim(),
          titleEn: titleEn.trim() || titleBn.trim(),
          summaryBn: subtitleBn.trim() || titleBn.trim(),
          explanationBn: subtitleBn.trim() || titleBn.trim(),
          rules: [{ titleBn: 'মূল সূত্র', formula: exampleEn.trim() || 'Subject + Verb', noteBn: subtitleBn.trim() }],
          examples: [
            {
              english: exampleEn.trim() || 'I learn English daily.',
              pronunciationBn: pronunciationBn.trim() || 'আই লার্ন ইংলিশ ডেইলি।',
              bangla: subtitleBn.trim() || titleBn.trim(),
            },
          ],
          practicePromptBn: 'নিজে ২টি উদাহরণ লিখুন।',
          quiz: [],
          published,
        };
      } else if (cmsCollection === 'conversations') {
        const sampleEn = exampleEn.trim() || 'Hello! How can I help you today?';
        const sampleBn = subtitleBn.trim() || titleBn.trim();
        payload = {
          id,
          category: category.trim() || 'Daily Conversation',
          titleBn: titleBn.trim(),
          contextBn: sampleBn,
          isAbroad: category.toLowerCase().includes('abroad') || category.toLowerCase().includes('cyprus'),
          dialogue: [
            {
              speaker: 'Partner',
              speakerBn: 'অন্য ব্যক্তি',
              english: sampleEn,
              pronunciationBn: pronunciationBn.trim() || 'হ্যালো! হাউ ক্যান আই হেল্প ইউ টুডে?',
              bangla: sampleBn,
            },
            {
              speaker: 'You',
              speakerBn: 'আপনি',
              english: titleEn.trim() || 'Thank you very much!',
              pronunciationBn: 'থ্যাংক ইউ ভেরি মাচ!',
              bangla: 'আপনাকে অনেক ধন্যবাদ!',
            },
          ],
          keyPhrases: [
            {
              english: sampleEn,
              pronunciationBn: pronunciationBn.trim() || 'হ্যালো! হাউ ক্যান আই হেল্প ইউ টুডে?',
              bangla: sampleBn,
            },
          ],
          tipBn: 'ধীরে ও স্পষ্টভাবে উচ্চারণ করে রোল-প্লে অনুশীলন করুন।',
          published,
        };
      } else if (cmsCollection === 'quizzes') {
        payload = {
          id,
          quizType: 'daily',
          questionBn: titleBn.trim(),
          options: [
            exampleEn.trim() || 'Correct Answer',
            'Option B',
            'Option C',
            'Option D',
          ],
          correctIndex: 0,
          explanationBn: subtitleBn.trim() || 'সঠিক উত্তরটি নিয়ম অনুযায়ী নির্বাচিত।',
          published,
        };
      }

      setAdminError(null);
      await upsertCmsDocument(cmsCollection, id, payload);
      setTitleBn('');
      setTitleEn('');
      setSubtitleBn('');
      setPronunciationBn('');
      setExampleEn('');
      await loadAdminData();
      onCmsChanged();
    } catch {
      setAdminError('কনটেন্ট সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmittingCms(false);
    }
  };

  const handleTogglePublish = async (item: CmsItemRecord) => {
    setAdminError(null);
    try {
      const nextPayload = {
        ...(item.payload || {}),
        published: !item.published,
      };
      await upsertCmsDocument(cmsCollection, item.id, nextPayload);
      await loadAdminData();
      onCmsChanged();
    } catch {
      setAdminError('পাবলিশ স্ট্যাটাস পরিবর্তন করা যায়নি।');
    }
  };

  const handleDeleteCms = async (id: string) => {
    setAdminError(null);
    try {
      await deleteCmsDocument(cmsCollection, id);
      await loadAdminData();
      onCmsChanged();
    } catch {
      setAdminError('কনটেন্ট মুছে ফেলা যায়নি।');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setAdminError(null);
    try {
      await saveSiteSettings(settingsForm);
      onSiteSettingsUpdated(settingsForm);
    } catch {
      setAdminError('সেটিংস সেভ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-blue-100 p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> English BD Admin Panel
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 bangla-text">
            কনটেন্ট, ব্যবহারকারী ও প্ল্যাটফর্ম নিয়ন্ত্রণ প্যানেল
          </h1>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'analytics', labelBn: 'অ্যানালিটিক্স', icon: BarChart3 },
            { id: 'cms', labelBn: 'কনটেন্ট CMS', icon: BookOpen },
            { id: 'users', labelBn: 'শিক্ষার্থী', icon: Users },
            { id: 'feedback', labelBn: 'মতামত', icon: MessageSquare },
            { id: 'settings', labelBn: 'সেটিংস', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id as any)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer bangla-text ${
                  activeSection === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-blue-50'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.labelBn}
              </button>
            );
          })}
        </div>
      </div>

      {loading && (
        <div className="text-xs text-blue-600 font-bold inline-flex items-center gap-2 bangla-text">
          <Loader2 className="w-4 h-4 animate-spin" /> ডেটা লোড হচ্ছে...
        </div>
      )}

      {adminError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 bangla-text">
          {adminError}
        </div>
      )}

      {activeSection === 'analytics' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold text-slate-500 bangla-text">নিবন্ধিত শিক্ষার্থী</p>
            <p className="text-3xl font-extrabold text-slate-900 font-mono-tabular mt-1">
              {usersList.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold text-slate-500 bangla-text">
              বর্তমান CMS আইটেম ({cmsCollection})
            </p>
            <p className="text-3xl font-extrabold text-blue-700 font-mono-tabular mt-1">
              {cmsItems.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold text-slate-500 bangla-text">মোট মতামত (Feedback)</p>
            <p className="text-3xl font-extrabold text-slate-900 font-mono-tabular mt-1">
              {feedbackList.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold text-slate-500 bangla-text">প্ল্যাটফর্ম অ্যাক্সেস</p>
            <p className="text-xl font-extrabold text-emerald-700 mt-2 bangla-text">
              {siteSettings.freeAccessMode ? 'সবার জন্য ফ্রি' : 'সীমিত'}
            </p>
          </div>
        </div>
      )}

      {activeSection === 'cms' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CMS_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCmsCollection(t.id)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer bangla-text ${
                  cmsCollection === t.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {t.labelBn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Add New Item Form */}
            <form
              onSubmit={handleAddCmsItem}
              className="bg-white rounded-2xl border border-blue-100 p-5 space-y-3 h-fit"
            >
              <h2 className="text-base font-extrabold text-slate-900 inline-flex items-center gap-1.5 bangla-text">
                <Plus className="w-4 h-4 text-blue-600" /> নতুন কনটেন্ট যোগ করুন
              </h2>
              <input
                type="text"
                required
                value={titleBn}
                onChange={(e) => setTitleBn(e.target.value)}
                placeholder="বাংলা শিরোনাম / অর্থ / প্রশ্ন *"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm bangla-text"
              />
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="English Title / Word"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={pronunciationBn}
                onChange={(e) => setPronunciationBn(e.target.value)}
                placeholder="বাংলা উচ্চারণ (যেমন: হ্যালো)"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm bangla-text"
              />
              <input
                type="text"
                value={exampleEn}
                onChange={(e) => setExampleEn(e.target.value)}
                placeholder="English Example / Correct Answer"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={2}
                value={subtitleBn}
                onChange={(e) => setSubtitleBn(e.target.value)}
                placeholder="বাংলা ব্যাখ্যা / বর্ণনা"
                className="w-full p-3 rounded-xl border border-slate-200 text-sm bangla-text"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Category"
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                />
                <select
                  value={levelNumber}
                  onChange={(e) => setLevelNumber(Number(e.target.value))}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      Level {n}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 bangla-text">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                সাথে সাথে পাবলিশ করুন (Published)
              </label>
              <button
                type="submit"
                disabled={submittingCms}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer bangla-text"
              >
                {submittingCms ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ ও যুক্ত করুন'}
              </button>
            </form>

            {/* Existing CMS List */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-base font-extrabold text-slate-900 bangla-text">
                সংরক্ষিত {cmsCollection} তালিকা ({cmsItems.length})
              </h2>
              {cmsItems.length === 0 ? (
                <p className="text-sm text-slate-500 bangla-text py-4">
                  এই ক্যাটাগরিতে এখনো কোনো কাস্টম CMS কনটেন্ট যোগ করা হয়নি।
                </p>
              ) : (
                <div className="space-y-2.5">
                  {cmsItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900 bangla-text">
                          {item.titleBn}{' '}
                          {item.titleEn && (
                            <span className="text-blue-700">({item.titleEn})</span>
                          )}
                        </p>
                        <p className="text-xs text-slate-600 bangla-text">
                          {item.subtitleBn || item.category} ·{' '}
                          <span className={item.published ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                            {item.published ? 'Published' : 'Draft'}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(item)}
                          title="Publish/Unpublish"
                          className="min-h-[36px] px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          {item.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {item.published ? 'Hide' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCms(item.id)}
                          className="min-h-[36px] w-9 rounded-lg bg-white border border-slate-200 text-rose-600 flex items-center justify-center cursor-pointer"
                          aria-label="Delete item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSection === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4 bangla-text">
            শিক্ষার্থী তালিকা ({usersList.length})
          </h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2 pr-4">নাম</th>
                <th className="py-2 pr-4">ইমেইল</th>
                <th className="py-2 pr-4">লেভেল</th>
                <th className="py-2 pr-4">স্ট্রিক</th>
                <th className="py-2">পয়েন্ট</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map((u) => (
                <tr key={u.uid} className="border-b border-slate-100">
                  <td className="py-2.5 pr-4 font-bold text-slate-900">{u.displayName}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{u.email}</td>
                  <td className="py-2.5 pr-4 font-mono-tabular">Level {u.currentLevel}</td>
                  <td className="py-2.5 pr-4 font-mono-tabular">{u.streakDays}</td>
                  <td className="py-2.5 font-mono-tabular font-bold text-blue-700">
                    {u.totalPoints}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeSection === 'feedback' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 bangla-text">
            শিক্ষার্থীদের মতামত ও পরামর্শ ({feedbackList.length})
          </h2>
          {feedbackList.length === 0 ? (
            <p className="text-sm text-slate-500 bangla-text">এখনো কোনো মতামত আসেনি।</p>
          ) : (
            <div className="space-y-3">
              {feedbackList.map((fb) => (
                <div
                  key={fb.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-blue-600">
                      {fb.userName} · {fb.category}
                    </p>
                    <p className="text-sm text-slate-800 mt-1 bangla-text">{fb.message}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={fb.status}
                      onChange={async (e) => {
                        setAdminError(null);
                        try {
                          await updateFeedbackStatus(
                            fb.id,
                            e.target.value as FeedbackRecord['status']
                          );
                          await loadAdminData();
                        } catch {
                          setAdminError('মতামত স্ট্যাটাস আপডেট করা যায়নি।');
                        }
                      }}
                      className="min-h-[38px] px-3 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                    >
                      <option value="open">Open</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        setAdminError(null);
                        try {
                          await deleteCmsDocument('feedback', fb.id);
                          await loadAdminData();
                        } catch {
                          setAdminError('মতামত মুছে ফেলা যায়নি।');
                        }
                      }}
                      className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-rose-600 flex items-center justify-center cursor-pointer"
                      aria-label="Delete feedback"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-2xl border border-slate-200 p-6 max-w-2xl space-y-4"
        >
          <h2 className="text-lg font-extrabold text-slate-900 bangla-text">
            প্ল্যাটফর্ম, AI ও ফ্রি অ্যাক্সেস সেটিংস
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Brand Name</label>
            <input
              type="text"
              value={settingsForm.siteName}
              onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1 bangla-text">
              ট্যাগলাইন (বাংলা)
            </label>
            <input
              type="text"
              value={settingsForm.taglineBn}
              onChange={(e) => setSettingsForm({ ...settingsForm, taglineBn: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm bangla-text"
            />
          </div>
          <div className="space-y-2.5 pt-2">
            {[
              { key: 'translationEnabled', labelBn: 'AI অনুবাদক (Translator) চালু রাখুন' },
              { key: 'aiTeacherEnabled', labelBn: 'AI ইংরেজি শিক্ষক চালু রাখুন' },
              { key: 'freeAccessMode', labelBn: 'সকল মৌলিক কোর্স সবার জন্য ফ্রি রাখুন' },
              { key: 'premiumPreviewEnabled', labelBn: 'ভবিষ্যৎ প্রিমিয়াম প্রিভিউ ব্যাজ দেখান' },
            ].map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-center gap-2.5 text-sm font-semibold text-slate-800 bangla-text cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean((settingsForm as any)[toggle.key])}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, [toggle.key]: e.target.checked })
                  }
                />
                {toggle.labelBn}
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span className="bangla-text">
              {savingSettings ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সেভ করুন'}
            </span>
          </button>
        </form>
      )}
    </div>
  );
};
