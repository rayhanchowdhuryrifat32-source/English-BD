export type DailyQaCategory =
  | 'Greetings & Introductions'
  | 'Daily Routine & Home'
  | 'Family & Friends'
  | 'Shopping & Market'
  | 'Food & Restaurant'
  | 'Travel & Directions'
  | 'School & University'
  | 'Office & Workplace'
  | 'Job Interview & Career'
  | 'Health & Hospital'
  | 'Phone, Bank & Services'
  | 'Weather, Hobbies & Opinions';

export interface DailyConversationQaItem {
  id: number;
  category: DailyQaCategory;
  questionEn: string;
  questionBn: string;
  answerEn: string;
  answerBn: string;
  answerPronunciationBn: string;
}

export const DAILY_QA_CATEGORIES: { id: DailyQaCategory; labelBn: string }[] = [
  { id: 'Greetings & Introductions', labelBn: 'শুভেচ্ছা ও পরিচয়' },
  { id: 'Daily Routine & Home', labelBn: 'দৈনন্দিন রুটিন ও বাড়ি' },
  { id: 'Family & Friends', labelBn: 'পরিবার ও বন্ধু' },
  { id: 'Shopping & Market', labelBn: 'কেনাকাটা ও বাজার' },
  { id: 'Food & Restaurant', labelBn: 'খাবার ও রেস্তোরাঁ' },
  { id: 'Travel & Directions', labelBn: 'ভ্রমণ ও দিকনির্দেশনা' },
  { id: 'School & University', labelBn: 'স্কুল ও বিশ্ববিদ্যালয়' },
  { id: 'Office & Workplace', labelBn: 'অফিস ও কর্মক্ষেত্র' },
  { id: 'Job Interview & Career', labelBn: 'চাকরির ইন্টারভিউ' },
  { id: 'Health & Hospital', labelBn: 'স্বাস্থ্য ও হাসপাতাল' },
  { id: 'Phone, Bank & Services', labelBn: 'ফোন, ব্যাংক ও সেবা' },
  { id: 'Weather, Hobbies & Opinions', labelBn: 'আবহাওয়া, শখ ও মতামত' },
];

export const makeQa = (
  id: number,
  category: DailyQaCategory,
  questionEn: string,
  questionBn: string,
  answerEn: string,
  answerBn: string,
  answerPronunciationBn: string
): DailyConversationQaItem => ({
  id,
  category,
  questionEn,
  questionBn,
  answerEn,
  answerBn,
  answerPronunciationBn,
});
