import React, { useState } from 'react';
import { X, BookOpen, Volume2, Bookmark, Mic, ChevronRight, ChevronLeft, Type, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Book, BookChapter, SentenceItem } from '../types';
import { playEnglishAudio, stopEnglishAudio, SpeechRate } from '../utils/speech';

interface SmartReaderModalProps {
  book: Book | null;
  onClose: () => void;
  onSaveSentence: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
  onPracticeSentenceWithMic: (sentence: string) => void;
}

interface SmartReaderDialogProps {
  book: Book;
  onClose: () => void;
  onSaveSentence: (item: { english: string; bangla: string; phoneticBangla: string }) => void;
  onPracticeSentenceWithMic: (sentence: string) => void;
}

const SmartReaderDialog: React.FC<SmartReaderDialogProps> = ({
  book,
  onClose,
  onSaveSentence,
  onPracticeSentenceWithMic,
}) => {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [selectedSentence, setSelectedSentence] = useState<SentenceItem | null>(
    book.chapters[0]?.contentSentences[0] || null
  );
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [rate, setRate] = useState<SpeechRate>('normal');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const activeChapter: BookChapter = book.chapters[activeChapterIndex] || book.chapters[0];

  const handleSentenceClick = (item: SentenceItem) => {
    setSelectedSentence(item);
    setSavedSuccess(false);

    // Automatically speak sentence on click
    setIsPlayingAudio(true);
    playEnglishAudio(item.english, {
      rate,
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false),
    });
  };

  const handlePlayActiveSentence = () => {
    if (!selectedSentence) return;
    if (isPlayingAudio) {
      stopEnglishAudio();
      setIsPlayingAudio(false);
      return;
    }
    playEnglishAudio(selectedSentence.english, {
      rate,
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false),
    });
  };

  const handleSaveActiveSentence = () => {
    if (!selectedSentence) return;
    onSaveSentence({
      english: selectedSentence.english,
      bangla: selectedSentence.bangla,
      phoneticBangla: selectedSentence.phoneticBangla,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const fontClasses = {
    normal: 'text-base sm:text-lg leading-relaxed',
    large: 'text-lg sm:text-xl leading-relaxed',
    xlarge: 'text-xl sm:text-2xl leading-loose',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-xs sm:max-w-md">
                {book.title}
              </h3>
              <p className="text-xs text-slate-400">
                Chapter {activeChapter.chapterNumber}: {activeChapter.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Font size adjuster */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-800 rounded-lg p-1 text-xs">
              <Type className="w-3.5 h-3.5 text-slate-400 ml-1" />
              <button
                type="button"
                onClick={() => setFontSize('normal')}
                className={`px-2 py-0.5 rounded cursor-pointer ${fontSize === 'normal' ? 'bg-slate-700 text-white font-bold' : 'text-slate-400'}`}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontSize('large')}
                className={`px-2 py-0.5 rounded cursor-pointer ${fontSize === 'large' ? 'bg-slate-700 text-white font-bold' : 'text-slate-400'}`}
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => setFontSize('xlarge')}
                className={`px-2 py-0.5 rounded cursor-pointer ${fontSize === 'xlarge' ? 'bg-slate-700 text-white font-bold' : 'text-slate-400'}`}
              >
                A++
              </button>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* Chapter Tabs */}
        <div className="flex items-center gap-2 px-6 py-2.5 bg-[#FAF9F5] border-b border-slate-200 overflow-x-auto shrink-0">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
            চ্যাপ্টার:
          </span>
          {book.chapters.map((ch, idx) => (
            <motion.button
              key={ch.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setActiveChapterIndex(idx);
                setSelectedSentence(ch.contentSentences[0] || null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                activeChapterIndex === idx
                  ? 'bg-emerald-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200'
              }`}
            >
              <span>{ch.chapterNumber}. {ch.titleBn}</span>
            </motion.button>
          ))}
        </div>

        {/* Reader Body Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 min-h-[380px]">
          {/* Main Book Content (Sentence by sentence interactive reading) */}
          <div className="lg:col-span-7 p-6 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                    Smart Interactive Reader Mode
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {activeChapter.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 bangla-text mt-1">
                    {activeChapter.summaryBn}
                  </p>
                  <p className="text-xs text-emerald-700 font-medium mt-2 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    যেকোনো বাক্যের ওপর ক্লিক করুন — সাথে সাথে অডিও শুনুন এবং বাংলা অনুবাদ দেখুন
                  </p>
                </div>

                {/* Paragraph Text with Clickable Sentences */}
                <div className={`space-y-4 ${fontClasses[fontSize]}`}>
                  {activeChapter.contentSentences.map((sent, idx) => {
                    const isSelected = selectedSentence?.id === sent.id;
                    return (
                      <motion.div
                        key={sent.id}
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => handleSentenceClick(sent)}
                        className={`p-3.5 sm:p-4 rounded-2xl cursor-pointer transition-colors border ${
                          isSelected
                            ? 'bg-emerald-50/90 text-slate-900 border-emerald-300 shadow-xs ring-1 ring-emerald-300'
                            : 'bg-white hover:bg-[#FCFBF7] text-slate-800 border-transparent hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="text-xs font-mono font-bold text-slate-400 mt-1 shrink-0">
                            0{idx + 1}.
                          </span>
                          <p className="font-semibold text-slate-900 leading-relaxed">
                            {sent.english}
                          </p>
                        </div>

                        <AnimatePresence>
                          {isSelected && (
                            <motion.p
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              className="text-sm font-bold text-emerald-800 bangla-text mt-2 pl-7"
                            >
                              👉 {sent.bangla}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Inspector & Audio Breakdown Panel */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-[#FAF9F5] flex flex-col justify-between space-y-6">
            <AnimatePresence mode="wait">
              {selectedSentence ? (
                <motion.div
                  key={selectedSentence.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                      নির্বাচিত বাক্যের বিশ্লেষণ (Active Sentence)
                    </span>

                    <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
                      <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        "{selectedSentence.english}"
                      </p>

                      <p className="text-sm font-semibold text-slate-700 bangla-text">
                        {selectedSentence.bangla}
                      </p>

                      {/* Phonetics */}
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-950">
                        <span className="font-bold text-emerald-900 block mb-1">
                          বাংলা হরফে উচ্চারণ:
                        </span>
                        "{selectedSentence.phoneticBangla}"
                      </div>

                      {selectedSentence.sylhetiNote && (
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 bangla-text">
                          <span className="font-bold text-amber-900 block mb-0.5">
                            📌 ব্যবহারিক প্রেক্ষাপট:
                          </span>
                          {selectedSentence.sylhetiNote}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Audio Speed and Playback Controls */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>স্পিড নির্বাচন:</span>
                      <div className="inline-flex rounded-lg p-0.5 bg-slate-200">
                        <button
                          type="button"
                          onClick={() => setRate('normal')}
                          className={`px-2 py-0.5 text-xs font-medium rounded cursor-pointer ${
                            rate === 'normal' ? 'bg-white text-emerald-800 font-bold shadow-xs' : 'text-slate-600'
                          }`}
                        >
                          ১.০x স্বাভাবিক
                        </button>
                        <button
                          type="button"
                          onClick={() => setRate('slow')}
                          className={`px-2 py-0.5 text-xs font-medium rounded cursor-pointer ${
                            rate === 'slow' ? 'bg-emerald-600 text-white font-bold shadow-xs' : 'text-slate-600'
                          }`}
                        >
                          ০.৭x ধীর
                        </button>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handlePlayActiveSentence}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        isPlayingAudio
                          ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                          : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{isPlayingAudio ? 'অডিও থামান' : `শুনুন (${rate === 'slow' ? '০.৭x ধীর গতিতে' : 'স্বাভাবিক গতিতে'})`}</span>
                    </motion.button>
                  </div>

                  {/* Practice Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        onPracticeSentenceWithMic(selectedSentence.english);
                        onClose();
                      }}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors cursor-pointer"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>মাইকে বলুন</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={handleSaveActiveSentence}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-bold text-slate-700 hover:text-emerald-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${savedSuccess ? 'text-emerald-600 fill-emerald-600' : ''}`} />
                      <span>{savedSuccess ? 'সংরক্ষিত!' : 'নোটবুকে রাখুন'}</span>
                    </motion.button>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-sm">
                  পড়ার জন্য বাঁপাশের যেকোনো বাক্যের ওপর ক্লিক করুন।
                </div>
              )}
            </AnimatePresence>

            {/* Bottom chapter navigator */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={activeChapterIndex === 0}
                onClick={() => {
                  const prev = activeChapterIndex - 1;
                  setActiveChapterIndex(prev);
                  setSelectedSentence(book.chapters[prev]?.contentSentences[0] || null);
                }}
                className="flex items-center gap-1 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>পূর্ববর্তী অধ্যায়</span>
              </motion.button>

              <span className="font-mono text-slate-400 tabular-nums">
                {activeChapterIndex + 1} / {book.chapters.length}
              </span>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={activeChapterIndex === book.chapters.length - 1}
                onClick={() => {
                  const next = activeChapterIndex + 1;
                  setActiveChapterIndex(next);
                  setSelectedSentence(book.chapters[next]?.contentSentences[0] || null);
                }}
                className="flex items-center gap-1 text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
              >
                <span>পরবর্তী অধ্যায়</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export const SmartReaderModal: React.FC<SmartReaderModalProps> = ({
  book,
  onClose,
  onSaveSentence,
  onPracticeSentenceWithMic,
}) => {
  return (
    <AnimatePresence>
      {book && (
        <SmartReaderDialog
          key={book.id}
          book={book}
          onClose={onClose}
          onSaveSentence={onSaveSentence}
          onPracticeSentenceWithMic={onPracticeSentenceWithMic}
        />
      )}
    </AnimatePresence>
  );
};
