import React, { useState } from 'react';
import { BookOpen, Headphones, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Book } from '../types';
import { DIGITAL_LIBRARY_BOOKS } from '../data/libraryData';

interface DigitalBookshelfProps {
  onOpenBook: (book: Book) => void;
}

export const DigitalBookshelf: React.FC<DigitalBookshelfProps> = ({ onOpenBook }) => {
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  return (
    <section id="bookshelf" className="py-16 bg-white border-b border-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
            <span>Interactive Digital Bookshelf</span>
            <span aria-hidden="true">·</span>
            <span>English Therapy & Cambridge IELTS</span>
            <span aria-hidden="true">·</span>
            <span className="text-teal-700">Click-to-Listen Audio</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
            ডিজিটাল বুকশেলফ ও স্মার্ট রিডার (Digital Bookshelf)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 bangla-text leading-relaxed">
            ইংলিশ থেরাপি, ক্যামব্রিজ আইইএলটিএস এবং ইউকে ভিসা গাইডবুক থেকে সরাসরি অধ্যায় পড়ুন। স্মার্ট রিডার মোডে যে বাক্যেই
            ক্লিক করবেন, সাথে সাথে পরিষ্কার অ্যাকসেন্টে অডিও শুনতে পাবেন ও বাংলা অর্থ দেখতে পাবেন।
          </p>
        </div>

        {/* 3-Book Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {DIGITAL_LIBRARY_BOOKS.map((book) => {
            const imgFailed = Boolean(failedCovers[book.id]);
            return (
              <motion.div
                key={book.id}
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="group bg-white rounded-2xl border border-indigo-100 hover:border-indigo-300 transition-all duration-200 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-[0_16px_36px_-12px_rgba(79,70,229,0.22)]"
              >
                {/* Cover Image */}
                <div
                  onClick={() => onOpenBook(book)}
                  className="relative bg-indigo-50/40 overflow-hidden aspect-[3/4] cursor-pointer"
                >
                  {!imgFailed ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedCovers((prev) => ({ ...prev, [book.id]: true }))}
                      className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-indigo-50 via-white to-teal-50 space-y-3">
                      <BookOpen className="w-10 h-10 text-indigo-700" />
                      <p className="text-base font-bold text-slate-900">{book.title}</p>
                      <p className="text-xs text-slate-500">{book.author}</p>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-indigo-950/75 via-indigo-950/25 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-white">
                    <span className="truncate">{book.category}</span>
                    <span className="inline-flex items-center gap-1 shrink-0 text-teal-200">
                      <Headphones className="w-3.5 h-3.5" />
                      <span>অডিও যুক্ত</span>
                    </span>
                  </div>
                </div>

                {/* Card Meta Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4 bg-white">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-indigo-700 transition-colors duration-150">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium line-clamp-1">
                      {book.author}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 mt-2.5 bangla-text leading-relaxed line-clamp-3">
                      {book.descriptionBn}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-indigo-100/70 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {book.chaptersCount} টি পূর্ণাঙ্গ অধ্যায়
                    </span>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      onClick={() => onOpenBook(book)}
                      className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                    >
                      <span>স্মার্ট রিডারে পড়ুন</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
