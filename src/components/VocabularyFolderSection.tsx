import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Folder,
  FolderOpen,
  FolderPlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  Volume2,
  Check,
  X,
} from 'lucide-react';
import { AppRoute } from '../types';
import {
  BookmarkRecord,
  VocabFolderColor,
  VocabFolderRecord,
} from '../services/firestoreService';
import { playEnglishAudio } from '../utils/speech';

interface VocabularyFolderSectionProps {
  bookmarks: BookmarkRecord[];
  vocabFolders: VocabFolderRecord[];
  onCreateFolder: (name: string, color: VocabFolderColor) => Promise<VocabFolderRecord | null>;
  onUpdateFolder: (folderId: string, name: string, color: VocabFolderColor) => Promise<void>;
  onDeleteFolder: (folderId: string) => Promise<void>;
  onAssignBookmarkFolder: (bookmarkId: string, folderId: string) => Promise<void>;
  onRemoveBookmark: (bookmarkId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

const FOLDER_COLORS: Array<{
  value: VocabFolderColor;
  labelBn: string;
  dotClass: string;
  activeTabClass: string;
  iconClass: string;
}> = [
  {
    value: 'blue',
    labelBn: 'নীল',
    dotClass: 'bg-blue-600',
    activeTabClass: 'bg-blue-600 text-white border-blue-600',
    iconClass: 'text-blue-600',
  },
  {
    value: 'sky',
    labelBn: 'আকাশি',
    dotClass: 'bg-sky-600',
    activeTabClass: 'bg-sky-600 text-white border-sky-600',
    iconClass: 'text-sky-600',
  },
  {
    value: 'emerald',
    labelBn: 'সবুজ',
    dotClass: 'bg-emerald-600',
    activeTabClass: 'bg-emerald-600 text-white border-emerald-600',
    iconClass: 'text-emerald-600',
  },
  {
    value: 'amber',
    labelBn: 'সোনালি',
    dotClass: 'bg-amber-600',
    activeTabClass: 'bg-amber-600 text-white border-amber-600',
    iconClass: 'text-amber-600',
  },
  {
    value: 'indigo',
    labelBn: 'বেগুনি-নীল',
    dotClass: 'bg-indigo-600',
    activeTabClass: 'bg-indigo-600 text-white border-indigo-600',
    iconClass: 'text-indigo-600',
  },
];

const STARTER_FOLDERS: Array<{ name: string; color: VocabFolderColor }> = [
  { name: 'IELTS', color: 'indigo' },
  { name: 'Daily Use', color: 'blue' },
  { name: 'Grammar Terms', color: 'emerald' },
  { name: 'Office & Job', color: 'sky' },
];

const ITEM_TYPE_LABEL_BN: Record<BookmarkRecord['itemType'], string> = {
  word: 'শব্দ',
  sentence: 'বাক্য',
  lesson: 'লেসন',
  grammar: 'গ্রামার',
};

export const VocabularyFolderSection: React.FC<VocabularyFolderSectionProps> = ({
  bookmarks,
  vocabFolders,
  onCreateFolder,
  onUpdateFolder,
  onDeleteFolder,
  onAssignBookmarkFolder,
  onRemoveBookmark,
  onNavigate,
}) => {
  const [selectedView, setSelectedView] = useState<'all' | 'uncategorized' | string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState<VocabFolderColor>('blue');
  const [creatingFolder, setCreatingFolder] = useState(false);

  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editFolderName, setEditFolderName] = useState('');
  const [editFolderColor, setEditFolderColor] = useState<VocabFolderColor>('blue');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showAddWordsDrawer, setShowAddWordsDrawer] = useState(false);

  const validFolderIds = useMemo(
    () => new Set(vocabFolders.map((f) => f.id)),
    [vocabFolders]
  );

  const activeFolder = useMemo(
    () => vocabFolders.find((f) => f.id === selectedView) || null,
    [vocabFolders, selectedView]
  );

