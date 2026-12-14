'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Award,
  Brain,
  Heart,
  Minus,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BackButton } from '@/components/shared/BackButton';
import { getEmotionEmoji } from '@/lib/journal';
import {
  getCheckInHistory,
  getDayLogData,
  getGameMetrics,
  getJournalEntries,
  getNowMs,
  subscribeStorageUpdates,
} from '@/lib/storage';
import type {
  CheckInHistoryItem,
  GameMetricRecord,
  GameType,
  JournalEntry,
} from '@/types/mindcheck';

interface TrendsScreenProps {
  isDarkMode: boolean;
  onBack: () => void;
}

type TimeRange = 7 | 30 | 90;
type GameFilter = 'all' | GameType;

interface TooltipPayloadEntry {
  name?: string;
  value?: number | string;
  color?: string;
}

interface CustomChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
  isDarkMode: boolean;
  unitSuffix?: string;
}

function CustomChartTooltip({
  active,
  payload,
  label,
  isDarkMode,
  unitSuffix = '',
}: CustomChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className={`rounded-2xl px-3.5 py-2.5 shadow-lg border text-xs ${
        isDarkMode
          ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
          : 'bg-white border-[#dce7ee] text-[#133447]'
      }`}
    >
      {label && <p className="font-semibold mb-1">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name || 'item'}-${idx}`}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 opacity-85">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: entry.color || '#1677b3' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-bold tabular-nums">
              {entry.value}
              {unitSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

type DeltaDirection = 'better' | 'watch' | 'stable' | 'none';

function computeDelta(
  values: number[],
  higherIsBetter: boolean
): { direction: DeltaDirection; diff: number } {
  if (values.length < 2) return { direction: 'none', diff: 0 };
  const latest = values[values.length - 1];
  const prev = values[values.length - 2];
  const diff = latest - prev;
  if (diff === 0) return { direction: 'stable', diff: 0 };
  const improved = higherIsBetter ? diff > 0 : diff < 0;
  return {
    direction: improved ? 'better' : 'watch',
    diff: Math.abs(diff),
  };
}

function getScoreValue(
  item: CheckInHistoryItem,
  key: 'phq9' | 'gad7' | 'pss' | 'rses'
): number | null {
  if (key === 'phq9') {
    if (typeof item.phq9Score === 'number') return item.phq9Score;
    if (item.type === 'phq9' && typeof item.score === 'number') return item.score;
  }
  if (key === 'gad7') {
    if (typeof item.gad7Score === 'number') return item.gad7Score;
    if (item.type === 'gad7' && typeof item.score === 'number') return item.score;
  }
  if (key === 'pss') {
    if (typeof item.pssScore === 'number') return item.pssScore;
    if (item.type === 'pss' && typeof item.score === 'number') return item.score;
  }
  if (key === 'rses') {
    if (typeof item.rsesScore === 'number') return item.rsesScore;
    if (item.type === 'rses' && typeof item.score === 'number') return item.score;
  }
  return null;
}

export function TrendsScreen({ isDarkMode, onBack }: TrendsScreenProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>(30);
  const [gameFilter, setGameFilter] = useState<GameFilter>('all');
  const [history, setHistory] = useState<CheckInHistoryItem[]>([]);
  const [games, setGames] = useState<GameMetricRecord[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [dayLogCount, setDayLogCount] = useState(0);
  const [nowMs, setNowMs] = useState<number>(() => getNowMs());

  useEffect(() => {
    const loadAll = () => {
      setHistory(getCheckInHistory());
      setGames(getGameMetrics());
      setJournals(getJournalEntries());
      const dayLogs = getDayLogData();
      const totalSections = Object.values(dayLogs).reduce((sum, list) => sum + list.length, 0);
      setDayLogCount(totalSections);
      setNowMs(getNowMs());
    };
    loadAll();
    return subscribeStorageUpdates(loadAll);
  }, []);

  const cutoffMs = useMemo(() => {
    return nowMs - timeRange * 24 * 60 * 60 * 1000;
  }, [nowMs, timeRange]);

  const filteredHistory = useMemo(() => {
    return [...history]
      .filter((item) => item.timestamp >= cutoffMs)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [history, cutoffMs]);

  const filteredGames = useMemo(() => {
    return [...games]
      .filter((item) => new Date(item.timestamp).getTime() >= cutoffMs)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [games, cutoffMs]);

  const filteredJournals = useMemo(() => {
    return [...journals]
      .filter((item) => item.timestamp >= cutoffMs)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [journals, cutoffMs]);

  const scoreSummaryCards = useMemo(() => {
    const extractSeries = (key: 'phq9' | 'gad7' | 'pss' | 'rses') =>
      filteredHistory
        .map((item) => getScoreValue(item, key))
        .filter((val): val is number => val !== null);

    const phq9Series = extractSeries('phq9');
    const gad7Series = extractSeries('gad7');
    const pssSeries = extractSeries('pss');
    const rsesSeries = extractSeries('rses');

    return [
      {
        id: 'phq9',
        title: 'Mood (PHQ-9)',
        max: 27,
        color: '#1677b3',
        latest: phq9Series.length ? phq9Series[phq9Series.length - 1] : null,
        delta: computeDelta(phq9Series, false),
      },
      {
        id: 'gad7',
        title: 'Anxiety (GAD-7)',
        max: 21,
        color: '#0d9488',
        latest: gad7Series.length ? gad7Series[gad7Series.length - 1] : null,
        delta: computeDelta(gad7Series, false),
      },
      {
        id: 'pss',
        title: 'Stress (PSS)',
        max: 40,
        color: '#4f7cac',
        latest: pssSeries.length ? pssSeries[pssSeries.length - 1] : null,
        delta: computeDelta(pssSeries, false),
      },
      {
        id: 'rses',
        title: 'Self-Esteem (RSES)',
        max: 30,
        color: '#74a43b',
        latest: rsesSeries.length ? rsesSeries[rsesSeries.length - 1] : null,
        delta: computeDelta(rsesSeries, true),
      },
    ];
  }, [filteredHistory]);

  const scoreChartData = useMemo(() => {
    return filteredHistory.map((item) => {
      const dateLabel = new Date(item.timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      return {
        date: dateLabel,
        'PHQ-9': getScoreValue(item, 'phq9'),
        'GAD-7': getScoreValue(item, 'gad7'),
        PSS: getScoreValue(item, 'pss'),
        'Self-Esteem': getScoreValue(item, 'rses'),
      };
    });
  }, [filteredHistory]);

  const gameStats = useMemo(() => {
    const goNoGo = filteredGames.filter((g) => g.type === 'gonogo');
    const attention = filteredGames.filter((g) => g.type === 'attention');
    const memory = filteredGames.filter((g) => g.type === 'memory');
    const counting = filteredGames.filter((g) => g.type === 'counting');

    const avg = (nums: Array<number | undefined>) => {
      const valid = nums.filter((n): n is number => typeof n === 'number');
      if (valid.length === 0) return null;
      return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 10) / 10;
    };

    return {
      avgInhibition: avg(goNoGo.map((g) => g.inhibitionScore)),
      avgReaction: avg(goNoGo.map((g) => g.averageReactionTime)),
      avgSpatialSpan: avg(attention.map((g) => g.longestSequence)),
      avgDigitSpan: avg(memory.map((g) => g.longestSpan)),
      avgCountingAcc: avg(counting.map((g) => g.accuracy)),
      goNoGoCount: goNoGo.length,
      attentionCount: attention.length,
      memoryCount: memory.length,
      countingCount: counting.length,
    };
  }, [filteredGames]);

  const accuracyChartData = useMemo(() => {
    return filteredGames
      .filter((g) => {
        if (gameFilter === 'gonogo') return g.type === 'gonogo';
        if (gameFilter === 'counting') return g.type === 'counting';
        if (gameFilter === 'all') return g.type === 'gonogo' || g.type === 'counting';
        return false;
      })
      .map((g) => ({
        date: new Date(g.timestamp).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        'Inhibition %': g.type === 'gonogo' ? g.inhibitionScore ?? null : null,
        'Counting Accuracy %': g.type === 'counting' ? g.accuracy ?? null : null,
      }));
  }, [filteredGames, gameFilter]);

  const spanChartData = useMemo(() => {
    return filteredGames
      .filter((g) => {
        if (gameFilter === 'attention') return g.type === 'attention';
        if (gameFilter === 'memory') return g.type === 'memory';
        if (gameFilter === 'all') return g.type === 'attention' || g.type === 'memory';
        return false;
      })
      .map((g) => ({
        date: new Date(g.timestamp).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        'Spatial Span': g.type === 'attention' ? g.longestSequence ?? null : null,
        'Digit Span': g.type === 'memory' ? g.longestSpan ?? null : null,
      }));
  }, [filteredGames, gameFilter]);

  const moodAnalytics = useMemo(() => {
    const map = new Map<string, { count: number; totalIntensity: number; intensityCount: number }>();
    filteredJournals.forEach((entry) => {
      entry.emotions.forEach((emotion) => {
        const current = map.get(emotion) || { count: 0, totalIntensity: 0, intensityCount: 0 };
        current.count += 1;
        const intensity = entry.moodIntensities?.[emotion];
        if (typeof intensity === 'number') {
          current.totalIntensity += intensity;
          current.intensityCount += 1;
        }
        map.set(emotion, current);
      });
    });

    const ranked = Array.from(map.entries())
      .map(([emotion, stats]) => ({
        emotion,
        emoji: getEmotionEmoji(emotion),
        count: stats.count,
        avgIntensity:
          stats.intensityCount > 0
            ? Math.round((stats.totalIntensity / stats.intensityCount) * 10) / 10
            : null,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      ranked,
      mostCommon: ranked[0] || null,
      chartData: ranked.map((item) => ({
        name: item.emotion,
        Entries: item.count,
      })),
    };
  }, [filteredJournals]);

  const totalActivities = history.length + games.length + journals.length + dayLogCount;

  const patternInsight = useMemo(() => {
    if (history.length === 0 && games.length === 0 && journals.length === 0) {
      return 'Complete your first Guided Check-in, Cognitive Game, or Journal reflection to start uncovering personal wellbeing patterns.';
    }
    if (filteredHistory.length >= 2) {
      const phqLatest = scoreSummaryCards[0];
      const stressLatest = scoreSummaryCards[2];
      if (phqLatest.delta.direction === 'better' || stressLatest.delta.direction === 'better') {
        return 'Your recent check-ins show positive movement. Keep noticing which daily routines, rest, and reflections support this steadiness.';
      }
      if (phqLatest.delta.direction === 'watch' || stressLatest.delta.direction === 'watch') {
        return 'Your recent check-ins show a slight uptick in stress or low mood. Consider leaning into Day Logs, restorative rest, or reaching out to someone you trust.';
      }
    }
    if (moodAnalytics.mostCommon) {
      return `Over the last ${timeRange} days, "${moodAnalytics.mostCommon.emotion}" has appeared most often in your journal reflections. Pairing reflections with questionnaires helps reveal what shapes your days.`;
    }
    return `You have logged ${totalActivities} total wellbeing ${
      totalActivities === 1 ? 'activity' : 'activities'
    }. Checking in regularly over ${timeRange} days makes shifts easier to spot.`;
  }, [
    filteredHistory.length,
    games.length,
    history.length,
    journals.length,
    moodAnalytics.mostCommon,
    scoreSummaryCards,
    timeRange,
    totalActivities,
  ]);

  const axisColor = isDarkMode ? '#9eb7c4' : '#567282';
  const gridColor = isDarkMode ? 'rgba(158, 183, 196, 0.14)' : 'rgba(22, 119, 179, 0.10)';
  const cardClass = isDarkMode
    ? 'bg-[#13222a] border border-[#223a46]'
    : 'bg-white border border-[#dce7ee]';
  const subSurfaceClass = isDarkMode
    ? 'bg-[#1a2f39] border border-[#223a46]'
    : 'bg-[#f4f8fa] border border-[#dce7ee]';
  const headingClass = isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]';
  const mutedClass = isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]';

  const visibleGameMetrics = [
    {
      show: gameFilter === 'all' || gameFilter === 'gonogo',
      label: 'Avg Inhibition',
      value: gameStats.avgInhibition !== null ? `${gameStats.avgInhibition}%` : '—',
      sub: `${gameStats.goNoGoCount} ${gameStats.goNoGoCount === 1 ? 'run' : 'runs'}`,
    },
    {
      show: gameFilter === 'all' || gameFilter === 'gonogo',
      label: 'Reaction Time',
      value: gameStats.avgReaction !== null ? `${Math.round(gameStats.avgReaction)}ms` : '—',
      sub: 'Go trials',
    },
    {
      show: gameFilter === 'all' || gameFilter === 'attention',
      label: 'Spatial Span',
      value: gameStats.avgSpatialSpan !== null ? `${gameStats.avgSpatialSpan}` : '—',
      sub: `${gameStats.attentionCount} ${gameStats.attentionCount === 1 ? 'run' : 'runs'}`,
    },
    {
      show: gameFilter === 'all' || gameFilter === 'memory',
      label: 'Digit Span',
      value: gameStats.avgDigitSpan !== null ? `${gameStats.avgDigitSpan}` : '—',
      sub: `${gameStats.memoryCount} ${gameStats.memoryCount === 1 ? 'run' : 'runs'}`,
    },
    {
      show: gameFilter === 'all' || gameFilter === 'counting',
      label: 'Counting Acc.',
      value: gameStats.avgCountingAcc !== null ? `${gameStats.avgCountingAcc}%` : '—',
      sub: `${gameStats.countingCount} ${gameStats.countingCount === 1 ? 'run' : 'runs'}`,
    },
  ].filter((m) => m.show);

  return (
    <div
      className={`min-h-screen ${
        isDarkMode
          ? 'bg-gradient-to-b from-[#07141a] via-[#0b1b23] to-[#08151c]'
          : 'bg-gradient-to-b from-[#dff0fa] via-[#eef6fa] to-[#f4faf6]'
      } pb-28`}
    >
      <div className="max-w-4xl mx-auto px-5 pt-6 pb-8 space-y-6">
        {/* Header & Range Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BackButton onClick={onBack} isDarkMode={isDarkMode} />
            <div>
              <h1 className={`text-2xl font-bold ${headingClass}`}>Trends &amp; Insights</h1>
              <p className={`text-xs ${mutedClass}`}>
                Patterns across mood, stress, cognition, and reflections
              </p>
            </div>
          </div>

          <div
            className={`inline-flex rounded-2xl p-1 border ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            } shadow-sm`}
          >
            {([7, 30, 90] as TimeRange[]).map((days) => {
              const active = timeRange === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => setTimeRange(days)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#1677b3] text-white shadow-sm'
                      : isDarkMode
                      ? 'text-[#9eb7c4] hover:text-[#eaf2f6]'
                      : 'text-[#567282] hover:text-[#133447]'
                  }`}
                >
                  {days}d
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Summary Score Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {scoreSummaryCards.map((card, idx) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className={`${cardClass} rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-2`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-medium ${mutedClass}`}>{card.title}</span>
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: card.color }}
                />
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <div className={`text-2xl font-bold tabular-nums ${headingClass}`}>
                  {card.latest !== null ? card.latest : '—'}
                  <span className={`text-xs font-normal ${mutedClass}`}>/{card.max}</span>
                </div>

                {card.delta.direction === 'better' && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#74a43b] dark:text-[#8ec450]">
                    <TrendingDown className="w-3.5 h-3.5" />
                    Better
                  </span>
                )}
                {card.delta.direction === 'watch' && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Watch
                  </span>
                )}
                {card.delta.direction === 'stable' && (
                  <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${mutedClass}`}>
                    <Minus className="w-3.5 h-3.5" />
                    Stable
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Questionnaire Score Trends LineChart */}
        <section className={`${cardClass} rounded-3xl p-5 shadow-sm space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className={`text-lg font-semibold ${headingClass}`}>Score Trends</h2>
              <p className={`text-xs ${mutedClass}`}>
                Questionnaire results over the past {timeRange} days
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {[
                { label: 'PHQ-9', color: '#1677b3' },
                { label: 'GAD-7', color: '#0d9488' },
                { label: 'PSS', color: '#4f7cac' },
                { label: 'Self-Esteem', color: '#74a43b' },
              ].map((item) => (
                <span key={item.label} className={`flex items-center gap-1.5 ${mutedClass}`}>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          {scoreChartData.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Activity className={`w-10 h-10 mx-auto ${mutedClass} opacity-50`} />
              <p className={`text-sm font-medium ${headingClass}`}>No questionnaire data yet</p>
              <p className={`text-xs ${mutedClass}`}>
                Complete a Guided Check-in to see how your scores evolve over time.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart
                  data={scoreChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: axisColor, fontSize: 11 }}
                    stroke={gridColor}
                  />
                  <YAxis
                    tick={{ fill: axisColor, fontSize: 11 }}
                    stroke={gridColor}
                    domain={[0, 40]}
                  />
                  <Tooltip content={<CustomChartTooltip isDarkMode={isDarkMode} />} />
                  <Line
                    type="monotone"
                    dataKey="PHQ-9"
                    stroke="#1677b3"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    connectNulls
                  />
                  <Line
                    type="monotone"
                    dataKey="GAD-7"
                    stroke="#0d9488"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    connectNulls
                  />
                  <Line
                    type="monotone"
                    dataKey="PSS"
                    stroke="#4f7cac"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    connectNulls
                  />
                  <Line
                    type="monotone"
                    dataKey="Self-Esteem"
                    stroke="#74a43b"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Cognitive Games Trends */}
        <section className={`${cardClass} rounded-3xl p-5 shadow-sm space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  isDarkMode ? 'bg-[#1677b3]/20' : 'bg-[#e6f2f8]'
                }`}
              >
                <Brain className={`w-5 h-5 ${isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'}`} />
              </div>
              <div>
                <h2 className={`text-lg font-semibold ${headingClass}`}>Cognitive Games Trends</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Focus, impulse inhibition, and working memory metrics
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {[
              { id: 'all' as const, label: 'All Games' },
              { id: 'gonogo' as const, label: 'Go/No-Go' },
              { id: 'attention' as const, label: 'Attention' },
              { id: 'memory' as const, label: 'Memory' },
              { id: 'counting' as const, label: 'Counting' },
            ].map((tab) => {
              const active = gameFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGameFilter(tab.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1677b3] text-white shadow-sm'
                      : isDarkMode
                      ? 'bg-[#1a2f39] text-[#9eb7c4] hover:text-[#eaf2f6]'
                      : 'bg-[#eaf2f6] text-[#567282] hover:text-[#133447]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {visibleGameMetrics.map((metric) => (
              <div key={metric.label} className={`rounded-2xl p-3.5 ${subSurfaceClass}`}>
                <p className={`text-[11px] font-medium ${mutedClass}`}>{metric.label}</p>
                <p className={`text-xl font-bold tabular-nums mt-0.5 ${headingClass}`}>
                  {metric.value}
                </p>
                <p className={`text-[11px] mt-0.5 ${mutedClass}`}>{metric.sub}</p>
              </div>
            ))}
          </div>

          {filteredGames.length === 0 ? (
            <div className="py-8 text-center">
              <p className={`text-sm font-medium ${headingClass}`}>No cognitive game runs yet</p>
              <p className={`text-xs mt-1 ${mutedClass}`}>
                Play any cognitive game to start tracking accuracy, span, and reaction speed.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {accuracyChartData.length > 0 && (
                <div className={`rounded-2xl p-4 ${subSurfaceClass}`}>
                  <p className={`text-xs font-semibold mb-3 ${headingClass}`}>
                    Inhibition &amp; Counting Accuracy (%)
                  </p>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <LineChart
                        data={accuracyChartData}
                        margin={{ top: 5, right: 8, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                        <XAxis
                          dataKey="date"
                          tick={{ fill: axisColor, fontSize: 10 }}
                          stroke={gridColor}
                        />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fill: axisColor, fontSize: 10 }}
                          stroke={gridColor}
                        />
                        <Tooltip
                          content={<CustomChartTooltip isDarkMode={isDarkMode} unitSuffix="%" />}
                        />
                        <Line
                          type="monotone"
                          dataKey="Inhibition %"
                          stroke="#74a43b"
                          strokeWidth={2.5}
                          dot={{ r: 3.5 }}
                          connectNulls
                        />
                        <Line
                          type="monotone"
                          dataKey="Counting Accuracy %"
                          stroke="#1677b3"
                          strokeWidth={2.5}
                          dot={{ r: 3.5 }}
                          connectNulls
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {spanChartData.length > 0 && (
                <div className={`rounded-2xl p-4 ${subSurfaceClass}`}>
                  <p className={`text-xs font-semibold mb-3 ${headingClass}`}>
                    Working Memory Span (0–9)
                  </p>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <LineChart
                        data={spanChartData}
                        margin={{ top: 5, right: 8, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                        <XAxis
                          dataKey="date"
                          tick={{ fill: axisColor, fontSize: 10 }}
                          stroke={gridColor}
                        />
                        <YAxis
                          domain={[0, 9]}
                          tick={{ fill: axisColor, fontSize: 10 }}
                          stroke={gridColor}
                        />
                        <Tooltip content={<CustomChartTooltip isDarkMode={isDarkMode} />} />
                        <Line
                          type="monotone"
                          dataKey="Spatial Span"
                          stroke="#1677b3"
                          strokeWidth={2.5}
                          dot={{ r: 3.5 }}
                          connectNulls
                        />
                        <Line
                          type="monotone"
                          dataKey="Digit Span"
                          stroke="#0d9488"
                          strokeWidth={2.5}
                          dot={{ r: 3.5 }}
                          connectNulls
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Mood Trends from Journal */}
        <section className={`${cardClass} rounded-3xl p-5 shadow-sm space-y-4`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  isDarkMode ? 'bg-[#74a43b]/20' : 'bg-[#eef6e5]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isDarkMode ? 'text-[#8ec450]' : 'text-[#74a43b]'}`} />
              </div>
              <div>
                <h2 className={`text-lg font-semibold ${headingClass}`}>Mood Trends</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Top emotions logged in your journal over the past {timeRange} days
                </p>
              </div>
            </div>
            {moodAnalytics.mostCommon && (
              <div className="text-right">
                <p className={`text-[11px] ${mutedClass}`}>Most frequent</p>
                <p className={`text-sm font-semibold ${headingClass}`}>
                  {moodAnalytics.mostCommon.emoji} {moodAnalytics.mostCommon.emotion}
                </p>
              </div>
            )}
          </div>

          {moodAnalytics.ranked.length === 0 ? (
            <div className="py-8 text-center">
              <p className={`text-sm font-medium ${headingClass}`}>No journal mood tags yet</p>
              <p className={`text-xs mt-1 ${mutedClass}`}>
                Select emotions when writing a journal entry to visualize your mood balance.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              <div className="space-y-2.5">
                {moodAnalytics.ranked.map((item) => (
                  <div
                    key={item.emotion}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 ${subSurfaceClass}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{item.emoji}</span>
                      <div>
                        <p className={`text-sm font-semibold ${headingClass}`}>{item.emotion}</p>
                        <p className={`text-[11px] ${mutedClass}`}>
                          {item.count} {item.count === 1 ? 'entry' : 'entries'}
                          {item.avgIntensity !== null ? ` · Avg ${item.avgIntensity}/10` : ''}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
                      }`}
                    >
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart
                    data={moodAnalytics.chartData}
                    margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: axisColor, fontSize: 11 }}
                      stroke={gridColor}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: axisColor, fontSize: 11 }}
                      stroke={gridColor}
                    />
                    <Tooltip content={<CustomChartTooltip isDarkMode={isDarkMode} />} />
                    <Bar dataKey="Entries" fill="#1677b3" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        {/* Consistency & Pattern Insight */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`${cardClass} rounded-3xl p-5 shadow-sm flex items-center gap-4`}>
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                isDarkMode ? 'bg-[#74a43b]/20' : 'bg-[#eef6e5]'
              }`}
            >
              <Award className={`w-6 h-6 ${isDarkMode ? 'text-[#8ec450]' : 'text-[#74a43b]'}`} />
            </div>
            <div>
              <p className={`text-xs font-medium ${mutedClass}`}>Check-in Consistency</p>
              <p className={`text-2xl font-bold tabular-nums ${headingClass}`}>
                {history.length}{' '}
                <span className={`text-sm font-normal ${mutedClass}`}>
                  {history.length === 1 ? 'check-in' : 'check-ins'} completed
                </span>
              </p>
              <p className={`text-xs mt-1 ${mutedClass}`}>
                {games.length} games · {journals.length} journal entries · {dayLogCount} day logs
              </p>
            </div>
          </div>

          <div
            className={`rounded-3xl p-5 shadow-sm border ${
              isDarkMode
                ? 'bg-gradient-to-br from-[#1677b3]/20 to-[#0d9488]/10 border-[#1677b3]/30'
                : 'bg-gradient-to-br from-[#e6f2f8] to-[#eef6e5]/70 border-[#1677b3]/20'
            } flex items-start gap-3.5`}
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isDarkMode ? 'bg-[#1677b3]/25' : 'bg-white'
              }`}
            >
              <Sparkles
                className={`w-5 h-5 ${isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'}`}
              />
            </div>
            <div>
              <h3 className={`text-sm font-semibold ${headingClass}`}>Pattern Insight</h3>
              <p
                className={`text-xs leading-relaxed mt-1 ${
                  isDarkMode ? 'text-[#eaf2f6]/85' : 'text-[#133447]/80'
                }`}
              >
                {patternInsight}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
