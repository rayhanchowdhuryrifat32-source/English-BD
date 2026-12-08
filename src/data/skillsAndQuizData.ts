import { VOCABULARY_MASTER_LIST, VocabularyWord } from './vocabularyMasterData';

export interface ListeningExercise {
  id: string;
  level: 'Beginner' | 'Elementary' | 'Intermediate' | 'Advanced';
  titleBn: string;
  titleEn: string;
  transcriptEn: string;
  transcriptBn: string;
  mcqs: {
    questionBn: string;
    options: string[];
    correctIndex: number;
    explanationBn: string;
  }[];
  fillBlank: {
    sentenceWithBlank: string;
    answer: string;
    hintBn: string;
  };
}

export interface ReadingPassage {
  id: string;
  category: 'Beginner Stories' | 'Short Paragraphs' | 'Daily-Life Stories' | 'Simple News';
  titleBn: string;
  titleEn: string;
  paragraphsEn: string[];
  translationBn: string;
  wordGlossary: Record<string, { meaningBn: string; pronunciationBn: string }>;
  questions: {
    questionBn: string;
    options: string[];
    correctIndex: number;
    explanationBn: string;
  }[];
}

export interface WritingPromptItem {
  id: string;
  type:
    | 'Word Writing'
    | 'Sentence Writing'
    | 'Paragraph Writing'
    | 'Story Writing'
    | 'Email Writing'
    | 'Application Writing'
    | 'Translation Practice';
  titleBn: string;
  instructionBn: string;
  promptEn: string;
  sampleStarterEn: string;
}

export interface QuizQuestionItem {
  id: string;
  quizType:
    | 'daily'
    | 'weekly'
    | 'vocabulary'
    | 'grammar'
    | 'translation'
    | 'sentence'
    | 'listening'
    | 'reading';
  questionBn: string;
  audioText?: string;
  passageText?: string;
  options: string[];
  correctIndex: number;
  explanationBn: string;
}

