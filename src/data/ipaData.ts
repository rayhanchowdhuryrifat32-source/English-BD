import { IpaPhoneme } from '../types';

export const IPA_PHONEMES: IpaPhoneme[] = [
  // CONSONANTS (Focus on key English & BD learner tricky sounds)
  {
    id: 'ipa-p',
    symbol: '/p/',
    category: 'consonants',
    mannerLabel: 'Voiceless Bilabial Plosive',
    banglaSound: 'প (হালকা বাতাসের ধাক্কাসহ)',
    mouthTipBn: 'দুই ঠোঁট পুরোপুরি বন্ধ করে ভেতরে বাতাস জমিয়ে হঠাৎ ছেড়ে দিন। উপরের দাঁত নিচের ঠোঁটে লাগবে না।',
    commonBdPitfallBn: 'বাঙালি শিক্ষার্থীরা অনেক সময় /p/-কে /f/ (ফ) উচ্চারণ করেন (যেমন People-কে ফিফল)।',
    contrastSymbol: '/f/',
    contrastWords: ['feel', 'feople', 'faper', 'flease', 'fool', 'foor', 'fark'],
    practiceWords: [
      { word: 'People', ipa: '/ˈpiː.pəl/', bangla: 'মানুষজন', phoneticBn: 'পি-পল' },
      { word: 'Paper', ipa: '/ˈpeɪ.pər/', bangla: 'কাগজ', phoneticBn: 'পেই-পার' },
      { word: 'Passport', ipa: '/ˈpɑːs.pɔːt/', bangla: 'পাসপোর্ট', phoneticBn: 'পাস-পোর্ট' },
    ],
    practicePhrase: 'Please put the passport and paper on the table.',
  },
  {
    id: 'ipa-f',
    symbol: '/f/',
    category: 'consonants',
    mannerLabel: 'Voiceless Labiodental Fricative',
    banglaSound: 'ফ (দাঁত ও ঠোঁটের স্পর্শে বাতাস)',
    mouthTipBn: 'উপরের সামনের দাঁত নিচের ঠোঁটের ভেতরের দিকে আলতো ছুঁয়ে বাতাস বাইরে বের করুন।',
    commonBdPitfallBn: 'দুই ঠোঁট পুরো বন্ধ করলে /p/ হয়ে যাবে; /f/-এর জন্য কেবল উপরের দাঁত ও নিচের ঠোঁট স্পর্শ করবে।',
    contrastSymbol: '/p/',
    contrastWords: ['pool', 'presh', 'plower', 'priday', 'past', 'pine'],
    practiceWords: [
      { word: 'Fresh', ipa: '/freʃ/', bangla: 'তাজা বা সতেজ', phoneticBn: 'ফ্রেশ' },
      { word: 'Flower', ipa: '/ˈflaʊ.ər/', bangla: 'ফুল', phoneticBn: 'ফ্লাওয়ার' },
      { word: 'Fluent', ipa: '/ˈfluː.ənt/', bangla: 'সাবলীল', phoneticBn: 'ফ্লুয়েন্ট' },
    ],
    practicePhrase: 'Fresh flowers feel fantastic on Friday.',
  },
  {
    id: 'ipa-v',
    symbol: '/v/',
    category: 'consonants',
    mannerLabel: 'Voiced Labiodental Fricative',
    banglaSound: 'ভ্য (কম্পনসহ দাঁত ও ঠোঁটের ঘর্ষণ)',
    mouthTipBn: 'উপরের দাঁত নিচের ঠোঁটে আলতো চেপে ধরে গলার ভেতর থেকে স্বরযন্ত্র কাঁপিয়ে বাতাস ছাড়ুন।',
    commonBdPitfallBn: 'বাংলায় আমরা /v/-কে /b/ (ব) বলে ফেলি (যেমন Very-কে বেরি, Visa-কে বিসা)।',
    contrastSymbol: '/b/',
    contrastWords: ['berry', 'bery', 'bisa', 'boice', 'ban', 'boat', 'best'],
    practiceWords: [
      { word: 'Very', ipa: '/ˈver.i/', bangla: 'খুবই', phoneticBn: 'ভেরি' },
      { word: 'Visa', ipa: '/ˈviː.zə/', bangla: 'ভিসা', phoneticBn: 'ভিজা' },
      { word: 'Voice', ipa: '/vɔɪs/', bangla: 'কণ্ঠস্বর', phoneticBn: 'ভয়েস' },
    ],
    practicePhrase: 'Her voice sounds very confident during the visa interview.',
  },
  {
    id: 'ipa-b',
    symbol: '/b/',
    category: 'consonants',
    mannerLabel: 'Voiced Bilabial Plosive',
    banglaSound: 'ব (দুই ঠোঁট বন্ধ করে)',
    mouthTipBn: 'দুই ঠোঁট সম্পূর্ণ মিলিয়ে ধরে হঠাৎ খুলে গলার স্বর বের করুন।',
    commonBdPitfallBn: '/b/ এবং /v/ গুলিয়ে ফেলবেন না; Boat (/b/) আর Vote (/v/) সম্পূর্ণ আলাদা।',
    contrastSymbol: '/v/',
    contrastWords: ['vote', 'vest', 'very', 'voat', 'van'],
    practiceWords: [
      { word: 'Best', ipa: '/best/', bangla: 'সেরা', phoneticBn: 'বেস্ট' },
      { word: 'Boat', ipa: '/bəʊt/', bangla: 'নৌকা', phoneticBn: 'বোট' },
      { word: 'Baggage', ipa: '/ˈbæɡ.ɪdʒ/', bangla: 'লাগেজ/মালপত্র', phoneticBn: 'ব্যাগিজ' },
    ],
    practicePhrase: 'Bring the best blue bag before boarding the boat.',
  },
  {
    id: 'ipa-s',
    symbol: '/s/',
    category: 'consonants',
    mannerLabel: 'Voiceless Alveolar Fricative',
    banglaSound: 'স (শিস ধ্বনি ছাড়া পরিষ্কার দন্ত্য-স)',
    mouthTipBn: 'জিহ্বার ডগা সামনের দাঁতের গোড়ার কাছাকাছি রেখে সরু পথে বাতাস ছাড়ুন। ঠোঁট চ্যাপ্টা থাকবে।',
    commonBdPitfallBn: 'অনেকেই /s/-কে /ʃ/ (শ) উচ্চারণ করেন (যেমন Seat-কে শিট বা Same-কে শেইম)।',
    contrastSymbol: '/ʃ/',
    contrastWords: ['ship', 'sheet', 'shame', 'shell', 'shoe', 'shock', 'she'],
    practiceWords: [
      { word: 'Seat', ipa: '/siːt/', bangla: 'আসন', phoneticBn: 'সিট' },
      { word: 'Same', ipa: '/seɪm/', bangla: 'একই রকম', phoneticBn: 'সেইম' },
      { word: 'Sylhet', ipa: '/sɪlˈhet/', bangla: 'সিলেট', phoneticBn: 'সিলেট' },
    ],
    practicePhrase: 'Please take a seat and sip some sweet tea.',
  },
  {
    id: 'ipa-sh',
    symbol: '/ʃ/',
    category: 'consonants',
    mannerLabel: 'Voiceless Post-Alveolar Fricative',
    banglaSound: 'শ (ঠোঁট গোল করে তালব্য-শ)',
    mouthTipBn: 'ঠোঁট সামান্য গোল করে সামনের দিকে আনুন এবং জিহ্বার মাঝখান উপরের তালুর দিকে তুলে বাতাস ছাড়ুন।',
    commonBdPitfallBn: 'Ship (/ʃɪp/) আর Sip (/sɪp/)-এর পার্থক্য বোঝাতে ঠোঁট গোল করা জরুরি।',
    contrastSymbol: '/s/',
    contrastWords: ['sip', 'seat', 'sea', 'sell', 'sells', 'sock', 'so'],
    practiceWords: [
      { word: 'Ship', ipa: '/ʃɪp/', bangla: 'জাহাজ', phoneticBn: 'শিপ' },
      { word: 'Share', ipa: '/ʃeər/', bangla: 'ভাগ করা', phoneticBn: 'শেয়ার' },
      { word: 'English', ipa: '/ˈɪŋ.ɡlɪʃ/', bangla: 'ইংরেজি', phoneticBn: 'ইংলিশ' },
    ],
    practicePhrase: 'She sells fresh fish near the seashore.',
  },
  {
    id: 'ipa-th-voiceless',
    symbol: '/θ/',
    category: 'consonants',
    mannerLabel: 'Voiceless Dental Fricative',
    banglaSound: 'থ (জিহ্বা দাঁতের মাঝে রেখে বাতাস)',
    mouthTipBn: 'জিহ্বার ডগা সামনের উপরের ও নিচের দাঁতের মাঝখানে হালকা রেখে বাতাস বের করুন (থ্)।',
    commonBdPitfallBn: 'বাংলায় কঠিন "থ" (ট/ত) দিয়ে বললে ইংরেজি স্বর হারিয়ে যায়; জিহ্বা দাঁতের মাঝে দিন।',
    contrastSymbol: '/t/',
    contrastWords: ['tink', 'tree', 'tank', 'tin', 'taught'],
    practiceWords: [
      { word: 'Think', ipa: '/θɪŋk/', bangla: 'চিন্তা করা', phoneticBn: 'থিংক' },
      { word: 'Three', ipa: '/θriː/', bangla: 'তিন', phoneticBn: 'থ্রি' },
      { word: 'Thank', ipa: '/θæŋk/', bangla: 'ধন্যবাদ দেওয়া', phoneticBn: 'থ্যাংক' },
    ],
    practicePhrase: 'I think three thousand people thanked him.',
  },
  {
    id: 'ipa-th-voiced',
    symbol: '/ð/',
    category: 'consonants',
    mannerLabel: 'Voiced Dental Fricative',
    banglaSound: 'দ (জিহ্বা দাঁতের মাঝে রেখে গলার কম্পনসহ)',
    mouthTipBn: 'জিহ্বার ডগা দাঁতের মাঝখানে রেখে কণ্ঠনালীতে কম্পন তৈরি করে নরমভাবে "দ্য" বলুন।',
    commonBdPitfallBn: 'একে শক্ত "দ" বা "জ" (Dis, Dat) বলবেন না; জিহ্বা অবশ্যই দাঁতের মাঝে স্পর্শ করবে।',
    contrastSymbol: '/d/',
    contrastWords: ['dis', 'dat', 'den', 'dose', 'dare'],
    practiceWords: [
      { word: 'This', ipa: '/ðɪs/', bangla: 'এটি', phoneticBn: 'দিস' },
      { word: 'That', ipa: '/ðæt/', bangla: 'ওটি', phoneticBn: 'দ্যাট' },
      { word: 'Mother', ipa: '/ˈmʌð.ər/', bangla: 'মা', phoneticBn: 'মাদার' },
    ],
    practicePhrase: 'This brother and that mother live together.',
  },
  {
    id: 'ipa-z',
    symbol: '/z/',
    category: 'consonants',
    mannerLabel: 'Voiced Alveolar Fricative',
    banglaSound: 'য (মৌমাছির গুঞ্জনের মতো কম্পন)',
    mouthTipBn: '/s/-এর মতোই জিহ্বা রাখুন, কিন্তু গলার ভেতর থেকে ভাইব্রেশন বা গুঞ্জন (zzzz) যোগ করুন।',
    commonBdPitfallBn: 'বাংলা জ (/dʒ/) এবং ইংরেজি Z (/z/) এক নয়। Zoo এবং Jew-এর পার্থক্য খেয়াল রাখুন।',
    contrastSymbol: '/dʒ/',
    contrastWords: ['jew', 'joo', 'jaro', 'jebra'],
    practiceWords: [
      { word: 'Zero', ipa: '/ˈzɪə.rəʊ/', bangla: 'শূন্য', phoneticBn: 'জিরো' },
      { word: 'Zoo', ipa: '/zuː/', bangla: 'চিড়িয়াখানা', phoneticBn: 'যু' },
      { word: 'Busy', ipa: '/ˈbɪz.i/', bangla: 'ব্যস্ত', phoneticBn: 'বিযি' },
    ],
    practicePhrase: 'Zebras at the zoo look amazed at zero.',
  },
  {
    id: 'ipa-w',
    symbol: '/w/',
    category: 'consonants',
    mannerLabel: 'Voiced Labio-Velar Approximant',
    banglaSound: 'ও/ওয় (ঠোঁট গোলাকার করে ছড়ানো)',
    mouthTipBn: 'শুরুতে ঠোঁট দুটিকে শিস দেওয়ার মতো ছোট গোল করুন ("উ"), এরপর দ্রুত খুলে পরের স্বর বলুন।',
    commonBdPitfallBn: 'Water-কে "ওয়াটার" বলতে গিয়ে শুরুতে ঠোঁট গোল না করলে /v/-এর মতো শোনাতে পারে।',
    contrastSymbol: '/v/',
    contrastWords: ['vest', 'vine', 'vet', 'vater'],
    practiceWords: [
      { word: 'Water', ipa: '/ˈwɔː.tər/', bangla: 'পানি', phoneticBn: 'ওয়াটার' },
      { word: 'Welcome', ipa: '/ˈwel.kəm/', bangla: 'স্বাগতম', phoneticBn: 'ওয়েলকাম' },
      { word: 'World', ipa: '/wɜːld/', bangla: 'পৃথিবী', phoneticBn: 'ওয়ার্ল্ড' },
    ],
    practicePhrase: 'We warmly welcome visitors with warm water.',
  },

  // VOWELS (Short vs Long & Pure Vowels)
  {
    id: 'ipa-ii',
    symbol: '/iː/',
    category: 'vowels',
    mannerLabel: 'Close Front Unrounded Long Vowel',
    banglaSound: 'ঈ (দীর্ঘ ই-কার, হাসির ভঙ্গিতে)',
    mouthTipBn: 'ঠোঁটের দুই কোণা হাসির মতো দুই পাশে টেনে দীর্ঘক্ষণ "ঈ" উচ্চারণ করুন।',
    commonBdPitfallBn: 'Sheep (/ʃiːp/) আর Ship (/ʃɪp/)-কে একইরকম ছোট ই দিয়ে বললে অর্থ বদলে যায়।',
    contrastSymbol: '/ɪ/',
    contrastWords: ['ship', 'sit', 'fit', 'live', 'bit'],
    practiceWords: [
      { word: 'Sheep', ipa: '/ʃiːp/', bangla: 'ভেড়া', phoneticBn: 'শীপ' },
      { word: 'Speak', ipa: '/spiːk/', bangla: 'কথা বলা', phoneticBn: 'স্পীক' },
      { word: 'Tea', ipa: '/tiː/', bangla: 'চা', phoneticBn: 'টী' },
    ],
    practicePhrase: 'Please speak clearly and drink green tea.',
  },
  {
    id: 'ipa-ih',
    symbol: '/ɪ/',
    category: 'vowels',
    mannerLabel: 'Near-Close Near-Front Short Vowel',
    banglaSound: 'ই (সংক্ষিপ্ত ও শিথিল ই-কার)',
    mouthTipBn: 'মুখ ও ঠোঁট একদম শিথিল রেখে দ্রুত সংক্ষিপ্ত "ই" ধ্বনি বলুন।',
    commonBdPitfallBn: 'এটি বেশি টেনে লম্বা করলে Live (/lɪv/) আর Leave (/liːv/) এক শোনাবে।',
    contrastSymbol: '/iː/',
    contrastWords: ['leave', 'seat', 'sheep', 'feet', 'beat'],
    practiceWords: [
      { word: 'Sit', ipa: '/sɪt/', bangla: 'বসা', phoneticBn: 'সিট' },
      { word: 'Live', ipa: '/lɪv/', bangla: 'বাস করা', phoneticBn: 'লিভ' },
      { word: 'Visit', ipa: '/ˈvɪz.ɪt/', bangla: 'ভ্রমণ/পরিদর্শন', phoneticBn: 'ভিজিট' },
    ],
    practicePhrase: 'Sit still and listen to this simple clip.',
  },
  {
    id: 'ipa-ae',
    symbol: '/æ/',
    category: 'vowels',
    mannerLabel: 'Near-Open Front Unrounded Vowel',
    banglaSound: 'অ্যা (চোয়াল নিচে নামিয়ে)',
    mouthTipBn: 'নিচের চোয়াল বড় করে নিচে নামিয়ে "অ্যা" বলুন (যেমন "ব্যাং" বা "ম্যান")।',
    commonBdPitfallBn: 'Man (/mæn/) আর Men (/men/)-এর মধ্যে স্পষ্ট পার্থক্য রাখতে মুখ বেশি খুলুন।',
    contrastSymbol: '/e/',
    contrastWords: ['men', 'bed', 'bet', 'pen', 'set'],
    practiceWords: [
      { word: 'Man', ipa: '/mæn/', bangla: 'মানুষ/পুরুষ', phoneticBn: 'ম্যান' },
      { word: 'Travel', ipa: '/ˈtræv.əl/', bangla: 'ভ্রমণ করা', phoneticBn: 'ট্র্যাভেল' },
      { word: 'Happy', ipa: '/ˈhæp.i/', bangla: 'খুশি', phoneticBn: 'হ্যাপি' },
    ],
    practicePhrase: 'The happy man carried a black travel bag.',
  },
  {
    id: 'ipa-er',
    symbol: '/ɜː/',
    category: 'vowels',
    mannerLabel: 'Open-Mid Central Unrounded Long Vowel',
    banglaSound: 'আঃ/অ্যাঃ (জিহ্বা মাঝখানে রেখে দীর্ঘ ধ্বনি)',
    mouthTipBn: 'জিহ্বাকে মুখের ঠিক মাঝখানে স্থির রেখে ঠোঁট শিথিল করে "আ-র" এর মতো লম্বা ধ্বনি বলুন।',
    commonBdPitfallBn: 'Work-কে "ওয়ার্ক" না বলে ব্রিটিশ স্টাইলে "ওয়াক/ওয়ার্ক"-এর মাঝামাঝি মসৃণ ধ্বনি বলুন।',
    practiceWords: [
      { word: 'Learn', ipa: '/lɜːn/', bangla: 'শেখা', phoneticBn: 'লার্ন' },
      { word: 'Work', ipa: '/wɜːk/', bangla: 'কাজ করা', phoneticBn: 'ওয়ার্ক' },
      { word: 'First', ipa: '/fɜːst/', bangla: 'প্রথম', phoneticBn: 'ফার্স্ট' },
    ],
    practicePhrase: 'Learn early words at work first.',
  },
  {
    id: 'ipa-oo',
    symbol: '/uː/',
    category: 'vowels',
    mannerLabel: 'Close Back Rounded Long Vowel',
    banglaSound: 'ঊ (ঠোঁট গোল করে দীর্ঘ উ-কার)',
    mouthTipBn: 'ঠোঁট দুটিকে ছোট বৃত্তের মতো গোল করে দীর্ঘ সময় নিয়ে "ঊ" বলুন।',
    commonBdPitfallBn: 'Food (/fuːd/) ও Full (/fʊl/)-এর দৈর্ঘ্য আলাদা রাখুন।',
    contrastSymbol: '/ʊ/',
    contrastWords: ['full', 'pull', 'foot', 'look', 'book'],
    practiceWords: [
      { word: 'Food', ipa: '/fuːd/', bangla: 'খাবার', phoneticBn: 'ফূড' },
      { word: 'School', ipa: '/skuːl/', bangla: 'বিদ্যালয়', phoneticBn: 'স্কূল' },
      { word: 'Fluent', ipa: '/ˈfluː.ənt/', bangla: 'সাবলীল', phoneticBn: 'ফ্লূয়েন্ট' },
    ],
    practicePhrase: 'Choose good food soon at the school room.',
  },

  // DIPHTHONGS (Gliding Vowels)
  {
    id: 'ipa-ei',
    symbol: '/eɪ/',
    category: 'diphthongs',
    mannerLabel: 'Closing Diphthong (e → ɪ)',
    banglaSound: 'এই (এ থেকে ই-এর দিকে গড়িয়ে যাওয়া)',
    mouthTipBn: '"এ" দিয়ে শুরু করে ধীরে ধীরে মুখ একটু সংকুচিত করে "ই"-তে শেষ করুন ("এই")।',
    commonBdPitfallBn: 'শুধু "এ" (যেমন ডে, লেট) না বলে "এই" (ডেই, লেইট) বললে আসল ব্রিটিশ ও স্ট্যান্ডার্ড উচ্চারণ আসে।',
    practiceWords: [
      { word: 'Day', ipa: '/deɪ/', bangla: 'দিন', phoneticBn: 'ডেই' },
      { word: 'Train', ipa: '/treɪn/', bangla: 'ট্রেন', phoneticBn: 'ট্রেইন' },
      { word: 'Great', ipa: '/ɡreɪt/', bangla: 'চমৎকার', phoneticBn: 'গ্রেইট' },
    ],
    practicePhrase: 'Today is a great day to take the train.',
  },
  {
    id: 'ipa-ai',
    symbol: '/aɪ/',
    category: 'diphthongs',
    mannerLabel: 'Closing Diphthong (a → ɪ)',
    banglaSound: 'আই (আ থেকে ই-তে শেষ)',
    mouthTipBn: 'মুখ বড় খুলে "আ" শুরু করে দ্রুত জিহ্বা তুলে "ই"-তে মিশিয়ে দিন।',
    commonBdPitfallBn: 'শব্দের শেষে "ই" ধ্বনিটুকু বাদ দেবেন না; দুটো ধ্বনি মসৃণভাবে যুক্ত করুন।',
    practiceWords: [
      { word: 'Time', ipa: '/taɪm/', bangla: 'সময়', phoneticBn: 'টাইম' },
      { word: 'Flight', ipa: '/flaɪt/', bangla: 'ফ্লাইট', phoneticBn: 'ফ্লাইট' },
      { word: 'Write', ipa: '/raɪt/', bangla: 'লেখা', phoneticBn: 'রাইট' },
    ],
    practicePhrase: 'I try to write five lines every night.',
  },
  {
    id: 'ipa-ou',
    symbol: '/əʊ/',
    category: 'diphthongs',
    mannerLabel: 'British Closing Diphthong (ə → ʊ)',
    banglaSound: 'অউ / ওউ (হালকা আ থেকে উ-তে)',
    mouthTipBn: 'ঠোঁট শিথিল করে "অ" দিয়ে শুরু করুন এবং ঠোঁট গোল করে "উ"-তে শেষ করুন।',
    commonBdPitfallBn: 'বাংলায় আমরা শুধু "গো" বা "হোম" বলি; স্ট্যান্ডার্ড ব্রিটিশ উচ্চারণে এটি "গৌ" / "হোউম" শোনায়।',
    practiceWords: [
      { word: 'Home', ipa: '/həʊm/', bangla: 'বাড়ি', phoneticBn: 'হোউম' },
      { word: 'Road', ipa: '/rəʊd/', bangla: 'সড়ক', phoneticBn: 'রোউড' },
      { word: 'Phone', ipa: '/fəʊn/', bangla: 'ফোন', phoneticBn: 'ফোউন' },
    ],
    practicePhrase: 'Go home slowly along the open road.',
  },
];

