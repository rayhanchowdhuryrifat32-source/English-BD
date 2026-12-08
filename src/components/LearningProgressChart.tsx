import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { BarChart3, TrendingUp, Flame, BookOpen, CheckCircle2, ArrowRight, Eye } from 'lucide-react';
import { LearningChartDay } from '../types';
import { buildSample7DaysSeries } from '../utils/learningActivity';

interface LearningProgressChartProps {
  last7Days: LearningChartDay[];
  streak: number;
  totalPoints: number;
  onStartDailyQuiz: () => void;
}

type ChartMode = 'bar' | 'area';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    dataKey?: string;
    color?: string;
    payload?: LearningChartDay;
  }>;
}

const CustomProgressTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const dayData = payload[0]?.payload;

  return (
    <div className="bg-slate-900 text-white px-3.5 py-2.5 rounded-xl shadow-lg border border-slate-700/80 text-xs space-y-1.5 min-w-[165px]">
      <p className="font-bold text-slate-100 border-b border-slate-700/80 pb-1">
        {dayData?.fullDateLabel || ''}
      </p>
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-teal-300 font-medium">
          <span className="w-2 h-2 rounded-xs bg-teal-400 inline-block" aria-hidden="true" />
          শেখা শব্দ
        </span>
        <span className="font-mono font-bold text-white tabular-nums">
          {dayData?.wordsLearned ?? 0} টি
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-indigo-300 font-medium">
          <span className="w-2 h-2 rounded-xs bg-indigo-400 inline-block" aria-hidden="true" />
          কুইজ সম্পন্ন
        </span>
        <span className="font-mono font-bold text-white tabular-nums">
          {dayData?.quizzesCompleted ?? 0} টি
        </span>
      </div>
    </div>
  );
};