export const LISTENING_EXERCISES: ListeningExercise[] = [
  {
    id: 'listen-beg-1',
    level: 'Beginner',
    titleBn: 'সকালের নাশতা ও দৈনন্দিন রুটিন',
    titleEn: 'Morning Routine at Home',
    transcriptEn:
      'Every morning, Nadia wakes up at six thirty. She drinks a glass of warm water and eats bread with an egg for breakfast. At eight o clock, she leaves for college by bus.',
    transcriptBn:
      'প্রতিদিন সকালে নাদিয়া সকাল ৬টা ৩০ মিনিটে ঘুম থেকে ওঠে। সে এক গ্লাস গরম পানি পান করে এবং নাশতায় রুটি ও একটি ডিম খায়। সকাল ৮টায় সে বাসে করে কলেজের উদ্দেশ্যে রওনা দেয়।',
    mcqs: [
      {
        questionBn: 'নাদিয়া কয়টায় ঘুম থেকে ওঠে?',
        options: ['৬:৩০ মিনিটে', '৭:৩০ মিনিটে', '৮:০০ টায়', '৬:০০ টায়'],
        correctIndex: 0,
        explanationBn: 'অডিওতে বলা হয়েছে "Nadia wakes up at six thirty"।',
      },
      {
        questionBn: 'সে কীভাবে কলেজে যায়?',
        options: ['বাসে করে', 'হেঁটে', 'রিকশায়', 'ট্রেনে'],
        correctIndex: 0,
        explanationBn: 'বাক্যে বলা হয়েছে "leaves for college by bus"।',
      },
    ],
    fillBlank: {
      sentenceWithBlank: 'She eats bread with an ___ for breakfast.',
      answer: 'egg',
      hintBn: 'খাবারের নাম (ডিম)',
    },
  },
  {
    id: 'listen-elem-1',
    level: 'Elementary',
    titleBn: 'কফিশপে অর্ডার করা',
    titleEn: 'Ordering at a Local Cafe',
    transcriptEn:
      'Good afternoon! Can I have one medium cappuccino with less sugar and a cheese sandwich? Please pack the sandwich to go because my train leaves in fifteen minutes.',
    transcriptBn:
      'শুভ অপরাহ্ন! আমি কি কম চিনি দিয়ে একটি মিডিয়াম ক্যাপুচিনো এবং একটি চিজ স্যান্ডউইচ নিতে পারি? দয়া করে স্যান্ডউইচটি পার্সেল করে দিন কারণ আমার ট্রেন ১৫ মিনিটের মধ্যে ছেড়ে দেবে।',
    mcqs: [
      {
        questionBn: 'ক্রেতা কফিতে কী চেয়েছে?',
        options: ['কম চিনি (less sugar)', 'বেশি দুধ', 'বরফ', 'মধু'],
        correctIndex: 0,
        explanationBn: 'অডিওতে বলা হয়েছে "medium cappuccino with less sugar"।',
      },
    ],
    fillBlank: {
      sentenceWithBlank: 'My train leaves in ___ minutes.',
      answer: 'fifteen',
      hintBn: 'একটি সংখ্যা (১৫)',
    },
  },
  {
    id: 'listen-int-1',
    level: 'Intermediate',
    titleBn: 'ক্যাম্পাস লাইব্রেরির ঘোষণা',
    titleEn: 'University Library Announcement',
    transcriptEn:
      'Attention students: the main library will remain open until eleven PM during the final exam week. Quiet study rooms on the third floor must be reserved online at least two hours in advance.',
    transcriptBn:
      'শিক্ষার্থীদের দৃষ্টি আকর্ষণ করছি: ফাইনাল পরীক্ষার সপ্তাহে মূল লাইব্রেরি রাত ১১টা পর্যন্ত খোলা থাকবে। তৃতীয় তলার শান্ত স্টাডি রুমগুলো কমপক্ষে দুই ঘণ্টা আগে অনলাইনে বুক করতে হবে।',
    mcqs: [
      {
        questionBn: 'পরীক্ষার সপ্তাহে লাইব্রেরি কয়টা পর্যন্ত খোলা থাকবে?',
        options: ['রাত ১১টা', 'রাত ৯টা', 'বিকেল ৫টা', 'রাত ১২টা'],
        correctIndex: 0,
        explanationBn: 'বলা হয়েছে "remain open until eleven PM"।',
      },
    ],
    fillBlank: {
      sentenceWithBlank: 'Quiet study rooms must be ___ online in advance.',
      answer: 'reserved',
      hintBn: 'আগে থেকে বুক করা',
    },
  },
  {
    id: 'listen-adv-1',
    level: 'Advanced',
    titleBn: 'ক্যারিয়ার উন্নয়ন ও যোগাযোগ কৌশল',
    titleEn: 'Career Growth & Communication',
    transcriptEn:
      'Consistent communication is rarely about using complicated words. Instead, top professionals prioritize clarity, empathy, and active listening so every listener feels respected and well-informed.',
    transcriptBn:
      'দৃঢ় যোগাযোগ বলতে কঠিন শব্দ ব্যবহার করা বোঝায় না। বরং দক্ষ পেশাজীবীরা স্পষ্টতা, সহমর্মিতা এবং মনোযোগ দিয়ে শোনাকে অগ্রাধিকার দেন যাতে প্রতিটি শ্রোতা সম্মানিত ও সঠিকভাবে অবগত বোধ করেন।',
    mcqs: [
      {
        questionBn: 'দক্ষ পেশাজীবীরা কোনটিকে অগ্রাধিকার দেন?',
        options: [
          'স্পষ্টতা, সহমর্মিতা ও মনোযোগ দিয়ে শোনা',
          'কঠিন ও জটিল শব্দ ব্যবহার',
          'খুব দ্রুত কথা বলা',
          'লিখিত নোট এড়িয়ে চলা',
        ],
        correctIndex: 0,
        explanationBn: 'অডিওতে বলা হয়েছে "prioritize clarity, empathy, and active listening"।',
      },
    ],
    fillBlank: {
      sentenceWithBlank: 'Consistent communication is rarely about using ___ words.',
      answer: 'complicated',
      hintBn: 'কঠিন বা জটিল',
    },
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read-beg-story',
    category: 'Beginner Stories',
    titleBn: 'গল্প: রহিমের প্রথম ইংরেজি বই',
    titleEn: 'Rahim’s First English Story',
    paragraphsEn: [
      'Rahim lived in a peaceful village near Sylhet. He always dreamed of speaking English with confidence.',
      'Every evening, he sat beside the window and read five new words aloud. Gradually, his fear disappeared, and he helped his younger sister learn too.',
    ],
    translationBn:
      'রহিম সিলেটের কাছে একটি শান্ত গ্রামে থাকত। সে সবসময় আত্মবিশ্বাসের সাথে ইংরেজিতে কথা বলার স্বপ্ন দেখত। প্রতিদিন সন্ধ্যায় সে জানালার পাশে বসে জোরে জোরে পাঁচটি নতুন শব্দ পড়ত। ধীরে ধীরে তার ভয় কেটে গেল এবং সে তার ছোট বোনকেও শিখতে সাহায্য করল।',
    wordGlossary: {
      peaceful: { meaningBn: 'শান্তিপূর্ণ / নিরিবিলি', pronunciationBn: 'পিসফুল' },
      confidence: { meaningBn: 'আত্মবিশ্বাস', pronunciationBn: 'কনফিডেন্স' },
      aloud: { meaningBn: 'জোরে জোরে / স্পষ্ট স্বরে', pronunciationBn: 'অ্যালাউড' },
      gradually: { meaningBn: 'ধীরে ধীরে / ক্রমশ', pronunciationBn: 'গ্র্যাজুয়ালি' },
      disappeared: { meaningBn: 'দূর হয়ে গেল / মিলিয়ে গেল', pronunciationBn: 'ডিসঅ্যাপিয়ার্ড' },
    },
    questions: [
      {
        questionBn: 'রহিম প্রতিদিন সন্ধ্যায় কয়টি নতুন শব্দ পড়ত?',
        options: ['৫টি', '১০টি', '২০টি', '২টি'],
        correctIndex: 0,
        explanationBn: 'গল্পে বলা হয়েছে "read five new words aloud"।',
      },
    ],
  },
  {
    id: 'read-daily-life',
    category: 'Daily-Life Stories',
    titleBn: 'দৈনন্দিন জীবন: সময়ের সঠিক মূল্য',
    titleEn: 'A Morning Commute in Dhaka',
    paragraphsEn: [
      'Leaving home fifteen minutes earlier can transform a stressful commute into a calm journey.',
      'Farhana listens to short English audio lessons on her headphones while traveling, turning waiting time into productive learning.',
    ],
    translationBn:
      'বাসা থেকে ১৫ মিনিট আগে বের হলে একটি চাপযুক্ত যাতায়াতও শান্ত ভ্রমণে বদলে যেতে পারে। ফারহানা যাতায়াতের সময় হেডফোনে ছোট ইংরেজি অডিও লেসন শোনে, যা অপেক্ষার সময়কেও কার্যকর শেখার সময়ে পরিণত করে।',
    wordGlossary: {
      commute: { meaningBn: 'কর্মস্থল বা কলেজে নিয়মিত যাতায়াত', pronunciationBn: 'কমিউট' },
      transform: { meaningBn: 'রূপান্তর করা / বদলে দেওয়া', pronunciationBn: 'ট্রান্সফর্ম' },
      stressful: { meaningBn: 'মানসিক চাপপূর্ণ', pronunciationBn: 'স্ট্রেসফুল' },
      productive: { meaningBn: 'ফলপ্রসূ / কাজের', pronunciationBn: 'প্রোডাক্টিভ' },
    },
    questions: [
      {
        questionBn: 'ফারহানা যাতায়াতের সময় কী করে?',
        options: ['ইংরেজি অডিও লেসন শোনে', 'ঘুমায়', 'গেম খেলে', 'সিনেমা দেখে'],
        correctIndex: 0,
        explanationBn: 'অনুচ্ছেদে বলা হয়েছে সে হেডফোনে ইংরেজি অডিও লেসন শোনে।',
      },
    ],
  },
  {
    id: 'read-short-para',
    category: 'Short Paragraphs',
    titleBn: 'সংক্ষিপ্ত অনুচ্ছেদ: স্বাস্থ্যকর অভ্যাসের গুরুত্ব',
    titleEn: 'The Power of Healthy Habits',
    paragraphsEn: [
      'Drinking adequate water, sleeping seven hours, and walking twenty minutes a day boost both physical energy and mental focus.',
      'Small consistent routines outperform sudden intense efforts every single time.',
    ],
    translationBn:
      'পর্যাপ্ত পানি পান করা, সাত ঘণ্টা ঘুমানো এবং দিনে বিশ মিনিট হাঁটা শারীরিক শক্তি ও মানসিক মনোযোগ উভয়ই বাড়ায়। হঠাৎ অতিরিক্ত পরিশ্রমের চেয়ে ছোট নিয়মিত অভ্যাস সবসময় ভালো ফল দেয়।',
    wordGlossary: {
      adequate: { meaningBn: 'পর্যাপ্ত', pronunciationBn: 'অ্যাডিকুয়েট' },
      consistent: { meaningBn: 'নিয়মিত / ধারাবাহিক', pronunciationBn: 'কনসিস্টেন্ট' },
      outperform: { meaningBn: 'চেয়ে ভালো ফল দেওয়া', pronunciationBn: 'আউটপারফর্ম' },
      intense: { meaningBn: 'তীব্র / কঠিন', pronunciationBn: 'ইনটেন্স' },
    },
    questions: [
      {
        questionBn: 'কোনটি মানসিক মনোযোগ ও শক্তি বাড়াতে সাহায্য করে?',
        options: ['সাত ঘণ্টা ঘুম ও নিয়মিত হাঁটা', 'রাত জাগা', 'বেশি চা পান', 'ঘরের ভেতর বসে থাকা'],
        correctIndex: 0,
        explanationBn: 'পর্যাপ্ত পানি, ৭ ঘণ্টা ঘুম ও ২০ মিনিট হাঁটা শক্তি ও মনোযোগ বাড়ায়।',
      },
    ],
  },
  {
    id: 'read-news',
    category: 'Simple News',
    titleBn: 'সহজ সংবাদ: বাংলাদেশে ডিজিটাল শিক্ষার প্রসার',
    titleEn: 'Digital Education Expands Across Bangladesh',
    paragraphsEn: [
      'Thousands of students outside major cities are now using mobile phones to attend interactive language workshops.',
      'Educators report that Bengali-guided audio tools are helping learners overcome pronunciation hesitation faster than traditional textbooks alone.',
    ],
    translationBn:
      'বড় শহরের বাইরের হাজার হাজার শিক্ষার্থী এখন মোবাইল ফোন ব্যবহার করে ইন্টারঅ্যাকটিভ ভাষা কর্মশালায় অংশ নিচ্ছে। শিক্ষাবিদেরা জানিয়েছেন যে বাংলা-নির্দেশিত অডিও টুল শুধু প্রচলিত বইয়ের তুলনায় দ্রুত উচ্চারণের জড়তা কাটাতে সাহায্য করছে।',
    wordGlossary: {
      interactive: { meaningBn: 'পারস্পরিক অংশগ্রহণমূলক', pronunciationBn: 'ইন্টারঅ্যাক্টিভ' },
      educators: { meaningBn: 'শিক্ষাবিদ / শিক্ষকবৃন্দ', pronunciationBn: 'এডুকেটরস' },
      overcome: { meaningBn: 'কাটিয়ে ওঠা / জয় করা', pronunciationBn: 'ওভারকাম' },
      hesitation: { meaningBn: 'দ্বিধা / জড়তা', pronunciationBn: 'হেজিটেশন' },
    },
    questions: [
      {
        questionBn: 'উচ্চারণের জড়তা দ্রুত কাটাতে কোনটি সাহায্য করছে?',
        options: ['বাংলা-নির্দেশিত অডিও টুল', 'শুধু মুখস্থ বিদ্যা', 'পরীক্ষা বাতিল', 'বই বন্ধ রাখা'],
        correctIndex: 0,
        explanationBn: 'খবরে বলা হয়েছে Bengali-guided audio tools দ্রুত জড়তা কাটাতে সাহায্য করছে।',
      },
    ],
  },
];

