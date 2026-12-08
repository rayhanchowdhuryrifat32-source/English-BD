import React from 'react';
import { X, Bookmark, Trash2, Mic, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserSavedItem } from '../types';
import { AudioPlayerButton } from './AudioPlayerButton';

interface SavedNotebookModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedItems: UserSavedItem[];
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onPracticeSentenceWithMic: (sentence: string) => void;
  onOpenPronunciationTrainer?: (itemId?: string) => void;
}

export const SavedNotebookModal: React.FC<SavedNotebookModalProps> = ({
  isOpen,
  onClose,
  savedItems,
  onRemoveItem,
  onClearAll,
  onPracticeSentenceWithMic,
  onOpenPronunciationTrainer,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-6 py-4 bg-gradient-to-r from-indigo-700 via-blue-700 to-teal-600 text-white shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <Bookmark className="w-5 h-5 text-teal-200 shrink-0" />
                <h3 className="text-base font-bold text-white truncate">
                  আমার সেভ করা ভোকাবুলারি ও বাক্য (My Notebook)
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onOpenPronunciationTrainer && savedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPronunciationTrainer(savedItems[0]?.id);
                    }}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-white/15 hover:bg-white/25 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Activity className="w-3.5 h-3.5 text-teal-200" />
                    <span>উচ্চারণ ট্রেইনার</span>
                  </button>
                )}

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-indigo-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Content list */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FCFBF7]/40">
              {savedItems.length === 0 ? (
                <div className="text-center py-12 text-slate-400 space-y-2">
                  <Bookmark className="w-10 h-10 mx-auto text-slate-300" />
                  <p className="text-sm font-semibold text-slate-600">
                    আপনার নোটবুকে এখনো কোনো বাক্য সেভ করা হয়নি।
                  </p>
                  <p className="text-xs text-slate-400 bangla-text">
                    কোর্স রোডম্যাপ, বুকশেলফ বা ট্রান্সলেটরের বুকমার্ক বাটনে চাপ দিয়ে প্রয়োজনীয় বাক্যগুলো এখানে জমিয়ে রাখুন।
                  </p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {savedItems.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 24, scale: 0.96 }}
                      transition={{ duration: 0.22 }}
                      className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 transition-colors space-y-2 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-base font-bold text-slate-900 leading-snug">
                            "{item.english}"
                          </p>
                          <p className="text-xs sm:text-sm font-semibold text-slate-700 bangla-text">
                            {item.bangla}
                          </p>
                          <p className="text-xs text-emerald-800 bangla-text font-medium">
                            উচ্চারণ: "{item.phoneticBangla}"
                          </p>
                        </div>

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => onRemoveItem(item.id)}
                          title="Delete item"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <AudioPlayerButton
                            text={item.english}
                            showSpeedToggle={true}
                            size="sm"
                          />

                          {onOpenPronunciationTrainer && (
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => {
                                onClose();
                                onOpenPronunciationTrainer(item.id);
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Activity className="w-3 h-3" />
                              <span>ওয়েভফর্ম ট্রেইনার</span>
                            </motion.button>
                          )}

                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                              onPracticeSentenceWithMic(item.english);
                              onClose();
                            }}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Mic className="w-3 h-3" />
                            <span>মাইকে প্র্যাকটিস</span>
                          </motion.button>
                        </div>

                        <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                          {item.savedAt}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {savedItems.length > 0 && (
              <div className="px-6 py-3.5 bg-[#FAF9F5] border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 shrink-0">
                <span className="tabular-nums">মোট {savedItems.length} টি বাক্য সংরক্ষিত</span>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                >
                  সব মুছে ফেলুন
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