export const LearningProgressChart: React.FC<LearningProgressChartProps> = ({
  last7Days,
  streak,
  totalPoints,
  onStartDailyQuiz,
}) => {
  const [chartMode, setChartMode] = useState<ChartMode>('bar');
  const [showSamplePreview, setShowSamplePreview] = useState(false);

  const sampleDays = useMemo(() => buildSample7DaysSeries(), []);
  const activeSeries = showSamplePreview ? sampleDays : last7Days;

  const stats = useMemo(() => {
    const totalQuizzes = activeSeries.reduce((sum, d) => sum + d.quizzesCompleted, 0);
    const totalWords = activeSeries.reduce((sum, d) => sum + d.wordsLearned, 0);
    const today = activeSeries[activeSeries.length - 1] || {
      quizzesCompleted: 0,
      wordsLearned: 0,
      fullDateLabel: 'আজ',
    };
    const bestDay = activeSeries.reduce(
      (best, curr) =>
        curr.wordsLearned + curr.quizzesCompleted * 2 >
        best.wordsLearned + best.quizzesCompleted * 2
          ? curr
          : best,
      activeSeries[0] || { fullDateLabel: '—', wordsLearned: 0, quizzesCompleted: 0 }
    );
    const activeDaysCount = activeSeries.filter(
      (d) => d.quizzesCompleted > 0 || d.wordsLearned > 0
    ).length;

    return {
      totalQuizzes,
      totalWords,
      todayQuizzes: today.quizzesCompleted,
      todayWords: today.wordsLearned,
      bestDayLabel:
        bestDay.wordsLearned > 0 || bestDay.quizzesCompleted > 0 ? bestDay.fullDateLabel : 'এখনো শুরু হয়নি',
      activeDaysCount,
    };
  }, [activeSeries]);

  const isEmptyUserHistory =
    !showSamplePreview &&
    last7Days.every((d) => d.quizzesCompleted === 0 && d.wordsLearned === 0);

  const motivationalMessage = useMemo(() => {
    if (showSamplePreview) {
      return 'নমুনা প্রিভিউ দেখছেন — নিয়মিত কুইজ ও শব্দ সেভ করলে আপনার নিজের গ্রাফও এভাবে পূর্ণ হবে।';
    }
    if (isEmptyUserHistory) {
      return 'গত ৭ দিনে এখনো কোনো কুইজ বা শব্দ রেকর্ড হয়নি। আজকের প্রথম কুইজ দিয়ে আপনার গ্রাফ শুরু করুন!';
    }
    if (stats.activeDaysCount >= 5) {
      return `দারুণ ধারাবাহিকতা! গত ৭ দিনের মধ্যে ${stats.activeDaysCount} দিন সক্রিয় ছিলেন — এভাবেই IELTS ও Spoken দক্ষতা দ্রুত বাড়বে।`;
    }
    if (stats.todayQuizzes > 0 || stats.todayWords > 0) {
      return `আজকের অনুশীলন দারুণ হয়েছে (${stats.todayQuizzes}টি কুইজ, ${stats.todayWords}টি শব্দ)। আগামীকালও ধারাটি ধরে রাখুন!`;
    }
    return `গত ৭ দিনে মোট ${stats.totalWords}টি শব্দ ও ${stats.totalQuizzes}টি কুইজ সম্পন্ন করেছেন। আজকের সেশনটি যোগ করুন!`;
  }, [showSamplePreview, isEmptyUserHistory, stats]);

  return (
    <section
      id="learning-progress"
      className="py-12 bg-gradient-to-b from-[#F6F8FC] to-blue-50/45 border-b border-indigo-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
              <span>Learning Progress</span>
              <span aria-hidden="true">·</span>
              <span>Last 7 Days</span>
              <span aria-hidden="true">·</span>
              <span className="text-teal-700">Quizzes &amp; Vocabulary</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
              সাপ্তাহিক শেখার অগ্রগতি (Learning Progress)
            </h2>
            <p className="text-sm text-slate-600 mt-1 bangla-text">
              গত ৭ দিনে কতগুলো কুইজ সম্পন্ন করেছেন এবং কতগুলো নতুন শব্দ শিখেছেন তা এক নজরে দেখুন।
            </p>
          </div>

          {/* Interactive Controls */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Data Source Toggle */}
            <div
              role="group"
              aria-label="Data view mode"
              className="inline-flex items-center p-1 bg-white border border-indigo-200/80 rounded-xl shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setShowSamplePreview(false)}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  !showSamplePreview
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-indigo-800'
                }`}
              >
                আমার ডেটা
              </button>
              <button
                type="button"
                onClick={() => setShowSamplePreview(true)}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  showSamplePreview
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-teal-800'
                }`}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>নমুনা প্রিভিউ</span>
              </button>
            </div>

            {/* Chart Type Switcher */}
            <div
              role="group"
              aria-label="Chart visualization type"
              className="inline-flex items-center p-1 bg-white border border-indigo-200/80 rounded-xl shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setChartMode('bar')}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  chartMode === 'bar'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 shrink-0" />
                <span>বার চার্ট</span>
              </button>
              <button
                type="button"
                onClick={() => setChartMode('area')}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  chartMode === 'area'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span>ট্রেন্ড গ্রাফ</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Dashboard Chart Card (Single Elevation) */}
        <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-[0_10px_32px_-12px_rgba(49,46,129,0.12)] overflow-hidden">
          {/* 4-Column KPI Strip with Hairline Dividers */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 border-b border-slate-100">
            <div className="p-4 sm:px-6 sm:py-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-slate-500 block">
                  ৭ দিনে কুইজ সম্পন্ন
                </span>
                <span className="text-2xl font-extrabold text-indigo-700 tabular-nums mt-0.5 block">
                  {stats.totalQuizzes}
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  আজ: {stats.todayQuizzes} টি
                </span>
              </div>
              <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" />
            </div>

            <div className="p-4 sm:px-6 sm:py-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-slate-500 block">
                  ৭ দিনে শেখা শব্দ
                </span>
                <span className="text-2xl font-extrabold text-teal-700 tabular-nums mt-0.5 block">
                  {stats.totalWords}
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  আজ: {stats.todayWords} টি শব্দ
                </span>
              </div>
              <BookOpen className="w-5 h-5 text-teal-600 shrink-0" />
            </div>

            <div className="p-4 sm:px-6 sm:py-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-slate-500 block">
                  দৈনিক স্ট্রিক ও পয়েন্ট
                </span>
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5 block">
                  {streak} দিন
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  মোট স্কোর: {totalPoints} pts
                </span>
              </div>
              <Flame className="w-5 h-5 text-amber-500 shrink-0" />
            </div>

            <div className="p-4 sm:px-6 sm:py-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-slate-500 block">
                  সবচেয়ে সক্রিয় দিন
                </span>
                <span className="text-base sm:text-lg font-extrabold text-slate-900 mt-1 block truncate">
                  {stats.bestDayLabel}
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  সক্রিয় দিন: {stats.activeDaysCount}/7
                </span>
              </div>
              <TrendingUp className="w-5 h-5 text-blue-600 shrink-0" />
            </div>
          </div>

          {/* Chart Body */}
          <div className="p-4 sm:p-6">
            {/* Inline Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded-xs bg-teal-600 inline-block" aria-hidden="true" />
                  <span>শেখা শব্দ (Words Learned)</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded-xs bg-indigo-600 inline-block" aria-hidden="true" />
                  <span>কুইজ সম্পন্ন (Quizzes Completed)</span>
                </span>
              </div>

              <span className="text-xs text-slate-500 font-medium">
                {showSamplePreview ? 'উদাহরণ ডেটা প্রদর্শিত হচ্ছে' : 'লাইভ ৭-দিনের রেকর্ড'}
              </span>
            </div>

            {/* Recharts Responsive Viewport */}
            <div className="w-full h-[290px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === 'bar' ? (
                  <BarChart
                    data={activeSeries}
                    margin={{ top: 14, right: 12, left: -12, bottom: 4 }}
                    barGap={6}
                  >
                    <defs>
                      <linearGradient id="wordsBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0d9488" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.78} />
                      </linearGradient>
                      <linearGradient id="quizzesBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.78} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                      dy={6}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#f1f5f9', opacity: 0.7 }}
                      content={<CustomProgressTooltip />}
                    />
                    <ReferenceLine
                      y={5}
                      stroke="#94a3b8"
                      strokeDasharray="4 4"
                      label={{
                        value: 'দৈনিক শব্দ লক্ষ্য (৫)',
                        position: 'insideTopRight',
                        fill: '#64748b',
                        fontSize: 11,
                      }}
                    />
                    <Bar
                      dataKey="wordsLearned"
                      name="শেখা শব্দ"
                      fill="url(#wordsBarGrad)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={30}
                    />
                    <Bar
                      dataKey="quizzesCompleted"
                      name="কুইজ সম্পন্ন"
                      fill="url(#quizzesBarGrad)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={30}
                    />
                  </BarChart>
                ) : (
                  <AreaChart
                    data={activeSeries}
                    margin={{ top: 14, right: 12, left: -12, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="wordsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="quizzesAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                      dy={6}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CustomProgressTooltip />} />
                    <ReferenceLine
                      y={5}
                      stroke="#94a3b8"
                      strokeDasharray="4 4"
                      label={{
                        value: 'দৈনিক শব্দ লক্ষ্য (৫)',
                        position: 'insideTopRight',
                        fill: '#64748b',
                        fontSize: 11,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="wordsLearned"
                      name="শেখা শব্দ"
                      stroke="#0d9488"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#wordsAreaGrad)"
                      activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff', fill: '#0d9488' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="quizzesCompleted"
                      name="কুইজ সম্পন্ন"
                      stroke="#4f46e5"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#quizzesAreaGrad)"
                      activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff', fill: '#4f46e5' }}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Motivational Footer Action Row */}
          <div className="px-4 py-3.5 sm:px-6 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-medium text-slate-700 bangla-text">
              {motivationalMessage}
            </p>

            <div className="flex items-center gap-2.5 shrink-0">
              {isEmptyUserHistory && (
                <button
                  type="button"
                  onClick={() => setShowSamplePreview(true)}
                  className="px-3.5 py-2 text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  নমুনা দেখুন
                </button>
              )}
              <button
                type="button"
                onClick={onStartDailyQuiz}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>আজকের কুইজ খেলুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