  // Reset to 'all' if active folder was deleted
  const effectiveView =
    selectedView === 'all' || selectedView === 'uncategorized' || activeFolder
      ? selectedView
      : 'all';

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    let uncategorized = 0;
    for (const bm of bookmarks) {
      if (bm.folderId && validFolderIds.has(bm.folderId)) {
        counts[bm.folderId] = (counts[bm.folderId] || 0) + 1;
      } else {
        uncategorized += 1;
      }
    }
    return { counts, uncategorized };
  }, [bookmarks, validFolderIds]);

  const filteredBookmarks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookmarks.filter((bm) => {
      const bmFolder = bm.folderId && validFolderIds.has(bm.folderId) ? bm.folderId : '';
      if (effectiveView === 'uncategorized' && bmFolder !== '') return false;
      if (
        effectiveView !== 'all' &&
        effectiveView !== 'uncategorized' &&
        bmFolder !== effectiveView
      ) {
        return false;
      }
      if (!q) return true;
      return (
        bm.titleEn.toLowerCase().includes(q) ||
        bm.meaningBn.toLowerCase().includes(q) ||
        (bm.pronunciationBn || '').toLowerCase().includes(q)
      );
    });
  }, [bookmarks, effectiveView, searchQuery, validFolderIds]);

  const bookmarksAvailableForActiveFolder = useMemo(() => {
    if (!activeFolder) return [];
    return bookmarks.filter((bm) => bm.folderId !== activeFolder.id);
  }, [bookmarks, activeFolder]);

  const missingStarterFolders = useMemo(
    () =>
      STARTER_FOLDERS.filter(
        (starter) =>
          !vocabFolders.some((f) => f.name.toLowerCase() === starter.name.toLowerCase())
      ),
    [vocabFolders]
  );

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim() || creatingFolder) return;
    setCreatingFolder(true);
    try {
      const created = await onCreateFolder(newFolderName.trim(), newFolderColor);
      if (created) {
        setNewFolderName('');
        setSelectedView(created.id);
        setShowAddWordsDrawer(false);
      }
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleQuickStarterCreate = async (starter: {
    name: string;
    color: VocabFolderColor;
  }) => {
    if (creatingFolder) return;
    setCreatingFolder(true);
    try {
      const created = await onCreateFolder(starter.name, starter.color);
      if (created) {
        setSelectedView(created.id);
        setShowAddWordsDrawer(false);
      }
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleStartEdit = (folder: VocabFolderRecord) => {
    setEditingFolderId(folder.id);
    setEditFolderName(folder.name);
    setEditFolderColor(folder.color);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFolderId || !editFolderName.trim()) return;
    await onUpdateFolder(editingFolderId, editFolderName.trim(), editFolderColor);
    setEditingFolderId(null);
  };

  const handleConfirmDelete = async (folderId: string) => {
    await onDeleteFolder(folderId);
    setConfirmDeleteId(null);
    if (selectedView === folderId) {
      setSelectedView('all');
    }
  };

  const getColorStyle = (color: VocabFolderColor) =>
    FOLDER_COLORS.find((c) => c.value === color) || FOLDER_COLORS[0];

  return (
    <section
      aria-labelledby="vocab-folders-heading"
      className="bg-white rounded-2xl border border-blue-100 p-6 space-y-5 shadow-sm"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2
            id="vocab-folders-heading"
            className="text-lg font-extrabold text-slate-900 inline-flex items-center gap-2 bangla-text"
          >
            <FolderOpen className="w-5 h-5 text-blue-600" />
            ভোকাবুলারি ফোল্ডার ও সংরক্ষিত শব্দ
          </h2>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-2 bangla-text">
            <span>
              মোট বুকমার্ক:{' '}
              <strong className="font-mono-tabular text-slate-800">{bookmarks.length}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              কাস্টম ফোল্ডার:{' '}
              <strong className="font-mono-tabular text-slate-800">{vocabFolders.length}</strong>
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/vocabulary')}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer bangla-text transition"
        >
          + নতুন শব্দ খুঁজুন
        </button>
      </div>

      {/* Create New Folder Form */}
      <form
        onSubmit={handleCreateSubmit}
        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
      >
        <div className="flex flex-col md:flex-row md:items-center gap-2.5">
          <div className="relative flex-1">
            <FolderPlus className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              maxLength={60}
              placeholder="নতুন ফোল্ডারের নাম লিখুন (যেমন: IELTS, Daily Use, Grammar Terms)"
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none bangla-text"
            />
          </div>

          <div className="flex items-center justify-between md:justify-start gap-3">
            <div
              className="flex items-center gap-1.5"
              role="radiogroup"
              aria-label="ফোল্ডারের রঙ নির্বাচন"
            >
              {FOLDER_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setNewFolderColor(c.value)}
                  title={c.labelBn}
                  aria-label={`${c.labelBn} রঙ`}
                  aria-checked={newFolderColor === c.value}
                  role="radio"
                  className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition ${
                    newFolderColor === c.value
                      ? 'ring-2 ring-offset-2 ring-blue-600'
                      : 'opacity-75 hover:opacity-100'
                  } ${c.dotClass}`}
                >
                  {newFolderColor === c.value && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={!newFolderName.trim() || creatingFolder}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer bangla-text transition"
            >
              <Plus className="w-4 h-4" />
              {creatingFolder ? 'তৈরি হচ্ছে...' : 'ফোল্ডার তৈরি'}
            </button>
          </div>
        </div>

        {/* One-click quick starter categories */}
        {missingStarterFolders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-semibold text-slate-500 bangla-text">
              দ্রুত তৈরি করুন:
            </span>
            {missingStarterFolders.map((starter) => (
              <button
                key={starter.name}
                type="button"
                disabled={creatingFolder}
                onClick={() => handleQuickStarterCreate(starter)}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition"
              >
                <Plus className="w-3.5 h-3.5 text-blue-600" />
                {starter.name}
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Folder Tabs Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedView('all');
            setShowAddWordsDrawer(false);
            setEditingFolderId(null);
            setConfirmDeleteId(null);
          }}
          className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition bangla-text ${
            effectiveView === 'all'
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          সব বুকমার্ক
          <span className="font-mono-tabular opacity-90">({bookmarks.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedView('uncategorized');
            setShowAddWordsDrawer(false);
            setEditingFolderId(null);
            setConfirmDeleteId(null);
          }}
          className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition bangla-text ${
            effectiveView === 'uncategorized'
              ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
          }`}
        >
          ফোল্ডারবিহীন
          <span className="font-mono-tabular opacity-90">({folderCounts.uncategorized})</span>
        </button>

        {vocabFolders.map((folder) => {
          const isSelected = effectiveView === folder.id;
          const colorStyle = getColorStyle(folder.color);
          const count = folderCounts.counts[folder.id] || 0;
          return (
            <button
              key={folder.id}
              type="button"
              onClick={() => {
                setSelectedView(folder.id);
                setShowAddWordsDrawer(false);
                setEditingFolderId(null);
                setConfirmDeleteId(null);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition ${
                isSelected
                  ? `${colorStyle.activeTabClass} shadow-sm`
                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
              }`}
            >
              <Folder className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : colorStyle.iconClass}`} />
              <span className="max-w-[140px] truncate">{folder.name}</span>
              <span className="font-mono-tabular opacity-90">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Active Custom Folder Toolbar (Rename / Delete / Quick-Add Words) */}
      {activeFolder && (
        <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 space-y-3">
          {editingFolderId === activeFolder.id ? (
            <form onSubmit={handleSaveEdit} className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <input
                type="text"
                value={editFolderName}
                onChange={(e) => setEditFolderName(e.target.value)}
                maxLength={60}
                className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-blue-200 bg-white text-sm font-semibold"
                aria-label="ফোল্ডারের নতুন নাম"
              />
              <div className="flex items-center gap-1.5">
                {FOLDER_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setEditFolderColor(c.value)}
                    aria-label={`${c.labelBn} রঙ`}
                    className={`w-6 h-6 rounded-md cursor-pointer ${c.dotClass} ${
                      editFolderColor === c.value ? 'ring-2 ring-offset-1 ring-blue-700' : 'opacity-70'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer bangla-text"
                >
                  সংরক্ষণ
                </button>
                <button
                  type="button"
                  onClick={() => setEditingFolderId(null)}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer bangla-text"
                >
                  বাতিল
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FolderOpen className={`w-4 h-4 ${getColorStyle(activeFolder.color).iconClass}`} />
                <span className="text-sm font-extrabold text-slate-900">{activeFolder.name}</span>
                <span className="text-xs text-slate-500 bangla-text">
                  · <span className="font-mono-tabular">{folderCounts.counts[activeFolder.id] || 0}</span>টি আইটেম
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {bookmarksAvailableForActiveFolder.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAddWordsDrawer((v) => !v)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-blue-200 hover:border-blue-400 text-blue-700 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bangla-text"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {showAddWordsDrawer ? 'বন্ধ করুন' : 'শব্দ যোগ করুন'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleStartEdit(activeFolder)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-slate-700 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bangla-text"
                >
                  <Pencil className="w-3.5 h-3.5" /> নাম বদলান
                </button>
                {confirmDeleteId === activeFolder.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleConfirmDelete(activeFolder.id)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer bangla-text"
                    >
                      নিশ্চিত মুছুন
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                      aria-label="বাতিল"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeFolder.id)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-rose-300 text-rose-600 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bangla-text"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> মুছুন
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Quick-Assign Drawer inside active folder */}
          {showAddWordsDrawer && bookmarksAvailableForActiveFolder.length > 0 && (
            <div className="pt-3 border-t border-blue-100 space-y-2">
              <p className="text-xs font-bold text-slate-700 bangla-text">
                অন্যান্য সংরক্ষিত শব্দ থেকে “{activeFolder.name}” ফোল্ডারে যোগ করুন:
              </p>
              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {bookmarksAvailableForActiveFolder.map((bm) => (
                  <div
                    key={bm.id}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-white border border-slate-200"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{bm.titleEn}</p>
                      <p className="text-[11px] text-slate-500 truncate bangla-text">
                        {bm.meaningBn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAssignBookmarkFolder(bm.id, activeFolder.id)}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer bangla-text"
                    >
                      + যোগ করুন
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search within Bookmarks */}
      {bookmarks.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="সংরক্ষিত শব্দ বা অর্থ দিয়ে খুঁজুন..."
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none bangla-text"
          />
        </div>
      )}

      {/* Bookmarks List */}
      {bookmarks.length === 0 ? (
        <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700 bangla-text">
            এখনো কোনো শব্দ বা বাক্য বুকমার্ক করা হয়নি।
          </p>
          <p className="text-xs text-slate-500 bangla-text">
            ভোকাবুলারি মাস্টার, অনুবাদক বা লেসন থেকে বুকমার্ক করলেই সেগুলো এখানে ফোল্ডারে সাজাতে পারবেন।
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/vocabulary')}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer bangla-text"
          >
            ভোকাবুলারি থেকে শব্দ বুকমার্ক করুন →
          </button>
        </div>
      ) : filteredBookmarks.length === 0 ? (
        <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
          <p className="text-sm text-slate-600 font-semibold bangla-text">
            {activeFolder
              ? `“${activeFolder.name}” ফোল্ডারে এখনো কোনো শব্দ রাখা হয়নি।`
              : 'এই ফিল্টারে কোনো বুকমার্ক পাওয়া যায়নি।'}
          </p>
          {activeFolder && bookmarksAvailableForActiveFolder.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAddWordsDrawer(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer bangla-text"
            >
              + সংরক্ষিত শব্দ থেকে যোগ করুন
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
          {filteredBookmarks.map((bm) => {
            const assignedFolder = vocabFolders.find((f) => f.id === bm.folderId);
            return (
              <div
                key={bm.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700 bangla-text">
                      {ITEM_TYPE_LABEL_BN[bm.itemType] || 'শব্দ'}
                    </span>
                    {assignedFolder && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          <Folder className={`w-3 h-3 ${getColorStyle(assignedFolder.color).iconClass}`} />
                          {assignedFolder.name}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm font-extrabold text-slate-900 break-words">{bm.titleEn}</p>
                  {bm.pronunciationBn && (
                    <p className="text-xs text-blue-700 bangla-text">
                      উচ্চারণ: {bm.pronunciationBn}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 bangla-text">অর্থ: {bm.meaningBn}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={bm.folderId && validFolderIds.has(bm.folderId) ? bm.folderId : ''}
                    onChange={(e) => onAssignBookmarkFolder(bm.id, e.target.value)}
                    aria-label={`${bm.titleEn} এর ফোল্ডার নির্বাচন`}
                    className="min-h-[38px] max-w-[165px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer bangla-text"
                  >
                    <option value="">ফোল্ডার নেই</option>
                    {vocabFolders.map((folder) => (
                      <option key={folder.id} value={folder.id}>
                        {folder.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => playEnglishAudio(bm.titleEn, { rate: 0.85 })}
                    className="w-9 h-9 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-blue-600 flex items-center justify-center cursor-pointer shrink-0"
                    aria-label={`Listen to ${bm.titleEn}`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(bm.id)}
                    className="w-9 h-9 rounded-lg bg-white border border-slate-200 hover:border-rose-300 text-rose-600 flex items-center justify-center cursor-pointer shrink-0"
                    aria-label={`Remove ${bm.titleEn}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
