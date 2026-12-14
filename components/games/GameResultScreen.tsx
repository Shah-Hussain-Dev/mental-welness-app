'use client';

import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Activity, Brain, Calculator, Eye, Sparkles, Target, TrendingUp, Zap } from 'lucide-react';
import { saveGameMetric } from '@/lib/storage';
import type {
  AttentionMetrics,
  CountingMetrics,
  GameType,
  GoNoGoMetrics,
  MemoryMetrics,
} from '@/types/mindcheck';

interface GameResultScreenProps {
  gameType: GameType;
  metrics: GoNoGoMetrics | AttentionMetrics | MemoryMetrics | CountingMetrics;
  onContinue: () => void;
  isDarkMode?: boolean;
  skipPersist?: boolean;
}

export function GameResultScreen({
  gameType,
  metrics,
  onContinue,
  isDarkMode = false,
  skipPersist = false,
}: GameResultScreenProps) {
  useEffect(() => {
    if (skipPersist) return;
    saveGameMetric({
      type: gameType,
      ...metrics,
      timestamp: new Date().toISOString(),
    });
  }, [gameType, metrics, skipPersist]);

  const summary = (() => {
    if (gameType === 'gonogo') {
      const m = metrics as GoNoGoMetrics;
      return {
        title: 'Focus Game Complete!',
        subtitle: 'Go/No-Go Task',
        icon: Target,
        color: 'from-green-400 to-emerald-500',
        primaryScore: m.inhibitionScore,
        primaryLabel: 'Inhibition Control',
        primaryUnit: '%',
        stats: [
          { label: 'Hits', value: String(m.hits), icon: Eye },
          { label: 'Reaction Time', value: `${m.averageReactionTime}ms`, icon: Zap },
          { label: 'False Alarms', value: String(m.falseAlarms), icon: TrendingUp },
        ],
        message:
          m.inhibitionScore >= 80
            ? 'Excellent impulse control! Your ability to inhibit responses is strong.'
            : m.inhibitionScore >= 60
            ? "Good focus! You're doing well at managing your responses."
            : "Nice effort! This task is challenging and you're building important skills.",
        encouragement:
          m.inhibitionScore >= 80 ? 'Outstanding performance! 🎯' : 'Great job completing the task! 💪',
      };
    }

    if (gameType === 'attention') {
      const m = metrics as AttentionMetrics;
      return {
        title: 'Attention Game Complete!',
        subtitle: 'Spatial Span Task',
        icon: Eye,
        color: 'from-blue-400 to-sky-500',
        primaryScore: m.accuracy,
        primaryLabel: 'Accuracy',
        primaryUnit: '%',
        stats: [
          { label: 'Sequences', value: `${m.correctSequences}/${m.totalTrials}`, icon: Eye },
          { label: 'Avg Time', value: `${m.averageReactionTime}ms`, icon: Zap },
          { label: 'Longest Span', value: String(m.longestSequence), icon: TrendingUp },
        ],
        message:
          m.correctSequences >= 7
            ? "Great memory! You're doing really well at remembering and recalling spatial sequences."
            : "Every sequence you complete helps strengthen your spatial working memory!",
        encouragement: 'Excellent recall skills! 🎯✨',
      };
    }

    if (gameType === 'memory') {
      const m = metrics as MemoryMetrics;
      return {
        title: 'Memory Game Complete!',
        subtitle: 'Digit Span Task',
        icon: Brain,
        color: 'from-purple-400 to-pink-500',
        primaryScore: m.accuracy,
        primaryLabel: 'Recall Accuracy',
        primaryUnit: '%',
        stats: [
          { label: 'Correct', value: String(m.correctRecalls), icon: Activity },
          { label: 'Avg Time', value: `${m.averageReactionTime}ms`, icon: Zap },
          { label: 'Longest Span', value: String(m.longestSpan), icon: TrendingUp },
        ],
        message:
          'Number recall builds and tracks verbal working memory capacity over time.',
        encouragement: 'Sharp thinking! 🧠',
      };
    }

    const m = metrics as CountingMetrics;
    return {
      title: 'Counting Game Complete!',
      subtitle: 'Serial Sevens Task',
      icon: Calculator,
      color: 'from-cyan-400 to-teal-500',
      primaryScore: m.accuracy,
      primaryLabel: 'Calculation Accuracy',
      primaryUnit: '%',
      stats: [
        { label: 'Correct', value: `${m.correctSteps}/${m.totalSteps}`, icon: CheckIcon },
        { label: 'Avg Time', value: `${m.averageReactionTime}ms`, icon: Zap },
        { label: 'Total Time', value: `${m.totalTime}s`, icon: TrendingUp },
      ],
      message: 'Backward counting measures sustained mental calculation and concentration.',
      encouragement: 'Great concentration! 🌟',
    };
  })();

  const Icon = summary.icon;

  return (
    <div
      className={`min-h-screen ${
        isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'
      } flex items-center justify-center p-6`}
    >
      <div className="max-w-md w-full space-y-6 text-center">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center"
        >
          <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${summary.color} flex items-center justify-center shadow-lg mb-4`}>
            <Icon className="w-11 h-11 text-white" strokeWidth={2} />
          </div>
          <h1
            className={`text-2xl font-bold ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            }`}
          >
            {summary.title}
          </h1>
          <p className={`text-sm mt-1 ${isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'}`}>
            {summary.subtitle}
          </p>
        </motion.div>

        <div
          className={`${
            isDarkMode ? 'bg-[#2a2218]' : 'bg-white/85'
          } rounded-3xl p-6 shadow-sm space-y-4`}
        >
          <div>
            <div className="text-5xl font-bold text-[#ffb757] tabular-nums">
              {summary.primaryScore}
              {summary.primaryUnit}
            </div>
            <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'}`}>
              {summary.primaryLabel}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            {summary.stats.map((s) => (
              <div
                key={s.label}
                className={`${isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]/60'} rounded-2xl p-3`}
              >
                <div
                  className={`text-lg font-bold tabular-nums ${
                    isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                  }`}
                >
                  {s.value}
                </div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                  }`}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          <p
            className={`text-sm leading-relaxed ${
              isDarkMode ? 'text-[#ece5de]/80' : 'text-[#8d654c]/80'
            }`}
          >
            {summary.message}
          </p>

          <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-[#ffb757]/10">
            <Sparkles className="w-4 h-4 text-[#ffb757] flex-shrink-0" />
            <span
              className={`text-sm font-medium ${
                isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
              }`}
            >
              {summary.encouragement}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[52px] py-4 bg-[#ffb757] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#ffb757]/20 active:scale-[0.98] transition-transform"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

const CheckIcon = Activity;
