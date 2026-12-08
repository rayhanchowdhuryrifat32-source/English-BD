export interface CourseLessonExample {
  english: string;
  pronunciationBn: string;
  bangla: string;
}

export interface CourseLessonQuiz {
  questionBn: string;
  options: string[];
  correctIndex: number;
  explanationBn: string;
}

export interface CourseLesson {
  id: string;
  levelNumber: number;
  orderIndex: number;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  englishContent: string;
  banglaPronunciation: string;
  banglaMeaning: string;
  explanationBn: string;
  examples: CourseLessonExample[];
  practicePromptBn: string;
  quiz: CourseLessonQuiz[];
  accessTier: 'free' | 'premium';
}

export interface CourseLevel {
  levelNumber: number;
  id: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  descriptionBn: string;
  topicsSummaryBn: string[];
  accessTier: 'free' | 'premium';
}

export const COURSE_LEVELS: CourseLevel[] = [
  {
    levelNumber: 1,
    id: 'level-1',
    titleBn: 'লেভেল ১: একদম শূন্য থেকে শুরু',
    titleEn: 'Absolute Beginner',
    subtitleBn: 'বর্ণমালা, সহজ শব্দ ও প্রাথমিক পরিচয়',
    descriptionBn: 'যারা একদম শুরু থেকে ইংরেজি পড়তে, উচ্চারণ করতে ও ছোট বাক্য বলতে চান তাদের জন্য।',
    topicsSummaryBn: [
      'English alphabet revision',
      'Basic English words & meanings',
      'Pronunciation basics',
      'Simple sentences',
      'Basic introductions',
    ],
    accessTier: 'free',
  },
  {
    levelNumber: 2,
    id: 'level-2',
    titleBn: 'লেভেল ২: মৌলিক ইংরেজি',
    titleEn: 'Basic English',
    subtitleBn: 'Pronoun, Noun, Verb, Am/Is/Are ও Have/Has',
    descriptionBn: 'দৈনন্দিন কথা বলার জন্য প্রয়োজনীয় বেসিক গ্রামার ও শব্দভাণ্ডার সহজ বাংলায়।',
    topicsSummaryBn: ['Pronouns, Nouns & Verbs', 'Am, Is, Are', 'Have, Has', 'Daily vocabulary'],
    accessTier: 'free',
  },
  {
    levelNumber: 3,
    id: 'level-3',
    titleBn: 'লেভেল ৩: বাক্য গঠন কৌশল',
    titleEn: 'Sentence Building',
    subtitleBn: 'হ্যাঁ-বোধক, না-বোধক ও প্রশ্নবোধক বাক্য',
    descriptionBn: 'বাংলা চিন্তা থেকে নিজে নিজে নির্ভুল ইংরেজি বাক্য বানানোর ব্যবহারিক কৌশল।',
    topicsSummaryBn: [
      'Sentence structure (S+V+O)',
      'Positive & Negative sentences',
      'Questions formation',
      'Translation exercises',
    ],
    accessTier: 'free',
  },
  {
    levelNumber: 4,
    id: 'level-4',
    titleBn: 'লেভেল ৪: স্পোকেন ইংলিশ',
    titleEn: 'Spoken English',
    subtitleBn: 'পরিবার, বাজার, রেস্তোরাঁ, ফোন, ভ্রমণ ও অফিস',
    descriptionBn: 'বাস্তব জীবনের প্রতিটি পরিস্থিতিতে আত্মবিশ্বাসের সাথে ইংরেজিতে কথা বলার অনুশীলন।',
    topicsSummaryBn: [
      'Daily & Family conversation',
      'Shopping & Restaurant',
      'Telephone & Travel',
      'Workplace conversation',
    ],
    accessTier: 'free',
  },
  {
    levelNumber: 5,
    id: 'level-5',
    titleBn: 'লেভেল ৫: ইন্টারমিডিয়েট ইংরেজি',
    titleEn: 'Intermediate English',
    subtitleBn: 'লিসেনিং, রিডিং, রাইটিং ও উন্নত গ্রামার',
    descriptionBn: 'স্কুল-কলেজ, বিশ্ববিদ্যালয় ও কর্মক্ষেত্রের জন্য ভাষাগত দক্ষতা আরও মজবুত করার ধাপ।',
    topicsSummaryBn: [
      'Advanced vocabulary',
      'Listening & Reading comprehension',
      'Writing & Speaking practice',
      'Grammar improvement',
    ],
    accessTier: 'free',
  },
  {
    levelNumber: 6,
    id: 'level-6',
    titleBn: 'লেভেল ৬: অ্যাডভান্সড ও IELTS',
    titleEn: 'Advanced English',
    subtitleBn: 'ফ্লুয়েন্ট স্পিকিং, প্রেজেন্টেশন, ইন্টারভিউ ও IELTS',
    descriptionBn: 'উচ্চতর ক্যারিয়ার, আন্তর্জাতিক যোগাযোগ এবং IELTS পরীক্ষার চূড়ান্ত প্রস্তুতি।',
    topicsSummaryBn: [
      'Fluent conversation',
      'Professional English & Presentations',
      'Job Interviews & Advanced writing',
      'IELTS preparation',
    ],
    accessTier: 'free',
  },
];

