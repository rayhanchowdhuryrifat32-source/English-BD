export interface PhonicsItem {
  id: string;
  symbol: string;
  titleBn: string;
  banglaSound: string;
  tipBn: string;
  examples: { word: string; pronunciationBn: string; meaningBn: string }[];
}

export interface WordReadingCard {
  word: string;
  pronunciationBn: string;
  meaningBn: string;
  pattern: string;
}

export interface ZeroGrammarDrill {
  id: string;
  promptEn: string;
  promptBn: string;
  options: string[];
  correctAnswer: string;
  praiseBn: string;
  hintBn: string;
  fullExampleEn: string;
}

export interface AppreciationHabitIdea {
  id: string;
  titleBn: string;
  ideaBn: string;
  rewardTipBn: string;
  praiseMessageBn: string;
}

export interface EnglishAppreciationPhrase {
  id: string;
  english: string;
  pronunciationBn: string;
  meaningBn: string;
  whenToUseBn: string;
}

export const VOWEL_PHONICS: PhonicsItem[] = [
  {
    id: 'v-a',
    symbol: 'A / a',
    titleBn: 'স্বরবর্ণ A-এর মূল ২ ধ্বনি',
    banglaSound: 'অ্যা / এই / আ',
    tipBn: 'ছোট শব্দে সাধারণত "অ্যা" (Cat = ক্যাট) এবং শেষে e থাকলে "এই" (Name = নেইম) হয়।',
    examples: [
      { word: 'Cat', pronunciationBn: 'ক্যাট', meaningBn: 'বিড়াল' },
      { word: 'Bag', pronunciationBn: 'ব্যাগ', meaningBn: 'ব্যাগ / থলে' },
      { word: 'Name', pronunciationBn: 'নেইম', meaningBn: 'নাম' },
    ],
  },
  {
    id: 'v-e',
    symbol: 'E / e',
    titleBn: 'স্বরবর্ণ E-এর মূল ধ্বনি',
    banglaSound: 'এ / ই',
    tipBn: 'মাঝে একা বসলে "এ" (Pen = পেন), আর ee বা ea একসাথে বসলে লম্বা "ঈ" (See = সী) হয়।',
    examples: [
      { word: 'Pen', pronunciationBn: 'পেন', meaningBn: 'কলম' },
      { word: 'Red', pronunciationBn: 'রেড', meaningBn: 'লাল' },
      { word: 'See', pronunciationBn: 'সী', meaningBn: 'দেখা' },
    ],
  },
  {
    id: 'v-i',
    symbol: 'I / i',
    titleBn: 'স্বরবর্ণ I-এর মূল ধ্বনি',
    banglaSound: 'ই / আই',
    tipBn: 'ছোট শব্দে "ই" (Sit = সিট) এবং শেষে e থাকলে "আই" (Time = টাইম) উচ্চারিত হয়।',
    examples: [
      { word: 'Sit', pronunciationBn: 'সিট', meaningBn: 'বসা' },
      { word: 'Pin', pronunciationBn: 'পিন', meaningBn: 'পিন / আলপিন' },
      { word: 'Time', pronunciationBn: 'টাইম', meaningBn: 'সময়' },
    ],
  },
  {
    id: 'v-o',
    symbol: 'O / o',
    titleBn: 'স্বরবর্ণ O-এর মূল ধ্বনি',
    banglaSound: 'অ / ও',
    tipBn: 'ছোট শব্দে হালকা "অ" (Box = বক্স), আর একা শেষে বসলে "ও" (Go = গো) হয়।',
    examples: [
      { word: 'Box', pronunciationBn: 'বক্স', meaningBn: 'বাক্স' },
      { word: 'Hot', pronunciationBn: 'হট', meaningBn: 'গরম' },
      { word: 'Go', pronunciationBn: 'গো', meaningBn: 'যাওয়া' },
    ],
  },
  {
    id: 'v-u',
    symbol: 'U / u',
    titleBn: 'স্বরবর্ণ U-এর মূল ধ্বনি',
    banglaSound: 'আ / উ / ইউ',
    tipBn: 'ছোট শব্দে প্রায়ই "আ" (Sun = সান, Cup = কাপ) এবং কখনো "উ/ইউ" (Put/Use) হয়।',
    examples: [
      { word: 'Sun', pronunciationBn: 'সান', meaningBn: 'সূর্য' },
      { word: 'Cup', pronunciationBn: 'কাপ', meaningBn: 'কাপ' },
      { word: 'Use', pronunciationBn: 'ইউজ', meaningBn: 'ব্যবহার করা' },
    ],
  },
];

