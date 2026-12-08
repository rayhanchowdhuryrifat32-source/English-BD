export interface GrammarCenterTopic {
  id: string;
  order: number;
  levelTag?: 'Zero Basic' | 'Core Grammar';
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  explanationBn: string;
  rules: { titleBn: string; formula: string; noteBn: string }[];
  examples: { english: string; pronunciationBn: string; bangla: string }[];
  practicePromptBn: string;
  quiz: {
    questionBn: string;
    options: string[];
    correctIndex: number;
    explanationBn: string;
  }[];
}

export const GRAMMAR_CENTER_TOPICS: GrammarCenterTopic[] = [
  {
    id: 'grammar-be-verbs',
    order: 1,
    levelTag: 'Zero Basic',
    titleBn: 'শূন্য থেকে শুরু: Am, Is, Are ও Was, Were',
    titleEn: 'Be Verbs (Am / Is / Are)',
    summaryBn: 'আমি কে, তুমি কেমন, সে কোথায় — একদম শূন্য থেকে প্রথম বাক্য বানানোর মূল সূত্র।',
    explanationBn: 'যারা ইংরেজি একদম শুরু থেকে শিখছেন, তাঁদের প্রথম ও সবচেয়ে জরুরি শব্দ হলো Am, Is, Are (বর্তমান অবস্থা) এবং Was, Were (অতীত অবস্থা)। শুধু মনে রাখুন: I-এর সাথে Am, একজন হলে Is, এবং একের বেশি বা You হলে Are বসে।',
    rules: [
      { titleBn: 'বর্তমান (Am / Is / Are)', formula: 'I am · He/She/It is · You/We/They are', noteBn: 'যেমন: I am a student. He is happy. You are smart.' },
      { titleBn: 'না-বোধক ও প্রশ্ন', formula: 'is not (isn’t) · Am I / Is he / Are you?', noteBn: 'প্রশ্ন করতে শুধু Am/Is/Are-কে শুরুতে আনুন: Are you ready?' },
    ],
    examples: [
      { english: 'I am ready to learn English.', pronunciationBn: 'আই অ্যাম রেডি টু লার্ন ইংলিশ।', bangla: 'আমি ইংরেজি শেখার জন্য প্রস্তুত।' },
      { english: 'She is very kind and helpful.', pronunciationBn: 'শি ইজ ভেরি কাইন্ড অ্যান্ড হেল্পফুল।', bangla: 'সে খুবই দয়ালু ও সাহায্যকারী।' },
      { english: 'We were happy yesterday.', pronunciationBn: 'উই ওয়্যার হ্যাপি ইয়েস্টারডে।', bangla: 'গতকাল আমরা খুশি ছিলাম।' },
    ],
    practicePromptBn: 'নিজের নাম ও অনুভূতি দিয়ে ২টি বাক্য বলুন: "I am ___." এবং "Today I am ___."',
    quiz: [
      {
        questionBn: '"We ___ proud of your progress." — শূন্যস্থানে কী বসবে?',
        options: ['are', 'is', 'am', 'was'],
        correctIndex: 0,
        explanationBn: 'We (আমরা) বহুবচন, তাই বর্তমান কালে এর সাথে "are" বসে।',
      },
      {
        questionBn: '"She ___ my teacher." — সঠিক শব্দ কোনটি?',
        options: ['is', 'are', 'am', 'were'],
        correctIndex: 0,
        explanationBn: 'She একজন ব্যক্তি (3rd person singular), তাই "is" বসে।',
      },
    ],
  },
  {
    id: 'grammar-have-do',
    order: 2,
    levelTag: 'Zero Basic',
    titleBn: 'বেসিক ভিত্তি: Have / Has ও Do / Does / Did',
    titleEn: 'Have / Has & Do / Does',
    summaryBn: 'কোনো কিছু "আছে" বোঝাতে Have/Has এবং না-বোধক বা প্রশ্ন করতে Do/Does/Did-এর সহজ নিয়ম।',
    explanationBn: 'আপনার হাতে বা মালিকানায় কিছু থাকলে Have/Has বসে (I have a pen, He has time)। আর সাধারণ কাজের বাক্যে "না" বলতে বা প্রশ্ন করতে Do (I/You/We/They), Does (He/She/It) এবং অতীতে Did ব্যবহার করা হয়।',
    rules: [
      { titleBn: 'Have vs Has (থাকা/আছে)', formula: 'I/You/We/They + have · He/She/It + has', noteBn: 'অতীতে সবার সাথেই had বসে: I had a book.' },
      { titleBn: 'Do / Does (প্রশ্ন ও না)', formula: 'Do not (don’t) · Does not (doesn’t)', noteBn: 'He doesn’t know (Does থাকলে মূল verb-এ s যোগ হয় না)।' },
    ],
    examples: [
      { english: 'I have a dream to speak fluently.', pronunciationBn: 'আই হ্যাভ আ ড্রিম টু স্পিক ফ্লুয়েন্টলি।', bangla: 'আমার স্বপ্ন আছে সাবলীলভাবে কথা বলার।' },
      { english: 'Do you like tea or coffee?', pronunciationBn: 'ডু ইউ লাইক টি অর কফি?', bangla: 'তুমি কি চা না কফি পছন্দ করো?' },
      { english: 'She does not give up easily.', pronunciationBn: 'শি ডাজ নট গিভ আপ ইজিলি।', bangla: 'সে সহজে হাল ছাড়ে না।' },
    ],
    practicePromptBn: 'আপনার কাছে যা আছে তা নিয়ে বলুন: "I have ___." এবং বন্ধুকে প্রশ্ন করুন: "Do you have ___?"',
    quiz: [
      {
        questionBn: '"Rahim ___ a good notebook." — শূন্যস্থানে কী হবে?',
        options: ['has', 'have', 'are', 'do'],
        correctIndex: 0,
        explanationBn: 'Rahim একজন ব্যক্তি (He), তাই এর সাথে "has" বসে।',
      },
      {
        questionBn: '"___ she live in Dhaka?" — সঠিক প্রশ্ন কী হবে?',
        options: ['Does', 'Do', 'Is', 'Have'],
        correctIndex: 0,
        explanationBn: 'She-এর সাথে সাধারণ কাজের প্রশ্ন করতে শুরুতে "Does" বসে।',
      },
    ],
  },
  {
    id: 'grammar-demonstratives',
    order: 3,
    levelTag: 'Zero Basic',
    titleBn: 'কাছের-দূরের বস্তু: This, That, These, Those ও Plural',
    titleEn: 'This / That & Singular-Plural',
    summaryBn: 'কাছের ও দূরের একটি বা অনেকগুলো জিনিস দেখিয়ে বলার সহজ ইংরেজি কৌশল।',
    explanationBn: 'কোনো কিছু দেখিয়ে কথা বলতে This (কাছের ১টি), That (দূরের ১টি), These (কাছের অনেকগুলো) এবং Those (দূরের অনেকগুলো) ব্যবহৃত হয়। সাধারণত শব্দের শেষে s/es যোগ করে বহুবচন (Plural) করা হয়।',
    rules: [
      { titleBn: 'একটি জিনিস (Singular)', formula: 'This is (কাছে) · That is (দূরে)', noteBn: 'This is my phone. That is a tree.' },
      { titleBn: 'অনেক জিনিস (Plural)', formula: 'These are (কাছে) · Those are (দূরে)', noteBn: 'These are my books. Those are stars.' },
    ],
    examples: [
      { english: 'This lesson is easy to understand.', pronunciationBn: 'দিস লেসন ইজ ইজি টু আন্ডারস্ট্যান্ড।', bangla: 'এই পাঠটি বোঝা সহজ।' },
      { english: 'These words are very useful.', pronunciationBn: 'দিজ ওয়ার্ডস আর ভেরি ইউজফুল।', bangla: 'এই শব্দগুলো খুবই দরকারি।' },
    ],
    practicePromptBn: 'হাতের কাছের ১টি জিনিস দেখিয়ে "This is..." এবং দূরের ২টি জিনিস দেখিয়ে "Those are..." বলুন।',
    quiz: [
      {
        questionBn: 'কাছের একাধিক বই দেখিয়ে কোনটি বলবেন?',
        options: ['These are my books.', 'This are my books.', 'That are my books.', 'Those is my books.'],
        correctIndex: 0,
        explanationBn: 'কাছের একের বেশি জিনিস বোঝাতে "These are" ব্যবহৃত হয়।',
      },
    ],
  },
  {
    id: 'grammar-modals',
    order: 4,
    levelTag: 'Zero Basic',
    titleBn: 'কাজের ক্ষমতা ও ভদ্রতা: Can, Could, Should, Must, May',
    titleEn: 'Modal Verbs (Can / Should / Must)',
    summaryBn: 'পারা (Can), ভদ্র অনুরোধ (Could), উচিত (Should) ও অবশ্যই (Must) বলার ম্যাজিক সূত্র।',
    explanationBn: 'Modal Verb খুব সহজ কারণ I, You, He, They সবার সাথেই একই রূপ বসে এবং এদের পর সবসময় মূল Verb (V1) বসে—কোনো s/es বা ing যোগ হয় না!',
    rules: [
      { titleBn: 'Can / Could (পারা ও ভদ্র অনুরোধ)', formula: 'Subject + can/could + V1', noteBn: 'I can speak English. Could you help me?' },
      { titleBn: 'Should / Must (উচিত ও বাধ্যতামূলক)', formula: 'Subject + should/must + V1', noteBn: 'You should try. We must respect elders.' },
    ],
    examples: [
      { english: 'I can learn anything step by step.', pronunciationBn: 'আই ক্যান লার্ন এনিথিং স্টেপ বাই স্টেপ।', bangla: 'আমি ধাপে ধাপে সবকিছু শিখতে পারি।' },
      { english: 'You should appreciate your small efforts.', pronunciationBn: 'ইউ শুড অ্যাপ্রিশিয়েট ইয়োর স্মল এফর্টস।', bangla: 'তোমার নিজের ছোট প্রচেষ্টাকেও প্রশংসা করা উচিত।' },
    ],
    practicePromptBn: '"I can ___" দিয়ে নিজের একটি দক্ষতা এবং "I should ___" দিয়ে একটি ভালো অভ্যাস বলুন।',
    quiz: [
      {
        questionBn: '"She can ___ English clearly." — শূন্যস্থানে কী বসবে?',
        options: ['speak', 'speaks', 'speaking', 'spoke'],
        correctIndex: 0,
        explanationBn: 'Can/Could/Should/Must-এর পর মূল Verb-এর প্রথম রূপ (speak) বসে, s যোগ হয় না।',
      },
    ],
  },
  {
    id: 'grammar-noun',
    order: 5,
    levelTag: 'Core Grammar',
    titleBn: 'Noun (বিশেষ্য)',
    titleEn: 'Noun',
    summaryBn: 'ব্যক্তি, বস্তু, স্থান বা ধারণার নাম বোঝায় এমন শব্দ।',
    explanationBn: 'কোনো ব্যক্তি (Rahim), স্থান (Dhaka), বস্তু (Book), প্রাণী বা গুণ-অবস্থার (Honesty) নামকেই Noun বলে।',
    rules: [
      { titleBn: 'Proper Noun (নির্দিষ্ট নাম)', formula: 'Capital letter শুরু', noteBn: 'যেমন: Bangladesh, Dhaka, Hasan।' },
      { titleBn: 'Countable vs Uncountable', formula: 'a book / books vs water', noteBn: 'যা গোনা যায় তা Countable, আর water, rice, advice হলো Uncountable।' },
    ],
    examples: [
      { english: 'Dhaka is a busy city.', pronunciationBn: 'ঢাকা ইজ আ বিজি সিটি।', bangla: 'ঢাকা একটি ব্যস্ত শহর।' },
      { english: 'Honesty brings respect.', pronunciationBn: 'অনেস্টি ব্রিংস রেসপেক্ট।', bangla: 'সততা সম্মান বয়ে আনে।' },
    ],
    practicePromptBn: 'আপনার আশেপাশের ৫টি Countable ও ২টি Uncountable Noun মনে মনে বলুন।',
    quiz: [
      {
        questionBn: 'নিচের কোনটি Uncountable Noun?',
        options: ['Water', 'Pen', 'Apple', 'Chair'],
        correctIndex: 0,
        explanationBn: 'Water (পানি) গোনা যায় না, তাই এটি Uncountable Noun এবং এর সাথে "waters" হয় না।',
      },
    ],
  },
  {
    id: 'grammar-pronoun',
    order: 6,
    titleBn: 'Pronoun (সর্বনাম)',
    titleEn: 'Pronoun',
    summaryBn: 'নামের পুনরাবৃত্তি এড়াতে Noun-এর পরিবর্তে বসা শব্দ।',
    explanationBn: 'একই নাম বারবার না বলে I, You, He, She, It, We, They কিংবা My, His, Her, Their ব্যবহার করা হয়।',
    rules: [
      { titleBn: 'Subject Pronoun', formula: 'I, We, You, He, She, It, They', noteBn: 'বাক্যের শুরুতে কর্তা হিসেবে বসে।' },
      { titleBn: 'Object & Possessive', formula: 'Me / My, Him / His, Her / Her', noteBn: 'ক্রিয়ার পরে Object (Give me) এবং মালিকানায় Possessive (My book)।' },
    ],
    examples: [
      { english: 'Karim is my friend. He lives nearby.', pronunciationBn: 'করিম ইজ মাই ফ্রেন্ড। হি লিভস নিয়ারবাই।', bangla: 'করিম আমার বন্ধু। সে কাছাকাছি থাকে।' },
      { english: 'Please send it to them.', pronunciationBn: 'প্লিজ সেন্ড ইট টু দেম।', bangla: 'দয়া করে এটি তাদের কাছে পাঠান।' },
    ],
    practicePromptBn: '"Rina is a doctor. Rina helps patients." — দ্বিতীয় Rina বদলে কী বসবে?',
    quiz: [
      {
        questionBn: '"আমাকে বইটি দাও" — সঠিক Pronoun কোনটি?',
        options: ['Give me the book.', 'Give I the book.', 'Give my the book.', 'Give mine the book.'],
        correctIndex: 0,
        explanationBn: 'Verb-এর পর Object হিসেবে "me" বসে, "I" নয়।',
      },
    ],
  },
  {
    id: 'grammar-verb',
    order: 7,
    titleBn: 'Verb (ক্রিয়া)',
    titleEn: 'Verb',
    summaryBn: 'কোনো কাজ করা, হওয়া বা থাকা বোঝায় এমন শব্দ।',
    explanationBn: 'ইংরেজি বাক্যের প্রাণ হলো Verb। Verb ছাড়া কোনো পূর্ণাঙ্গ ইংরেজি বাক্য হয় না।',
    rules: [
      { titleBn: 'Action Verb', formula: 'speak, write, walk, learn', noteBn: 'কাজ করা বোঝায়।' },
      { titleBn: 'Auxiliary (সাহায্যকারী)', formula: 'am/is/are, do/does, have/has, can/will', noteBn: 'কাল, না-বোধক ও প্রশ্ন তৈরিতে সাহায্য করে।' },
    ],
    examples: [
      { english: 'I practice English daily.', pronunciationBn: 'আই প্র্যাকটিস ইংলিশ ডেইলি।', bangla: 'আমি প্রতিদিন ইংরেজি অনুশীলন করি।' },
      { english: 'She can speak clearly.', pronunciationBn: 'শি ক্যান স্পিক ক্লিয়ারলি।', bangla: 'সে স্পষ্টভাবে কথা বলতে পারে।' },
    ],
    practicePromptBn: 'প্রতিদিনের ৫টি Verb (wake up, eat, study, work, sleep) দিয়ে এক একটি বাক্য বলুন।',
    quiz: [
      {
        questionBn: '"She ___ English very well." — শূন্যস্থানে কী বসবে?',
        options: ['speaks', 'speak', 'speaking', 'spoken'],
        correctIndex: 0,
        explanationBn: 'Present Simple-এ He/She/It-এর পর মূল Verb-এর সাথে s/es যোগ হয়।',
      },
    ],
  },
  {
    id: 'grammar-adjective',
    order: 8,
    titleBn: 'Adjective (বিশেষণ)',
    titleEn: 'Adjective',
    summaryBn: 'Noun বা Pronoun-এর দোষ, গুণ, অবস্থা বা সংখ্যা প্রকাশ করে।',
    explanationBn: 'কেমন, কতটুকু বা কোন ধরনের — এই প্রশ্নগুলোর উত্তর দেয় Adjective (যেমন: good, tall, cold, helpful)।',
    rules: [
      { titleBn: 'Noun-এর আগে', formula: 'Adjective + Noun', noteBn: 'a smart student, hot tea।' },
      { titleBn: 'Be Verb-এর পরে', formula: 'Subject + is/are + Adjective', noteBn: 'The weather is pleasant.' },
    ],
    examples: [
      { english: 'It is a sunny morning.', pronunciationBn: 'ইট ইজ আ সানি মর্নিং।', bangla: 'এটি একটি রোদ্রোজ্জ্বল সকাল।' },
      { english: 'This lesson is very helpful.', pronunciationBn: 'দিস লেসন ইজ ভেরি হেল্পফুল।', bangla: 'এই পাঠটি খুবই উপকারী।' },
    ],
    practicePromptBn: 'আপনার পছন্দের একটি জায়গা বা খাবার বর্ণনা করতে ৩টি Adjective ব্যবহার করুন।',
    quiz: [
      {
        questionBn: '"He is a ___ boy." — শূন্যস্থানে কোনটি Adjective?',
        options: ['honest', 'honesty', 'run', 'quickly'],
        correctIndex: 0,
        explanationBn: 'Honest একটি গুণবাচক Adjective; honesty হলো Noun।',
      },
    ],
  },
  {
    id: 'grammar-adverb',
    order: 9,
    titleBn: 'Adverb (ক্রিয়া-বিশেষণ)',
    titleEn: 'Adverb',
    summaryBn: 'কাজটি কীভাবে, কখন বা কোথায় ঘটে তা বোঝায়।',
    explanationBn: 'অধিকাংশ Adverb-এর শেষে -ly থাকে (slowly, clearly, politely), এছাড়া always, today, here-ও Adverb।',
    rules: [
      { titleBn: 'Adjective + ly', formula: 'slow → slowly, polite → politely', noteBn: 'কাজের ধরন বোঝাতে Verb-কে বিশেষায়িত করে।' },
      { titleBn: 'Frequency Adverbs', formula: 'always, usually, sometimes, never', noteBn: 'কাজটি কত ঘনঘন হয় তা বোঝায়; মূল Verb-এর আগে বসে।' },
    ],
    examples: [
      { english: 'Please speak slowly.', pronunciationBn: 'প্লিজ স্পিক স্লোলি।', bangla: 'দয়া করে ধীরে বলুন।' },
      { english: 'He always arrives on time.', pronunciationBn: 'হি অলওয়েজ অ্যারাইভস অন টাইম।', bangla: 'সে সবসময় সময়মতো পৌঁছায়।' },
    ],
    practicePromptBn: 'Clearly এবং Carefully ব্যবহার করে দুটি অনুরোধের বাক্য বলুন।',
    quiz: [
      {
        questionBn: 'সঠিক বাক্য কোনটি?',
        options: ['She drives carefully.', 'She drives careful.', 'She careful drives.', 'She driving careful.'],
        correctIndex: 0,
        explanationBn: 'Drive (Verb)-কে বর্ণনা করতে Adjective "careful" নয়, Adverb "carefully" বসে।',
      },
    ],
  },
  {
    id: 'grammar-preposition',
    order: 10,
    titleBn: 'Preposition (পদান্বয়ী অব্যয়)',
    titleEn: 'Preposition',
    summaryBn: 'স্থান, সময় ও দিকের সম্পর্ক বোঝাতে Noun-এর আগে বসে (In, On, At)।',
    explanationBn: 'সময় ও স্থানের ক্ষেত্রে In (বড়/মাস/বছর), On (দিন/তারিখ/তল) এবং At (নির্দিষ্ট সময়/ছোট স্থান) সবচেয়ে জরুরি।',
    rules: [
      { titleBn: 'সময়ের সূত্র', formula: 'At 7 AM · On Monday · In January / 2026', noteBn: 'নির্দিষ্ট ঘড়ির সময় = at, বার/তারিখ = on, মাস/বছর/ঋতু = in।' },
      { titleBn: 'স্থানের সূত্র', formula: 'At home · On the table · In Bangladesh', noteBn: 'পৃষ্ঠতলের ওপর = on, কোনো কিছুর ভেতরে বা বড় শহর/দেশ = in।' },
    ],
    examples: [
      { english: 'My class starts at 9 AM on Sunday.', pronunciationBn: 'মাই ক্লাস স্টার্টস অ্যাট নাইন এএম অন সানডে।', bangla: 'আমার ক্লাস রবিবার সকাল ৯টায় শুরু হয়।' },
      { english: 'The keys are on the desk.', pronunciationBn: 'দ্য কিজ আর অন দ্য ডেস্ক।', bangla: 'চাবিগুলো ডেস্কের ওপর আছে।' },
    ],
    practicePromptBn: 'আপনার জন্মমাস (in), প্রিয় বার (on) ও ঘুম থেকে ওঠার সময় (at) দিয়ে একটি বাক্য বলুন।',
    quiz: [
      {
        questionBn: '"The meeting is ___ Monday morning." — সঠিক Preposition কী?',
        options: ['on', 'at', 'in', 'to'],
        correctIndex: 0,
        explanationBn: 'দিন বা বারের নামের আগে সবসময় "on" বসে।',
      },
    ],
  },
  {
    id: 'grammar-article',
    order: 11,
    titleBn: 'Article (A, An, The)',
    titleEn: 'Article',
    summaryBn: 'নির্দিষ্ট বা অনির্দিষ্ট বস্তু/ব্যক্তি বোঝাতে A, An, The-এর ব্যবহার।',
    explanationBn: 'বানান নয়, প্রথম ধ্বনির উচ্চারণ Vowel সাউন্ড (অ/আ/ই/উ/এ/ও) হলে An এবং Consonant সাউন্ড হলে A বসে; নির্দিষ্ট হলে The।',
    rules: [
      { titleBn: 'A vs An (ধ্বনি সূত্র)', formula: 'an honest man, a university', noteBn: 'Honest-এ "অ" ধ্বনি তাই An; University-তে "ইউ" ধ্বনি তাই A।' },
      { titleBn: 'The (নির্দিষ্ট)', formula: 'the sun, the book you gave me', noteBn: 'পৃথিবীতে একক জিনিস ও পূর্বে আলোচিত নির্দিষ্ট বস্তুর আগে।' },
    ],
    examples: [
      { english: 'She waited for an hour.', pronunciationBn: 'শি ওয়েইটেড ফর অ্যান আওয়ার।', bangla: 'সে এক ঘণ্টা অপেক্ষা করেছিল।' },
      { english: 'He is studying at a university.', pronunciationBn: 'হি ইজ স্টাডিং অ্যাট আ ইউনিভার্সিটি।', bangla: 'সে একটি বিশ্ববিদ্যালয়ে পড়াশোনা করছে।' },
    ],
    practicePromptBn: 'Hour, Umbrella, European, Honest — এগুলোর আগে A না An বসবে বলুন।',
    quiz: [
      {
        questionBn: '"He is ___ honest officer." — শূন্যস্থানে কী বসবে?',
        options: ['an', 'a', 'the', 'no article'],
        correctIndex: 0,
        explanationBn: 'Honest উচ্চারণে H অনুচ্চারিত থাকে ("অনেস্ট"), তাই এর আগে "an" বসে।',
      },
    ],
  },
  {
    id: 'grammar-tense',
    order: 12,
    titleBn: 'Tense (কাল — Present, Past, Future)',
    titleEn: 'Tense',
    summaryBn: 'কাজটি কখন ঘটে — বর্তমান, অতীত না ভবিষ্যৎ, তা নির্ধারণের নিয়ম।',
    explanationBn: 'কথা বলার ৮০% ক্ষেত্রে Simple Present, Present Continuous, Simple Past এবং Simple Future যথেষ্ট।',
    rules: [
      { titleBn: 'Present Simple & Continuous', formula: 'I work daily / I am working now', noteBn: 'অভ্যাস = Verb base; এখন চলমান = am/is/are + V-ing।' },
      { titleBn: 'Past Simple & Future', formula: 'I visited Sylhet yesterday / I will go tomorrow', noteBn: 'অতীতে শেষ = V2; ভবিষ্যৎ = will + V1।' },
    ],
    examples: [
      { english: 'I finished my homework an hour ago.', pronunciationBn: 'আই ফিনিশড মাই হোমওয়ার্ক অ্যান আওয়ার অ্যাগো।', bangla: 'আমি এক ঘণ্টা আগে আমার বাড়ির কাজ শেষ করেছি।' },
      { english: 'We will start the new lesson tomorrow.', pronunciationBn: 'উই উইল স্টার্ট দ্য নিউ লেসন টুমরো।', bangla: 'আমরা আগামীকাল নতুন পাঠ শুরু করব।' },
    ],
    practicePromptBn: 'গতকাল যা করেছেন (Past) ও আগামীকাল যা করবেন (Future) এমন দুটি বাক্য বলুন।',
    quiz: [
      {
        questionBn: '"Yesterday I ___ a nice movie." — শূন্যস্থানে কী হবে?',
        options: ['watched', 'watch', 'am watching', 'will watch'],
        correctIndex: 0,
        explanationBn: '"Yesterday" থাকায় অতীতকাল (Past Simple: watched) বসবে।',
      },
    ],
  },
  {
    id: 'grammar-voice',
    order: 13,
    titleBn: 'Voice (Active ও Passive Voice)',
    titleEn: 'Voice',
    summaryBn: 'কর্তা নিজে কাজ করছে (Active) নাকি কাজটি কারো দ্বারা হচ্ছে (Passive)।',
    explanationBn: 'অফিশিয়াল নোটিশ ও সংবাদে Passive Voice খুব ব্যবহৃত হয় (যেমন: "English is spoken worldwide")।',
    rules: [
      { titleBn: 'Active কাঠামো', formula: 'Subject + Verb + Object', noteBn: 'Rahim wrote the email.' },
      { titleBn: 'Passive কাঠামো', formula: 'Object + be + V3 + (by Subject)', noteBn: 'The email was written by Rahim.' },
    ],
    examples: [
      { english: 'Tea is grown in Sylhet.', pronunciationBn: 'টি ইজ গ্রোন ইন সিলেট।', bangla: 'সিলেটে চা উৎপাদিত হয়।' },
      { english: 'The room was cleaned this morning.', pronunciationBn: 'দ্য রুম ওয়াজ ক্লিন্ড দিস মর্নিং।', bangla: 'আজ সকালে ঘরটি পরিষ্কার করা হয়েছিল।' },
    ],
    practicePromptBn: '"Someone stole my bag" বাক্যটিকে Passive-এ বলুন ("My bag was...")।',
    quiz: [
      {
        questionBn: '"English ___ all over the world." (Passive রূপ)',
        options: ['is spoken', 'speaks', 'is speaking', 'was speak'],
        correctIndex: 0,
        explanationBn: 'Passive-এ be verb + Verb-এর 3rd form (spoken) বসে।',
      },
    ],
  },
  {
    id: 'grammar-narration',
    order: 14,
    titleBn: 'Narration (Direct ও Indirect Speech)',
    titleEn: 'Narration',
    summaryBn: 'কারো বলা কথা হুবহু না বলে নিজের ভাষায় পরোক্ষভাবে উপস্থাপন।',
    explanationBn: 'Direct speech-এ উদ্ধৃতিচিহ্ন ("...") থাকে, আর Indirect speech-এ that/if দিয়ে Tense সাধারণত এক ধাপ অতীতে যায়।',
    rules: [
      { titleBn: 'Assertive পরিবর্তন', formula: 'said to → told + that', noteBn: 'He said, "I am busy." → He said that he was busy.' },
      { titleBn: 'Question পরিবর্তন', formula: 'said → asked + if / wh-word', noteBn: 'She asked me where I lived.' },
    ],
    examples: [
      { english: 'He told me that he would come soon.', pronunciationBn: 'হি টোল্ড মি দ্যাট হি উড কাম সুন।', bangla: 'সে আমাকে বলেছিল যে সে শীঘ্রই আসবে।' },
      { english: 'The teacher asked if we understood.', pronunciationBn: 'দ্য টিচার আস্কড ইফ উই আন্ডারস্টুড।', bangla: 'শিক্ষক জিজ্ঞাসা করলেন আমরা বুঝেছি কি না।' },
    ],
    practicePromptBn: 'বন্ধু বলেছে "I like coffee" — এটি তৃতীয় ব্যক্তিকে Indirect Speech-এ বলুন।',
    quiz: [
      {
        questionBn: 'He said, "I am happy." — Indirect speech কোনটি?',
        options: ['He said that he was happy.', 'He said that he is happy.', 'He told that I was happy.', 'He asked he was happy.'],
        correctIndex: 0,
        explanationBn: 'Reporting verb past-এ (said) থাকলে ভেতরের "am" বদলে "was" হয়।',
      },
    ],
  },
  {
    id: 'grammar-sentence-structure',
    order: 15,
    titleBn: 'Sentence Structure (Simple, Complex, Compound)',
    titleEn: 'Sentence Structure',
    summaryBn: 'ছোট বাক্য ও একাধিক যুক্ত বাক্য সাজানোর নির্ভুল ফর্মুলা।',
    explanationBn: 'সহজ কথা বলার জন্য Simple (S+V+O), দুটি সমান ধারণা জোড়া দিতে Compound (and/but/so) এবং কারণ বা শর্ত বোঝাতে Complex (because/if/when) ব্যবহৃত হয়।',
    rules: [
      { titleBn: 'Compound Connectors', formula: 'and, but, or, so', noteBn: 'I tried hard, and I succeeded.' },
      { titleBn: 'Complex Connectors', formula: 'because, although, when, if', noteBn: 'I stayed home because it was raining.' },
    ],
    examples: [
      { english: 'I wanted to go out, but it started raining.', pronunciationBn: 'আই ওয়ান্টেড টু গো আউট, বাট ইট স্টার্টেড রেইনিং।', bangla: 'আমি বাইরে যেতে চেয়েছিলাম, কিন্তু বৃষ্টি শুরু হলো।' },
      { english: 'When I reached the station, the train arrived.', pronunciationBn: 'হোয়েন আই রিচড দ্য স্টেশন, দ্য ট্রেন অ্যারাইভড।', bangla: 'আমি যখন স্টেশনে পৌঁছালাম, তখন ট্রেন এল।' },
    ],
    practicePromptBn: '"but" এবং "because" ব্যবহার করে দুটি বাক্য তৈরি করুন।',
    quiz: [
      {
        questionBn: 'কারণ ব্যাখ্যা করতে কোন সংযোগকারী শব্দ ব্যবহার করা হয়?',
        options: ['because', 'but', 'or', 'unless'],
        correctIndex: 0,
        explanationBn: '"কারণ" বোঝাতে because বসে।',
      },
    ],
  },
  {
    id: 'grammar-conditionals',
    order: 16,
    titleBn: 'Conditional Sentences (If যুক্ত শর্তবোধক বাক্য)',
    titleEn: 'Conditional Sentences',
    summaryBn: '"যদি এমন হয়, তবে এমন হবে" — শর্ত ও সম্ভাব্য ফলাফল প্রকাশের নিয়ম।',
    explanationBn: 'বাস্তব সম্ভাবনার জন্য First Conditional (If + Present, will + V1) এবং কল্পনার জন্য Second Conditional (If + Past, would + V1) খুব কাজের।',
    rules: [
      { titleBn: '1st Conditional (বাস্তব সম্ভাবনা)', formula: 'If + Present Simple, ... will + V1', noteBn: 'If you practice, you will improve.' },
      { titleBn: '2nd Conditional (কাল্পনিক অবস্থা)', formula: 'If + Past Simple, ... would + V1', noteBn: 'If I had more time, I would read more.' },
    ],
    examples: [
      { english: 'If you study daily, you will speak confidently.', pronunciationBn: 'ইফ ইউ স্টাডি ডেইলি, ইউ উইল স্পিক কনফিডেন্টলি।', bangla: 'যদি তুমি প্রতিদিন পড়ো, তবে আত্মবিশ্বাসের সাথে কথা বলতে পারবে।' },
      { english: 'If I were you, I would apply today.', pronunciationBn: 'ইফ আই ওয়্যার ইউ, আই উড অ্যাপ্লাই টুডে।', bangla: 'আমি তোমার জায়গায় থাকলে আজই আবেদন করতাম।' },
    ],
    practicePromptBn: '"If I go abroad, I will..." বাক্যটি সম্পূর্ণ করুন।',
    quiz: [
      {
        questionBn: '"If it rains, we ___ at home."',
        options: ['will stay', 'stayed', 'would stayed', 'staying'],
        correctIndex: 0,
        explanationBn: 'First Conditional-এ If clause-এ Present Simple থাকলে মূল অংশে will + verb বসে।',
      },
    ],
  },
  {
    id: 'grammar-questions',
    order: 17,
    titleBn: 'Question Formation (প্রশ্ন তৈরি করা)',
    titleEn: 'Question Formation',
    summaryBn: 'হ্যাঁ/না প্রশ্ন এবং What, Where, When, Why, How দিয়ে প্রশ্ন গঠন।',
    explanationBn: 'প্রশ্নের ক্ষেত্রে সাহায্যকারী ক্রিয়া (Do/Does/Did/Am/Is/Are/Can) সবসময় Subject-এর আগে বসে। Wh-প্রশ্নে সবার শুরুতে Wh-word থাকে।',
    rules: [
      { titleBn: 'Yes/No সূত্র', formula: 'Auxiliary + Subject + Main Verb?', noteBn: 'Do you understand? / Can you help me?' },
      { titleBn: 'Wh-Question সূত্র', formula: 'Wh-word + Auxiliary + Subject + Verb?', noteBn: 'Where do you work? / Why are you late?' },
    ],
    examples: [
      { english: 'What time does the bus leave?', pronunciationBn: 'হোয়াট টাইম ডাজ দ্য বাস লিভ?', bangla: 'বাসটি কয়টায় ছাড়ে?' },
      { english: 'How long have you been waiting?', pronunciationBn: 'হাউ লং হ্যাভ ইউ বিন ওয়েইটিং?', bangla: 'আপনি কতক্ষণ ধরে অপেক্ষা করছেন?' },
    ],
    practicePromptBn: 'How much ও Where ব্যবহার করে দৈনন্দিন জীবনের ২টি প্রশ্ন তৈরি করুন।',
    quiz: [
      {
        questionBn: 'ব্যাকরণগতভাবে সঠিক প্রশ্ন কোনটি?',
        options: ['Where are you going?', 'Where you are going?', 'You are going where?', 'Going where you?'],
        correctIndex: 0,
        explanationBn: 'ইংরেজি প্রশ্নে Subject (you)-এর আগে সাহায্যকারী verb (are) বসতে হয়।',
      },
    ],
  },
  {
    id: 'grammar-right-form-verbs',
    order: 18,
    titleBn: 'Right Form of Verbs (ক্রিয়ার সঠিক রূপ)',
    titleEn: 'Right Form of Verbs',
    summaryBn: 'Subject ও সময়ের সাথে মিলিয়ে Verb-এর নির্ভুল রূপ ব্যবহার।',
    explanationBn: 'পরীক্ষায় ও লেখায় সবচেয়ে বেশি ভুল হয় Right Form of Verbs-এ। Modal (can/must/should)-এর পর V1 এবং "to"-এর পর সাধারণত V1 বসে।',
    rules: [
      { titleBn: '3rd Person Singular', formula: 'He/She/It + V(s/es)', noteBn: 'Present indefinite-এ he goes, she teaches।' },
      { titleBn: 'Modal & Preposition সূত্র', formula: 'can/will + V1 · for/of/without + V-ing', noteBn: 'You should study / Thank you for helping me।' },
    ],
    examples: [
      { english: 'She goes to college by bus.', pronunciationBn: 'শি গোজ টু কলেজ বাই বাস।', bangla: 'সে বাসে করে কলেজে যায়।' },
      { english: 'Thank you for helping me today.', pronunciationBn: 'থ্যাঙ্ক ইউ ফর হেল্পিং মি টুডে।', bangla: 'আজ আমাকে সাহায্য করার জন্য ধন্যবাদ।' },
    ],
    practicePromptBn: '"He must ___ (finish) the work" এবং "I enjoy ___ (read)" — সঠিক রূপ বলুন।',
    quiz: [
      {
        questionBn: '"We are looking forward to ___ you." — শূন্যস্থানে কী হবে?',
        options: ['meeting', 'meet', 'met', 'meets'],
        correctIndex: 0,
        explanationBn: '"Look forward to" ফ্রেজটির পর Verb+ing (meeting) বসে।',
      },
    ],
  },
];
