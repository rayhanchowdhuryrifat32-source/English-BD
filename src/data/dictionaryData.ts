export interface InstantDictionaryEntry {
  english: string;
  bangla: string;
  phoneticBangla: string;
  sylhetiNote?: string;
  category: string;
}

export const INSTANT_DICTIONARY: InstantDictionaryEntry[] = [
  {
    english: 'Hello, how are you doing today?',
    bangla: 'হ্যালো, আজকে আপনার দিনকাল কেমন চলছে?',
    phoneticBangla: 'হ্যালো, হাউ আর ইউ ডুইং টুডে?',
    sylhetiNote: 'সিলেটি সমাজে সাধারণত "কেমন আছেন বা কেমন আছইন?" হিসেবে বলা হয়।',
    category: 'Daily Greeting',
  },
  {
    english: 'I would like to apply for a UK student visa.',
    bangla: 'আমি যুক্তরাজ্যের স্টুডেন্ট ভিসার জন্য আবেদন করতে চাই।',
    phoneticBangla: 'আই উড লাইক টু অ্যাপ্লাই ফর আ ইউকে স্টুডেন্ট ভিসা।',
    sylhetiNote: '\'Apply for\' এর পরে ভিসার নাম ব্যবহার করতে হয়।',
    category: 'Visa & Travel',
  },
  {
    english: 'Where is the baggage claim area?',
    bangla: 'লাগেজ নেওয়ার বেল্ট বা এলাকাটি কোথায়?',
    phoneticBangla: 'হোয়্যার ইজ দ্য ব্যাগেজ ক্লেইম এরিয়া?',
    sylhetiNote: 'হিথ্রো বা ওসমানী বিমানবন্দরে বিমান থেকে নেমে ব্যাগ খুঁজতে এটি বলুন।',
    category: 'Airport',
  },
  {
    english: 'Could you please speak a bit more slowly?',
    bangla: 'আপনি কি দয়া করে আর একটু ধীরে কথা বলতে পারবেন?',
    phoneticBangla: 'কুড ইউ প্লিজ স্পিক আ বিট মোর স্লোলি?',
    sylhetiNote: 'ব্রিটিশদের দ্রুত কথা বুঝতে সমস্যা হলে কোনো দ্বিধা ছাড়া এটি ব্যবহার করুন।',
    category: 'Polite Conversation',
  },
  {
    english: 'Can I have the bill, please?',
    bangla: 'আমি কি বিলটি পেতে পারি, দয়া করে?',
    phoneticBangla: 'ক্যান আই হ্যাভ দ্য বিল, প্লিজ?',
    sylhetiNote: 'রেস্তোরাঁয় খাওয়া শেষ করে ওয়েটারকে বিল চাওয়ার সবচেয়ে মার্জিত নিয়ম।',
    category: 'Restaurant',
  },
  {
    english: 'What is the purpose of your visit to the UK?',
    bangla: 'যুক্তরাজ্যে আপনার সফরের উদ্দেশ্য কী?',
    phoneticBangla: 'হোয়াট ইজ দ্য পারপাস অব ইয়োর ভিজিট টু দ্য ইউকে?',
    sylhetiNote: 'ইমিগ্রেশন অফিসারের এক নম্বর বাধ্যতামূলক প্রশ্ন।',
    category: 'Immigration',
  },
  {
    english: 'I am preparing for the IELTS examination to achieve Band 7.5.',
    bangla: 'আমি ব্যান্ড ৭.৫ অর্জনের লক্ষ্যে আইইএলটিএস পরীক্ষার প্রস্তুতি নিচ্ছি।',
    phoneticBangla: 'আই অ্যাম প্রিপেয়ারিং ফর দ্য আইইএলটিএস এক্সামিনেশন টু অ্যাচিভ ব্যান্ড সেভেন পয়েন্ট ফাইভ।',
    category: 'IELTS Study',
  },
  {
    english: 'Thank you very much for your kind support.',
    bangla: 'আপনার সদয় সহায়তার জন্য আপনাকে অসংখ্য ধন্যবাদ।',
    phoneticBangla: 'থ্যাঙ্ক ইউ ভেরি মাচ ফর ইয়োর কাইন্ড সাপোর্ট।',
    category: 'Gratitude',
  },
  {
    english: 'Do you have Halal food options available here?',
    bangla: 'আপনাদের এখানে কি হালাল খাবারের ব্যবস্থা আছে?',
    phoneticBangla: 'ডু ইউ হ্যাভ হালাল ফুড অপশনস অ্যাভেইলএবল হেয়ার?',
    category: 'Food & Dining',
  },
  {
    english: 'Never give up on your ambitions; practice makes a person confident.',
    bangla: 'নিজের স্বপ্নের ক্ষেত্রে কখনো হার মানবেন না; নিয়মিত অনুশীলনই মানুষকে আত্মবিশ্বাসী করে তোলে।',
    phoneticBangla: 'নেভার গিভ আপ অন ইয়োর অ্যাম্বিশনস; প্র্যাকটিস মেকস আ পার্সন কনফিডেন্ট।',
    category: 'Motivation',
  },
  {
    english: 'Could you repeat that, please? I did not catch it.',
    bangla: 'আপনি কি দয়া করে কথাটা আরেকবার বলবেন? আমি বুঝতে পারিনি।',
    phoneticBangla: 'কুড ইউ রিপিট দ্যাট, প্লিজ? আই ডিড নট ক্যাচ ইট।',
    sylhetiNote: 'কারও কথা বুঝতে না পারলে সরাসরি "What?" না বলে এটি বললে খুব ভদ্র শোনায়।',
    category: 'Polite Conversation',
  },
  {
    english: 'How long will it take to get there?',
    bangla: 'সেখানে পৌঁছাতে কতক্ষণ সময় লাগবে?',
    phoneticBangla: 'হাউ লং উইল ইট টেক টু গেট দেয়ার?',
    category: 'Travel & Bus',
  },
  {
    english: 'Excuse me, where can I buy a local SIM card?',
    bangla: 'মাফ করবেন, আমি কোথা থেকে একটি লোকাল সিম কার্ড কিনতে পারি?',
    phoneticBangla: 'এক্সকিউজ মি, হোয়্যার ক্যান আই বাই আ লোকাল সিম কার্ড?',
    category: 'Everyday Need',
  },
  {
    english: 'What time does this shop open and close?',
    bangla: 'এই দোকানটি কয়টার সময় খোলে এবং বন্ধ হয়?',
    phoneticBangla: 'হোয়াট টাইম ডাজ দিস শপ ওপেন অ্যান্ড ক্লোজ?',
    category: 'Shopping',
  },
  {
    english: 'I am sorry, I am running a few minutes late.',
    bangla: 'আমি দুঃখিত, আমার পৌঁছাতে কয়েক মিনিট দেরি হচ্ছে।',
    phoneticBangla: 'আই অ্যাম সরি, আই অ্যাম রানিং আ ফিউ মিনিটস লেট।',
    category: 'Daily Etiquette',
  },
  {
    english: 'Let me think about it for a moment.',
    bangla: 'আমাকে এক মুহূর্ত একটু ভেবে দেখতে দিন।',
    phoneticBangla: 'লেট মি থিঙ্ক অ্যাবাউট ইট ফর আ মোমেন্ট।',
    sylhetiNote: 'কথা বলার সময় উত্তর গুছিয়ে নেওয়ার জন্য এটি দারুণ একটি সহজ বাক্য।',
    category: 'Fluency Filler',
  },
  {
    english: 'Can I pay by card or cash only?',
    bangla: 'আমি কি কার্ডে পেমেন্ট করতে পারি নাকি শুধু নগদ টাকা দিতে হবে?',
    phoneticBangla: 'ক্যান আই পে বাই কার্ড অর ক্যাশ অনলি?',
    category: 'Shopping',
  },
  {
    english: 'Take care of yourself and stay safe!',
    bangla: 'নিজের যত্ন নেবেন এবং নিরাপদে থাকবেন!',
    phoneticBangla: 'টেক কেয়ার অব ইয়োরসেল্ফ অ্যান্ড স্টে সেফ!',
    category: 'Daily Greeting',
  },
];

export const COMMON_BD_PHONETIC_PAIRS = [
  { sound: 'P vs F', correct: 'Paper, People, Purpose', error: 'Faper, Feofle, Furfose', tip: 'দুই ঠোঁট বন্ধ করে বাতাস ছাড়ুন (প), ফ করবেন না।' },
  { sound: 'V vs B', correct: 'Very, Visa, Voice', error: 'Bery, Bisa, Boice', tip: 'উপরের দাঁত দিয়ে নিচের ঠোঁট আলতো স্পর্শ করে ভ্য বলুন।' },
  { sound: 'S vs SH', correct: 'Sea, Ship, Save, Shave', error: 'সবকিছুকে শ বা স বানিয়ে ফেলা', tip: 'S=জিহ্বা দাঁতের গোড়ায় (স), SH=জিহ্বা তালুতে (শ)।' },
  { sound: 'Silent Letters', correct: 'Wednesday, Doubt, Island, Debt', error: 'সব বর্ণ উচ্চারণ করা', tip: 'Wed-nes-day নয়, বলুন Wenz-day; Is-land নয়, বলুন Eye-land।' },
];