export const CONFUSING_SOUND_PAIRS: PhonicsItem[] = [
  {
    id: 'pair-pf',
    symbol: 'P বনাম F',
    titleBn: 'ঠোঁটের সহজ পার্থক্য (প বনাম ফ)',
    banglaSound: 'P = প · F = ফ',
    tipBn: 'P-তে দুই ঠোঁট মিলে "প" (Pen = পেন)। F-তে ওপরের দাঁত নিচের ঠোঁটে লেগে "ফ" (Fan = ফ্যান)।',
    examples: [
      { word: 'Pen', pronunciationBn: 'পেন', meaningBn: 'কলম' },
      { word: 'Fan', pronunciationBn: 'ফ্যান', meaningBn: 'পাখা / ফ্যান' },
    ],
  },
  {
    id: 'pair-bv',
    symbol: 'B বনাম V',
    titleBn: 'B ও V-এর সঠিক উচ্চারণ',
    banglaSound: 'B = ব · V = ভ (দাঁত ও ঠোঁট)',
    tipBn: 'B বলার সময় দুই ঠোঁট মিলিয়ে "ব" (Book)। V বলার সময় নিচের ঠোঁটে দাঁত লাগিয়ে "ভ" (Very)।',
    examples: [
      { word: 'Book', pronunciationBn: 'বুক', meaningBn: 'বই' },
      { word: 'Very', pronunciationBn: 'ভেরি', meaningBn: 'খুব / অত্যন্ত' },
    ],
  },
  {
    id: 'pair-ck',
    symbol: 'C-এর নিয়ম (ক নাকি স?)',
    titleBn: 'কখন C = ক আর কখন C = স',
    banglaSound: 'C + e/i/y = স · বাকি ক্ষেত্রে ক',
    tipBn: 'C-এর পর e, i, y থাকলে "স" (City = সিটি), নাহলে "ক" (Cat = ক্যাট, Cup = কাপ)।',
    examples: [
      { word: 'Cat', pronunciationBn: 'ক্যাট', meaningBn: 'বিড়াল' },
      { word: 'City', pronunciationBn: 'সিটি', meaningBn: 'শহর' },
    ],
  },
  {
    id: 'pair-digraphs',
    symbol: 'Sh, Ch, Th, Ph',
    titleBn: 'যুগ্ম বর্ণের ম্যাজিক ধ্বনি',
    banglaSound: 'Sh=শ · Ch=চ · Th=থ/দ · Ph=ফ',
    tipBn: 'দুটো অক্ষর মিলে একটি শব্দ তৈরি করে: Ship (শ), Chair (চ), Thank (থ), Phone (ফ)।',
    examples: [
      { word: 'Shop', pronunciationBn: 'শপ', meaningBn: 'দোকান' },
      { word: 'Chair', pronunciationBn: 'চেয়ার', meaningBn: 'চেয়ার' },
      { word: 'Phone', pronunciationBn: 'ফোন', meaningBn: 'ফোন' },
    ],
  },
];

