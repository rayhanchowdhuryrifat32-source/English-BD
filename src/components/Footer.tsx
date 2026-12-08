import React from 'react';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onSelectTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  return (
    <footer className="bg-gradient-to-b from-slate-900 to-indigo-950 text-indigo-100/80 py-12 border-t border-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-indigo-900/90">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5 text-white font-bold text-lg">
              <BrandLogo size={36} className="drop-shadow-sm" />
              <span>
                BoloEnglish <span className="text-teal-400">BD</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-indigo-200/75 leading-relaxed bangla-text max-w-md">
              বাংলাদেশের সব জেলা এবং সিলেট অঞ্চলের শিক্ষার্থীদের জন্য তৈরি সম্পূর্ণ স্পোকেন ও IELTS লার্নিং প্ল্যাটফর্ম।
              যেকোনো ইংরেজি শব্দের সঠিক উচ্চারণ শুনুন, মুখের জড়তা ভাঙুন এবং বিশ্বমঞ্চে আত্মবিশ্বাসের সাথে ইংরেজি বলুন।
            </p>
          </div>

          {/* Quick Modules */}
          <div className="space-y-3 text-xs">
            <span className="font-bold text-white uppercase tracking-wider block">
              কোর্স মডিউল
            </span>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('roadmap')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  লেভেল ১: শূন্য থেকে শুরু (Beginner)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('roadmap')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  লেভেল ২: ঝরঝরে স্পোকেন ও ডায়ালগ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('ielts')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  লেভেল ৩: IELTS মাস্টারক্লাস (Band 8+)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('speed-speaking')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  স্পিড স্পিকিং ও টং টুইস্টার থেরাপি
                </button>
              </li>
            </ul>
          </div>

          {/* Tools & Resources */}
          <div className="space-y-3 text-xs">
            <span className="font-bold text-white uppercase tracking-wider block">
              টুলস ও বুকশেলফ
            </span>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('translator')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  স্মার্ট ট্রান্সলেটর ও উচ্চারণ বক্স
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('voice-practice')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  মাইক্রোফোন স্পিকিং টেস্ট
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('bookshelf')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  ইংলিশ থেরাপি ডিজিটাল বুকশেলফ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('ielts')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  IELTS কিউ কার্ড স্যাম্পল উত্তর
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Quiet copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 BoloEnglish BD. Dedicated to English learners across Bangladesh & the Diaspora.</p>
          <p className="flex items-center gap-1">
            Built with 100% free interactive audio & Web Speech API
          </p>
        </div>
      </div>
    </footer>
  );
};