export const WRITING_PROMPTS: WritingPromptItem[] = [
  {
    id: 'wr-word',
    type: 'Word Writing',
    titleBn: 'শব্দ বানান ও অর্থ অনুশীলন',
    instructionBn: 'এই ৫টি শব্দ সঠিক বানানে লিখুন এবং প্রতিটি দিয়ে ছোট ফ্রেজ তৈরি করুন: Knowledge, Opportunity, Beautiful, Tomorrow, Practice।',
    promptEn: 'Write 5 short phrases using: knowledge, opportunity, beautiful, tomorrow, practice.',
    sampleStarterEn: 'A great opportunity, daily practice, a beautiful morning...',
  },
  {
    id: 'wr-sentence',
    type: 'Sentence Writing',
    titleBn: 'দৈনন্দিন ৫টি পূর্ণাঙ্গ বাক্য লেখা',
    instructionBn: 'আপনার সকাল থেকে সন্ধ্যা পর্যন্ত রুটিন নিয়ে ৫টি সহজ ইংরেজি বাক্য লিখুন।',
    promptEn: 'Write 5 simple English sentences describing your daily routine.',
    sampleStarterEn: 'I wake up at 6:30 AM. Then I wash my face and have breakfast...',
  },
  {
    id: 'wr-paragraph',
    type: 'Paragraph Writing',
    titleBn: 'প্যারাগ্রাফ: আমার দেশ বা আমার লক্ষ্য',
    instructionBn: '৬০–১০০ শব্দের মধ্যে "Why I Want to Learn English" বিষয়ে একটি প্যারাগ্রাফ লিখুন।',
    promptEn: 'Write a short paragraph on "Why I Want to Learn English".',
    sampleStarterEn: 'Learning English is very important for my career and higher studies...',
  },
  {
    id: 'wr-story',
    type: 'Story Writing',
    titleBn: 'ছোট গল্প তৈরি (Story Writing)',
    instructionBn: 'একজন পরিশ্রমী শিক্ষার্থীর সাফল্যের গল্প নিজের ভাষায় ৫–৭ বাক্যে লিখুন।',
    promptEn: 'Write a short story about a student who overcame fear through daily practice.',
    sampleStarterEn: 'Once there was a shy student named Arif who wanted to speak English fluently...',
  },
  {
    id: 'wr-email',
    type: 'Email Writing',
    titleBn: 'পেশাদার ইমেইল (Leave / Job Inquiry)',
    instructionBn: 'অফিসের ম্যানেজারকে ১ দিনের ছুটির জন্য একটি ভদ্র ইংরেজি ইমেইল লিখুন।',
    promptEn: 'Write a polite email to your manager requesting one day of leave tomorrow.',
    sampleStarterEn: 'Subject: Leave Request for Tomorrow\nDear Sir/Madam,\nI am writing to request...',
  },
  {
    id: 'wr-application',
    type: 'Application Writing',
    titleBn: 'আবেদনপত্র (University / Scholarship Application)',
    instructionBn: 'বিশ্ববিদ্যালয় রেজিস্ট্রারের কাছে Student ID কার্ড বা প্রশংসাপত্রের জন্য আবেদন লিখুন।',
    promptEn: 'Write a formal application to the Registrar requesting a student bonafide certificate.',
    sampleStarterEn: 'To\nThe Registrar,\nSubject: Application for a Student Certificate...',
  },
  {
    id: 'wr-translation',
    type: 'Translation Practice',
    titleBn: 'বাংলা থেকে ইংরেজি অনুবাদ রাইটিং',
    instructionBn: 'নিচের বাংলা বাক্যগুলো ইংরেজিতে লিখুন: "আমি প্রতিদিন ইংরেজি শিখি। এটি আমার ভবিষ্যৎ গড়তে সাহায্য করবে।"',
    promptEn: 'Translate into natural English: "আমি প্রতিদিন ইংরেজি শিখি। এটি আমার ভবিষ্যৎ গড়তে সাহায্য করবে।"',
    sampleStarterEn: 'I learn English every day. It will help me build...',
  },
];