export const WORD_READING_STARTERS: WordReadingCard[] = [
  { word: 'am', pronunciationBn: 'অ্যাম', meaningBn: 'হই (আমি হই)', pattern: '2-Letter' },
  { word: 'is', pronunciationBn: 'ইজ', meaningBn: 'হয় / আছে', pattern: '2-Letter' },
  { word: 'in', pronunciationBn: 'ইন', meaningBn: 'ভেতরে', pattern: '2-Letter' },
  { word: 'on', pronunciationBn: 'অন', meaningBn: 'ওপরে', pattern: '2-Letter' },
  { word: 'go', pronunciationBn: 'গো', meaningBn: 'যাওয়া', pattern: '2-Letter' },
  { word: 'we', pronunciationBn: 'উই', meaningBn: 'আমরা', pattern: '2-Letter' },
  { word: 'bat', pronunciationBn: 'ব্যাট', meaningBn: 'ব্যাট', pattern: 'C-V-C' },
  { word: 'pen', pronunciationBn: 'পেন', meaningBn: 'কলম', pattern: 'C-V-C' },
  { word: 'pin', pronunciationBn: 'পিন', meaningBn: 'আলপিন', pattern: 'C-V-C' },
  { word: 'box', pronunciationBn: 'বক্স', meaningBn: 'বাক্স', pattern: 'C-V-C' },
  { word: 'sun', pronunciationBn: 'সান', meaningBn: 'সূর্য', pattern: 'C-V-C' },
  { word: 'cup', pronunciationBn: 'কাপ', meaningBn: 'কাপ', pattern: 'C-V-C' },
];

export interface BuilderSubject {
  id: string;
  en: string;
  bn: string;
  pronBn: string;
  beVerb: 'am' | 'is' | 'are';
  haveVerb: 'have' | 'has';
  takesS: boolean;
}

export const BUILDER_SUBJECTS: BuilderSubject[] = [
  { id: 'i', en: 'I', bn: 'আমি', pronBn: 'আই', beVerb: 'am', haveVerb: 'have', takesS: false },
  { id: 'you', en: 'You', bn: 'তুমি / আপনি', pronBn: 'ইউ', beVerb: 'are', haveVerb: 'have', takesS: false },
  { id: 'we', en: 'We', bn: 'আমরা', pronBn: 'উই', beVerb: 'are', haveVerb: 'have', takesS: false },
  { id: 'they', en: 'They', bn: 'তারা', pronBn: 'দে', beVerb: 'are', haveVerb: 'have', takesS: false },
  { id: 'he', en: 'He', bn: 'সে (ছেলে)', pronBn: 'হি', beVerb: 'is', haveVerb: 'has', takesS: true },
  { id: 'she', en: 'She', bn: 'সে (মেয়ে)', pronBn: 'শি', beVerb: 'is', haveVerb: 'has', takesS: true },
];

export const BE_COMPLEMENTS = [
  { id: 'student', en: 'a student', bn: 'একজন শিক্ষার্থী', pronBn: 'আ স্টুডেন্ট' },
  { id: 'happy', en: 'very happy today', bn: 'আজ খুব খুশি', pronBn: 'ভেরি হ্যাপি টুডে' },
  { id: 'ready', en: 'ready to learn', bn: 'শেখার জন্য প্রস্তুত', pronBn: 'রেডি টু লার্ন' },
  { id: 'from-bd', en: 'from Bangladesh', bn: 'বাংলাদেশ থেকে', pronBn: 'ফ্রম বাংলাদেশ' },
];

export const ACTION_VERBS_STARTER = [
  {
    id: 'learn',
    base: 'learn',
    sForm: 'learns',
    pronBase: 'লার্ন',
    pronS: 'লার্নস',
    objectEn: 'English daily',
    objectPronBn: 'ইংলিশ ডেইলি',
    actionBn: 'প্রতিদিন ইংরেজি শিখি / শেখে',
  },
  {
    id: 'read',
    base: 'read',
    sForm: 'reads',
    pronBase: 'রিড',
    pronS: 'রিডস',
    objectEn: 'simple books',
    objectPronBn: 'সিম্পল বুকস',
    actionBn: 'সহজ বই পড়ি / পড়ে',
  },
  {
    id: 'drink',
    base: 'drink',
    sForm: 'drinks',
    pronBase: 'ড্রিংক',
    pronS: 'ড্রিংকস',
    objectEn: 'warm tea',
    objectPronBn: 'ওয়ার্ম টি',
    actionBn: 'গরম চা পান করি / করে',
  },
  {
    id: 'like',
    base: 'like',
    sForm: 'likes',
    pronBase: 'লাইক',
    pronS: 'লাইকস',
    objectEn: 'good stories',
    objectPronBn: 'গুড স্টোরিজ',
    actionBn: 'ভালো গল্প পছন্দ করি / করে',
  },
];

