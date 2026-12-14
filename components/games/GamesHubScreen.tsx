'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Brain, Calculator, Eye, Sparkles, Target } from 'lucide-react';
import { BackButton } from '@/components/shared/BackButton';
import { CountingGame } from '@/components/games/CountingGame';
import { DigitSpanGame } from '@/components/games/DigitSpanGame';
import { GameResultScreen } from '@/components/games/GameResultScreen';
import { GoNoGoGame } from '@/components/games/GoNoGoGame';
import { SpatialSpanGame } from '@/components/games/SpatialSpanGame';
import type {
  AttentionMetrics,
  CountingMetrics,
  GameType,
  GoNoGoMetrics,
  MemoryMetrics,
} from '@/types/mindcheck';

interface GamesHubScreenProps {
  onBack: () => void;
  isDarkMode?: boolean;
}

export function GamesHubScreen({ onBack, isDarkMode = false }: GamesHubScreenProps) {
  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [lastMetrics, setLastMetrics] = useState<
    GoNoGoMetrics | AttentionMetrics | MemoryMetrics | CountingMetrics | null
  >(null);

  const handleComplete = (
    metrics: GoNoGoMetrics | AttentionMetrics | MemoryMetrics | CountingMetrics
  ) => {
    setLastMetrics(metrics);
  };

  if (activeGame && lastMetrics) {
    return (
      <GameResultScreen
        gameType={activeGame}
        metrics={lastMetrics}
        isDarkMode={isDarkMode}
        onContinue={() => {
          setActiveGame(null);
          setLastMetrics(null);
        }}
      />
    );
  }

  if (activeGame === 'gonogo') {
    return (
      <GoNoGoGame
        onComplete={handleComplete}
        isDarkMode={isDarkMode}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === 'attention') {
    return (
      <SpatialSpanGame
        onComplete={handleComplete}
        isDarkMode={isDarkMode}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === 'memory') {
    return (
      <DigitSpanGame
        onComplete={handleComplete}
        isDarkMode={isDarkMode}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === 'counting') {
    return (
      <CountingGame
        onComplete={handleComplete}
        isDarkMode={isDarkMode}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  const games = [
    {
      id: 'gonogo' as const,
      title: 'Focus Game',
      subtitle: 'Go/No-Go Task',
      description: 'Test your impulse control and selective responding',
      icon: Target,
      gradient: 'from-green-400 to-emerald-500',
    },
    {
      id: 'attention' as const,
      title: 'Spatial Span Game',
      subtitle: 'Sequence Memory Task',
      description: 'Measure your spatial working memory',
      icon: Eye,
      gradient: 'from-blue-400 to-sky-500',
    },
    {
      id: 'memory' as const,
      title: 'Digit Span Game',
      subtitle: 'Number Memory Task',
      description: 'Challenge your working memory with digits',
      icon: Brain,
      gradient: 'from-purple-400 to-pink-500',
    },
    {
      id: 'counting' as const,
      title: 'Counting Game',
      subtitle: 'Backward Counting Task',
      description: 'Assess your concentration and mental calculation',
      icon: Calculator,
      gradient: 'from-cyan-400 to-teal-500',
    },
  ];

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'} pb-24`}>
      <div className="max-w-3xl mx-auto p-5 pt-6 space-y-5">
        <div>
          <BackButton onClick={onBack} isDarkMode={isDarkMode} className="mb-4" />
          <h1
            className={`text-3xl font-semibold ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            } mb-1`}
          >
            Cognitive Games
          </h1>
          <p className={isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'}>
            Train your focus, attention, and memory
          </p>
        </div>

        <div
          className={`${
            isDarkMode
              ? 'bg-[#ffb757]/15 border-[#ffb757]/35'
              : 'bg-[#ffb757]/10 border-[#ffb757]/30'
          } border-2 rounded-2xl p-5`}
        >
          <div className="flex gap-3">
            <Sparkles className="w-5 h-5 text-[#ffb757] flex-shrink-0 mt-0.5" />
            <div>
              <h3
                className={`font-semibold ${
                  isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                } mb-1`}
              >
                About These Games
              </h3>
              <p
                className={`text-sm ${
                  isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'
                } leading-relaxed`}
              >
                These cognitive games help track your mental agility over time. Play them regularly
                to see how your focus, attention, and memory change.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {games.map((g, idx) => {
            const Icon = g.icon;
            return (
              <motion.button
                key={g.id}
                type="button"
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.06 * idx }}
                onClick={() => setActiveGame(g.id)}
                className={`w-full min-h-[104px] ${
                  isDarkMode
                    ? 'bg-[#2a2218] hover:bg-[#33291d]'
                    : 'bg-white/85 hover:bg-white'
                } rounded-2xl p-5 text-left transition-all active:scale-[0.98] shadow-sm flex items-center gap-4`}
              >
                <div
                  className={`w-14 h-14 bg-gradient-to-br ${g.gradient} rounded-2xl flex items-center justify-center flex-shrink-0`}
                >
                  <Icon className="w-7 h-7 text-white" strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3
                    className={`font-semibold text-base ${
                      isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                    }`}
                  >
                    {g.title}
                  </h3>
                  <p
                    className={`text-xs ${
                      isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                    }`}
                  >
                    {g.subtitle}
                  </p>
                  <p
                    className={`text-xs mt-1 ${
                      isDarkMode ? 'text-[#ece5de]/50' : 'text-[#8d654c]/50'
                    }`}
                  >
                    {g.description}
                  </p>
                </div>
                <span
                  className={`text-xl ${
                    isDarkMode ? 'text-[#ece5de]/35' : 'text-[#8d654c]/35'
                  }`}
                >
                  →
                </span>
              </motion.button>
            );
          })}
        </div>

        <div
          className={`${isDarkMode ? 'bg-[#2a2218]' : 'bg-white/80'} rounded-2xl p-5 shadow-sm`}
        >
          <h3
            className={`font-semibold ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            } mb-3`}
          >
            Tips for Best Results
          </h3>
          <ul
            className={`space-y-2 text-sm ${
              isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'
            }`}
          >
            <li className="flex gap-2">
              <span className="text-[#ffb757]">•</span>
              <span>Play in a quiet environment with minimal distractions</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#ffb757]">•</span>
              <span>Respond as quickly and accurately as possible</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#ffb757]">•</span>
              <span>Track your scores over time to see improvements</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#ffb757]">•</span>
              <span>Don&apos;t worry about individual performances — trends matter more</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