export const QUIZ_SYSTEM_QUESTIONS: QuizQuestionItem[] = [
  // Daily (Word & Essential Usage — 20 Questions)
  {
    id: 'q-daily-1',
    quizType: 'daily',
    questionBn: '"Opportunity" শব্দের সঠিক বাংলা অর্থ কী?',
    options: ['অসুবিধা', 'সুযোগ', 'সমস্যা', 'দায়িত্ব'],
    correctIndex: 1,
    explanationBn: 'Opportunity (অপরচুনিটি) অর্থ সুযোগ বা সম্ভাবনা।',
  },
  {
    id: 'q-daily-2',
    quizType: 'daily',
    questionBn: '"আমি এখন বাড়ি যাচ্ছি" — সঠিক ইংরেজি কোনটি?',
    options: ['I going home now.', 'I am go to home.', 'I am going home now.', 'I goes home now.'],
    correctIndex: 2,
    explanationBn: 'Home শব্দের আগে "to" বসে না এবং চলমান কাজে am going ব্যবহৃত হয়।',
  },
  {
    id: 'q-daily-3',
    quizType: 'daily',
    questionBn: '"Grateful" শব্দের সঠিক বাংলা অর্থ কোনটি?',
    options: ['কৃতজ্ঞ', 'রাগান্বিত', 'ভীত', 'অসহায়'],
    correctIndex: 0,
    explanationBn: 'Grateful (গ্রেটফুল) অর্থ কৃতজ্ঞ। যেমন: I am grateful to you.',
  },
  {
    id: 'q-daily-4',
    quizType: 'daily',
    questionBn: '"Confident" শব্দের অর্থ কী?',
    options: ['অলস', 'নীরব', 'দুর্বল', 'আত্মবিশ্বাসী'],
    correctIndex: 3,
    explanationBn: 'Confident (কনফিডেন্ট) অর্থ আত্মবিশ্বাসী বা নিজের ওপর ভরসা রাখা।',
  },
  {
    id: 'q-daily-5',
    quizType: 'daily',
    questionBn: '"ধৈর্যশীল" — এর সঠিক ইংরেজি শব্দ কোনটি?',
    options: ['Urgent', 'Patient', 'Silent', 'Careless'],
    correctIndex: 1,
    explanationBn: 'Patient (পেশেন্ট) adjective হিসেবে ধৈর্যশীল এবং noun হিসেবে রোগী বোঝায়।',
  },
  {
    id: 'q-daily-6',
    quizType: 'daily',
    questionBn: '"Necessary" শব্দের বাংলা অর্থ কী?',
    options: ['অদরকারি', 'বিপজ্জনক', 'প্রয়োজনীয়', 'পুরনো'],
    correctIndex: 2,
    explanationBn: 'Necessary (নেসেসারি) অর্থ প্রয়োজনীয় বা অপরিহার্য।',
  },
  {
    id: 'q-daily-7',
    quizType: 'daily',
    questionBn: '"সাবলীল" — ইংরেজিতে কী বলে?',
    options: ['Fluent', 'Heavy', 'Frequent', 'Fragile'],
    correctIndex: 0,
    explanationBn: 'Fluent (ফ্লুয়েন্ট) অর্থ অনর্গল বা সাবলীল। যেমন: Fluent English.',
  },
  {
    id: 'q-daily-8',
    quizType: 'daily',
    questionBn: '"Hesitate" শব্দের অর্থ কী?',
    options: ['আনন্দ করা', 'তাড়াহুড়ো করা', 'দৌড়ানো', 'দ্বিধা করা'],
    correctIndex: 3,
    explanationBn: 'Hesitate (হেজিটেট) অর্থ দ্বিধা করা বা ইতস্তত করা।',
  },
  {
    id: 'q-daily-9',
    quizType: 'daily',
    questionBn: '"Affordable" বলতে কী বোঝায়?',
    options: ['অত্যন্ত দামি', 'সাশ্রয়ী / নাগালের মধ্যে', 'ভাঙা', 'অজানা'],
    correctIndex: 1,
    explanationBn: 'Affordable (অ্যাফোর্ডেবল) অর্থ যা সাধ্যের বা নাগালের মধ্যে থাকে।',
  },
  {
    id: 'q-daily-10',
    quizType: 'daily',
    questionBn: '"সহকর্মী" — সঠিক ইংরেজি শব্দ কোনটি?',
    options: ['Neighbor', 'Passenger', 'Colleague', 'Customer'],
    correctIndex: 2,
    explanationBn: 'Colleague (কলিগ) অর্থ একসাথে কাজ করা সহকর্মী।',
  },
  {
    id: 'q-daily-11',
    quizType: 'daily',
    questionBn: '"Appreciate" শব্দের সঠিক অর্থ কী?',
    options: ['প্রশংসা ও কৃতজ্ঞতা প্রকাশ করা', 'অবজ্ঞা করা', 'ভুলে যাওয়া', 'অভিযোগ করা'],
    correctIndex: 0,
    explanationBn: 'Appreciate (অ্যাপ্রিশিয়েট) অর্থ কারো কাজ বা সাহায্যের কদর করা।',
  },
  {
    id: 'q-daily-12',
    quizType: 'daily',
    questionBn: '"Accurate" শব্দের বাংলা অর্থ কী?',
    options: ['ভুল', 'অস্পষ্ট', 'আংশিক', 'সঠিক / নির্ভুল'],
    correctIndex: 3,
    explanationBn: 'Accurate (অ্যাকিউরেট) অর্থ একদম সঠিক বা নির্ভুল।',
  },
  {
    id: 'q-daily-13',
    quizType: 'daily',
    questionBn: '"অভিজ্ঞতা" — এর ইংরেজি শব্দ কোনটি?',
    options: ['Experiment', 'Experience', 'Expense', 'Excuse'],
    correctIndex: 1,
    explanationBn: 'Experience (এক্সপেরিয়েন্স) অর্থ বাস্তব অভিজ্ঞতা।',
  },
  {
    id: 'q-daily-14',
    quizType: 'daily',
    questionBn: '"Consistent" শব্দের অর্থ কী?',
    options: ['অনিয়মিত', 'হঠাৎ', 'ধারাবাহিক / নিয়মিত', 'ক্লান্ত'],
    correctIndex: 2,
    explanationBn: 'Consistent (কনসিস্টেন্ট) অর্থ ধারাবাহিক বা নিয়মমাফিক।',
  },
  {
    id: 'q-daily-15',
    quizType: 'daily',
    questionBn: '"উৎসাহিত করা" — সঠিক ইংরেজি কোনটি?',
    options: ['Encourage', 'Discourage', 'Complain', 'Prevent'],
    correctIndex: 0,
    explanationBn: 'Encourage (এনকারেজ) অর্থ কাউকে সাহস বা উৎসাহ দেওয়া।',
  },
  {
    id: 'q-daily-16',
    quizType: 'daily',
    questionBn: '"Destination" শব্দের অর্থ কী?',
    options: ['যাত্রা শুরু', 'টিকিট কাউন্টার', 'বিরতি', 'গন্তব্যস্থল'],
    correctIndex: 3,
    explanationBn: 'Destination (ডেস্টিনেশন) অর্থ যেখানে আপনি যাচ্ছেন অর্থাৎ গন্তব্য।',
  },
  {
    id: 'q-daily-17',
    quizType: 'daily',
    questionBn: '"Reliable" বলতে কী বোঝায়?',
    options: ['সন্দেহজনক', 'নির্ভরযোগ্য / বিশ্বস্ত', 'অস্থির', 'অলস'],
    correctIndex: 1,
    explanationBn: 'Reliable (রিলায়েবল) অর্থ যার ওপর নির্ভর করা যায় বা বিশ্বস্ত।',
  },
  {
    id: 'q-daily-18',
    quizType: 'daily',
    questionBn: '"সময়নিষ্ঠ" — ইংরেজি শব্দ কোনটি?',
    options: ['Late', 'Temporary', 'Punctual', 'Careful'],
    correctIndex: 2,
    explanationBn: 'Punctual (পাংচুয়াল) অর্থ যিনি ঠিক সময়ে উপস্থিত হন বা সময়নিষ্ঠ।',
  },
  {
    id: 'q-daily-19',
    quizType: 'daily',
    questionBn: '"Achieve" শব্দের সঠিক অর্থ কী?',
    options: ['অর্জন করা', 'হারানো', 'ত্যাগ করা', 'স্থগিত রাখা'],
    correctIndex: 0,
    explanationBn: 'Achieve (অ্যাচিভ) অর্থ চেষ্টা করে কোনো লক্ষ্য অর্জন করা।',
  },
  {
    id: 'q-daily-20',
    quizType: 'daily',
    questionBn: '"Knowledge" শব্দের উচ্চারণ ও অর্থ কোনটি?',
    options: ['কনলেজ — ক্ষমতা', 'নোলেজ — দক্ষতা', 'নলেজ — অজ্ঞতা', 'নলেজ — জ্ঞান'],
    correctIndex: 3,
    explanationBn: 'Knowledge শব্দে "K" অনুচ্চারিত থাকে; এর উচ্চারণ "নলেজ" এবং অর্থ জ্ঞান।',
  },
  // Weekly
  {
    id: 'q-weekly-1',
    quizType: 'weekly',
    questionBn: 'কোন বাক্যটি সম্পূর্ণ শুদ্ধ?',
    options: [
      'He is waiting since morning.',
      'He has been waiting since morning.',
      'He wait since morning.',
      'He have waiting since morning.',
    ],
    correctIndex: 1,
    explanationBn: '"since morning" থাকায় Present Perfect Continuous (has been waiting) সঠিক।',
  },
  {
    id: 'q-weekly-2',
    quizType: 'weekly',
    questionBn: '"দয়া করে কথাটা আরেকবার বলবেন?" — ভদ্র ইংরেজি কোনটি?',
    options: [
      'Tell me one time more.',
      'Speak back now.',
      'Could you please repeat that?',
      'You say again.',
    ],
    correctIndex: 2,
    explanationBn: '"Could you please repeat that?" অত্যন্ত ভদ্র ও প্রাকৃতিক।',
  },
  {
    id: 'q-weekly-3',
    quizType: 'weekly',
    questionBn: '"Decision" এবং "Advice" শব্দের সঠিক অর্থ কী?',
    options: [
      'সিদ্ধান্ত ও পরামর্শ',
      'সমস্যা ও সমাধান',
      'আদেশ ও অনুরোধ',
      'শুরু ও শেষ',
    ],
    correctIndex: 0,
    explanationBn: 'Decision অর্থ সিদ্ধান্ত এবং Advice অর্থ পরামর্শ।',
  },
  // Vocabulary
  {
    id: 'q-vocab-1',
    quizType: 'vocabulary',
    questionBn: '"Punctual" বলতে কী বোঝায়?',
    options: ['অলস', 'সময়নিষ্ঠ', 'রাগী', 'ব্যস্ত'],
    correctIndex: 1,
    explanationBn: 'যিনি সবসময় ঠিক সময়ে উপস্থিত হন তাকে Punctual বলে।',
  },
  {
    id: 'q-vocab-2',
    quizType: 'vocabulary',
    questionBn: '"Delicious"-এর সমার্থক (Synonym) শব্দ কোনটি?',
    options: ['Bitter', 'Expensive', 'Tasty', 'Heavy'],
    correctIndex: 2,
    explanationBn: 'Delicious এবং Tasty উভয়ের অর্থ সুস্বাদু।',
  },
  {
    id: 'q-vocab-3',
    quizType: 'vocabulary',
    questionBn: '"Collaborate" শব্দের বাংলা অর্থ কী?',
    options: ['সম্মিলিতভাবে কাজ করা', 'একা থাকা', 'বিতর্ক করা', 'অপেক্ষা করা'],
    correctIndex: 0,
    explanationBn: 'Collaborate অর্থ অন্যদের সাথে মিলেমিশে কোনো কাজ করা।',
  },
  {
    id: 'q-vocab-4',
    quizType: 'vocabulary',
    questionBn: '"Significant"-এর সমার্থক শব্দ কোনটি?',
    options: ['Minor', 'Weak', 'Empty', 'Important'],
    correctIndex: 3,
    explanationBn: 'Significant ও Important উভয়ের অর্থ গুরুত্বপূর্ণ বা তাৎপর্যপূর্ণ।',
  },
  {
    id: 'q-vocab-5',
    quizType: 'vocabulary',
    questionBn: '"Generous" শব্দের বাংলা অর্থ কী?',
    options: ['কৃপণ', 'উদার / দানশীল', 'নীরস', 'স্বার্থপর'],
    correctIndex: 1,
    explanationBn: 'Generous অর্থ উদার মনের বা সাহায্য করতে আগ্রহী।',
  },
  {
    id: 'q-vocab-6',
    quizType: 'vocabulary',
    questionBn: '"Verify" বলতে কী বোঝায়?',
    options: ['বাতিল করা', 'লুকিয়ে রাখা', 'সত্যতা যাচাই করা', 'প্রশ্ন করা'],
    correctIndex: 2,
    explanationBn: 'Verify অর্থ কোনো তথ্য বা কাগজপত্র সঠিক কি না তা যাচাই করা।',
  },
  {
    id: 'q-vocab-7',
    quizType: 'vocabulary',
    questionBn: '"Courage" শব্দের সঠিক অর্থ কোনটি?',
    options: ['সাহস', 'ভয়', 'ক্রোধ', 'হতাশা'],
    correctIndex: 0,
    explanationBn: 'Courage অর্থ সাহস বা মনোবল।',
  },
  {
    id: 'q-vocab-8',
    quizType: 'vocabulary',
    questionBn: '"Efficient" শব্দের সমার্থক শব্দ কোনটি?',
    options: ['Slow', 'Careless', 'Confused', 'Productive'],
    correctIndex: 3,
    explanationBn: 'Efficient ও Productive উভয়েই দক্ষ ও কার্যকর অর্থে ব্যবহৃত হয়।',
  },
  {
    id: 'q-vocab-9',
    quizType: 'vocabulary',
    questionBn: '"Luggage" বলতে কী বোঝায়?',
    options: ['বিমানের টিকিট', 'ভ্রমণের ব্যাগ ও মালপত্র', 'হোটেল রুম', 'পাসপোর্ট'],
    correctIndex: 1,
    explanationBn: 'Luggage অর্থ ভ্রমণের সময় সাথে থাকা সুটকেস বা ব্যাগ।',
  },
  {
    id: 'q-vocab-10',
    quizType: 'vocabulary',
    questionBn: '"Curious" শব্দের বাংলা অর্থ কী?',
    options: ['বিরক্ত', 'নিরুদ্দেশ', 'জানার আগ্রহী / কৌতূহলী', 'অমনোযোগী'],
    correctIndex: 2,
    explanationBn: 'Curious অর্থ নতুন কিছু জানার প্রতি আগ্রহী।',
  },
  // Grammar
  {
    id: 'q-gram-1',
    quizType: 'grammar',
    questionBn: '"She is ___ university teacher." — কোন Article বসবে?',
    options: ['a', 'an', 'the', 'no article'],
    correctIndex: 0,
    explanationBn: 'University শব্দের প্রথম উচ্চারণ "ইউ" (Consonant sound), তাই "a" বসে।',
  },
  {
    id: 'q-gram-2',
    quizType: 'grammar',
    questionBn: '"The class starts ___ 10 AM ___ Monday."',
    options: ['at / on', 'on / in', 'in / at', 'at / at'],
    correctIndex: 0,
    explanationBn: 'নির্দিষ্ট ঘড়ির সময়ের আগে at এবং বারের নামের আগে on বসে।',
  },
  // Translation
  {
    id: 'q-trans-1',
    quizType: 'translation',
    questionBn: '"আপনি কি আমাকে সাহায্য করতে পারবেন?" — সঠিক অনুবাদ কোনটি?',
    options: [
      'Could you help me, please?',
      'Do you helping me?',
      'Are you help me?',
      'Can me help you?',
    ],
    correctIndex: 0,
    explanationBn: 'সাহায্য চাওয়ার জন্য Could you / Can you help me? সঠিক কাঠামো।',
  },
  // Sentence Building
  {
    id: 'q-sent-1',
    quizType: 'sentence',
    questionBn: 'সঠিক শব্দক্রম (Word Order) কোনটি?',
    options: [
      'I drink warm tea every morning.',
      'Every morning tea warm I drink.',
      'I warm tea drink every morning.',
      'Drink I every morning warm tea.',
    ],
    correctIndex: 0,
    explanationBn: 'ইংরেজিতে Subject + Verb + Object + Time এভাবে বাক্য সাজাতে হয়।',
  },
  // Listening Test
  {
    id: 'q-listen-1',
    quizType: 'listening',
    audioText: 'Excuse me, the airport bus leaves from platform number four at seven fifteen.',
    questionBn: 'অডিওটি শুনে বলুন — বাসটি কয় নম্বর প্ল্যাটফর্ম থেকে ছাড়বে?',
    options: ['Platform 4', 'Platform 7', 'Platform 15', 'Platform 2'],
    correctIndex: 0,
    explanationBn: 'অডিওতে বলা হয়েছে "from platform number four at seven fifteen"।',
  },
  // Reading Test
  {
    id: 'q-read-1',
    quizType: 'reading',
    passageText:
      'Tariq moved to Limassol in September for his Computer Science degree. During his first week, he practiced polite English phrases at the bakery and bus station, which quickly helped him make new friends.',
    questionBn: 'প্যাসেজ অনুযায়ী তারেক কোন মাসে লিমাসোলে গিয়েছিল?',
    options: ['September', 'January', 'March', 'December'],
    correctIndex: 0,
    explanationBn: 'প্রথম বাক্যেই উল্লেখ আছে "moved to Limassol in September"।',
  },
];