export const HAVE_OBJECTS_STARTER = [
  { id: 'pen', en: 'a new pen', bn: 'একটি নতুন কলম আছে', pronBn: 'আ নিউ পেন' },
  { id: 'time', en: 'ten free minutes', bn: 'দশ মিনিট সময় আছে', pronBn: 'টেন ফ্রি মিনিটস' },
  { id: 'book', en: 'an English book', bn: 'একটি ইংরেজি বই আছে', pronBn: 'অ্যান ইংলিশ বুক' },
  { id: 'goal', en: 'a big dream', bn: 'একটি বড় স্বপ্ন আছে', pronBn: 'আ বিগ ড্রিম' },
];

export const ZERO_GRAMMAR_DRILLS: ZeroGrammarDrill[] = [
  {
    id: 'z-1',
    promptEn: 'I ___ ready to start learning.',
    promptBn: 'আমি শেখা শুরু করতে প্রস্তুত — I-এর সাথে কী বসবে?',
    options: ['am', 'is', 'are', 'has'],
    correctAnswer: 'am',
    praiseBn: 'দারুণ! I-এর সাথে সবসময় am বসে।',
    hintBn: 'নিজেকে বোঝাতে "I"-এর পরে সবসময় "am" ব্যবহার হয়।',
    fullExampleEn: 'I am ready to start learning.',
  },
  {
    id: 'z-2',
    promptEn: 'She ___ my best friend.',
    promptBn: 'সে আমার সবচেয়ে ভালো বন্ধু — She-এর সাথে কী বসবে?',
    options: ['is', 'am', 'are', 'were'],
    correctAnswer: 'is',
    praiseBn: 'চমৎকার! একজন (She/He/It) হলে সবসময় is বসে।',
    hintBn: 'He, She, It বা যেকোনো ১টি নামের সাথে "is" বসে।',
    fullExampleEn: 'She is my best friend.',
  },
  {
    id: 'z-3',
    promptEn: 'We ___ learning step by step.',
    promptBn: 'আমরা ধাপে ধাপে শিখছি — We-এর সাথে কী বসবে?',
    options: ['are', 'is', 'am', 'does'],
    correctAnswer: 'are',
    praiseBn: 'শাবাশ! We, You, They-এর সাথে সবসময় are বসে।',
    hintBn: 'একের বেশি মানুষ (We/They) হলে "are" বসবে।',
    fullExampleEn: 'We are learning step by step.',
  },
  {
    id: 'z-4',
    promptEn: 'He ___ a good notebook.',
    promptBn: 'তার কাছে একটি ভালো খাতা আছে — He-এর সাথে কী বসবে?',
    options: ['has', 'have', 'am', 'are'],
    correctAnswer: 'has',
    praiseBn: 'একদম ঠিক! He/She-এর সাথে "আছে" বোঝাতে has বসে।',
    hintBn: 'I/You/We/They হলে have, আর He/She/It হলে has বসে।',
    fullExampleEn: 'He has a good notebook.',
  },
  {
    id: 'z-5',
    promptEn: 'He ___ English every morning.',
    promptBn: 'সে প্রতিদিন সকালে ইংরেজি পড়ে — সঠিক Verb কোনটি?',
    options: ['reads', 'read', 'reading', 'am read'],
    correctAnswer: 'reads',
    praiseBn: 'অসাধারণ! Present Simple-এ He/She থাকলে Verb-এ s যোগ হয়।',
    hintBn: 'He বা She প্রতিদিন কোনো কাজ করলে Verb-এর শেষে s/es বসে।',
    fullExampleEn: 'He reads English every morning.',
  },
  {
    id: 'z-6',
    promptEn: '___ you like tea?',
    promptBn: 'তুমি কি চা পছন্দ করো? — প্রশ্ন করতে শুরুতে কী বসবে?',
    options: ['Do', 'Does', 'Is', 'Am'],
    correctAnswer: 'Do',
    praiseBn: 'ভেরি গুড! You দিয়ে কাজের প্রশ্ন শুরু করতে Do বসে।',
    hintBn: 'I, You, We, They-এর সাথে প্রশ্ন করতে "Do" এবং He/She-তে "Does" বসে।',
    fullExampleEn: 'Do you like tea?',
  },
  {
    id: 'z-7',
    promptEn: 'She can ___ clearly.',
    promptBn: 'সে স্পষ্টভাবে কথা বলতে পারে — can-এর পর কী বসবে?',
    options: ['speak', 'speaks', 'speaking', 'spoke'],
    correctAnswer: 'speak',
    praiseBn: 'নিখুঁত! Can/Should/Must-এর পর সবসময় মূল Verb (s ছাড়া) বসে।',
    hintBn: 'Can-এর পর verb-এ কখনো s বা ing যোগ হয় না।',
    fullExampleEn: 'She can speak clearly.',
  },
  {
    id: 'z-8',
    promptEn: 'I saw ___ honest man.',
    promptBn: 'আমি একজন সৎ মানুষ দেখলাম — honest-এর আগে কী বসবে?',
    options: ['an', 'a', 'are', 'were'],
    correctAnswer: 'an',
    praiseBn: 'বুদ্ধিদীপ্ত উত্তর! Honest উচ্চারণে "অ" ধ্বনি আসে, তাই an বসে।',
    hintBn: 'উচ্চারণ স্বরবর্ণের (অ/আ/ই) মতো হলে a-এর বদলে an বসে।',
    fullExampleEn: 'I saw an honest man.',
  },
];

