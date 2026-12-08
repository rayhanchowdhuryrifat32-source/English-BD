export type AppRoute =
  | '/'
  | '/courses'
  | '/pronunciation'
  | '/translator'
  | '/vocabulary'
  | '/spoken'
  | '/abroad'
  | '/ai-teacher'
  | '/speaking'
  | '/listening'
  | '/reading'
  | '/writing'
  | '/grammar'
  | '/quizzes'
  | '/dashboard'
  | '/admin';

export type CourseLevelId = 'level-1' | 'level-2' | 'level-3';

export interface SentenceItem {
  id: string;
  english: string;
  bangla: string;
  phoneticBangla: string; // বাংলা উচ্চারণ (transliteration)
  sylhetiNote?: string;
  grammaticalTip?: string;
  audioKey?: string;
}

export interface Lesson {
  id: string;
  title: string;
  titleBn: string;
  descriptionBn: string;
  levelId: CourseLevelId;
  sentences: SentenceItem[];
  tipsForBdLearners?: string[];
}

export interface DialogueExchange {
  speaker: string;
  speakerRole: string; // e.g., 'Immigration Officer', 'Passenger (From Sylhet)', 'Waiter'
  english: string;
  bangla: string;
  phoneticBangla: string;
}

export interface ConversationScenario {
  id: string;
  title: string;
  titleBn: string;
  contextBn: string;
  dialogues: DialogueExchange[];
}

export interface TongueTwister {
  id: string;
  english: string;
  phoneticBangla: string;
  focusSound: string;
  targetSeconds: number;
  banglaExplanation: string;
}

export interface CueCard {
  id: string;
  topic: string;
  topicBn: string;
  prompts: string[];
  band8SampleAnswer: string;
  sampleAnswerBn: string;
  keyVocabulary: { word: string; meaningBn: string }[];
  examinerTipsBn: string;
}

export interface VocabularyFlashcard {
  id: string;
  word: string;
  partOfSpeech: string;
  phonetic: string;
  phoneticBangla: string;
  meaningBn: string;
  exampleEnglish: string;
  exampleBn: string;
  targetBand: string; // e.g. "Band 7.5+"
}

export interface MockQuestion {
  id: string;
  section: 'Speaking' | 'Listening' | 'Reading' | 'Grammar & Lexical';
  question: string;
  questionBn: string;
  options: string[];
  correctAnswerIndex: number;
  explanationBn: string;
}

export interface BookChapter {
  id: string;
  chapterNumber: number;
  title: string;
  titleBn: string;
  contentSentences: SentenceItem[];
  summaryBn: string;
}

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  coverImage: string;
  category: string;
  chaptersCount: number;
  descriptionBn: string;
  chapters: BookChapter[];
}

export interface UserSavedItem {
  id: string;
  english: string;
  bangla: string;
  phoneticBangla: string;
  savedAt: string;
  source: string;
}

export interface DailyVocabItem {
  id: string;
  english: string;
  partOfSpeech: string;
  phoneticBangla: string;
  correctBangla: string;
  distractorsBn: [string, string, string];
  exampleEnglish: string;
  exampleBangla: string;
}

export interface DailyQuizQuestion extends DailyVocabItem {
  options: string[];
  correctIndex: number;
}

export interface DailyQuizProgress {
  streak: number;
  points: number;
  lastCompletedDate: string | null; // YYYY-MM-DD in local time
  quizzesCompleted: number;
}

export interface DailyActivityRecord {
  quizzesCompleted: number;
  wordsLearned: number;
}

export interface LearningChartDay {
  date: string; // YYYY-MM-DD
  shortLabel: string; // e.g., "শনি" or "Today"
  fullDateLabel: string;
  quizzesCompleted: number;
  wordsLearned: number;
}

export type IpaCategory = 'consonants' | 'vowels' | 'diphthongs';

export interface IpaPracticeWord {
  word: string;
  ipa: string;
  bangla: string;
  phoneticBn: string;
}

export interface IpaPhoneme {
  id: string;
  symbol: string;
  category: IpaCategory;
  mannerLabel: string;
  banglaSound: string;
  mouthTipBn: string;
  commonBdPitfallBn: string;
  contrastSymbol?: string;
  contrastWords?: string[];
  practiceWords: IpaPracticeWord[];
  practicePhrase: string;
}

export interface PhoneticsAttempt {
  id: string;
  phonemeId: string;
  symbol: string;
  targetText: string;
  spokenTranscript: string;
  accuracy: number;
  status: 'perfect' | 'contrast-alert' | 'needs-retry';
  timestamp: string;
  audioDataUrl?: string;
}

export interface IeltsEssayCriterionFeedback {
  taskResponse: string;
  coherenceCohesion: string;
  lexicalResource: string;
  grammaticalRange: string;
}

export interface IeltsEssayVocabularySuggestion {
  word: string;
  meaningBn: string;
  phoneticBangla: string;
  usageExample: string;
}

export interface IeltsEssayEvaluation {
  overallBand: number;
  taskResponseScore: number;
  coherenceScore: number;
  lexicalScore: number;
  grammarScore: number;
  wordCount: number;
  overallFeedbackBn: string;
  criteriaFeedback: IeltsEssayCriterionFeedback;
  strengths: string[];
  improvements: string[];
  upgradedParagraph: string;
  recommendedVocabulary: IeltsEssayVocabularySuggestion[];
}

export type GrammarCategory = 'Articles' | 'Tenses' | 'Prepositions' | 'Modals & Structure';

export interface GrammarExample {
  english: string;
  bangla: string;
  phoneticBangla: string;
  noteBn?: string;
}

export interface GrammarTopic {
  id: string;
  title: string;
  titleBn: string;
  category: GrammarCategory;
  difficulty: 'Beginner' | 'Intermediate';
  shortSummaryBn: string;
  formula: string;
  ruleExplanationBn: string[];
  commonMistake: {
    wrong: string;
    right: string;
    reasonBn: string;
  };
  examples: GrammarExample[];
}

export type SpokenTopicCategory =
  | 'দৈনন্দিন ও পরিচয়'
  | 'পরিবার ও সামাজিক সম্পর্ক'
  | 'কেনাকাটা, টাকা ও ভ্রমণ'
  | 'অনুভূতি ও যোগাযোগ'
  | 'ডেইলি ইউজ সেন্টেন্স ব্যাংক';

export interface SpokenVocabItem {
  phrase: string;
  pronunciationBn: string;
  ipa?: string;
  meaningBn: string;
}

export interface SpokenStepRule {
  stepTitleBn: string;
  explanationBn: string;
  exampleEn: string;
  exampleBn: string;
}

export interface SpokenExampleItem {
  speaker?: string;
  english: string;
  bangla: string;
  pronunciationBn: string;
  ipa?: string;
  noteBn?: string;
}

export interface DailyBankSentence {
  id: string;
  english: string;
  bangla: string;
  pronunciationBn: string;
  subCategoryBn: string;
}

export interface SpokenTopic {
  id: string;
  topicNumber: number;
  titleEn: string;
  titleBn: string;
  category: SpokenTopicCategory;
  summaryBn: string;
  keyVocabulary: SpokenVocabItem[];
  stepsOrRules: SpokenStepRule[];
  dialoguesOrExamples: SpokenExampleItem[];
  sentenceBankRef?: 'fifty' | 'two-hundred';
  speakingTipBn: string;
  ieltsTipBn?: string;
}

