import { DailyActivityRecord, DailyQuizProgress, LearningChartDay } from '../types';

export const ACTIVITY_LOG_STORAGE_KEY = 'boloenglish_daily_activity_log';

const BANGLA_WEEKDAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
const ENGLISH_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function loadActivityLog(): Record<string, DailyActivityRecord> {
  try {
    const raw = localStorage.getItem(ACTIVITY_LOG_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<DailyActivityRecord>>;
    if (!parsed || typeof parsed !== 'object') return {};

    const clean: Record<string, DailyActivityRecord> = {};
    for (const [dateKey, entry] of Object.entries(parsed)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && entry && typeof entry === 'object') {
        clean[dateKey] = {
          quizzesCompleted: Math.max(0, Number(entry.quizzesCompleted) || 0),
          wordsLearned: Math.max(0, Number(entry.wordsLearned) || 0),
        };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveActivityLog(log: Record<string, DailyActivityRecord>): void {
  try {
    localStorage.setItem(ACTIVITY_LOG_STORAGE_KEY, JSON.stringify(log));
  } catch {
    // Ignore storage write errors
  }
}

export function incrementDailyActivity(
  prevLog: Record<string, DailyActivityRecord>,
  deltas: { quizzesDelta?: number; wordsDelta?: number },
  dateKey: string = getLocalDateKey()
): Record<string, DailyActivityRecord> {
  const current = prevLog[dateKey] || { quizzesCompleted: 0, wordsLearned: 0 };
  const nextLog: Record<string, DailyActivityRecord> = {
    ...prevLog,
    [dateKey]: {
      quizzesCompleted: current.quizzesCompleted + Math.max(0, deltas.quizzesDelta || 0),
      wordsLearned: current.wordsLearned + Math.max(0, deltas.wordsDelta || 0),
    },
  };
  saveActivityLog(nextLog);
  return nextLog;
}

export function buildLast7DaysSeries(
  log: Record<string, DailyActivityRecord>,
  dailyQuizProgress?: DailyQuizProgress
): LearningChartDay[] {
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const days: LearningChartDay[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = getLocalDateKey(d);
    const entry = log[key];

    let quizzesCompleted = entry ? entry.quizzesCompleted : 0;
    let wordsLearned = entry ? entry.wordsLearned : 0;

    // Backfill today if user completed today's quiz before activity log was introduced
    if (
      key === todayKey &&
      !entry &&
      dailyQuizProgress?.lastCompletedDate === todayKey &&
      dailyQuizProgress.quizzesCompleted > 0
    ) {
      quizzesCompleted = 1;
      wordsLearned = 3;
    }

    const weekdayBn = BANGLA_WEEKDAYS[d.getDay()];
    const dayNum = d.getDate();
    const monthName = ENGLISH_MONTHS[d.getMonth()];

    days.push({
      date: key,
      shortLabel: offset === 0 ? `আজ (${weekdayBn})` : weekdayBn,
      fullDateLabel: `${weekdayBn}, ${dayNum} ${monthName}`,
      quizzesCompleted,
      wordsLearned,
    });
  }

  return days;
}

export function buildSample7DaysSeries(): LearningChartDay[] {
  const samplePattern = [
    { quizzesCompleted: 1, wordsLearned: 4 },
    { quizzesCompleted: 2, wordsLearned: 7 },
    { quizzesCompleted: 1, wordsLearned: 5 },
    { quizzesCompleted: 3, wordsLearned: 10 },
    { quizzesCompleted: 2, wordsLearned: 8 },
    { quizzesCompleted: 2, wordsLearned: 9 },
    { quizzesCompleted: 3, wordsLearned: 12 },
  ];

  const today = new Date();
  return samplePattern.map((sample, idx) => {
    const offset = 6 - idx;
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const weekdayBn = BANGLA_WEEKDAYS[d.getDay()];
    const dayNum = d.getDate();
    const monthName = ENGLISH_MONTHS[d.getMonth()];

    return {
      date: getLocalDateKey(d),
      shortLabel: offset === 0 ? `আজ (${weekdayBn})` : weekdayBn,
      fullDateLabel: `${weekdayBn}, ${dayNum} ${monthName}`,
      quizzesCompleted: sample.quizzesCompleted,
      wordsLearned: sample.wordsLearned,
    };
  });
}