export const APPRECIATION_HABIT_IDEAS: AppreciationHabitIdea[] = [
  {
    id: 'app-1',
    titleBn: '১. ভুল করলে নিজেকে বকা না দিয়ে "আমি চেষ্টা করছি" বলুন',
    ideaBn: 'শুরুতে ভুল হওয়া মানেই আপনি পিছিয়ে নেই—বরং আপনি সাহস করে নতুন ভাষা চেষ্টা করছেন। ভুল হলেই মুখে হাসি এনে বলুন: "I am learning, and mistakes help me grow."',
    rewardTipBn: 'উপহার আইডিয়া: প্রতিটি ভুল ঠিক করার পর নিজেকে মনে মনে একটি থাম্বস-আপ দিন।',
    praiseMessageBn: 'আপনি ভুলকে ভয় না পেয়ে শেখাকে বেছে নিয়েছেন—এটাই আসল বিজয়ীর মানসিকতা!',
  },
  {
    id: 'app-2',
    titleBn: '২. প্রতিদিন মাত্র ৫টি সহজ শব্দ শিখে ছোট পুরস্কার নিন',
    ideaBn: 'একদিনে ১০০টি শব্দ নয়—প্রতিদিন শুধু ৫টি সহজ শব্দ বা ২টি বাক্য শিখুন। ছোট লক্ষ্য পূরণ করলে মস্তিষ্ক আনন্দ পায় এবং প্রতিদিন পড়তে ইচ্ছা করে।',
    rewardTipBn: 'উপহার আইডিয়া: ৫টি শব্দ পড়া শেষে পছন্দের এক কাপ চা বা ১০ মিনিট বিরতি নিন।',
    praiseMessageBn: 'অল্প অল্প করে এগিয়ে যাওয়াই আপনাকে সবচেয়ে দূরে নিয়ে যাবে—শাবাশ!',
  },
  {
    id: 'app-3',
    titleBn: '৩. আয়নার সামনে দাঁড়িয়ে নিজেকে ৩টি প্রশংসা বাক্য বলুন',
    ideaBn: 'প্রতি সকালে আয়নার সামনে নিজের চোখে চোখ রেখে ইংরেজিতে বলুন: "I am proud of myself. Today I will learn something new." এতে মুখের জড়তা দ্রুত কাটে।',
    rewardTipBn: 'উপহার আইডিয়া: টানা ৩ দিন করলে নিজের প্রিয় কোনো নোটবুক বা কলম কিনুন।',
    praiseMessageBn: 'নিজেকে বিশ্বাস করার এই সাহসী অভ্যাস আপনার আত্মবিশ্বাস দ্বিগুণ করবে!',
  },
  {
    id: 'app-4',
    titleBn: '৪. পরিবার বা বন্ধুকে আজ শেখা ১টি ইংরেজি বাক্য শোনান',
    ideaBn: 'আপনি মা, ভাই-বোন বা বন্ধুকে বলুন—"আজ আমি নতুন এই বাক্যটা শিখেছি!" অন্য কেউ আপনার উন্নতি শুনলে এবং বাহবা দিলে শেখার আনন্দ ১০ গুণ বেড়ে যায়।',
    rewardTipBn: 'উপহার আইডিয়া: বন্ধুর সাথে একটি করে নতুন ইংরেজি বাক্য আদান-প্রদান করুন।',
    praiseMessageBn: 'নিজের শেখা অন্যের সাথে ভাগ করে নেওয়ার মতো দারুণ অনুপ্রেরণা আর নেই!',
  },
  {
    id: 'app-5',
    titleBn: '৫. নিজের "ভিক্টরি ডায়েরি" (সাফল্যের খাতা) রাখুন',
    ideaBn: 'রাতে ঘুমানোর আগে খাতায় বা ফোনে লিখুন আজ আপনি কী কী নতুন শিখলেন—তা যদি মাত্র ২টি শব্দও হয়! এক সপ্তাহ পর খাতাটি দেখলে নিজের উন্নতিতে অবাক হবেন।',
    rewardTipBn: 'উপহার আইডিয়া: প্রতিটি পাতা ভরলে পাশে একটি স্টার (★) চিহ্ন আঁকুন।',
    praiseMessageBn: 'প্রতিদিনের ছোট ছোট সাফল্যই একদিন বড় ইংরেজি দক্ষতায় রূপ নেয়!',
  },
  {
    id: 'app-6',
    titleBn: '৬. "আমি পারি না" বদলে "আমি শিখছি" বলুন',
    ideaBn: 'মনের ভেতর নেতিবাচক কথা ঢুকলেই তা বদলে বলুন: "I don’t know it YET, I am learning it right now." এই একটি শব্দ YET আপনার মনকে শান্ত রাখবে।',
    rewardTipBn: 'উপহার আইডিয়া: গভীর শ্বাস নিয়ে শান্তভাবে পড়া আবার শুরু করুন।',
    praiseMessageBn: 'শূন্য থেকে শুরু করার সাহস দেখানোই আপনার সবচেয়ে বড় শক্তি!',
  },
];

