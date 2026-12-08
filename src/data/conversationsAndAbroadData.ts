export interface DialogueLine {
  speaker: 'You' | 'Partner';
  speakerBn: string;
  english: string;
  pronunciationBn: string;
  bangla: string;
}

export interface ConversationModule {
  id: string;
  category: string;
  isAbroad: boolean;
  titleBn: string;
  titleEn: string;
  contextBn: string;
  keyPhrases: { english: string; pronunciationBn: string; bangla: string }[];
  dialogue: DialogueLine[];
  tipBn: string;
}

export const SPOKEN_CATEGORIES = [
  'Introducing Yourself',
  'Talking with Friends',
  'Talking with Family',
  'Shopping',
  'Restaurant',
  'Airport',
  'Immigration',
  'University',
  'Job Interview',
  'Office',
  'Hospital',
  'Emergency Situations',
] as const;

export const ABROAD_CATEGORIES = [
  'Airport English',
  'Immigration English',
  'Hotel English',
  'Restaurant English',
  'Shopping English',
  'Workplace English',
  'University English',
  'Job Interview English',
  'Emergency English',
  'Cyprus Everyday Conversation',
] as const;

export const CONVERSATION_MODULES: ConversationModule[] = [
  {
    id: 'conv-intro',
    category: 'Introducing Yourself',
    isAbroad: false,
    titleBn: 'নিজের পরিচয় দেওয়া ও প্রথম আলাপ',
    titleEn: 'Introducing Yourself Confidently',
    contextBn: 'নতুন ক্লাস, কর্মক্ষেত্র বা সামাজিক অনুষ্ঠানে প্রথমবার পরিচিত হওয়া।',
    keyPhrases: [
      { english: 'Nice to meet you.', pronunciationBn: 'নাইস টু মিট ইউ।', bangla: 'আপনার সাথে পরিচিত হয়ে ভালো লাগল।' },
      { english: 'I am currently working on...', pronunciationBn: 'আই অ্যাম কারেন্টলি ওয়ার্কিং অন...', bangla: 'আমি বর্তমানে ... নিয়ে কাজ করছি।' },
    ],
    dialogue: [
      { speaker: 'Partner', speakerBn: 'নতুন ব্যক্তি', english: 'Hi! I don’t think we have met yet. I am Sarah.', pronunciationBn: 'হাই! আই ডোন্ট থিংক উই হ্যাভ মেট ইয়েট। আই অ্যাম সারা।', bangla: 'হাই! আমাদের মনে হয় আগে দেখা হয়নি। আমি সারা।' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Hello Sarah! I am Rafiq. I am from Bangladesh. Nice to meet you.', pronunciationBn: 'হ্যালো সারা! আই অ্যাম রফিক। আই অ্যাম ফ্রম বাংলাদেশ। নাইস টু মিট ইউ।', bangla: 'হ্যালো সারা! আমি রফিক। আমি বাংলাদেশ থেকে এসেছি। পরিচিত হয়ে ভালো লাগল।' },
      { speaker: 'Partner', speakerBn: 'নতুন ব্যক্তি', english: 'Nice to meet you too, Rafiq! What do you do?', pronunciationBn: 'নাইস টু মিট ইউ টু, রফিক! হোয়াট ডু ইউ ডু?', bangla: 'আপনার সাথেও পরিচিত হয়ে ভালো লাগল রফিক! আপনি কী করেন?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'I am a university student, and I am practicing spoken English every day.', pronunciationBn: 'আই অ্যাম আ ইউনিভার্সিটি স্টুডেন্ট, অ্যান্ড আই অ্যাম প্র্যাকটিসিং স্পোকেন ইংলিশ এভরি ডে।', bangla: 'আমি একজন বিশ্ববিদ্যালয়ের ছাত্র, এবং প্রতিদিন স্পোকেন ইংলিশ অনুশীলন করছি।' },
    ],
    tipBn: 'উত্তর দেওয়ার সময় চোখে চোখ রেখে হাসিমুখে ধীরে ধীরে বলুন; তাড়াহুড়ো করবেন না।',
  },
  {
    id: 'conv-friends',
    category: 'Talking with Friends',
    isAbroad: false,
    titleBn: 'বন্ধুদের সাথে আড্ডা ও পরিকল্পনা',
    titleEn: 'Casual Chat with Friends',
    contextBn: 'বন্ধুদের সাথে দেখা হলে কুশল বিনিময় ও ছুটির দিনের পরিকল্পনা।',
    keyPhrases: [
      { english: 'Long time no see!', pronunciationBn: 'লং টাইম নো সি!', bangla: 'অনেক দিন পর দেখা!' },
      { english: 'Are you free this weekend?', pronunciationBn: 'আর ইউ ফ্রি দিস উইকেন্ড?', bangla: 'এই ছুটির দিনে কি তুমি ফ্রি আছ?' },
    ],
    dialogue: [
      { speaker: 'Partner', speakerBn: 'বন্ধু', english: 'Hey, long time no see! How have you been?', pronunciationBn: 'হেই, লং টাইম নো সি! হাউ হ্যাভ ইউ বিন?', bangla: 'আরে, অনেক দিন পর দেখা! কেমন আছ?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'I have been great! Just busy with classes. What about you?', pronunciationBn: 'আই হ্যাভ বিন গ্রেট! জাস্ট বিজি উইথ ক্লাসেস। হোয়াট অ্যাবাউট ইউ?', bangla: 'আমি বেশ ভালো আছি! ক্লাস নিয়ে একটু ব্যস্ত ছিলাম। তোমার কী খবর?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Let us grab a cup of tea together this Friday.', pronunciationBn: 'লেট আস গ্র্যাব আ কাপ অব টি টুগেদার দিস ফ্রাইডে।', bangla: 'চলো এই শুক্রবার একসাথে এক কাপ চা খাই।' },
    ],
    tipBn: 'বন্ধুদের সাথে কথা বলার সময় "How have you been?" খুবই স্বাভাবিক ও আন্তরিক শোনায়।',
  },
  {
    id: 'conv-family',
    category: 'Talking with Family',
    isAbroad: false,
    titleBn: 'পরিবার ও মা-বাবার সাথে ইংরেজি কথা',
    titleEn: 'Talking with Family Members',
    contextBn: 'ঘরোয়া পরিবেশে মা-বাবা বা ভাইবোনের সাথে দৈনন্দিন কথোপকথন।',
    keyPhrases: [
      { english: 'Did you take your medicine?', pronunciationBn: 'ডিড ইউ টেক ইয়োর মেডিসিন?', bangla: 'আপনি কি ওষুধ খেয়েছেন?' },
      { english: 'Let me help you with that.', pronunciationBn: 'লেট মি হেল্প ইউ উইথ দ্যাট।', bangla: 'আমাকে ওটাতে সাহায্য করতে দিন।' },
    ],
    dialogue: [
      { speaker: 'You', speakerBn: 'আপনি', english: 'Good morning, Mom! Did you sleep well?', pronunciationBn: 'গুড মর্নিং, মম! ডিড ইউ স্লিপ ওয়েল?', bangla: 'সুপ্রভাত মা! আপনার ঘুম ভালো হয়েছে?' },
      { speaker: 'Partner', speakerBn: 'মা/বাবা', english: 'Yes, thank you. Have you eaten breakfast yet?', pronunciationBn: 'ইয়েস, থ্যাঙ্ক ইউ। হ্যাভ ইউ ইটেন ব্রেকফাস্ট ইয়েট?', bangla: 'হ্যাঁ, ধন্যবাদ। তুমি কি সকালের নাশতা করেছ?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Not yet, I am just getting ready. Please take rest, I will bring tea.', pronunciationBn: 'নট ইয়েট, আই অ্যাম জাস্ট গেটিং রেডি। প্লিজ টেক রেস্ট, আই উইল ব্রিং টি।', bangla: 'এখনো না, আমি তৈরি হচ্ছি। আপনি বিশ্রাম নিন, আমি চা নিয়ে আসছি।' },
    ],
    tipBn: 'বাসায় ছোট ভাইবোন বা পরিবারের সাথে দিনে ২-৩টি ছোট বাক্য ইংরেজিতে বললে জড়তা দ্রুত কাটে।',
  },
  {
    id: 'conv-shopping',
    category: 'Shopping',
    isAbroad: true,
    titleBn: 'দোকান ও সুপারমার্কেটে কেনাকাটা',
    titleEn: 'Shopping English & Bargaining',
    contextBn: 'পোশাক বা নিত্যপণ্য কেনা, সাইজ খোঁজা এবং দাম জিজ্ঞাসা করা।',
    keyPhrases: [
      { english: 'Do you have this in a medium size?', pronunciationBn: 'ডু ইউ হ্যাভ দিস ইন আ মিডিয়াম সাইজ?', bangla: 'আপনার কাছে কি এটির মিডিয়াম সাইজ আছে?' },
      { english: 'Can I pay by card?', pronunciationBn: 'ক্যান আই পে বাই কার্ড?', bangla: 'আমি কি কার্ডে পেমেন্ট করতে পারি?' },
    ],
    dialogue: [
      { speaker: 'Partner', speakerBn: 'বিক্রেতা', english: 'Hello! Can I help you find anything today?', pronunciationBn: 'হ্যালো! ক্যান আই হেল্প ইউ ফাইন্ড এনিথিং টুডে?', bangla: 'হ্যালো! আজ আপনাকে কিছু খুঁজে দিতে সাহায্য করতে পারি?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Yes, I am looking for a winter jacket. How much does this one cost?', pronunciationBn: 'ইয়েস, আই অ্যাম লুকিং ফর আ উইন্টার জ্যাকেট। হাউ মাচ ডাজ দিস ওয়ান কস্ট?', bangla: 'হ্যাঁ, আমি একটি শীতের জ্যাকেট খুঁজছি। এটির দাম কত?' },
      { speaker: 'Partner', speakerBn: 'বিক্রেতা', english: 'It is 35 euros, and it comes with a 10% student discount.', pronunciationBn: 'ইট ইজ থার্টি-ফাইভ ইউরোস, অ্যান্ড ইট কামস উইথ আ টেন পার্সেন্ট স্টুডেন্ট ডিসকাউন্ট।', bangla: 'এটির দাম ৩৫ ইউরো, এবং স্টুডেন্ট কার্ডে ১০% ছাড় আছে।' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'That sounds great! I will take it. May I have a receipt, please?', pronunciationBn: 'দ্যাট সাউন্ডস গ্রেট! আই উইল টেক ইট। মে আই হ্যাভ আ রিসিট, প্লিজ?', bangla: 'দারুণ! আমি এটি নেব। দয়া করে রশিদটা দেবেন?' },
    ],
    tipBn: '"I am looking for..." দিয়ে দোকানে নিজের প্রয়োজনীয় জিনিসটি সহজে বলা যায়।',
  },
  {
    id: 'conv-restaurant',
    category: 'Restaurant',
    isAbroad: true,
    titleBn: 'রেস্তোরাঁয় খাবার অর্ডার ও বিল দেওয়া',
    titleEn: 'Restaurant English',
    contextBn: 'খাবার অর্ডার করা, হালাল/কম ঝাল খাবার চাওয়া ও বিল পরিশোধ করা।',
    keyPhrases: [
      { english: 'Is this dish halal?', pronunciationBn: 'ইজ দিস ডিশ হালাল?', bangla: 'এই খাবারটি কি হালাল?' },
      { english: 'Could we have the bill, please?', pronunciationBn: 'কুড উই হ্যাভ দ্য বিল, প্লিজ?', bangla: 'দয়া করে বিলটা দেবেন?' },
    ],
    dialogue: [
      { speaker: 'Partner', speakerBn: 'ওয়েটার', english: 'Welcome! Are you ready to order?', pronunciationBn: 'ওয়েলকাম! আর ইউ রেডি টু অর্ডার?', bangla: 'স্বাগতম! আপনারা কি অর্ডার করার জন্য প্রস্তুত?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Could you tell me if the grilled chicken is halal? I would like one with rice.', pronunciationBn: 'কুড ইউ টেল মি ইফ দ্য গ্রিল্ড চিকেন ইজ হালাল? আই উড লাইক ওয়ান উইথ রাইস।', bangla: 'গ্রিল্ড চিকেনটি কি হালাল একটু বলবেন? আমি ভাতের সাথে এটি নিতে চাই।' },
      { speaker: 'Partner', speakerBn: 'ওয়েটার', english: 'Yes, our chicken is certified halal. Would you like anything to drink?', pronunciationBn: 'ইয়েস, আওয়ার চিকেন ইজ সার্টিফায়েড হালাল। উড ইউ লাইক এনিথিং টু ড্রিংক?', bangla: 'জ্বি, আমাদের চিকেন হালাল সার্টিফায়েড। সাথে কোনো পানীয় নেবেন?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Just a bottle of still water, please.', pronunciationBn: 'জাস্ট আ বটল অব স্টিল ওয়াটার, প্লিজ।', bangla: 'শুধু এক বোতল সাধারণ পানি দিন, দয়া করে।' },
    ],
    tipBn: 'বিদেশে রেস্তোরাঁয় "I would like..." বা "Could I have..." বলা সবচেয়ে ভদ্র নিয়ম।',
  },
  {
    id: 'conv-airport',
    category: 'Airport',
    isAbroad: true,
    titleBn: 'বিমানবন্দর ও ফ্লাইট চেক-ইন কথোপকথন',
    titleEn: 'Airport English',
    contextBn: 'বিমানবন্দরে চেক-ইন, লাগেজ জমা দেওয়া, বোর্ডিং গেট ও ফ্লাইট তথ্য।',
    keyPhrases: [
      { english: 'Where is the check-in counter?', pronunciationBn: 'হোয়্যার ইজ দ্য চেক-ইন কাউন্টার?', bangla: 'চেক-ইন কাউন্টার কোথায়?' },
      { english: 'Could I have a window seat?', pronunciationBn: 'কুড আই হ্যাভ আ উইন্ডো সিট?', bangla: 'আমি কি জানালার পাশের আসন পেতে পারি?' },
    ],
    dialogue: [
      { speaker: 'Partner', speakerBn: 'এয়ারলাইন স্টাফ', english: 'May I see your passport and ticket, please?', pronunciationBn: 'মে আই সি ইয়োর পাসপোর্ট অ্যান্ড টিকেট, প্লিজ?', bangla: 'আপনার পাসপোর্ট ও টিকেটটা একটু দেখতে পারি?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Sure, here you go. I have one suitcase to check in.', pronunciationBn: 'শিওর, হিয়ার ইউ গো। আই হ্যাভ ওয়ান সুটকেস টু চেক ইন।', bangla: 'অবশ্যই, এই নিন। আমার একটি বড় সুটকেস চেক-ইন করার আছে।' },
      { speaker: 'Partner', speakerBn: 'এয়ারলাইন স্টাফ', english: 'Thank you. Here is your boarding pass. Gate 12 boards at 8:30.', pronunciationBn: 'থ্যাঙ্ক ইউ। হিয়ার ইজ ইয়োর বোর্ডিং পাস। গেট টুয়েলভ বোর্ডস অ্যাট এইট থার্টি।', bangla: 'ধন্যবাদ। এই যে আপনার বোর্ডিং পাস। ১২ নম্বর গেটে ৮:৩০-এ বোর্ডিং শুরু হবে।' },
    ],
    tipBn: 'হাতের ব্যাগ বোঝাতে "carry-on bag" এবং বড় ব্যাগের জন্য "checked luggage" বলুন।',
  },
  {
    id: 'conv-immigration',
    category: 'Immigration',
    isAbroad: true,
    titleBn: 'ইমিগ্রেশন কাউন্টারে প্রশ্ন ও উত্তর',
    titleEn: 'Immigration English',
    contextBn: 'বিদেশি বিমানবন্দরে ইমিগ্রেশন অফিসারের প্রশ্নের আত্মবিশ্বাসী ও স্পষ্ট উত্তর।',
    keyPhrases: [
      { english: 'I am here for higher studies.', pronunciationBn: 'আই অ্যাম হিয়ার ফর হায়ার স্টাডিজ।', bangla: 'আমি এখানে উচ্চশিক্ষার জন্য এসেছি।' },
      { english: 'Here are my admission and accommodation letters.', pronunciationBn: 'হিয়ার আর মাই অ্যাডমিশন অ্যান্ড অ্যাকোমোডেশন লেটারস।', bangla: 'এই যে আমার ভর্তির চিঠি ও থাকার ঠিকানার কাগজ।' },
    ],
    dialogue: [
      { speaker: 'Partner', speakerBn: 'ইমিগ্রেশন অফিসার', english: 'What is the purpose of your visit, and how long will you stay?', pronunciationBn: 'হোয়াট ইজ দ্য পারপাস অব ইয়োর ভিজিট, অ্যান্ড হাউ লং উইল ইউ স্টে?', bangla: 'আপনার আসার উদ্দেশ্য কী এবং কতদিন থাকবেন?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'I am an international student enrolled in a Bachelor’s program. I have a valid student visa for one year.', pronunciationBn: 'আই অ্যাম অ্যান ইন্টারন্যাশনাল স্টুডেন্ট এনরোল্ড ইন আ ব্যাচেলরস প্রোগ্রাম। আই হ্যাভ আ ভ্যালিড স্টুডেন্ট ভিসা ফর ওয়ান ইয়ার।', bangla: 'আমি একজন আন্তর্জাতিক শিক্ষার্থী হিসেবে ব্যাচেলর প্রোগ্রামে ভর্তি হয়েছি। আমার এক বছরের বৈধ স্টুডেন্ট ভিসা আছে।' },
      { speaker: 'Partner', speakerBn: 'ইমিগ্রেশন অফিসার', english: 'Where will you be staying?', pronunciationBn: 'হোয়্যার উইল ইউ বি স্টেয়িং?', bangla: 'আপনি কোথায় থাকবেন?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'I will stay at the university dormitory in Nicosia. Here is my booking confirmation.', pronunciationBn: 'আই উইল স্টে অ্যাট দ্য ইউনিভার্সিটি ডরমিটরি ইন নিকোসিয়া। হিয়ার ইজ মাই বুকিং কনফার্মেশন।', bangla: 'আমি নিকোসিয়ার বিশ্ববিদ্যালয় ডরমিটরিতে থাকব। এই যে আমার বুকিং কনফার্মেশন।' },
    ],
    tipBn: 'ইমিগ্রেশনে কেবল যা জিজ্ঞাসা করা হয়েছে সেটির ছোট, সত্য ও স্পষ্ট উত্তর দিন।',
  },
  {
    id: 'conv-hotel',
    category: 'Hotel English',
    isAbroad: true,
    titleBn: 'হোটেল ও হোস্টেল বুকিং চেক-ইন',
    titleEn: 'Hotel Check-in & Room Requests',
    contextBn: 'হোটেলে রুম নেওয়া, ওয়াই-ফাই পাসওয়ার্ড চাওয়া ও চেক-আউট।',
    keyPhrases: [
      { english: 'I have a reservation under my name.', pronunciationBn: 'আই হ্যাভ আ রিজার্ভেশন আন্ডার মাই নেম।', bangla: 'আমার নামে একটি রুম বুকিং আছে।' },
      { english: 'Is breakfast included?', pronunciationBn: 'ইজ ব্রেকফাস্ট ইনক্লুডেড?', bangla: 'সকালের নাশতা কি এর সাথে যুক্ত?' },
    ],
    dialogue: [
      { speaker: 'You', speakerBn: 'আপনি', english: 'Hello, I have a reservation under the name Tariq Hasan for three nights.', pronunciationBn: 'হ্যালো, আই হ্যাভ আ রিজার্ভেশন আন্ডার দ্য নেম তারেক হাসান ফর থ্রি নাইটস।', bangla: 'হ্যালো, তারেক হাসান নামে তিন রাতের জন্য আমার একটি রুম বুক করা আছে।' },
      { speaker: 'Partner', speakerBn: 'রিসেপশনিস্ট', english: 'Welcome! Here is your key card for room 204. Wi-Fi password is on the card sleeve.', pronunciationBn: 'ওয়েলকাম! হিয়ার ইজ ইয়োর কি কার্ড ফর রুম টু জিরো ফোর। ওয়াই-ফাই পাসওয়ার্ড ইজ অন দ্য কার্ড স্লিভ।', bangla: 'স্বাগতম! ২০৪ নম্বর রুমের চাবির কার্ড নিন। খামের ওপরে ওয়াই-ফাই পাসওয়ার্ড লেখা আছে।' },
    ],
    tipBn: 'বুকিং থাকলে সবসময় "I have a reservation under..." বলবেন।',
  },
  {
    id: 'conv-university',
    category: 'University',
    isAbroad: true,
    titleBn: 'বিশ্ববিদ্যালয় রেজিস্ট্রেশন ও ক্লাসে কথা',
    titleEn: 'University Campus & Registration',
    contextBn: 'বিদেশি বিশ্ববিদ্যালয়ে আইডি কার্ড সংগ্রহ, কোর্স রেজিস্ট্রেশন ও অধ্যাপকের সাথে আলাপ।',
    keyPhrases: [
      { english: 'Could you guide me to the registrar office?', pronunciationBn: 'কুড ইউ গাইড মি টু দ্য রেজিস্ট্রার অফিস?', bangla: 'দয়া করে রেজিস্ট্রার অফিসটা কোথায় বলে দেবেন?' },
      { english: 'I did not quite catch that point.', pronunciationBn: 'আই ডিড নট কোয়াইট ক্যাচ দ্যাট পয়েন্ট।', bangla: 'আমি ওই পয়েন্টটা পুরোপুরি বুঝতে পারিনি।' },
    ],
    dialogue: [
      { speaker: 'You', speakerBn: 'আপনি', english: 'Excuse me, Professor. Could I ask a quick question after class?', pronunciationBn: 'এক্সকিউজ মি, প্রফেসর। কুড আই আস্ক আ কুইক কোয়েশ্চেন আফটার ক্লাস?', bangla: 'মাফ করবেন প্রফেসর, ক্লাসের পর কি ছোট্ট একটি প্রশ্ন করতে পারি?' },
      { speaker: 'Partner', speakerBn: 'অধ্যাপক', english: 'Of course! What would you like to clarify?', pronunciationBn: 'অব কোর্স! হোয়াট উড ইউ লাইক টু ক্লারিফাই?', bangla: 'অবশ্যই! কোন বিষয়টি পরিষ্কার হতে চান?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Could you confirm the deadline for our first assignment?', pronunciationBn: 'কুড ইউ কনফার্ম দ্য ডেডলাইন ফর আওয়ার ফার্স্ট অ্যাসাইনমেন্ট?', bangla: 'আমাদের প্রথম অ্যাসাইনমেন্ট জমা দেওয়ার শেষ তারিখটি একটু নিশ্চিত করবেন?' },
    ],
    tipBn: 'লেকচার না বুঝলে চুপ না থেকে বিনয়ের সাথে "Could you please explain that again?" জিজ্ঞাসা করুন।',
  },
  {
    id: 'conv-interview',
    category: 'Job Interview',
    isAbroad: true,
    titleBn: 'চাকরি ও পার্ট-টাইম কাজের ইন্টারভিউ',
    titleEn: 'Job Interview & Part-Time Work',
    contextBn: 'দেশে কর্পোরেট চাকরি বা বিদেশে স্টুডেন্ট পার্ট-টাইম কাজের ইন্টারভিউ।',
    keyPhrases: [
      { english: 'I am a fast learner and dependable team player.', pronunciationBn: 'আই অ্যাম আ ফাস্ট লার্নার অ্যান্ড ডিপেন্ডেবল টিম প্লেয়ার।', bangla: 'আমি দ্রুত শিখতে পারি এবং নির্ভরযোগ্য দলীয় কর্মী।' },
      { english: 'I am available to work flexible hours.', pronunciationBn: 'আই অ্যাম অ্যাভেইলেবল টু ওয়ার্ক ফ্লেক্সিবল আওয়ার্স।', bangla: 'আমি নমনীয় সময়ে কাজ করতে প্রস্তুত আছি।' },
    ],
    dialogue: [
      { speaker: 'Partner', speakerBn: 'ইন্টারভিউয়ার', english: 'Why should we hire you for this role?', pronunciationBn: 'হোয়াই শুড উই হায়ার ইউ ফর দিস রোল?', bangla: 'এই কাজের জন্য আমরা আপনাকে কেন নিয়োগ দেব?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'I am punctual, hardworking, and calm under pressure. I always deliver tasks accurately and on time.', pronunciationBn: 'আই অ্যাম পাংচুয়াল, হার্ডওয়ার্কিং, অ্যান্ড কাম আন্ডার প্রেসার। আই অলওয়েজ ডেলিভার টাস্কস অ্যাকুরেটলি অ্যান্ড অন টাইম।', bangla: 'আমি সময়নিষ্ঠ, পরিশ্রমী এবং চাপেও শান্ত থাকতে পারি। আমি সবসময় কাজ নির্ভুলভাবে ও সময়মতো শেষ করি।' },
    ],
    tipBn: 'ইন্টারভিউতে শুধু হ্যাঁ/না না বলে আপনার কাজের ২টি বাস্তব উদাহরণ যোগ করুন।',
  },
  {
    id: 'conv-office',
    category: 'Office',
    isAbroad: true,
    titleBn: 'অফিস ও কর্মক্ষেত্রের পেশাদার যোগাযোগ',
    titleEn: 'Workplace & Office English',
    contextBn: 'ম্যানেজার ও সহকর্মীদের সাথে কাজের অগ্রগতি নিয়ে কথা বলা।',
    keyPhrases: [
      { english: 'I will share the updated file shortly.', pronunciationBn: 'আই উইল শেয়ার দ্য আপডেটেড ফাইল শর্টলি।', bangla: 'আমি কিছুক্ষণের মধ্যেই আপডেট করা ফাইলটি শেয়ার করছি।' },
      { english: 'Could we schedule a quick call?', pronunciationBn: 'কুড উই শিডিউল আ কুইক কল?', bangla: 'আমরা কি ছোট একটি কল শিডিউল করতে পারি?' },
    ],
    dialogue: [
      { speaker: 'Partner', speakerBn: 'ম্যানেজার', english: 'Can you handle the customer inquiries this afternoon?', pronunciationBn: 'ক্যান ইউ হ্যান্ডেল দ্য কাস্টমার ইনকোয়ারিজ দিস আফটারনুন?', bangla: 'আপনি কি আজ বিকেলে গ্রাহকদের প্রশ্নগুলো সামলাতে পারবেন?' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Certainly! I will review the notes right now and keep you updated.', pronunciationBn: 'সার্টেনলি! আই উইল রিভিউ দ্য নোটস রাইট নাউ অ্যান্ড কিপ ইউ আপডেটেড।', bangla: 'অবশ্যই! আমি এখনই নোটগুলো দেখে নিচ্ছি এবং আপনাকে আপডেট জানাব।' },
    ],
    tipBn: 'সম্মতি জানাতে "Yes" বলার বদলে "Certainly" বা "Sure, happy to help!" ব্যবহার করুন।',
  },
  {
    id: 'conv-hospital',
    category: 'Hospital',
    isAbroad: true,
    titleBn: 'হাসপাতাল ও ফার্মেসিতে ডাক্তারের সাথে কথা',
    titleEn: 'Hospital & Pharmacy English',
    contextBn: 'শারীরিক অসুস্থতা, জ্বর, অ্যালার্জি ও ওষুধের ডোজ বোঝা।',
    keyPhrases: [
      { english: 'I have a high fever and sore throat.', pronunciationBn: 'আই হ্যাভ আ হাই ফিভার অ্যান্ড সোর থ্রোট।', bangla: 'আমার তীব্র জ্বর এবং গলা ব্যথা আছে।' },
      { english: 'How many times a day should I take this?', pronunciationBn: 'হাউ মেনি টাইমস আ ডে শুড আই টেক দিস?', bangla: 'দিনে কতবার এটি খেতে হবে?' },
    ],
    dialogue: [
      { speaker: 'You', speakerBn: 'আপনি', english: 'Hello Doctor, I have been having a headache and mild fever since yesterday.', pronunciationBn: 'হ্যালো ডক্টর, আই হ্যাভ বিন হ্যাভিং আ হেডেক অ্যান্ড মাইল্ড ফিভার সিন্স ইয়েস্টারডে।', bangla: 'হ্যালো ডাক্তার, গতকাল থেকে আমার মাথাব্যথা ও হালকা জ্বর আছে।' },
      { speaker: 'Partner', speakerBn: 'ডাক্তার', english: 'Do you have any drug allergies? Take this tablet twice a day after meals.', pronunciationBn: 'ডু ইউ হ্যাভ এনি ড্রাগ অ্যালার্জিস? টেক দিস ট্যাবলেট টোয়াইস আ ডে আফটার মিলস।', bangla: 'আপনার কি কোনো ওষুধে অ্যালার্জি আছে? এই ট্যাবলেটটি খাবারের পর দিনে দুবার খাবেন।' },
    ],
    tipBn: 'ওষুধের নিয়ম বুঝতে সবসময় জিজ্ঞাসা করুন: "Before or after meals?"',
  },
  {
    id: 'conv-emergency',
    category: 'Emergency Situations',
    isAbroad: true,
    titleBn: 'জরুরি অবস্থা, পুলিশ ও হারিয়ে যাওয়া',
    titleEn: 'Emergency Situations English',
    contextBn: 'পাসপোর্ট/ব্যাগ হারানো, অ্যাম্বুলেন্স বা পুলিশের জরুরি সাহায্য চাওয়া।',
    keyPhrases: [
      { english: 'Please help me, it is an emergency!', pronunciationBn: 'প্লিজ হেল্প মি, ইট ইজ অ্যান ইমার্জেন্সি!', bangla: 'দয়া করে আমাকে সাহায্য করুন, এটি জরুরি!' },
      { english: 'I lost my wallet and passport.', pronunciationBn: 'আই লস্ট মাই ওয়ালেট অ্যান্ড পাসপোর্ট।', bangla: 'আমি আমার মানিব্যাগ ও পাসপোর্ট হারিয়ে ফেলেছি।' },
    ],
    dialogue: [
      { speaker: 'You', speakerBn: 'আপনি', english: 'Excuse me! My friend just fainted. Please call an ambulance immediately!', pronunciationBn: 'এক্সকিউজ মি! মাই ফ্রেন্ড জাস্ট ফেইন্টেড। প্লিজ কল অ্যান অ্যাম্বুলেন্স ইমিডিয়েটলি!', bangla: 'শুনুন! আমার বন্ধু এইমাত্র অজ্ঞান হয়ে গেছে। দয়া করে এখনই অ্যাম্বুলেন্স ডাকুন!' },
      { speaker: 'Partner', speakerBn: 'সাহায্যকারী', english: 'Stay calm, I am dialing 112 right now. What is your exact location?', pronunciationBn: 'স্টে কাম, আই অ্যাম ডায়ালিং ওয়ান ওয়ান টু রাইট নাউ। হোয়াট ইজ ইয়োর এগজ্যাক্ট লোকেশন?', bangla: 'শান্ত থাকুন, আমি এখনই ১১২-এ কল করছি। আপনাদের সঠিক অবস্থান কোথায়?' },
    ],
    tipBn: 'ইউরোপ ও সাইপ্রাসে জরুরি নম্বর হলো 112; জরুরি কথায় ছোট ও স্পষ্ট শব্দ বলুন।',
  },
  {
    id: 'conv-cyprus',
    category: 'Cyprus Everyday Conversation',
    isAbroad: true,
    titleBn: 'সাইপ্রাস-ভিত্তিক দৈনন্দিন ইংরেজি অনুশীলন (Cyprus)',
    titleEn: 'Cyprus Everyday Conversation Practice',
    contextBn: 'সাইপ্রাসে (Nicosia, Limassol, Larnaca) থাকা বাংলাদেশি শিক্ষার্থী ও কর্মীদের জন্য বাস্তব বাস/ট্যাক্সি, পিঙ্ক স্লিপ (Residence Permit), পার্ট-টাইম কাজ ও মার্কেট কথোপকথন।',
    keyPhrases: [
      { english: 'Does this bus go to Nicosia city center?', pronunciationBn: 'ডাজ দিস বাস গো টু নিকোসিয়া সিটি সেন্টার?', bangla: 'এই বাসটি কি নিকোসিয়া শহরের কেন্দ্রে যায়?' },
      { english: 'I am here to submit my Pink Slip documents.', pronunciationBn: 'আই অ্যাম হিয়ার টু সাবমিট মাই পিঙ্ক স্লিপ ডকুমেন্টস।', bangla: 'আমি আমার পিঙ্ক স্লিপের (রেসিডেন্স পারমিট) কাগজপত্র জমা দিতে এসেছি।' },
      { english: 'Efcharisto! Have a great day.', pronunciationBn: 'এফখারিস্তো! হ্যাভ আ গ্রেট ডে।', bangla: 'ধন্যবাদ (গ্রিক অভিবাদন সহ)! আপনার দিনটি শুভ হোক।' },
    ],
    dialogue: [
      { speaker: 'You', speakerBn: 'আপনি', english: 'Good morning! Does this bus stop near the University of Cyprus?', pronunciationBn: 'গুড মর্নিং! ডাজ দিস বাস স্টপ নিয়ার দ্য ইউনিভার্সিটি অব সাইপ্রাস?', bangla: 'সুপ্রভাত! এই বাসটি কি ইউনিভার্সিটি অব সাইপ্রাসের কাছে থামে?' },
      { speaker: 'Partner', speakerBn: 'বাস চালক / স্থানীয়', english: 'Yes, hop on! A single ticket is 2 euros and 40 cents.', pronunciationBn: 'ইয়েস, হপ অন! আ সিঙ্গেল টিকেট ইজ টু ইউরোস অ্যান্ড ফোর্টি সেন্টস।', bangla: 'হ্যাঁ, উঠে পড়ুন! এক দিকের টিকেট ২ ইউরো ৪০ সেন্ট।' },
      { speaker: 'You', speakerBn: 'আপনি', english: 'Thank you! Also, where can I renew my student bus card?', pronunciationBn: 'থ্যাঙ্ক ইউ! অলসো, হোয়্যার ক্যান আই রিনিউ মাই স্টুডেন্ট বাস কার্ড?', bangla: 'ধন্যবাদ! আচ্ছা, আমি কোথায় আমার স্টুডেন্ট বাস কার্ড রিনিউ করতে পারব?' },
      { speaker: 'Partner', speakerBn: 'বাস চালক / স্থানীয়', english: 'At the Solomou Square station desk. Just show your student ID.', pronunciationBn: 'অ্যাট দ্য সলোমো স্কয়ার স্টেশন ডেস্ক। জাস্ট শো ইয়োর স্টুডেন্ট আইডি।', bangla: 'সলোমো স্কয়ার স্টেশন ডেস্কে। শুধু আপনার স্টুডেন্ট আইডি দেখাবেন।' },
    ],
    tipBn: 'সাইপ্রাসে সবাই ইংরেজিতে কথা বললেও শুরুতে হাসিমুখে "Kalimera" (শুভ সকাল) বা শেষে "Efcharisto" (ধন্যবাদ) বললে স্থানীয়রা খুব খুশি হন!',
  },
];