export const STUDENT_TESTIMONIALS = [
  {
    name: 'তানভীর আহমেদ',
    role: 'কম্পিউটার সায়েন্স শিক্ষার্থী, ঢাকা (বর্তমানে সাইপ্রাসে অধ্যয়নরত)',
    quoteBn:
      'আগে ইংরেজিতে কথা বলতে খুব ভয় লাগত। English BD-র ০.৫x ও ০.৭৫x গতিতে উচ্চারণ শুনে এবং বিমানবন্দর ও সাইপ্রাস কনভারসেশন প্র্যাকটিস করে ইমিগ্রেশনে একাই সব প্রশ্নের উত্তর দিতে পেরেছি।',
    outcomeBn: 'ভয় কাটিয়ে ৩ মাসে সাবলীল স্পোকেন',
  },
  {
    name: 'নুসরাত জাহান মীম',
    role: 'চাকরিপ্রার্থী ও ব্যাংক এক্সাম প্রস্তুতি, চট্টগ্রাম',
    quoteBn:
      'বাংলায় প্রতিটি গ্রামার রুলের ব্যাখ্যা আর ট্রান্সলেটরে বাক্যের গঠন বিশ্লেষণ থাকার কারণে ইংরেজি রাইটিংয়ের ভুলগুলো সহজেই বুঝতে ও শুধরাতে পেরেছি।',
    outcomeBn: 'ইংরেজি রাইটিং ও ইন্টারভিউ প্রস্তুতিতে সাফল্য',
  },
  {
    name: 'সাব্বির হোসেন',
    role: 'IELTS পরীক্ষার্থী, সিলেট',
    quoteBn:
      'দৈনিক শব্দ চ্যালেঞ্জ, ভোকাবুলারি মাস্টার এবং AI ইংরেজি শিক্ষকের সাথে প্র্যাকটিস আমাকে প্রতিদিন মাত্র ২০ মিনিটে দারুণ উন্নতি করতে সাহায্য করেছে।',
    outcomeBn: 'IELTS Speaking ও Vocabulary উন্নতি',
  },
];