export const ENGLISH_APPRECIATION_PHRASES: EnglishAppreciationPhrase[] = [
  {
    id: 'ep-1',
    english: 'I really appreciate your help.',
    pronunciationBn: 'আই রিয়েলি অ্যাপ্রিশিয়েট ইয়োর হেল্প।',
    meaningBn: 'আমি আপনার সাহায্যের সত্যিই খুব কদর করি।',
    whenToUseBn: 'কেউ কোনো বিষয়ে সাহায্য করলে আন্তরিক ধন্যবাদ জানাতে।',
  },
  {
    id: 'ep-2',
    english: 'You did a great job today!',
    pronunciationBn: 'ইউ ডিড আ গ্রেট জব টুডে!',
    meaningBn: 'আপনি আজ দারুণ কাজ করেছেন!',
    whenToUseBn: 'বন্ধু, শিক্ষার্থী বা সহকর্মীর ভালো কাজের প্রশংসায়।',
  },
  {
    id: 'ep-3',
    english: 'I am proud of my progress.',
    pronunciationBn: 'আই অ্যাম প্রাউড অভ মাই প্রোগ্রেস।',
    meaningBn: 'আমি আমার নিজের উন্নতি নিয়ে গর্বিত।',
    whenToUseBn: 'প্রতিদিন অনুশীলন শেষে নিজেকে উৎসাহ দিতে।',
  },
  {
    id: 'ep-4',
    english: 'Keep going, you are improving every day!',
    pronunciationBn: 'কিপ গোয়িং, ইউ আর ইমপ্রুভিং এভরি ডে!',
    meaningBn: 'চালিয়ে যান, আপনি প্রতিদিনই উন্নতি করছেন!',
    whenToUseBn: 'সহপাঠী বা নতুন শিক্ষার্থীকে উৎসাহ জোগাতে।',
  },
  {
    id: 'ep-5',
    english: 'Thank you for being so patient with me.',
    pronunciationBn: 'থ্যাংক ইউ ফর বিয়িং সো পেশেন্ট উইথ মি।',
    meaningBn: 'আমার সাথে এত ধৈর্য ধরার জন্য আপনাকে ধন্যবাদ।',
    whenToUseBn: 'শিক্ষক বা সিনিয়র কেউ ধীরে বুঝিয়ে দিলে।',
  },
  {
    id: 'ep-6',
    english: 'That was very kind of you!',
    pronunciationBn: 'দ্যাট ওয়াজ ভেরি কাইন্ড অভ ইউ!',
    meaningBn: 'এটি আপনার অনেক বড় মহানুভবতা / দয়া!',
    whenToUseBn: 'কেউ সুন্দর ব্যবহার বা ছোট উপকার করলে।',
  },
  {
    id: 'ep-7',
    english: 'Well done! Never give up.',
    pronunciationBn: 'ওয়েল ডান! নেভার গিভ আপ।',
    meaningBn: 'শাবাশ! কখনো হাল ছেড়ো না।',
    whenToUseBn: 'কুইজ বা পাঠ শেষ করার পর নিজেকে বা বন্ধুকে বলতে।',
  },
  {
    id: 'ep-8',
    english: 'Your effort means a lot.',
    pronunciationBn: 'ইয়োর এফর্ট মিনস আ লট।',
    meaningBn: 'আপনার প্রচেষ্টা অনেক মূল্যবান।',
    whenToUseBn: 'কারও পরিশ্রম ও চেষ্টার প্রশংসা করতে।',
  },
];

