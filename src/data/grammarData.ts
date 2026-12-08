import { GrammarTopic } from '../types';

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'gr-articles',
    title: 'Articles: A, An, The',
    titleBn: 'আর্টিকেল ব্যবহারের সহজ নিয়ম (A, An, The)',
    category: 'Articles',
    difficulty: 'Beginner',
    shortSummaryBn: 'কখন একটি বোঝাতে a বা an বসবে এবং কখন নির্দিষ্ট করে বোঝাতে the বসবে তার সহজ কৌশল।',
    formula: 'a + consonant sound | an + vowel sound | the + specific item',
    ruleExplanationBn: [
      'একটি অনির্দিষ্ট জিনিস বোঝাতে "a" বা "an" বসে। শব্দের প্রথম উচ্চারণ Vowel সাউন্ড (অ, আ, ই, এ, ও) হলে "an" বসে, নাহলে "a" বসে।',
      'বানান নয়, শব্দের প্রথম উচ্চারণটাই আসল! যেমন: "an honest man" (উচ্চারণ অনেস্ট — তাই an) এবং "a university" (উচ্চারণ ইউ — তাই a)।',
      'যখন কোনো ব্যক্তি বা বস্তু আগে থেকেই পরিচিত, নির্দিষ্ট বা পৃথিবীতে একটিই আছে (যেমন: the sun, the UK, the book on the table), তখন "the" বসে।',
    ],
    commonMistake: {
      wrong: 'He is a honest person.',
      right: 'He is an honest person.',
      reasonBn: '"Honest" শব্দটিতে H অনুচ্চারিত (উচ্চারণ অনেস্ট), তাই শুরুতে স্বরবর্ণের ধ্বনি থাকায় "an" বসবে।',
    },
    examples: [
      {
        english: 'I need a pen and an umbrella.',
        bangla: 'আমার একটি কলম এবং একটি ছাতা দরকার।',
        phoneticBangla: 'আই নিড আ পেন অ্যান্ড অ্যান আমব্রেলা।',
        noteBn: 'Pen (প - ব্যঞ্জনধ্বনি) তাই a, Umbrella (আ - স্বরধ্বনি) তাই an।',
      },
      {
        english: 'She studies at a university in London.',
        bangla: 'সে লন্ডনের একটি বিশ্ববিদ্যালয়ে পড়াশোনা করে।',
        phoneticBangla: 'শি স্টাডিজ অ্যাট আ ইউনিভার্সিটি ইন লন্ডন।',
        noteBn: 'University-এর উচ্চারণ "ইউ" দিয়ে শুরু হওয়ায় এখানে "a" বসেছে।',
      },
      {
        english: 'Please close the door before you leave.',
        bangla: 'বের হওয়ার আগে দয়া করে দরজাটি বন্ধ করুন।',
        phoneticBangla: 'প্লিজ ক্লোজ দ্য ডোর বিফোর ইউ লিভ।',
        noteBn: 'নির্দিষ্ট দরজাটি বোঝাতে "the door" ব্যবহার হয়েছে।',
      },
    ],
  },
  {
    id: 'gr-present-simple-cont',
    title: 'Present Simple vs Continuous',
    titleBn: 'প্রতিদিনের অভ্যাস ও চলমান কাজ (Present Tense)',
    category: 'Tenses',
    difficulty: 'Beginner',
    shortSummaryBn: 'দৈনন্দিন অভ্যাস (I go) এবং ঠিক এই মুহূর্তে যা ঘটছে (I am going)-এর মধ্যে পার্থক্য।',
    formula: 'Habit: Subject + V1 (he/she + s/es) | Now: Subject + am/is/are + V-ing',
    ruleExplanationBn: [
      'প্রতিদিনের কাজ, অভ্যাস বা চিরন্তন সত্য বোঝাতে Present Simple (Subject + মূল verb) ব্যবহার করুন। Subject যদি He, She, It বা একজন ব্যক্তি হয়, তবে verb-এর শেষে s বা es যোগ করতে ভুলবেন না।',
      'ঠিক এই মুহূর্তে যে কাজটি চলছে তা বোঝাতে Present Continuous (am / is / are + verb-ing) ব্যবহার করুন।',
      'কখনোই অভ্যাস বোঝাতে "I am going to office every day" বলবেন না — বলুন "I go to the office every day"।',
    ],
    commonMistake: {
      wrong: 'She speak English very well.',
      right: 'She speaks English very well.',
      reasonBn: 'Present Simple-এ Subject যদি He/She/It হয়, তবে verb-এর শেষে অবশ্যই s/es যুক্ত হয়।',
    },
    examples: [
      {
        english: 'I drink a cup of tea every morning.',
        bangla: 'আমি প্রতিদিন সকালে এক কাপ চা পান করি।',
        phoneticBangla: 'আই ড্রিঙ্ক আ কাপ অব টি এভরি মর্নিং।',
      },
      {
        english: 'He works in a bank in Sylhet.',
        bangla: 'তিনি সিলেটের একটি ব্যাংকে কাজ করেন।',
        phoneticBangla: 'হি ওয়ার্কস ইন আ ব্যাংক ইন সিলেট।',
      },
      {
        english: 'I am practicing English pronunciation right now.',
        bangla: 'আমি ঠিক এখন ইংরেজি উচ্চারণ অনুশীলন করছি।',
        phoneticBangla: 'আই অ্যাম প্র্যাকটিসিং ইংলিশ প্রোনাউন্সিয়েশন রাইট নাউ।',
      },
    ],
  },
  {
    id: 'gr-past-vs-perfect',
    title: 'Past Simple & Present Perfect',
    titleBn: 'অতীতের কাজ ও সদ্য শেষ হওয়া কাজ (Past Tense)',
    category: 'Tenses',
    difficulty: 'Beginner',
    shortSummaryBn: 'নির্দিষ্ট অতীত সময়ে ঘটে যাওয়া কাজ (V2 / did) এবং ফলাফল এখনো বর্তমান এমন কাজ (have/has + V3)।',
    formula: 'Past: Subject + V2 (didn’t + V1) | Perfect: Subject + have/has + V3',
    ruleExplanationBn: [
      'গতকাল, গত বছর বা নির্দিষ্ট কোনো অতীত সময়ে ঘটেছে এমন ঘটনায় Past Simple (Verb-এর 2nd form) বসে। যেমন: yesterday, last week, in 2024 থাকলে সবসময় Past Simple হবে।',
      'না-বোধক বা প্রশ্নবোধক বাক্যে "did" বা "didn\'t" বসালে মূল verb আবার base form (V1)-এ ফিরে আসে! যেমন: "I didn\'t go" (কখনোই didn\'t went নয়)।',
      'কাজটি কিছুক্ষণ আগে শেষ হয়েছে কিন্তু সময় উল্লেখ নেই বা প্রভাব এখনো আছে, এমন ক্ষেত্রে have/has + Verb-এর 3rd form (V3) ব্যবহার করুন।',
    ],
    commonMistake: {
      wrong: 'Did you went to the market yesterday?',
      right: 'Did you go to the market yesterday?',
      reasonBn: 'বাক্যে একবার "Did" ব্যবহার হয়ে গেলে মূল verb সবসময় present/base form (go) হয়ে যায়।',
    },
    examples: [
      {
        english: 'I visited my uncle in Dhaka last Friday.',
        bangla: 'গত শুক্রবার আমি ঢাকায় আমার চাচার বাসায় গিয়েছিলাম।',
        phoneticBangla: 'আই ভিজিটেড মাই আঙ্কেল ইন ঢাকা লাস্ট ফ্রাইডে।',
      },
      {
        english: 'She did not receive my email yesterday.',
        bangla: 'সে গতকাল আমার ইমেইলটি পায়নি।',
        phoneticBangla: 'শি ডিড নট রিসিভ মাই ইমেইল ইয়েস্টারডে।',
      },
      {
        english: 'I have already finished my homework.',
        bangla: 'আমি ইতিমধ্যে আমার বাড়ির কাজ শেষ করে ফেলেছি।',
        phoneticBangla: 'আই হ্যাভ অলরেডি ফিনিশড মাই হোমওয়ার্ক।',
      },
    ],
  },
  {
    id: 'gr-future-will-going',
    title: 'Future: Will vs Going To',
    titleBn: 'ভবিষ্যতের কথা বলার নিয়ম (Will বনাম Going To)',
    category: 'Tenses',
    difficulty: 'Beginner',
    shortSummaryBn: 'হঠাৎ নেওয়া সিদ্ধান্তে "will" আর আগে থেকে ঠিক করা পরিকল্পনায় "going to" ব্যবহারের সহজ নিয়ম।',
    formula: 'Quick decision: Subject + will + V1 | Planned: am/is/are + going to + V1',
    ruleExplanationBn: [
      'কথা বলার মুহূর্তে হঠাৎ কোনো সিদ্ধান্ত নিলে বা কাউকে সাহায্য করার প্রতিশ্রুতি দিলে "will" বসে। যেমন: "I will help you."',
      'আগে থেকেই ঠিক করা কোনো পরিকল্পনা বা প্রস্তুতির কথা বলতে "am / is / are + going to + verb" ব্যবহার করলে ইংরেজি অনেক স্বাভাবিক শোনায়।',
      'ভবিষ্যতের কথায় will এবং going to উভয়ের পরেই verb-এর সহজ রূপ (V1) বসে।',
    ],
    commonMistake: {
      wrong: 'I will going to London next month.',
      right: 'I am going to London next month.',
      reasonBn: '"Will"-এর পরে সরাসরি "going" বসে না; পরিকল্পিত যাত্রায় "am going to" অথবা "will go to" বলতে হয়।',
    },
    examples: [
      {
        english: 'Wait a second, I will open the door.',
        bangla: 'এক সেকেন্ড দাঁড়ান, আমি দরজাটি খুলে দিচ্ছি।',
        phoneticBangla: 'ওয়েট আ সেকেন্ড, আই উইল ওপেন দ্য ডোর।',
      },
      {
        english: 'I am going to take the IELTS exam next year.',
        bangla: 'আমি আগামী বছর আইইএলটিএস পরীক্ষা দিতে যাচ্ছি।',
        phoneticBangla: 'আই অ্যাম গোয়িং টু টেক দ্য আইইএলটিএস এক্সাম নেক্সট ইয়ার।',
      },
      {
        english: 'She will call you back after lunch.',
        bangla: 'দুপুরের খাবারের পর তিনি আপনাকে ফিরতি কল করবেন।',
        phoneticBangla: 'শি উইল কল ইউ ব্যাক আফটার লাঞ্চ।',
      },
    ],
  },
  {
    id: 'gr-prepositions-in-on-at',
    title: 'Prepositions: In, On, At',
    titleBn: 'সময় ও স্থানের প্রিপজিশন (In, On, At)',
    category: 'Prepositions',
    difficulty: 'Beginner',
    shortSummaryBn: 'ঘড়ির সময়, দিন-তারিখ, মাস, বছর এবং বড় শহর বা ছোট জায়গার আগে সঠিক preposition বসানোর পিরামিড সূত্র।',
    formula: 'AT (exact time / spot) · ON (days / dates) · IN (months / years / cities)',
    ruleExplanationBn: [
      'AT: একদম নির্দিষ্ট ঘড়ির সময় (at 7:30 AM, at night) এবং নির্দিষ্ট ছোট স্থান বা ঠিকানায় (at the bus stop, at home) বসে।',
      'ON: যেকোনো বার বা তারিখ (on Monday, on 16th December) এবং কোনো কিছুর উপরের তল (on the table) বোঝাতে বসে।',
      'IN: মাস, বছর, ঋতু বা দিনের বড় ভাগ (in May, in 2026, in the morning) এবং বড় শহর বা দেশের নামের আগে (in Sylhet, in Bangladesh) বসে।',
    ],
    commonMistake: {
      wrong: 'My flight is in Monday at morning.',
      right: 'My flight is on Monday in the morning.',
      reasonBn: 'বারের নামের আগে সবসময় "on" বসে এবং সকাল/বিকেলের আগে "in the morning / in the afternoon" বসে।',
    },
    examples: [
      {
        english: 'The class starts at 9:00 AM sharp.',
        bangla: 'ক্লাসটি ঠিক সকাল ৯টায় শুরু হয়।',
        phoneticBangla: 'দ্য ক্লাস স্টার্টস অ্যাট নাইন এএম শার্প।',
      },
      {
        english: 'We have an appointment on Friday.',
        bangla: 'শুক্রবার আমাদের একটি অ্যাপয়েন্টমেন্ট আছে।',
        phoneticBangla: 'উই হ্যাভ অ্যান অ্যাপয়েন্টমেন্ট অন ফ্রাইডে।',
      },
      {
        english: 'She lives in Sylhet, Bangladesh.',
        bangla: 'তিনি বাংলাদেশের সিলেটে বসবাস করেন।',
        phoneticBangla: 'শি লিভস ইন সিলেট, বাংলাদেশ।',
      },
    ],
  },
  {
    id: 'gr-modals-polite',
    title: 'Polite Modals: Could, Would, Should',
    titleBn: 'ভদ্র অনুরোধ ও পরামর্শ (Can, Could, Should, Must)',
    category: 'Modals & Structure',
    difficulty: 'Beginner',
    shortSummaryBn: 'বিমানবন্দর, রেস্টুরেন্ট বা অফিসে ভদ্রভাবে কথা বলার জন্য সেরা Modal Verbs।',
    formula: 'Subject + can / could / should / must + Verb (Base form)',
    ruleExplanationBn: [
      'যেকোনো Modal Verb (can, could, may, should, must, would)-এর পরে মূল verb-এর সাথে কখনোই s, es, ed বা ing যোগ হয় না — সবসময় V1 বসে।',
      'বন্ধুদের সাথে সক্ষমতা বোঝাতে "Can I...?" আর অপরিচিত, শিক্ষক বা অফিসারের কাছে ভদ্রভাবে অনুরোধ করতে "Could you please...?" বা "May I...?" ব্যবহার করুন।',
      'কাউকে পরামর্শ দিতে "You should..." এবং জরুরি বাধ্যবাধকতা বোঝাতে "You must..." ব্যবহার করুন।',
    ],
    commonMistake: {
      wrong: 'You should to practice every day.',
      right: 'You should practice every day.',
      reasonBn: 'Should, can, could, must-এর পর সরাসরি verb বসে, মাঝে "to" বসে না।',
    },
    examples: [
      {
        english: 'Could you please speak a bit slowly?',
        bangla: 'আপনি কি দয়া করে একটু ধীরে কথা বলতে পারবেন?',
        phoneticBangla: 'কুড ইউ প্লিজ স্পিক আ বিট স্লোলি?',
      },
      {
        english: 'You should read English aloud for ten minutes daily.',
        bangla: 'আপনার প্রতিদিন দশ মিনিট জোরে জোরে ইংরেজি পড়া উচিত।',
        phoneticBangla: 'ইউ শুড রিড ইংলিশ অ্যালাউড ফর টেন মিনিটস ডেইলি।',
      },
      {
        english: 'Passengers must carry their passports at the airport.',
        bangla: 'বিমানবন্দরে যাত্রীদের অবশ্যই পাসপোর্ট সাথে রাখতে হবে।',
        phoneticBangla: 'প্যাসেঞ্জার্স মাস্ট ক্যারি দেয়ার পাসপোর্টস অ্যাট দ্য এয়ারপোর্ট।',
      },
    ],
  },
  {
    id: 'gr-subject-verb-agreement',
    title: 'Subject-Verb Agreement',
    titleBn: 'সিঙ্গুলার ও প্লুরাল ভার্বের সঠিক মিল',
    category: 'Modals & Structure',
    difficulty: 'Intermediate',
    shortSummaryBn: 'IELTS রাইটিং ও স্পিকিংয়ে ব্যান্ড স্কোর বাড়াতে "People are" এবং "Everyone knows"-এর মতো সঠিক মিল।',
    formula: 'Singular Subject → is / was / has / V-s | Plural Subject → are / were / have / V1',
    ruleExplanationBn: [
      '"People" এবং "Children" দেখতে সিঙ্গুলার মনে হলেও এগুলো প্লুরাল (বহুবচন) — তাই এরপর সবসময় are / have / V1 বসে।',
      '"Everyone", "Everybody", "Someone" এবং "Each student" অর্থগতভাবে অনেককে বোঝালেও গ্রামারে এগুলো সিঙ্গুলার ধরা হয় — তাই এরপর is / has / V-s বসে।',
      '"There is" একটি জিনিসের জন্য এবং "There are" একের অধিক জিনিসের জন্য ব্যবহার করুন।',
    ],
    commonMistake: {
      wrong: 'Everyone know that English are important.',
      right: 'Everyone knows that English is important.',
      reasonBn: '"Everyone" এবং "English" উভয়ই সিঙ্গুলার সাবজেক্ট, তাই যথাক্রমে "knows" এবং "is" বসবে।',
    },
    examples: [
      {
        english: 'People in Sylhet are very hospitable.',
        bangla: 'সিলেটের মানুষ অত্যন্ত অতিথিপরায়ণ।',
        phoneticBangla: 'পিপল ইন সিলেট আর ভেরি হসপিট্যাবল।',
      },
      {
        english: 'Everyone wants to speak fluently without fear.',
        bangla: 'প্রত্যেকেই ভয় ছাড়া সাবলীলভাবে কথা বলতে চায়।',
        phoneticBangla: 'এভরিওয়ান ওয়ান্টস টু স্পিক ফ্লুয়েন্টলি উইদাউট ফিয়ার।',
      },
      {
        english: 'There are many good books on this shelf.',
        bangla: 'এই শেলফে অনেক ভালো বই রয়েছে।',
        phoneticBangla: 'দেয়ার আর মেনি গুড বুকস অন দিস শেলফ।',
      },
    ],
  },
  {
    id: 'gr-question-making',
    title: 'Asking Questions Easily',
    titleBn: 'সহজে প্রশ্ন তৈরি (Do, Does, Did ও WH-Words)',
    category: 'Modals & Structure',
    difficulty: 'Beginner',
    shortSummaryBn: 'দৈনন্দিন কথায় সঠিক বিন্যাসে প্রশ্ন করার সহজ কাঠামো (What, Where, When, Why, How)।',
    formula: '(WH-Word) + do / does / did / is / are + Subject + Verb?',
    ruleExplanationBn: [
      'ইংরেজিতে প্রশ্ন করতে হলে সাহায্যকারী verb (do, does, did, is, are, can) সবসময় Subject-এর আগে আনতে হয়।',
      'সাধারণ প্রশ্নে I/You/We/They-এর সাথে "Do", He/She/It-এর সাথে "Does", এবং অতীতের প্রশ্নে সবার সাথে "Did" বসে।',
      'WH-শব্দ (Where, Why, What time, How much) সবার শুরুতে বসিয়ে এরপর সাহায্যকারী verb দিন। যেমন: "Where do you live?" (কখনোই "Where you live?" বলবেন না)।',
    ],
    commonMistake: {
      wrong: 'Where you are going now?',
      right: 'Where are you going now?',
      reasonBn: 'প্রশ্নবোধক বাক্যে "are" অবশ্যই Subject (you)-এর আগে বসবে।',
    },
    examples: [
      {
        english: 'Where do you live in Bangladesh?',
        bangla: 'আপনি বাংলাদেশের কোথায় থাকেন?',
        phoneticBangla: 'হোয়্যার ডু ইউ লিভ ইন বাংলাদেশ?',
      },
      {
        english: 'Does your brother work in London?',
        bangla: 'আপনার ভাই কি লন্ডনে কাজ করেন?',
        phoneticBangla: 'ডাজ ইয়োর ব্রাদার ওয়ার্ক ইন লন্ডন?',
      },
      {
        english: 'How much time do we have left?',
        bangla: 'আমাদের হাতে আর কতটুকু সময় বাকি আছে?',
        phoneticBangla: 'হাউ মাচ টাইম ডু উই হ্যাভ লেফট?',
      },
    ],
  },
];