export const COURSE_LESSONS: CourseLesson[] = [
  // LEVEL 1
  {
    id: 'l1-alphabet',
    levelNumber: 1,
    orderIndex: 1,
    titleBn: 'ইংরেজি বর্ণমালা ও সঠিক ধ্বনি (Alphabet & Sounds)',
    titleEn: 'English Alphabet Revision & Pronunciation',
    summaryBn: '২৬টি ইংরেজি অক্ষরের শুদ্ধ উচ্চারণ এবং Vowel ও Consonant-এর পার্থক্য।',
    englishContent: 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z — Vowels: A, E, I, O, U.',
    banglaPronunciation: 'এই বি সি ডি ই এফ জি এইচ আই জে কে এল এম এন ও পি কিউ আর এস টি ইউ ভি ডাব্লিউ এক্স ওয়াই জি',
    banglaMeaning: 'ইংরেজি ২৬টি বর্ণ এবং ৫টি স্বরবর্ণ (A, E, I, O, U)।',
    explanationBn:
      'অনেকে A-কে "এ" বা P-কে "ফ" বলেন। আসলে A-এর উচ্চারণ হালকা "এই", F বলার সময় নিচের ঠোঁটে ওপরের দাঁত লাগবে, আর P বলার সময় দুই ঠোঁট মিলিয়ে বাতাস বের হবে (প/ফ নয়)।',
    examples: [
      { english: 'Apple starts with A.', pronunciationBn: 'অ্যাপল স্টার্টস উইথ এই।', bangla: 'Apple শব্দটি A দিয়ে শুরু হয়।' },
      { english: 'Pen starts with P.', pronunciationBn: 'পেন স্টার্টস উইথ পি।', bangla: 'Pen শব্দটি P দিয়ে শুরু হয়।' },
      { english: 'Fish starts with F.', pronunciationBn: 'ফিশ স্টার্টস উইথ এফ।', bangla: 'Fish শব্দটি F দিয়ে শুরু হয়।' },
    ],
    practicePromptBn: 'স্পিকারে শুনে A, F, P, V এবং W-এর উচ্চারণ নিজে ৩ বার জোরে বলুন।',
    quiz: [
      {
        questionBn: 'নিচের কোনগুলো ইংরেজি Vowel (স্বরবর্ণ)?',
        options: ['A, E, I, O, U', 'B, C, D, F, G', 'A, B, C, D, E', 'P, Q, R, S, T'],
        correctIndex: 0,
        explanationBn: 'ইংরেজিতে মোট ৫টি Vowel আছে: A, E, I, O, U। বাকি ২১টি Consonant।',
      },
      {
        questionBn: '"Pen" শব্দের প্রথম অক্ষর P কীভাবে উচ্চারণ করা উচিত?',
        options: ['দুই ঠোঁট মিলিয়ে স্পষ্ট "প" ধ্বনি', '"ফ" ধ্বনি', '"ভ" ধ্বনি', 'দাঁত ও ঠোঁট লাগিয়ে'],
        correctIndex: 0,
        explanationBn: 'P উচ্চারণে দুই ঠোঁট পুরোপুরি বন্ধ করে বাতাস ছাড়তে হয়।',
      },
    ],
    accessTier: 'free',
  },
  {
    id: 'l1-basic-words',
    levelNumber: 1,
    orderIndex: 2,
    titleBn: 'প্রতিদিনের ৩০টি মৌলিক শব্দ ও উচ্চারণ',
    titleEn: 'Basic English Words & Meanings',
    summaryBn: 'প্রাথমিক কথাবার্তায় সবচেয়ে বেশি ব্যবহৃত সহজ শব্দ ও বাক্য।',
    englishContent: 'Water, Food, Home, Book, Friend, School, Work, Good, Morning, Thank you, Please, Sorry.',
    banglaPronunciation: 'ওয়াটার, ফুড, হোম, বুক, ফ্রেন্ড, স্কুল, ওয়ার্ক, গুড, মর্নিং, থ্যাঙ্ক ইউ, প্লিজ, সরি।',
    banglaMeaning: 'পানি, খাবার, বাড়ি, বই, বন্ধু, বিদ্যালয়, কাজ, ভালো, সকাল, ধন্যবাদ, দয়া করে, দুঃখিত।',
    explanationBn:
      'ভদ্রতা ও প্রতিদিনের প্রয়োজনে Please, Thank you, Excuse me এবং Sorry — এই চারটি শব্দ সবচেয়ে বেশি কাজে লাগে।',
    examples: [
      { english: 'Please give me some water.', pronunciationBn: 'প্লিজ গিভ মি সাম ওয়াটার।', bangla: 'দয়া করে আমাকে একটু পানি দিন।' },
      { english: 'Thank you very much.', pronunciationBn: 'থ্যাঙ্ক ইউ ভেরি মাচ।', bangla: 'আপনাকে অনেক ধন্যবাদ।' },
      { english: 'Good morning, friend!', pronunciationBn: 'গুড মর্নিং, ফ্রেন্ড!', bangla: 'সুপ্রভাত, বন্ধু!' },
    ],
    practicePromptBn: 'প্রতিটি শব্দ স্পিকারে শুনুন এবং প্রিয় শব্দগুলো সেভ করুন।',
    quiz: [
      {
        questionBn: 'কারো কাছে কিছু ভদ্রভাবে চাইতে কোন শব্দ ব্যবহার করবেন?',
        options: ['Please', 'Sorry', 'Bye', 'Stop'],
        correctIndex: 0,
        explanationBn: 'ভদ্রভাবে অনুরোধ করতে "Please" (দয়া করে) ব্যবহার করা হয়।',
      },
    ],
    accessTier: 'free',
  },
  {
    id: 'l1-intro-simple',
    levelNumber: 1,
    orderIndex: 3,
    titleBn: 'সহজ বাক্য ও নিজের প্রাথমিক পরিচয়',
    titleEn: 'Simple Sentences & Basic Introductions',
    summaryBn: 'নাম, বয়স, শহর ও পেশা এক লাইনে সহজ ইংরেজিতে বলা।',
    englishContent: 'Hello! My name is Arif. I am from Bangladesh. I am a student. Nice to meet you.',
    banglaPronunciation: 'হ্যালো! মাই নেম ইজ আরিফ। আই অ্যাম ফ্রম বাংলাদেশ। আই অ্যাম আ স্টুডেন্ট। নাইস টু মিট ইউ।',
    banglaMeaning: 'হ্যালো! আমার নাম আরিফ। আমি বাংলাদেশ থেকে এসেছি। আমি একজন শিক্ষার্থী। আপনার সাথে পরিচিত হয়ে ভালো লাগল।',
    explanationBn:
      'নিজের পরিচয় দেওয়ার সময় "I am + নাম/পেশা" এবং "I am from + জায়গার নাম" ব্যবহার করলে বাক্য একদম শুদ্ধ হয়।',
    examples: [
      { english: 'I live in Dhaka.', pronunciationBn: 'আই লিভ ইন ঢাকা।', bangla: 'আমি ঢাকায় থাকি।' },
      { english: 'I want to learn English.', pronunciationBn: 'আই ওয়ান্ট টু লার্ন ইংলিশ।', bangla: 'আমি ইংরেজি শিখতে চাই।' },
    ],
    practicePromptBn: 'আপনার নিজের নাম ও শহরের নাম বসিয়ে বাক্যটি বলার চেষ্টা করুন।',
    quiz: [
      {
        questionBn: '"আমি বাংলাদেশ থেকে এসেছি" — এর সঠিক ইংরেজি কোনটি?',
        options: ['I am from Bangladesh.', 'I from Bangladesh.', 'My from Bangladesh.', 'I is Bangladesh.'],
        correctIndex: 0,
        explanationBn: 'জায়গা বা দেশের নাম বলতে "I am from + দেশ/শহর" ব্যবহৃত হয়।',
      },
    ],
    accessTier: 'free',
  },

  // LEVEL 2
  {
    id: 'l2-nouns-pronouns-verbs',
    levelNumber: 2,
    orderIndex: 1,
    titleBn: 'Noun, Pronoun ও Verb-এর সহজ ব্যবহার',
    titleEn: 'Pronouns, Nouns & Action Verbs',
    summaryBn: 'বাক্যের মূল ভিত্তি: নাম (Noun), নামের বদলে বসা শব্দ (Pronoun) ও কাজ (Verb)।',
    englishContent: 'I, You, He, She, It, We, They — Read, Write, Speak, Go, Eat, Work, Learn.',
    banglaPronunciation: 'আই, ইউ, হি, শি, ইট, উই, দে — রিড, রাইট, স্পিক, গো, ইট, ওয়ার্ক, লার্ন।',
    banglaMeaning: 'আমি, তুমি/আপনি, সে (ছেলে), সে (মেয়ে), এটি, আমরা, তারা — পড়া, লেখা, বলা, যাওয়া, খাওয়া, কাজ করা, শেখা।',
    explanationBn:
      'বারবার নাম না বলে নামের পরিবর্তে I, You, He, She, We, They বসানো হয়। আর যেকোনো কাজ বোঝাতে Verb (যেমন read, speak) বসে।',
    examples: [
      { english: 'She reads a book every night.', pronunciationBn: 'শি রিডস আ বুক এভরি নাইট।', bangla: 'সে প্রতি রাতে একটি বই পড়ে।' },
      { english: 'They work in an office.', pronunciationBn: 'দে ওয়ার্ক ইন অ্যান অফিস।', bangla: 'তারা একটি অফিসে কাজ করে।' },
    ],
    practicePromptBn: 'He, She ও They দিয়ে একটি করে নতুন Verb বসিয়ে বাক্য তৈরি করুন।',
    quiz: [
      {
        questionBn: 'ছেলের পরিবর্তে নিচের কোন Pronoun বসে?',
        options: ['He', 'She', 'It', 'Book'],
        correctIndex: 0,
        explanationBn: 'পুরুষবাচক একজনের ক্ষেত্রে He এবং নারীর ক্ষেত্রে She বসে।',
      },
    ],
    accessTier: 'free',
  },
  {
    id: 'l2-am-is-are-have-has',
    levelNumber: 2,
    orderIndex: 2,
    titleBn: 'Am, Is, Are এবং Have, Has-এর সঠিক ব্যবহার',
    titleEn: 'Using Am, Is, Are & Have, Has',
    summaryBn: 'অবস্থা বোঝাতে Am/Is/Are এবং মালিকানা বা "আছে" বোঝাতে Have/Has।',
    englishContent: 'I am happy. He is a teacher. We are ready. I have a pen. She has a laptop.',
    banglaPronunciation: 'আই অ্যাম হ্যাপি। হি ইজ আ টিচার। উই আর রেডি। আই হ্যাভ আ পেন। শি হ্যাজ আ ল্যাপটপ।',
    banglaMeaning: 'আমি সুখী। সে একজন শিক্ষক। আমরা প্রস্তুত। আমার একটি কলম আছে। তার একটি ল্যাপটপ আছে।',
    explanationBn:
      'I-এর সাথে am ও have; He/She/It বা একবচন নামের সাথে is ও has; আর You/We/They-এর সাথে are ও have বসে।',
    examples: [
      { english: 'You are very kind.', pronunciationBn: 'ইউ আর ভেরি কাইন্ড।', bangla: 'আপনি খুবই দয়ালু।' },
      { english: 'We have a big family.', pronunciationBn: 'উই হ্যাভ আ বিগ ফ্যামিলি।', bangla: 'আমাদের একটি বড় পরিবার আছে।' },
    ],
    practicePromptBn: 'নিজের সম্পর্কে "I am..." এবং "I have..." দিয়ে দুটি বাক্য লিখুন বা বলুন।',
    quiz: [
      {
        questionBn: '"তার একটি নতুন ফোন আছে" — সঠিক বাক্য কোনটি?',
        options: ['She has a new phone.', 'She have a new phone.', 'She is a new phone.', 'She am a new phone.'],
        correctIndex: 0,
        explanationBn: 'He/She/It-এর পর "আছে" বোঝাতে Has বসে।',
      },
    ],
    accessTier: 'free',
  },

  // LEVEL 3
  {
    id: 'l3-sentence-structure',
    levelNumber: 3,
    orderIndex: 1,
    titleBn: 'বাক্য গঠন: Positive, Negative ও Question',
    titleEn: 'Sentence Structure, Negatives & Questions',
    summaryBn: 'Subject + Verb + Object সূত্রে হ্যাঁ-বোধক, না-বোধক ও প্রশ্নবোধক বাক্য তৈরি।',
    englishContent: 'Positive: I speak English. Negative: I do not speak fast. Question: Do you speak English?',
    banglaPronunciation: 'আই স্পিক ইংলিশ। আই ডু নট স্পিক ফাস্ট। ডু ইউ স্পিক ইংলিশ?',
    banglaMeaning: 'আমি ইংরেজি বলি। আমি দ্রুত বলি না। আপনি কি ইংরেজি বলেন?',
    explanationBn:
      'বাংলায় ক্রিয়া থাকে শেষে ("আমি ভাত খাই"), কিন্তু ইংরেজিতে ক্রিয়া বসে Subject-এর ঠিক পরেই ("I eat rice")। প্রশ্ন করতে Do/Does বা Am/Is/Are সামনে আসে।',
    examples: [
      { english: 'He does not drink coffee.', pronunciationBn: 'হি ডাজ নট ড্রিংক কফি।', bangla: 'সে কফি পান করে না।' },
      { english: 'Where do you live?', pronunciationBn: 'হোয়্যার ডু ইউ লিভ?', bangla: 'আপনি কোথায় থাকেন?' },
    ],
    practicePromptBn: '"I like tea" বাক্যটিকে Negative এবং Question-এ রূপান্তর করে বলুন।',
    quiz: [
      {
        questionBn: '"Do" নাকি "Does" — "___ she know English?"-এ কোনটি বসবে?',
        options: ['Does', 'Do', 'Are', 'Am'],
        correctIndex: 0,
        explanationBn: 'He, She, It বা একজন ব্যক্তির ক্ষেত্রে প্রশ্ন করতে "Does" বসে।',
      },
    ],
    accessTier: 'free',
  },
  {
    id: 'l3-translation-drills',
    levelNumber: 3,
    orderIndex: 2,
    titleBn: 'বাংলা থেকে ইংরেজি অনুবাদ অনুশীলন',
    titleEn: 'Bangla to English Sentence Building Drills',
    summaryBn: 'দৈনন্দিন বাংলা চিন্তাগুলোকে সহজেই ইংরেজি কাঠামোয় সাজানো।',
    englishContent: 'I need some help. Can you wait a minute? I am going to the market.',
    banglaPronunciation: 'আই নিড সাম হেল্প। ক্যান ইউ ওয়েট আ মিনিট? আই অ্যাম গোয়িং টু দ্য মার্কেট।',
    banglaMeaning: 'আমার একটু সাহায্য দরকার। আপনি কি এক মিনিট অপেক্ষা করতে পারবেন? আমি বাজারে যাচ্ছি।',
    explanationBn:
      'চলমান কাজ বোঝাতে Subject + am/is/are + Verb-ing ব্যবহার করুন। অনুরোধ করতে শুরুতে Can you বা Could you যোগ করুন।',
    examples: [
      { english: 'We are learning together.', pronunciationBn: 'উই আর লার্নিং টুগেদার।', bangla: 'আমরা একসাথে শিখছি।' },
      { english: 'Could you repeat that, please?', pronunciationBn: 'কুড ইউ রিপিট দ্যাট, প্লিজ?', bangla: 'আপনি কি কথাটা আবার বলবেন?' },
    ],
    practicePromptBn: 'ট্রান্সলেটর পেজে গিয়ে ৩টি বাংলা বাক্য লিখে স্ট্রাকচার বিশ্লেষণ দেখুন।',
    quiz: [
      {
        questionBn: '"আমি এখন পড়ছি" — সঠিক ইংরেজি কোনটি?',
        options: ['I am reading now.', 'I reading now.', 'I am read now.', 'I is reading now.'],
        correctIndex: 0,
        explanationBn: 'এই মুহূর্তে চলমান কাজ বোঝাতে I am + verb+ing বসে।',
      },
    ],
    accessTier: 'free',
  },

  // LEVEL 4
  {
    id: 'l4-daily-family-shopping',
    levelNumber: 4,
    orderIndex: 1,
    titleBn: 'দৈনন্দিন, পরিবার ও কেনাকাটার কথোপকথন',
    titleEn: 'Daily, Family & Shopping Spoken English',
    summaryBn: 'বাসায় ও দোকানে প্রয়োজনীয় স্বাভাবিক ইংরেজি ডায়ালগ।',
    englishContent: 'Mom, what is for dinner today? / How much does this shirt cost? Can you give me a discount?',
    banglaPronunciation: 'মম, হোয়াট ইজ ফর ডিনার টুডে? / হাউ মাচ ডাজ দিস শার্ট কস্ট? ক্যান ইউ গিভ মি আ ডিসকাউন্ট?',
    banglaMeaning: 'মা, আজ রাতের খাবারে কী আছে? / এই শার্টটির দাম কত? একটু ছাড় দেবেন কি?',
    explanationBn:
      'দাম জিজ্ঞাসা করতে "How much is this?" বা "How much does it cost?" এবং দরদাম করতে "Could you lower the price a bit?" ভদ্র ও স্বাভাবিক শোনায়।',
    examples: [
      { english: 'Dinner will be ready in ten minutes.', pronunciationBn: 'ডিনার উইল বি রেডি ইন টেন মিনিটস।', bangla: 'দশ মিনিটের মধ্যে রাতের খাবার তৈরি হয়ে যাবে।' },
      { english: 'Do you accept card payments?', pronunciationBn: 'ডু ইউ অ্যাকসেপ্ট কার্ড পেমেন্টস?', bangla: 'আপনারা কি কার্ডে পেমেন্ট নেন?' },
    ],
    practicePromptBn: 'স্পোকেন ইংলিশ সেকশনে গিয়ে দোকানের রোল-প্লে প্র্যাকটিস করুন।',
    quiz: [
      {
        questionBn: 'কোনো পণ্যের দাম জানতে সবচেয়ে স্বাভাবিক ইংরেজি কোনটি?',
        options: ['How much is this?', 'How many price is this?', 'What money this?', 'How cost you?'],
        correctIndex: 0,
        explanationBn: 'দাম জিজ্ঞাসা করতে "How much is this?" সবচেয়ে প্রচলিত ও সহজ।',
      },
    ],
    accessTier: 'free',
  },
  {
    id: 'l4-restaurant-phone-work',
    levelNumber: 4,
    orderIndex: 2,
    titleBn: 'রেস্তোরাঁ, টেলিফোন, ভ্রমণ ও অফিস কনভারসেশন',
    titleEn: 'Restaurant, Phone, Travel & Workplace English',
    summaryBn: 'ফোনে কথা বলা, খাবার অর্ডার করা ও অফিসে সহকর্মীদের সাথে যোগাযোগ।',
    englishContent: 'Hello, may I speak to Mr. Karim? / Could I see the menu, please? / Let me check my schedule.',
    banglaPronunciation: 'হ্যালো, মে আই স্পিক টু মিস্টার করিম? / কুড আই সি দ্য মেনু, প্লিজ? / লেট মি চেক মাই শিডিউল।',
    banglaMeaning: 'হ্যালো, আমি কি করিম সাহেবের সাথে কথা বলতে পারি? / অনুগ্রহ করে মেনুটি দেখতে পারি? / আমাকে আমার সময়সূচি একটু দেখতে দিন।',
    explanationBn:
      'ফোনে বা অফিসে কথা বলার সময় "May I..." এবং "Could I..." ব্যবহার করলে কথা অনেক ভদ্র ও পেশাদার শোনায়।',
    examples: [
      { english: 'I will get back to you shortly.', pronunciationBn: 'আই উইল গেট ব্যাক টু ইউ শর্টলি।', bangla: 'আমি কিছুক্ষণের মধ্যেই আপনাকে জানাচ্ছি।' },
      { english: 'Where is the nearest bus stop?', pronunciationBn: 'হোয়্যার ইজ দ্য নিয়ারেস্ট বাস স্টপ?', bangla: 'সবচেয়ে কাছের বাস স্টপ কোথায়?' },
    ],
    practicePromptBn: 'AI স্পিকিং স্টুডিওতে "Office" বা "Restaurant" পরিস্থিতি বেছে নিয়ে কথা বলুন।',
    quiz: [
      {
        questionBn: '"আমি আপনাকে কিছুক্ষণের মধ্যে আবার জানাব" — এর পেশাদার ইংরেজি কী?',
        options: ['I will get back to you shortly.', 'I back you soon.', 'I call after now.', 'Wait for my mouth.'],
        correctIndex: 0,
        explanationBn: 'অফিস ও ভদ্র যোগাযোগে "I will get back to you shortly" দারুণ কার্যকর।',
      },
    ],
    accessTier: 'free',
  },

  // LEVEL 5
  {
    id: 'l5-reading-listening-writing',
    levelNumber: 5,
    orderIndex: 1,
    titleBn: 'উন্নত শব্দভাণ্ডার, লিসেনিং ও রিডিং দক্ষতা',
    titleEn: 'Intermediate Vocabulary, Listening & Reading',
    summaryBn: 'বড় অনুচ্ছেদ বুঝে পড়া, দ্রুত কথা শুনে অর্থ ধরা এবং সমৃদ্ধ শব্দ ব্যবহার।',
    englishContent: 'Effective communication requires active listening, clear pronunciation, and consistent daily effort.',
    banglaPronunciation: 'ইফেক্টিভ কমিউনিকেশন রিকোয়ার্স অ্যাক্টিভ লিসেনিং, ক্লিয়ার প্রোনাউন্সিয়েশন, অ্যান্ড কনসিস্টেন্ট ডেইলি এফোর্ট।',
    banglaMeaning: 'কার্যকর যোগাযোগের জন্য মনোযোগ দিয়ে শোনা, স্পষ্ট উচ্চারণ এবং নিয়মিত প্রতিদিনের প্রচেষ্টা প্রয়োজন।',
    explanationBn:
      'ইন্টারমিডিয়েট পর্যায়ে শুধু অনুবাদ না করে বাক্যের মূল ভাব (Main Idea) এবং সংযোগকারী শব্দ (However, Therefore, Although) বুঝতে শিখতে হয়।',
    examples: [
      { english: 'Although it rained, we reached on time.', pronunciationBn: 'অলদো ইট রেইন্ড, উই রিচড অন টাইম।', bangla: 'যদিও বৃষ্টি হচ্ছিল, আমরা সময়মতো পৌঁছেছিলাম।' },
      { english: 'Could you clarify this point?', pronunciationBn: 'কুড ইউ ক্লারিফাই দিস পয়েন্ট?', bangla: 'আপনি কি এই বিষয়টি একটু পরিষ্কার করবেন?' },
    ],
    practicePromptBn: 'লিসেনিং ও রিডিং ট্যাব থেকে একটি Intermediate অনুশীলন সম্পন্ন করুন।',
    quiz: [
      {
        questionBn: '"যদিও" বোঝাতে কোন সংযোগকারী শব্দটি ব্যবহৃত হয়?',
        options: ['Although', 'Because', 'Therefore', 'So'],
        correctIndex: 0,
        explanationBn: 'দুটি বিপরীত তথ্য যুক্ত করতে Although (যদিও) ব্যবহৃত হয়।',
      },
    ],
    accessTier: 'free',
  },

  // LEVEL 6
  {
    id: 'l6-professional-ielts',
    levelNumber: 6,
    orderIndex: 1,
    titleBn: 'পেশাদার ইংরেজি, ইন্টারভিউ, প্রেজেন্টেশন ও IELTS',
    titleEn: 'Professional English, Interviews & IELTS Mastery',
    summaryBn: 'চাকরির ইন্টারভিউ, বিজনেস প্রেজেন্টেশন ও IELTS Speaking-এ Band 7+ কৌশল।',
    englishContent: 'In my previous role, I successfully coordinated cross-functional projects and improved customer satisfaction.',
    banglaPronunciation: 'ইন মাই প্রিভিয়াস রোল, আই সাকসেসফুলি কোঅর্ডিনেটেড ক্রস-ফাংশনাল প্রজেক্টস অ্যান্ড ইমপ্রুভড কাস্টমার স্যাটিসফ্যাকশন।',
    banglaMeaning: 'আমার পূর্ববর্তী দায়িত্বে আমি সফলভাবে বিভিন্ন দলের সাথে প্রজেক্ট সমন্বয় করেছি এবং গ্রাহক সন্তুষ্টি বাড়িয়েছি।',
    explanationBn:
      'ইন্টারভিউ ও IELTS-এ উত্তর দেওয়ার সময় সংক্ষেপে P.R.E.P (Point → Reason → Example → Point) কাঠামো অনুসরণ করলে উত্তর গোছানো ও প্রভাবশালী হয়।',
    examples: [
      { english: 'From my perspective, continuous upskilling is essential.', pronunciationBn: 'ফ্রম মাই পার্সপেক্টিভ, কন্টিনিউয়াস আপস্কিলিং ইজ এসেনশিয়াল।', bangla: 'আমার দৃষ্টিভঙ্গি থেকে নিয়মিত দক্ষতা বৃদ্ধি করা অপরিহার্য।' },
      { english: 'Let me walk you through the key findings.', pronunciationBn: 'লেট মি ওয়াক ইউ থ্রু দ্য কি ফাইন্ডিংস।', bangla: 'চলুন আমি আপনাদের মূল ফলাফলগুলো ধাপে ধাপে দেখাই।' },
    ],
    practicePromptBn: 'রাইটিং ল্যাবে আপনার একটি পেশাদার ইমেইল বা IELTS উত্তর লিখে AI ফিডব্যাক নিন।',
    quiz: [
      {
        questionBn: 'প্রেজেন্টেশনে "চলুন মূল বিষয়গুলো দেখাই" বলতে কোনটি সবচেয়ে প্রাকৃতিক?',
        options: ['Let me walk you through the key points.', 'Let me go in key points.', 'See my points now.', 'Come with my slide.'],
        correctIndex: 0,
        explanationBn: '"Walk someone through..." মানে ধাপে ধাপে বুঝিয়ে দেওয়া।',
      },
    ],
    accessTier: 'free',
  },
];