export const CONFIDENCE_PRAISE_MESSAGES: { titleBn: string; bodyBn: string }[] = [
  {
    titleBn: 'শাবাশ! আপনি দারুণ শুরু করেছেন!',
    bodyBn: 'পৃথিবীর প্রতিটি সাবলীল ইংরেজি বক্তা একসময় শূন্য থেকেই শুরু করেছিলেন। আজ আপনি একটি শব্দ বা বাক্য শিখেছেন মানেই আপনি গতকালের চেয়ে অনেক এগিয়ে গেছেন!',
  },
  {
    titleBn: 'অসাধারণ সাহস ও চেষ্টা!',
    bodyBn: 'অনেকেই ইংরেজি কঠিন ভেবে শুরুই করেন না—অথচ আপনি মন দিয়ে অনুশীলন করছেন। নিজের এই চেষ্টার জন্য নিজেকে বড় একটি ধন্যবাদ দিন!',
  },
  {
    titleBn: 'এক ধাপ এক ধাপেই গড়ে ওঠে দক্ষতা!',
    bodyBn: 'আজ আপনি যে ছোট ছোট বেসিক নিয়ম আর বাক্য শিখছেন, মাত্র ১৫ দিনের মধ্যেই সেগুলো আপনার মুখে অনায়াসে চলে আসবে। বিশ্বাস রাখুন, আপনি অবশ্যই পারবেন!',
  },
  {
    titleBn: 'আপনি সত্যিই প্রশংসার যোগ্য!',
    bodyBn: 'ভুল হলে থেমে না গিয়ে আবার চেষ্টা করাটাই সবচেয়ে বড় প্রতিভা। আপনার আজকের প্রচেষ্টা ভবিষ্যতের সুন্দর ক্যারিয়ার ও আত্মবিশ্বাসের ভিত্তি গড়ছে!',
  },
];