export const HOMEPAGE_FAQS = [
  {
    qBn: 'English BD কি একদম নতুন (Zero level) শিক্ষার্থীদের জন্য উপযোগী?',
    aBn: 'হ্যাঁ! লেভেল ১ থেকে একদম বর্ণমালা, সহজ শব্দ, বাংলা উচ্চারণ ও ছোট ছোট বাক্য দিয়ে শেখা শুরু করা যায়। সব নির্দেশনা ও ব্যাখ্যা সহজ বাংলায় দেওয়া আছে।',
  },
  {
    qBn: 'সব ফিচার ব্যবহার করতে কি লগইন বা টাকা লাগবে?',
    aBn: 'না। সব প্রাথমিক কোর্স, গ্রামার, ভোকাবুলারি, ট্রান্সলেটর, উচ্চারণ টুল ও মৌলিক কুইজ সম্পূর্ণ ফ্রি এবং লগইন ছাড়াই ব্যবহার করা যায়। শুধু ব্যক্তিগত প্রগ্রেস ও বুকমার্ক সেভ করতে Google লগইন করবেন।',
  },
  {
    qBn: 'অডিও উচ্চারণের গতি কি নিজের মতো কমানো-বাড়ানো যায়?',
    aBn: 'অবশ্যই। আমাদের English Pronunciation পেজে ০.৫x (খুব ধীরে), ০.৭৫x (ধীরে), ১x (স্বাভাবিক), ১.২৫x ও ১.৫x গতি, Play/Pause/Resume এবং British বা American অ্যাকসেন্ট নির্বাচন করা যায়।',
  },
  {
    qBn: 'বিদেশে (যেমন সাইপ্রাস বা ইউরোপে) যাওয়ার আগে কি আলাদা অনুশীলন আছে?',
    aBn: 'হ্যাঁ! English Abroad অংশে Airport, Immigration, Hotel, Restaurant, Shopping, University, Workplace, Emergency এবং সাইপ্রাস-ভিত্তিক দৈনন্দিন কথোপকথনের বিশেষ লেসন রয়েছে।',
  },
];

