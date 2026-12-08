import { DAILY_QA_PART_1 } from './dailyConversationQaPart1';
import { DAILY_QA_PART_2 } from './dailyConversationQaPart2';
import {
  DailyConversationQaItem,
  DailyQaCategory,
  DAILY_QA_CATEGORIES,
} from './dailyConversationQaTypes';

export type { DailyConversationQaItem, DailyQaCategory };
export { DAILY_QA_CATEGORIES };

export const DAILY_CONVERSATION_QA: DailyConversationQaItem[] = [
  ...DAILY_QA_PART_1,
  ...DAILY_QA_PART_2,
];
