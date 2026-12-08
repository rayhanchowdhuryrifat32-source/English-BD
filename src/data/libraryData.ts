import { Book } from '../types';
import englishTherapyCover from '../assets/images/digital_library_english_therapy_1794492500769.jpg';
import sylhetUkCover from '../assets/images/digital_library_sylhet_uk_spoken_1794492502535.jpg';
import cambridgeIeltsCover from '../assets/images/digital_library_cambridge_ielts_1794492502661.jpg';

export const DIGITAL_LIBRARY_BOOKS: Book[] = [
  {
    id: 'book-therapy',
    title: 'Spoken English Therapy & Fluency Guidebook',
    subtitle: 'A Comprehensive Path to Confident Communication for Bangladeshi Learners',
    author: 'Eleanor Wright, Ph.D. & Speech Mastery Institute (Adapted for BD)',
    category: 'Fluency & Pronunciation',
    chaptersCount: 3,
    coverImage: englishTherapyCover,
    descriptionBn:
      'মুখের জড়তা ভাঙার বিশেষ থেরাপি, ৩০০টি অতিপ্রয়োজনীয় দৈনিক বাক্য এবং ইংরেজি বলার প্রাকৃতিক প্রবাহ তৈরির নির্ভরযোগ্য হ্যান্ডবুক।',
    chapters: [
      {
        id: 'therapy-ch1',
        chapterNumber: 1,
        title: 'Breaking the Shyness Barrier & Vocal Gymnastics',
        titleBn: 'লজ্জা ও জড়তা কাটানোর কৌশল ও মুখের ব্যায়াম',
        summaryBn: 'কীভাবে প্রতিদিন ৫ মিনিট জোরে জোরে পড়ে জিভের জড়তা ভাঙবেন এবং ভয় দূর করবেন।',
        contentSentences: [
          {
            id: 'tc1-1',
            english: 'Fluency is not about speaking fast; it is about speaking without constant hesitation.',
            bangla: 'ফ্লুয়েন্সি মানে খুব দ্রুত কথা বলা নয়; বরং বারবার না থেমে স্বাভাবিকভাবে কথা বলা।',
            phoneticBangla: 'ফ্লুয়েন্সি ইজ নট অ্যাবাউট স্পিকিং ফাস্ট; ইট ইজ অ্যাবাউট স্পিকিং উইদাউট কনস্ট্যান্ট হেজিটেশন।',
            sylhetiNote: 'মনে রাখবেন, তাড়াহুড়ো করার দরকার নেই। স্পষ্ট ও শান্তভাবে প্রতিটি শব্দ উচ্চারণ করুন।',
          },
          {
            id: 'tc1-2',
            english: 'Read every English sentence aloud for at least fifteen minutes every single day.',
            bangla: 'প্রতিটি ইংরেজি বাক্য প্রতিদিন অন্তত পনের মিনিট শব্দ করে জোরে জোরে পড়ুন।',
            phoneticBangla: 'রিড এভরি ইংলিশ সেন্টেন্স অ্যালাউড ফর অ্যাট লিস্ট ফিফটিন মিনিটস এভরি সিঙ্গেল ডে।',
            sylhetiNote: 'নীরবে চোখে পড়ার চেয়ে মুখে উচ্চারণ করে পড়লে জিহ্বার নার্ভ দ্রুত ইংরেজি ধ্বনির সাথে অভ্যস্ত হয়।',
          },
          {
            id: 'tc1-3',
            english: 'Do not be afraid of making minor grammar mistakes while speaking.',
            bangla: 'কথা বলার সময় ছোটখাটো ব্যাকরণগত ভুল করার ভয় পাবেন না।',
            phoneticBangla: 'ডু নট বি অ্যাফ্রেইড অব মেকিং মাইনর গ্রামার মিসটেকস হোয়াইল স্পিকিং।',
            sylhetiNote: 'ভুল করাই শেখার প্রথম ধাপ। কোনো স্থানীয় ইংরেজও ১০০% ব্যাকরণ মেনে কথা বলে না।',
          },
          {
            id: 'tc1-4',
            english: 'Confidence grows when you celebrate every small conversation you successfully complete.',
            bangla: 'প্রতিটি সফল ছোট কথোপকথন উদযাপন করলে আপনার আত্মবিশ্বাস বহুগুণ বৃদ্ধি পায়।',
            phoneticBangla: 'কনফিডেন্স গ্রোজ হোয়েন ইউ সেলিব্রেট এভরি স্মল কনভারসেশন ইউ সাকসেসফুলি কমপ্লিট।',
          },
        ],
      },
      {
        id: 'therapy-ch2',
        chapterNumber: 2,
        title: 'Mastering the 50 Most Essential Action Verbs',
        titleBn: 'দৈনন্দিন জীবনের ৫০টি ক্রিয়াপদ ও বাক্যের প্রয়োগ',
        summaryBn: 'ঘুম থেকে ওঠা থেকে শুরু করে রাতে ঘুমাতে যাওয়া পর্যন্ত প্রতিটি কাজের ইংরেজি রূপান্তর।',
        contentSentences: [
          {
            id: 'tc2-1',
            english: 'I wake up at dawn and prepare a hot cup of tea for my family.',
            bangla: 'আমি ভোরবেলায় ঘুম থেকে উঠি এবং পরিবারের জন্য এক কাপ গরম চা বানাই।',
            phoneticBangla: 'আই ওয়েক আপ অ্যাট ডন অ্যান্ড প্রিপেয়ার আ হট কাপ অব টি ফর মাই ফ্যামিলি।',
          },
          {
            id: 'tc2-2',
            english: 'Could you please remind me to call my cousin in London this evening?',
            bangla: 'আজ সন্ধ্যায় লন্ডনে আমার কাজিনকে কল করার কথা কি আপনি আমাকে মনে করিয়ে দিতে পারেন?',
            phoneticBangla: 'কুড ইউ প্লিজ রিমাইন্ড মি টু কল মাই কাজিন ইন লন্ডন দিস ইভনিং?',
            sylhetiNote: 'Remind মানে অন্যকে মনে করিয়ে দেওয়া, আর Remember মানে নিজে মনে রাখা।',
          },
          {
            id: 'tc2-3',
            english: 'She manages her family responsibilities while continuing her higher studies.',
            bangla: 'তিনি উচ্চশিক্ষা চালিয়ে যাওয়ার পাশাপাশি সংসারের দায়িত্বও সামলান।',
            phoneticBangla: 'শি ম্যানেজেস হার ফ্যামিলি রেসপনসিবিলিটিজ হোয়াইল কন্টিনিউয়িং হার হায়ার স্টাডিজ।',
          },
          {
            id: 'tc2-4',
            english: 'We should always encourage one another instead of pointing out shortcomings.',
            bangla: 'ভুলত্রুটি খোঁজার চেয়ে আমাদের সবসময় একে অপরকে উৎসাহিত করা উচিত।',
            phoneticBangla: 'উই শুড অলওয়েজ এনকারেজ ওয়ান অ্যানাদার ইনস্টেড অব পয়েন্টিং আউট শর্টকামিংস।',
          },
        ],
      },
      {
        id: 'therapy-ch3',
        chapterNumber: 3,
        title: 'Speed Speaking Drills for Instant Reflexes',
        titleBn: 'দ্রুত কথা বলার প্র্যাকটিস ও তাৎক্ষণিক প্রতিক্রিয়া',
        summaryBn: 'চিন্তা না করে তাৎক্ষণিক ইংরেজিতে উত্তর দেওয়ার নিউরাল রিফ্লেক্স তৈরি করার অনুশীলন।',
        contentSentences: [
          {
            id: 'tc3-1',
            english: 'Whenever someone asks you a question, reply with a complete sentence instead of a single word.',
            bangla: 'কেউ কোনো প্রশ্ন করলে এক শব্দের বদলে একটি পূর্ণাঙ্গ বাক্যে উত্তর দেওয়ার অভ্যাস করুন।',
            phoneticBangla: 'হোয়েনএভার সামওয়ান আস্কস ইউ আ কোয়েশ্চেন, রিপ্লাই উইথ আ কমপ্লিট সেন্টেন্স ইনস্টেড অব আ সিঙ্গেল ওয়ার্ড।',
          },
          {
            id: 'tc3-2',
            english: 'Are you ready to practice now? Yes, I am absolutely prepared and excited to begin.',
            bangla: 'আপনি কি এখন অনুশীলন করতে প্রস্তুত? হ্যাঁ, আমি শুরু করার জন্য সম্পূর্ণ প্রস্তুত ও আগ্রহী।',
            phoneticBangla: 'আর ইউ রেডি টু প্র্যাকটিস নাও? ইয়েস, আই অ্যাম অ্যাবসোলিউটলি প্রিপেয়ার্ড অ্যান্ড এক্সাইটেড টু বিগিন।',
          },
          {
            id: 'tc3-3',
            english: 'Consistency is the secret bridge between ambitious dreams and tangible achievements.',
            bangla: 'ধারাবাহিকতাই হলো বড় স্বপ্ন এবং বাস্তব অর্জনের মধ্যকার গোপন সেতুবন্ধন।',
            phoneticBangla: 'কনসিস্টেন্সি ইজ দ্য সিক্রেট ব্রিজ বিটুইন অ্যাম্বিশাস ড্রিমস অ্যান্ড ট্যাঞ্জিবল অ্যাচিভমেন্টস।',
          },
        ],
      },
    ],
  },
  {
    id: 'book-sylhet-uk',
    title: 'Sylhet to London: UK Visa, Airport & Living Handbook',
    subtitle: 'Your Essential Step-by-Step Guide to UK Travel, Immigration & British Everyday Life',
    author: 'M.S. Ahmed (Sylhet Community Educational Forum)',
    category: 'Travel & UK Living',
    chaptersCount: 3,
    coverImage: sylhetUkCover,
    descriptionBn:
      'সিলেট ওসমানী থেকে শুরু করে হিথ্রো বিমানবন্দর, ইউকে ভিসা ইন্টারভিউ, ব্রিটিশ অ্যাকসেন্ট ও দৈনন্দিন লন্ডনের জীবনযাত্রার নির্ভরযোগ্য নির্দেশিকা।',
    chapters: [
      {
        id: 'syl-ch1',
        chapterNumber: 1,
        title: 'Navigating Heathrow Immigration & Luggage Collection',
        titleBn: 'হিথ্রো বিমানবন্দরের ইমিগ্রেশন ও লাগেজ ক্লেইম গাইড',
        summaryBn: 'ইউকে বর্ডার ফোর্সের অফিসারের মুখোমুখি হলে শান্তভাবে যেসব উত্তর দিতে হয়।',
        contentSentences: [
          {
            id: 'sc1-1',
            english: 'Keep your valid passport, boarding pass, and enrollment letter readily accessible.',
            bangla: 'আপনার বৈধ পাসপোর্ট, বোর্ডিং পাস এবং বিশ্ববিদ্যালয়ের ভর্তির চিঠি হাতের কাছে প্রস্তুত রাখুন।',
            phoneticBangla: 'কিপ ইয়োর ভ্যালিড পাসপোর্ট, বোর্ডিং পাস, অ্যান্ড এনরোলমেন্ট লেটার রেডিলি অ্যাকসেসিবল।',
            sylhetiNote: 'ডকুমেন্টগুলো হ্যান্ডব্যাগে রাখবেন, লাগেজের ভেতরে ভুলেও ঢুকিয়ে রাখবেন না।',
          },
          {
            id: 'sc1-2',
            english: 'I have traveled to the United Kingdom to commence my postgraduate program.',
            bangla: 'আমি আমার পোস্টগ্র্যাজুয়েট প্রোগ্রাম শুরু করার জন্য যুক্তরাজ্যে এসেছি।',
            phoneticBangla: 'আই হ্যাভ ট্রাভেলড টু দ্য ইউনাইটেড কিংডম টু কমেন্স মাই পোস্টগ্র্যাজুয়েট প্রোগ্রাম।',
            sylhetiNote: '\'Commence\' শব্দের অর্থ হলো \'শুরু করা\' (Begin/Start)। এটি ব্যবহারে অফিসারদের কাছে প্রভাব বাড়ে।',
          },
          {
            id: 'sc1-3',
            english: 'Where can I collect my checked baggage arriving on flight BG two zero one from Sylhet?',
            bangla: 'সিলেট থেকে আসা বিমান বাংলাদেশ ফ্লাইট ২০২-এর লাগেজগুলো আমি কোথা থেকে সংগ্রহ করতে পারি?',
            phoneticBangla: 'হোয়্যার ক্যান আই কালেক্ট মাই চেকড ব্যাগেজ অ্যারাইভিং অন ফ্লাইট বিজি টু জিরো ওয়ান ফ্রম সিলেট?',
          },
          {
            id: 'sc1-4',
            english: 'Could you please point me toward the London Underground Tube station?',
            bangla: 'লন্ডন আন্ডারগ্রাউন্ড টিউব স্টেশনের পথটি কি একটু দয়া করে দেখিয়ে দিতে পারেন?',
            phoneticBangla: 'কুড ইউ প্লিজ পয়েন্ট মি টুওয়ার্ড দ্য লন্ডন আন্ডারগ্রাউন্ড টিউব স্টেশন?',
            sylhetiNote: 'লন্ডনে সাবওয়েকে সাধারণত "Tube" (টিউব) বা Underground বলা হয়।',
          },
        ],
      },
      {
        id: 'syl-ch2',
        chapterNumber: 2,
        title: 'British Manners: The Magic Words (Sorry, Please, Cheers)',
        titleBn: 'ব্রিটিশ ভদ্রতা ও ৩টি জাদুকরী শব্দ (Sorry, Please, Cheers)',
        summaryBn: 'যুক্তরাজ্যের সংস্কৃতিতে "Cheers" ও "Pardon" ব্যবহারের সঠিক নিয়ম।',
        contentSentences: [
          {
            id: 'sc2-1',
            english: 'In British culture, people say "sorry" even when simply walking past someone in a narrow hallway.',
            bangla: 'ব্রিটিশ সংস্কৃতিতে সরু করিডোরে কারও পাশ দিয়ে যাওয়ার সময়ও মানুষ বিনয়ের সাথে "sorry" বলে।',
            phoneticBangla: 'ইন ব্রিটিশ কালচার, পিপল সে "সরি" ইভেন হোয়েন সিম্পলি ওয়াকিং পাস্ট সামওয়ান ইন আ ন্যারো হলওয়ে।',
          },
          {
            id: 'sc2-2',
            english: 'Cheers, mate! Thanks a lot for holding the lift door.',
            bangla: 'ধন্যবাদ বন্ধু! লিফটের দরজাটা ধরে রাখার জন্য অনেক অনেক ধন্যবাদ।',
            phoneticBangla: 'চিয়ার্স, মেইট! থ্যাঙ্কস আ লট ফর হোল্ডিং দ্য লিফট ডোর।',
            sylhetiNote: 'লন্ডনে যুবকরা সাধারণ ধন্যবাদ ও বিদায় জানানোর ক্ষেত্রে "Cheers" শব্দটি খুব বেশি ব্যবহার করে।',
          },
          {
            id: 'sc2-3',
            english: 'Pardon me? Would you mind repeating that sentence a bit more slowly?',
            bangla: 'মাফ করবেন? আপনি কি বাক্যটি আর একটু ধীরে পুনরাবৃত্তি করতে পারবেন?',
            phoneticBangla: 'পার্ডন মি? উড ইউ মাইন্ড রিপিটিং দ্যাট সেন্টেন্স আ বিট মোর স্লোলি?',
            sylhetiNote: 'কারও কথা বুঝতে না পারলে "What?" না বলে মার্জিতভাবে "Pardon me?" বলুন।',
          },
        ],
      },
      {
        id: 'syl-ch3',
        chapterNumber: 3,
        title: 'Grocery Shopping, Halal Meat & Public Transport',
        titleBn: 'সুপারমার্কেটে কেনাকাটা, হালাল মাংস ও বাসে চলাফেরা',
        summaryBn: 'টেসকো, সেন্টসবেরি বা লোকাল হালাল দোকানে গিয়ে প্রয়োজনীয় কথা বলার নিয়ম।',
        contentSentences: [
          {
            id: 'sc3-1',
            english: 'Do you accept contactless debit card payments for this purchase?',
            bangla: 'এই কেনাকাটার জন্য আপনারা কি কন্ট্যাক্টলেস ডেবিট কার্ড পেমেন্ট গ্রহণ করেন?',
            phoneticBangla: 'ডু ইউ অ্যাকসেপ্ট কন্ট্যাক্টলেস ডেবিট কার্ড পেমেন্টস ফর দিস পারচেজ?',
          },
          {
            id: 'sc3-2',
            english: 'Excuse me, could you direct me to the aisle where cooking spices are stocked?',
            bangla: 'মাফ করবেন, রান্নার মসলা কোন সারিতে রাখা আছে তা কি একটু দেখিয়ে দিতে পারেন?',
            phoneticBangla: 'এক্সকিউজ মি, কুড ইউ ডিরেক্ট মি টু দ্য আইল হোয়্যার কুকিং স্পাইসেস আর স্টকড?',
            sylhetiNote: '\'Aisle\' উচ্চারণে S সম্পূর্ণ সাইলেন্ট (উহ্য), উচ্চারণ হবে "আইল"।',
          },
        ],
      },
    ],
  },
  {
    id: 'book-cambridge-ielts',
    title: 'Cambridge IELTS Band 8.0+ Masterclass',
    subtitle: 'Strategic Methodologies, Cue Cards, Lexical Resource & Task 2 Blueprints',
    author: 'Dr. Alistair Finch & Sarah Jenkins (Oxford Pathway Press)',
    category: 'IELTS Academic & General',
    chaptersCount: 3,
    coverImage: cambridgeIeltsCover,
    descriptionBn:
      'ব্যান্ড ৮ পাওয়ার প্রমাণিত ফর্মুলা, পরীক্ষকদের গোপন মার্কিং ক্রাইটেরিয়া এবং ফ্লুয়েন্সিতে সর্বোচ্চ স্কোর অর্জনের মাস্টারক্লাস।',
    chapters: [
      {
        id: 'ielts-ch1',
        chapterNumber: 1,
        title: 'Speaking Part 2: The Two-Minute Fluency Architecture',
        titleBn: 'স্পিকিং পার্ট ২: দুই মিনিট একটানা কথা বলার কাঠামো',
        summaryBn: 'কিউ কার্ড পাওয়ার পর ১ মিনিটের মধ্যে কীভাবে গল্প সাজাবেন ও থেমে না গিয়ে কথা বলবেন।',
        contentSentences: [
          {
            id: 'ic1-1',
            english: 'Always divide your Cue Card response into past background, turning event, and lasting impression.',
            bangla: 'আপনার কিউ কার্ডের উত্তরকে সবসময় অতীত প্রেক্ষাপট, মূল ঘটনা এবং দীর্ঘমেয়াদী অনুভূতিতে ভাগ করুন।',
            phoneticBangla: 'অলওয়েজ ডিভাইড ইয়োর কিউ কার্ড রেসপন্স ইনটু পাস্ট ব্যাকগ্রাউন্ড, টার্নিং ইভেন্ট, অ্যান্ড লাস্টিং ইম্প্রেশন।',
          },
          {
            id: 'ic1-2',
            english: 'Employ dynamic discourse markers like "subsequently", "contrary to my expectations", and "what captivated me most".',
            bangla: '"পরবর্তীতে", "আমার প্রত্যাশার বিপরীতে", এবং "যা আমাকে সবচেয়ে মুগ্ধ করেছিল"-এর মতো সংযোগকারী ফ্রেজ ব্যবহার করুন।',
            phoneticBangla: 'এমপ্লয় ডায়নামিক ডিসকোর্স মার্কার্স লাইক "সাবসিকুয়েন্টলি", "কনট্রারি টু মাই এক্সপেক্টেশনস", অ্যান্ড "হোয়াট ক্যাপটিভেটেড মি মোস্ট"।',
          },
          {
            id: 'ic1-3',
            english: 'The examiner does not grade your personal opinions; they evaluate your lexical breadth and fluency.',
            bangla: 'পরীক্ষক আপনার মতামতের সত্যতা যাচাই করেন না; তিনি আপনার শব্দভাণ্ডারের সমৃদ্ধি ও সাবলীলতা পরীক্ষা করেন।',
            phoneticBangla: 'দ্য এক্সামিনার ডাজ নট গ্রেড ইয়োর পারসোনাল অপিনিয়নস; দে ইভ্যালুয়েট ইয়োর লেক্সিক্যাল ব্রেডথ অ্যান্ড ফ্লুয়েন্সি।',
          },
        ],
      },
      {
        id: 'ielts-ch2',
        chapterNumber: 2,
        title: 'Band 8+ Lexical Precision vs. Clunky Buzzwords',
        titleBn: 'উচ্চমানের স্বাভাবিক শব্দভাণ্ডার বনাম অপ্রয়োজনীয় কঠিন শব্দ',
        summaryBn: 'মুখস্থ করা কঠিন শব্দ জোর করে না ঢুকিয়ে সঠিক কলোকেশন (Collocations) ব্যবহারের গুরুত্ব।',
        contentSentences: [
          {
            id: 'ic2-1',
            english: 'Natural collocations such as "profound impact" or "unforeseen dilemma" score much higher than misplaced archaic words.',
            bangla: 'অপ্রাসঙ্গিক কঠিন শব্দের চেয়ে "profound impact" বা "unforeseen dilemma"-র মতো স্বাভাবিক শব্দের জোড় অনেক বেশি ব্যান্ড এনে দেয়।',
            phoneticBangla: 'ন্যাচারাল কলোকেশনস সাচ অ্যাজ "প্রোফাউন্ড ইমপ্যাক্ট" অর "আনফোরসিন ডিলেমা" স্কোর মাচ হায়ার দ্যান মিসপ্লেসড আরকেইক ওয়ার্ডস।',
          },
          {
            id: 'ic2-2',
            english: 'Instead of saying "it was very good", describe it as "exceedingly rewarding" or "thoroughly enjoyable".',
            bangla: '"it was very good" না বলে বলুন "exceedingly rewarding" বা "thoroughly enjoyable"।',
            phoneticBangla: 'ইনস্টেড অব সেইং "ইট ওয়াজ ভেরি গুড", ডেসক্রাইব ইট অ্যাজ "এক্সিডিংলি রিওয়ার্ডিং" অর "থারালি এনজয়েবল"।',
          },
        ],
      },
      {
        id: 'ielts-ch3',
        chapterNumber: 3,
        title: 'Listening & Note-taking Mastery Under Time Pressure',
        titleBn: 'লিসেনিং টেস্টে দ্রুত নোট নেওয়া ও স্পেলিং সতর্কতা',
        summaryBn: 'এক শব্দ বা সংখ্যার ভুল যাতে পুরো উত্তর বাতিল না করে তার জরুরি নিয়ম।',
        contentSentences: [
          {
            id: 'ic3-1',
            english: 'Carefully observe the instruction stating "NO MORE THAN TWO WORDS AND/OR A NUMBER".',
            bangla: '"দুই শব্দের বেশি নয় এবং/অথবা একটি সংখ্যা" নির্দেশিকাটি অত্যন্ত সতর্কতার সাথে লক্ষ্য করুন।',
            phoneticBangla: 'কেয়ারফুলি অবজার্ভ দ্য ইনস্ট্রাকশন স্টেটিং "নো মোর দ্যান টু ওয়ার্ডস অ্যান্ড/অর আ নাম্বার"।',
          },
          {
            id: 'ic3-2',
            english: 'Be vigilant about plural endings because omitting an "s" will forfeit the entire mark.',
            bangla: 'শব্দের শেষে বহুবচনের "s" আছে কিনা তা নিবিড়ভাবে শুনুন, কারণ একটি "s" বাদ পড়লে পুরো মার্ক কাটা যায়।',
            phoneticBangla: 'বি ভিজিল্যান্ট অ্যাবাউট প্লুরাল এন্ডিং বিকজ ওমিটিং অ্যান "এস" উইল ফরফিট দ্য এন্টায়ার মার্ক।',
          },
        ],
      },
    ],
  },
];