export function buildWordQuizQuestions(
  words: VocabularyWord[],
  quizType: QuizQuestionItem['quizType'] = 'daily'
): QuizQuestionItem[] {
  const pool = words.length >= 4 ? words : VOCABULARY_MASTER_LIST;
  return pool.map((target, idx) => {
    const distractors: VocabularyWord[] = [];
    for (let offset = 1; offset < pool.length && distractors.length < 3; offset++) {
      const candidate = pool[(idx + offset * 7) % pool.length];
      if (
        candidate.id !== target.id &&
        candidate.meaningBn !== target.meaningBn &&
        !distractors.some((d) => d.id === candidate.id || d.meaningBn === candidate.meaningBn)
      ) {
        distractors.push(candidate);
      }
    }

    const askEnglishToBangla = idx % 2 === 0;
    const rawOptions = askEnglishToBangla
      ? [target.meaningBn, ...distractors.map((d) => d.meaningBn)]
      : [target.word, ...distractors.map((d) => d.word)];

    const shift = (idx * 3 + 1) % rawOptions.length;
    const rotated = [...rawOptions.slice(shift), ...rawOptions.slice(0, shift)];
    const correctVal = askEnglishToBangla ? target.meaningBn : target.word;

    return {
      id: `wq-${quizType}-${target.id}`,
      quizType,
      questionBn: askEnglishToBangla
        ? `"${target.word}" (${target.pronunciationBn}) শব্দের সঠিক বাংলা অর্থ কোনটি?`
        : `"${target.meaningBn}" — এর সঠিক ইংরেজি শব্দ কোনটি?`,
      options: rotated,
      correctIndex: rotated.indexOf(correctVal),
      explanationBn: `${target.word} (${target.pronunciationBn}) অর্থ ${target.meaningBn}। উদাহরণ: "${target.exampleEn}" (${target.exampleBn})`,
    };
  });
}

export const DAILY_WORD_QUIZ_POOL: QuizQuestionItem[] = [
  ...QUIZ_SYSTEM_QUESTIONS.filter((q) => q.quizType === 'daily'),
  ...buildWordQuizQuestions(VOCABULARY_MASTER_LIST, 'daily'),
];