export interface PhonemeFeedbackAnalysis {
  status: 'perfect' | 'contrast-alert' | 'needs-retry';
  accuracy: number;
  headlineBn: string;
  detailBn: string;
  detectedWords: string[];
}

export function evaluatePhonemeSpeech(
  phoneme: IpaPhoneme,
  targetText: string,
  spokenTranscript: string
): PhonemeFeedbackAnalysis {
  const cleanTarget = targetText.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  const cleanSpoken = spokenTranscript.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();

  if (!cleanSpoken) {
    return {
      status: 'needs-retry',
      accuracy: 0,
      headlineBn: 'কোনো শব্দ স্পষ্টভাবে শোনা যায়নি',
      detailBn: 'মাইক্রোফোনের আরেকটু কাছে এসে স্পষ্টভাবে শব্দটি উচ্চারণ করুন।',
      detectedWords: [],
    };
  }

  const targetTokens = cleanTarget.split(/\s+/).filter(Boolean);
  const spokenTokens = cleanSpoken.split(/\s+/).filter(Boolean);

  // Check if common contrast / substitution word appeared
  if (phoneme.contrastWords && phoneme.contrastSymbol) {
    const matchedContrast = spokenTokens.find((w) =>
      phoneme.contrastWords!.includes(w)
    );
    if (matchedContrast && !targetTokens.includes(matchedContrast)) {
      return {
        status: 'contrast-alert',
        accuracy: 45,
        headlineBn: `সতর্কতা: "${matchedContrast}" (${phoneme.contrastSymbol}) শোনা গেছে!`,
        detailBn: `${phoneme.commonBdPitfallBn} মুখের অবস্থান ঠিক করে আবার চেষ্টা করুন: ${phoneme.mouthTipBn}`,
        detectedWords: spokenTokens,
      };
    }
  }

  // Exact match or multi-word accuracy calculation
  let matchCount = 0;
  targetTokens.forEach((tw) => {
    if (spokenTokens.includes(tw)) {
      matchCount++;
    }
  });

  const accuracy =
    targetTokens.length > 0 ? Math.round((matchCount / targetTokens.length) * 100) : 0;

  if (accuracy >= 75) {
    return {
      status: 'perfect',
      accuracy,
      headlineBn: `দারুণ! ${phoneme.symbol} ধ্বনিটি সঠিকভাবে উচ্চারিত হয়েছে`,
      detailBn: `আপনি "${spokenTranscript}" বলেছেন যা লক্ষ্য উচ্চারণের সাথে মিলে গেছে।`,
      detectedWords: spokenTokens,
    };
  }

  return {
    status: 'needs-retry',
    accuracy,
    headlineBn: 'আরেকটু স্পষ্ট উচ্চারণ প্রয়োজন',
    detailBn: `সিস্টেম শুনেছে "${spokenTranscript}"। পরামর্শ: ${phoneme.mouthTipBn}`,
    detectedWords: spokenTokens,
  };
}
