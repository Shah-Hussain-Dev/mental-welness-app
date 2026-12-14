'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Brain,
  Calendar,
  ChevronRight,
  Clock,
  HeartPulse,
  Lock,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { CountingGame } from '@/components/games/CountingGame';
import { DigitSpanGame } from '@/components/games/DigitSpanGame';
import { GameResultScreen } from '@/components/games/GameResultScreen';
import { GoNoGoGame } from '@/components/games/GoNoGoGame';
import { SpatialSpanGame } from '@/components/games/SpatialSpanGame';
import { JournalEditor } from '@/components/journal/JournalEditor';
import { ResearchConsentModal } from '@/components/shared/ResearchConsentModal';
import { SupportResourcesModal } from '@/components/shared/SupportResourcesModal';
import { BRAND_CONFIG, STORAGE_KEYS } from '@/config/brand';
import {
  GAD7_QUESTIONS,
  PHQ9_FUNCTIONAL_QUESTION,
  PHQ9_QUESTIONS,
  PSS_QUESTIONS,
  RSES_QUESTIONS,
  interpretScore,
  scoreGAD7,
  scorePHQ9,
  scorePSS,
  scoreRSES,
} from '@/lib/questionnaires';
import {
  getCheckInHistory,
  getNowMs,
  getOrCreateUserId,
  readStorage,
  saveCheckInResult,
  saveGameMetric,
  saveJournalEntry,
  writeStorage,
} from '@/lib/storage';
import type {
  AttentionMetrics,
  CheckInMode,
  CountingMetrics,
  GameType,
  GoNoGoMetrics,
  JournalMedia,
  MemoryMetrics,
  QuestionnaireType,
} from '@/types/mindcheck';

interface CheckInFlowProps {
  onComplete: () => void;
  onCancel: () => void;
  isDarkMode?: boolean;
  onNavigateToJournal?: () => void;
  onNavigateToDayLog?: () => void;
  onStageChange?: (stage: FlowStage) => void;
}

export type FlowStage =
  | 'selector'
  | 'questions'
  | 'score'
  | 'game'
  | 'game-score'
  | 'transition'
  | 'journal'
  | 'complete';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function CheckInFlow({
  onComplete,
  onCancel,
  isDarkMode = false,
  onNavigateToJournal,
  onNavigateToDayLog,
  onStageChange,
}: CheckInFlowProps) {
  const [mode, setMode] = useState<CheckInMode | null>(null);
  const [stage, setStage] = useState<FlowStage>('selector');

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  const [queue, setQueue] = useState<QuestionnaireType[]>([]);
  const [queueIdx, setQueueIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [gameQueue, setGameQueue] = useState<GameType[]>([]);
  const [currentGame, setCurrentGame] = useState<GameType>('gonogo');

  const [phq9Answers, setPhq9Answers] = useState<number[]>([]);
  const [pssAnswers, setPssAnswers] = useState<number[]>([]);
  const [rsesAnswers, setRsesAnswers] = useState<number[]>([]);
  const [gad7Answers, setGad7Answers] = useState<number[]>([]);
  const [functionalImpairment, setFunctionalImpairment] = useState<number | null>(null);

  const [goNoGoMetrics, setGoNoGoMetrics] = useState<GoNoGoMetrics | null>(null);
  const [attentionMetrics, setAttentionMetrics] = useState<AttentionMetrics | null>(null);
  const [memoryMetrics, setMemoryMetrics] = useState<MemoryMetrics | null>(null);
  const [countingMetrics, setCountingMetrics] = useState<CountingMetrics | null>(null);
  const [lastGameResult, setLastGameResult] = useState<
    GoNoGoMetrics | AttentionMetrics | MemoryMetrics | CountingMetrics | null
  >(null);

  const [showCooldownModal, setShowCooldownModal] = useState<CheckInMode | null>(null);
  const [showCrisisSupport, setShowCrisisSupport] = useState(false);
  const [crisisDismissed, setCrisisDismissed] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [isFirstCheckIn] = useState(() => getCheckInHistory().length === 0);

  const [lockState] = useState<
    Record<CheckInMode, { locked: boolean; daysLeft: number }>
  >(() => {
    const checkLock = (type: QuestionnaireType) => {
      const key =
        type === 'phq9'
          ? STORAGE_KEYS.lastPhq9
          : type === 'pss'
          ? STORAGE_KEYS.lastPss
          : type === 'rses'
          ? STORAGE_KEYS.lastRses
          : STORAGE_KEYS.lastGad7;
      const ts = readStorage<string | null>(key, null);
      if (!ts) return { locked: false, daysLeft: 0 };
      const diffDays = (getNowMs() - new Date(ts).getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays < 14) {
        return { locked: true, daysLeft: Math.ceil(14 - diffDays) };
      }
      return { locked: false, daysLeft: 0 };
    };

    const phq9 = checkLock('phq9');
    const pss = checkLock('pss');
    const rses = checkLock('rses');
    const gad7 = checkLock('gad7');
    const fullLocked = phq9.locked && pss.locked && rses.locked && gad7.locked;
    const maxDays = Math.max(phq9.daysLeft, pss.daysLeft, rses.daysLeft, gad7.daysLeft);

    return {
      phq9,
      pss,
      rses,
      gad7,
      full: { locked: fullLocked, daysLeft: maxDays },
    };
  });

  const startMode = (selected: CheckInMode) => {
    setMode(selected);
    setQuestionIdx(0);
    setQueueIdx(0);
    setPhq9Answers([]);
    setPssAnswers([]);
    setRsesAnswers([]);
    setGad7Answers([]);
    setFunctionalImpairment(null);
    setCrisisDismissed(false);

    if (selected === 'full') {
      setQueue(shuffleArray(['phq9', 'pss', 'rses', 'gad7']));
      setGameQueue(shuffleArray(['gonogo', 'attention', 'memory', 'counting']));
    } else {
      setQueue([selected]);
      setGameQueue(shuffleArray(['gonogo', 'attention', 'memory', 'counting']));
    }
    setStage('questions');
  };

  const handleSelectMode = (selected: CheckInMode) => {
    if (lockState[selected].locked) {
      setShowCooldownModal(selected);
      return;
    }
    startMode(selected);
  };

  const activeScale = queue[queueIdx] ?? null;

  const persistScaleResult = (
    scale: QuestionnaireType,
    answers: number[],
    score: number,
    impairment: number | null = null
  ) => {
    const nowMs = getNowMs();
    const nowIso = new Date(nowMs).toISOString();
    saveCheckInResult({
      timestamp: nowMs,
      date: new Date(nowMs).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      checkInType: scale,
      phq9Score: scale === 'phq9' ? score : null,
      pssScore: scale === 'pss' ? score : null,
      rsesScore: scale === 'rses' ? score : null,
      gad7Score: scale === 'gad7' ? score : null,
      phq9Answers: scale === 'phq9' ? answers : null,
      pssAnswers: scale === 'pss' ? answers : null,
      rsesAnswers: scale === 'rses' ? answers : null,
      gad7Answers: scale === 'gad7' ? answers : null,
      functionalImpairment: scale === 'phq9' ? impairment : null,
    });
    const key =
      scale === 'phq9'
        ? STORAGE_KEYS.lastPhq9
        : scale === 'pss'
        ? STORAGE_KEYS.lastPss
        : scale === 'rses'
        ? STORAGE_KEYS.lastRses
        : STORAGE_KEYS.lastGad7;
    writeStorage(key, nowIso);
    writeStorage(STORAGE_KEYS.lastAssessment, nowIso);
  };

  const getScoreForScale = (scale: QuestionnaireType): number => {
    if (scale === 'phq9') return scorePHQ9(phq9Answers);
    if (scale === 'pss') return scorePSS(pssAnswers);
    if (scale === 'rses') return scoreRSES(rsesAnswers);
    return scoreGAD7(gad7Answers);
  };

  const handleAnswerQuestion = (optionIndex: number) => {
    if (!activeScale) return;

    if (activeScale === 'phq9') {
      if (questionIdx < 9) {
        const next = [...phq9Answers, optionIndex];
        setPhq9Answers(next);
        setQuestionIdx(questionIdx + 1);
      } else {
        setFunctionalImpairment(optionIndex);
        const total = scorePHQ9(phq9Answers);
        persistScaleResult('phq9', phq9Answers, total, optionIndex);
        setQuestionIdx(0);
        setStage('score');
        if (total >= 20 && !crisisDismissed) setShowCrisisSupport(true);
      }
      return;
    }

    if (activeScale === 'pss') {
      const next = [...pssAnswers, optionIndex];
      setPssAnswers(next);
      if (questionIdx === 9) {
        const total = scorePSS(next);
        persistScaleResult('pss', next, total);
        setQuestionIdx(0);
        setStage('score');
        if (total >= 27 && !crisisDismissed) setShowCrisisSupport(true);
      } else {
        setQuestionIdx(questionIdx + 1);
      }
      return;
    }

    if (activeScale === 'rses') {
      const next = [...rsesAnswers, optionIndex];
      setRsesAnswers(next);
      if (questionIdx === 9) {
        const total = scoreRSES(next);
        persistScaleResult('rses', next, total);
        setQuestionIdx(0);
        setStage('score');
        if (total < 15 && !crisisDismissed) setShowCrisisSupport(true);
      } else {
        setQuestionIdx(questionIdx + 1);
      }
      return;
    }

    const next = [...gad7Answers, optionIndex];
    setGad7Answers(next);
    if (questionIdx === 6) {
      const total = scoreGAD7(next);
      persistScaleResult('gad7', next, total);
      setQuestionIdx(0);
      setStage('score');
      if (total >= 15 && !crisisDismissed) setShowCrisisSupport(true);
    } else {
      setQuestionIdx(questionIdx + 1);
    }
  };

  const advanceAfterGameOrSkip = () => {
    if (queueIdx >= queue.length - 1) {
      setStage('journal');
    } else {
      setQueueIdx((i) => i + 1);
      setStage('transition');
    }
  };

  const handleGameComplete = (
    metrics: GoNoGoMetrics | AttentionMetrics | MemoryMetrics | CountingMetrics
  ) => {
    if (currentGame === 'gonogo') setGoNoGoMetrics(metrics as GoNoGoMetrics);
    if (currentGame === 'attention') setAttentionMetrics(metrics as AttentionMetrics);
    if (currentGame === 'memory') setMemoryMetrics(metrics as MemoryMetrics);
    if (currentGame === 'counting') setCountingMetrics(metrics as CountingMetrics);
    setLastGameResult(metrics);
    saveGameMetric({
      type: currentGame,
      ...metrics,
      timestamp: new Date().toISOString(),
    });
    setStage('game-score');
  };

  const handleJournalFinish = (
    entry: string,
    hashtags: string[],
    emotions: string[],
    media: JournalMedia | null,
    prompt: string | null,
    moodIntensities: Record<string, number>
  ) => {
    saveJournalEntry({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      entry,
      emotions,
      hashtags,
      moodIntensities,
      media,
      prompt,
      checkin_type: mode === 'full' ? 'guided' : 'individual',
      timestamp: Date.now(),
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      userId: getOrCreateUserId(),
    });
    setStage('complete');
    if (isFirstCheckIn && !readStorage(STORAGE_KEYS.syncPreferenceAsked, false)) {
      setTimeout(() => setShowConsentModal(true), 1200);
    }
  };

  if (stage === 'selector') {
    const cards = [
      {
        id: 'phq9' as const,
        title: 'Mood & Energy (PHQ-9)',
        desc: lockState.phq9.locked
          ? 'Completed recently - take a break'
          : 'Focus on recent mood patterns',
        meta: '10 questions + 1 game',
        icon: HeartPulse,
        cardSurface: isDarkMode
          ? 'bg-gradient-to-br from-[#1677b3]/20 via-[#11222b] to-[#11222b] border-[#1677b3]/35 hover:border-[#3ea3df]/60'
          : 'bg-gradient-to-br from-[#e7f4fc] via-white to-white border-[#c8e3f4] hover:border-[#1677b3]/50',
        accentBg: 'bg-gradient-to-br from-[#1677b3] to-[#116094] shadow-sm shadow-[#1677b3]/25',
        accentText: 'text-white',
      },
      {
        id: 'pss' as const,
        title: 'Stress (PSS)',
        desc: lockState.pss.locked
          ? 'Completed recently - take a break'
          : 'How stressed have you felt lately?',
        meta: '10 questions + 1 game',
        icon: Zap,
        cardSurface: isDarkMode
          ? 'bg-gradient-to-br from-[#74a43b]/20 via-[#11222b] to-[#11222b] border-[#74a43b]/35 hover:border-[#8ec450]/60'
          : 'bg-gradient-to-br from-[#eef7e5] via-white to-white border-[#cde4b4] hover:border-[#74a43b]/55',
        accentBg: 'bg-gradient-to-br from-[#74a43b] to-[#578323] shadow-sm shadow-[#74a43b]/25',
        accentText: 'text-white',
      },
      {
        id: 'rses' as const,
        title: 'Self-Esteem (RSES)',
        desc: lockState.rses.locked
          ? 'Completed recently - take a break'
          : 'How do you feel about yourself?',
        meta: '10 questions + 1 game',
        icon: Star,
        cardSurface: isDarkMode
          ? 'bg-gradient-to-br from-[#0d9488]/20 via-[#11222b] to-[#11222b] border-[#0d9488]/35 hover:border-teal-400/60'
          : 'bg-gradient-to-br from-[#e5f7f5] via-white to-white border-[#bfeae4] hover:border-[#0d9488]/50',
        accentBg: 'bg-gradient-to-br from-[#0d9488] to-[#0a766c] shadow-sm shadow-[#0d9488]/25',
        accentText: 'text-white',
      },
      {
        id: 'gad7' as const,
        title: 'Anxiety (GAD-7)',
        desc: lockState.gad7.locked
          ? 'Completed recently - take a break'
          : 'How anxious have you felt lately?',
        meta: '7 questions + 1 game',
        icon: Brain,
        cardSurface: isDarkMode
          ? 'bg-gradient-to-br from-[#4f7cac]/25 via-[#11222b] to-[#11222b] border-[#4f7cac]/35 hover:border-sky-400/60'
          : 'bg-gradient-to-br from-[#ebf2fb] via-white to-white border-[#c9dbf0] hover:border-[#4f7cac]/55',
        accentBg: 'bg-gradient-to-br from-[#4f7cac] to-[#365f8a] shadow-sm shadow-[#4f7cac]/25',
        accentText: 'text-white',
      },
    ];

    return (
      <div
        className={`min-h-screen ${
          isDarkMode
            ? 'bg-gradient-to-b from-[#07141a] via-[#0b1b23] to-[#08151c]'
            : 'bg-gradient-to-b from-[#dff0fa] via-[#eef6fa] to-[#f4faf6]'
        } pb-28`}
      >
        <div className="max-w-2xl mx-auto p-6 space-y-5">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Go back"
            className={`w-11 h-11 rounded-full border flex items-center justify-center active:scale-95 transition-transform shadow-sm ${
              isDarkMode
                ? 'bg-[#11222b] border-[#203d4c] text-[#eaf4f8]'
                : 'bg-white border-[#d0e3ee] text-[#0f2f42]'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center space-y-1.5">
            <h1
              className={`text-3xl font-bold tracking-tight ${
                isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
              }`}
            >
              Choose Your Check-in
            </h1>
            <p className={isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'}>
              What would you like to reflect on today?
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleSelectMode('full')}
            className="w-full bg-gradient-to-br from-[#1677b3] via-[#1387bc] to-[#0e9aa7] rounded-3xl p-5 sm:p-6 text-left shadow-lg shadow-[#1677b3]/25 hover:shadow-xl hover:shadow-[#1677b3]/30 active:scale-[0.985] transition-all relative overflow-hidden group"
          >
            <div className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -left-8 w-36 h-36 rounded-full bg-[#74a43b]/20 blur-2xl" />

            <div className="relative space-y-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner">
                  {lockState.full.locked ? (
                    <Lock className="w-6 h-6 text-white" />
                  ) : (
                    <Sparkles className="w-6 h-6 text-white" />
                  )}
                </div>
                <span className="px-3 py-1 bg-[#74a43b] border border-white/20 rounded-full text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-sm">
                  {lockState.full.locked ? `${lockState.full.daysLeft}d left` : 'Recommended'}
                </span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                  Full Wellness Check-in
                </h3>
                <p className="text-white/90 text-sm mt-1 leading-relaxed">
                  {lockState.full.locked
                    ? 'All scales completed recently'
                    : 'Mood, stress, anxiety & self-esteem'}
                </p>
              </div>

              <div className="pt-3 border-t border-white/20 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white/95">
                  <Clock className="w-4 h-4 text-white/85 shrink-0" />
                  <span>~15 minutes · 37 questions + 4 games</span>
                </span>
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-white bg-white/20 border border-white/25 rounded-full px-3 py-1 shrink-0 group-hover:bg-white/30 transition-colors">
                  <span>{lockState.full.locked ? 'View' : 'Start'}</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {cards.map((card) => {
              const Icon = card.icon;
              const lock = lockState[card.id];
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleSelectMode(card.id)}
                  className={`w-full rounded-3xl p-5 text-left border ${card.cardSurface} shadow-[0_6px_18px_-8px_rgba(22,119,179,0.14)] active:scale-[0.985] transition-all relative flex flex-col justify-between group`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div
                        className={`w-11 h-11 ${card.accentBg} rounded-2xl flex items-center justify-center flex-shrink-0`}
                      >
                        {lock.locked ? (
                          <Lock className="w-5 h-5 text-white" />
                        ) : (
                          <Icon className={`w-5 h-5 ${card.accentText}`} />
                        )}
                      </div>
                      {lock.locked && (
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 whitespace-nowrap shrink-0 ${
                            isDarkMode
                              ? 'bg-[#1677b3]/20 text-[#3ea3df]'
                              : 'bg-[#e6f3fb] text-[#1677b3]'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {lock.daysLeft}d left
                        </span>
                      )}
                    </div>
                    <h3
                      className={`text-base sm:text-lg font-bold tracking-tight ${
                        isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
                      }`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                        isDarkMode ? 'text-[#9eb7c4]' : 'text-[#4b6b7d]'
                      }`}
                    >
                      {card.desc}
                    </p>
                  </div>

                  <div
                    className={`mt-4 pt-3 border-t flex items-center justify-between gap-2 ${
                      isDarkMode ? 'border-white/10' : 'border-[#d0e3ee]/70'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        isDarkMode ? 'text-[#9eb7c4]/90' : 'text-[#4b6b7d]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>~5 minutes · {card.meta}</span>
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform ${
                        isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <p
            className={`text-center text-xs pt-2 ${
              isDarkMode ? 'text-[#9eb7c4]/80' : 'text-[#567282]'
            }`}
          >
            {BRAND_CONFIG.copy.checkInPrivacyNote}
          </p>
        </div>

        {showCooldownModal && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
            onClick={() => setShowCooldownModal(null)}
          >
            <div
              className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border relative ${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46]'
                  : 'bg-white border-[#dce7ee]'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowCooldownModal(null)}
                aria-label="Close"
                className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#1677b3]/10"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-14 h-14 rounded-2xl bg-[#e6f2f8] dark:bg-[#1677b3]/20 flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-7 h-7 text-[#1677b3]" />
              </div>
              <h2
                className={`text-xl font-semibold text-center mb-2 ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                Better insights take a little time
              </h2>
              <p
                className={`text-sm text-center mb-5 leading-relaxed ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                For more meaningful clinical tracking, it&apos;s best to retake this check-in after{' '}
                <strong>2 weeks</strong>. You can still use Journaling or Day Logs anytime.
              </p>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const m = showCooldownModal;
                    setShowCooldownModal(null);
                    startMode(m);
                  }}
                  className={`w-full min-h-[48px] py-3 rounded-2xl font-medium border ${
                    isDarkMode
                      ? 'border-[#223a46] text-[#eaf2f6]'
                      : 'border-[#dce7ee] text-[#133447]'
                  }`}
                >
                  Fill anyway
                </button>
                <button
                  type="button"
                  onClick={() => setShowCooldownModal(null)}
                  className="w-full min-h-[48px] py-3 rounded-2xl font-semibold bg-[#1677b3] text-white"
                >
                  Remind me later
                </button>
                {onNavigateToJournal && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCooldownModal(null);
                      onNavigateToJournal();
                    }}
                    className={`w-full min-h-[44px] py-2 text-sm hover:underline ${
                      isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                    }`}
                  >
                    Go to Journal
                  </button>
                )}
                {onNavigateToDayLog && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCooldownModal(null);
                      onNavigateToDayLog();
                    }}
                    className={`w-full min-h-[44px] py-2 text-sm hover:underline ${
                      isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                    }`}
                  >
                    Open Day Logs
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'questions' && activeScale) {
    const currentQuestion = (() => {
      if (activeScale === 'phq9') {
        return questionIdx < 9 ? PHQ9_QUESTIONS[questionIdx] : PHQ9_FUNCTIONAL_QUESTION;
      }
      if (activeScale === 'pss') return PSS_QUESTIONS[questionIdx];
      if (activeScale === 'rses') return RSES_QUESTIONS[questionIdx];
      return GAD7_QUESTIONS[questionIdx];
    })();

    const totalForScale = activeScale === 'gad7' ? 7 : 10;

    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'} flex flex-col`}>
        <div className="p-6 pb-4">
          <div className="max-w-lg mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  if (questionIdx > 0) {
                    setQuestionIdx((i) => i - 1);
                    if (activeScale === 'phq9') setPhq9Answers((a) => a.slice(0, -1));
                    if (activeScale === 'pss') setPssAnswers((a) => a.slice(0, -1));
                    if (activeScale === 'rses') setRsesAnswers((a) => a.slice(0, -1));
                    if (activeScale === 'gad7') setGad7Answers((a) => a.slice(0, -1));
                  } else {
                    setStage('selector');
                  }
                }}
                aria-label="Go back"
                className={`w-11 h-11 rounded-full border flex items-center justify-center ${
                  isDarkMode
                    ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                    : 'bg-white border-[#dce7ee] text-[#133447]'
                }`}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <span
                className={`text-sm font-medium tabular-nums ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                {currentQuestion.category} · {questionIdx + 1}/{totalForScale}
              </span>
            </div>

            <div className="w-full h-2 bg-[#dce7ee] dark:bg-[#1a2f39] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#1677b3]"
                animate={{ width: `${((questionIdx + 1) / totalForScale) * 100}%` }}
                transition={{ duration: 0.25 }}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 pb-20">
          <div className="max-w-lg mx-auto w-full space-y-6">
            {currentQuestion.timeframe && (
              <p
                className={`text-center text-sm font-medium ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                {currentQuestion.timeframe}
              </p>
            )}
            <h2
              className={`text-2xl font-semibold text-center text-balance ${
                isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
              }`}
            >
              {currentQuestion.text}
            </h2>

            <div className="space-y-3 pt-2">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleAnswerQuestion(idx)}
                  className={`w-full min-h-[56px] p-4 rounded-2xl text-left font-medium transition-all active:scale-[0.98] shadow-sm border flex items-center justify-between ${
                    isDarkMode
                      ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6] hover:bg-[#1a2f39]'
                      : 'bg-white border-[#dce7ee] text-[#133447] hover:border-[#1677b3]/50'
                  }`}
                >
                  <span>{option}</span>
                  <ChevronRight className="w-4 h-4 opacity-45" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'score' && activeScale) {
    const score = getScoreForScale(activeScale);
    const info = interpretScore(activeScale, score);
    const meta =
      activeScale === 'phq9'
        ? { title: 'Mood & Energy', sub: 'PHQ-9 Score', max: 27 }
        : activeScale === 'pss'
        ? { title: 'Stress Level', sub: 'PSS Score', max: 40 }
        : activeScale === 'rses'
        ? { title: 'Self-Esteem', sub: 'RSES Score', max: 30 }
        : { title: 'Anxiety Level', sub: 'GAD-7 Score', max: 21 };

    const nextGame = gameQueue[queueIdx] || 'gonogo';

    return (
      <>
        <div
          className={`min-h-screen ${
            isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'
          } flex flex-col items-center justify-center p-6`}
        >
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-40 h-40 rounded-full bg-gradient-to-br ${info.color} p-1.5 shadow-xl`}
              >
                <div
                  className={`w-full h-full rounded-full ${
                    isDarkMode ? 'bg-[#0b161b]' : 'bg-white'
                  } flex flex-col items-center justify-center`}
                >
                  <div
                    className={`text-5xl font-bold tabular-nums ${
                      isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                    }`}
                  >
                    {score}
                  </div>
                  <div
                    className={`text-sm ${
                      isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                    }`}
                  >
                    of {meta.max}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h1
                className={`text-2xl font-bold ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                {meta.title}
              </h1>
              <p className={`text-sm ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
                {meta.sub} · <span className="font-semibold text-[#1677b3]">{info.level}</span>
              </p>
            </div>

            <div
              className={`${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46]'
                  : 'bg-white border-[#dce7ee]'
              } border rounded-2xl p-6 shadow-sm space-y-3 text-left`}
            >
              <p
                className={`text-sm leading-relaxed ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                {info.message}
              </p>
              <div
                className={`p-3 rounded-xl text-sm font-medium ${
                  isDarkMode ? 'bg-[#1677b3]/15 text-[#eaf2f6]' : 'bg-[#e6f2f8] text-[#133447]'
                }`}
              >
                {info.encouragement}
              </div>
            </div>

            <p className={`text-xs ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
              This score is for self-reflection only, not a clinical diagnosis
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setCurrentGame(nextGame);
                  setStage('game');
                }}
                className="w-full min-h-[52px] py-4 bg-[#1677b3] hover:bg-[#126396] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#1677b3]/20 active:scale-[0.98] transition-all"
              >
                Continue to Focus Game
              </button>
              <button
                type="button"
                onClick={advanceAfterGameOrSkip}
                className={`w-full min-h-[48px] py-3.5 rounded-2xl font-semibold border active:scale-[0.98] transition-transform ${
                  isDarkMode
                    ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                    : 'bg-white border-[#dce7ee] text-[#133447]'
                }`}
              >
                Skip Focus Game
              </button>
            </div>
          </div>
        </div>

        {showCrisisSupport && (
          <SupportResourcesModal
            isDarkMode={isDarkMode}
            onClose={() => {
              setShowCrisisSupport(false);
              setCrisisDismissed(true);
            }}
          />
        )}
      </>
    );
  }

  if (stage === 'game') {
    if (currentGame === 'gonogo') {
      return (
        <GoNoGoGame
          onComplete={handleGameComplete}
          onSkip={advanceAfterGameOrSkip}
          isDarkMode={isDarkMode}
        />
      );
    }
    if (currentGame === 'attention') {
      return (
        <SpatialSpanGame
          onComplete={handleGameComplete}
          onSkip={advanceAfterGameOrSkip}
          isDarkMode={isDarkMode}
        />
      );
    }
    if (currentGame === 'memory') {
      return (
        <DigitSpanGame
          onComplete={handleGameComplete}
          onSkip={advanceAfterGameOrSkip}
          isDarkMode={isDarkMode}
        />
      );
    }
    return (
      <CountingGame
        onComplete={handleGameComplete}
        onSkip={advanceAfterGameOrSkip}
        isDarkMode={isDarkMode}
      />
    );
  }

  if (stage === 'game-score' && lastGameResult) {
    return (
      <GameResultScreen
        gameType={currentGame}
        metrics={lastGameResult}
        isDarkMode={isDarkMode}
        skipPersist
        onContinue={advanceAfterGameOrSkip}
      />
    );
  }

  if (stage === 'transition' && activeScale) {
    const labelMap: Record<QuestionnaireType, { title: string; desc: string }> = {
      phq9: {
        title: 'Mood Check',
        desc: "Next, we'll check in on how you've been feeling lately",
      },
      pss: {
        title: 'Stress Check',
        desc: "Next, we'll check in on how you've been managing stress lately",
      },
      rses: {
        title: 'Self-Esteem Check',
        desc: "Now, let's explore how you've been feeling about yourself",
      },
      gad7: {
        title: 'Anxiety Check',
        desc: "Finally, let's see how anxiety has been affecting you",
      },
    };
    const info = labelMap[activeScale];

    return (
      <div
        className={`min-h-screen ${
          isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'
        } flex items-center justify-center p-6`}
      >
        <div className="max-w-md w-full space-y-6 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-[#1677b3] to-[#74a43b] rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h2
            className={`text-2xl font-bold ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            Great progress! 🌿
          </h2>
          <div
            className={`${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            } border rounded-2xl p-5 space-y-2`}
          >
            <h3
              className={`text-xl font-semibold ${
                isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
              }`}
            >
              {info.title}
            </h3>
            <p className={`text-sm ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
              {info.desc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStage('questions')}
            className="w-full min-h-[52px] py-4 bg-[#1677b3] hover:bg-[#126396] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#1677b3]/20"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (stage === 'journal') {
    return (
      <JournalEditor
        onComplete={handleJournalFinish}
        onSkip={() => {
          setStage('complete');
          if (isFirstCheckIn && !readStorage(STORAGE_KEYS.syncPreferenceAsked, false)) {
            setTimeout(() => setShowConsentModal(true), 1200);
          }
        }}
        isDarkMode={isDarkMode}
      />
    );
  }

  const completedCards: Array<{ title: string; score: number; max: number; level: string }> = [];
  if (phq9Answers.length > 0) {
    const s = scorePHQ9(phq9Answers);
    completedCards.push({
      title: 'Mood (PHQ-9)',
      score: s,
      max: 27,
      level: interpretScore('phq9', s).level,
    });
  }
  if (gad7Answers.length > 0) {
    const s = scoreGAD7(gad7Answers);
    completedCards.push({
      title: 'Anxiety (GAD-7)',
      score: s,
      max: 21,
      level: interpretScore('gad7', s).level,
    });
  }
  if (pssAnswers.length > 0) {
    const s = scorePSS(pssAnswers);
    completedCards.push({
      title: 'Stress (PSS)',
      score: s,
      max: 40,
      level: interpretScore('pss', s).level,
    });
  }
  if (rsesAnswers.length > 0) {
    const s = scoreRSES(rsesAnswers);
    completedCards.push({
      title: 'Self-Esteem (RSES)',
      score: s,
      max: 30,
      level: interpretScore('rses', s).level,
    });
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'} pb-28`}>
      <div className="max-w-xl mx-auto p-6 space-y-5">
        <div className="text-center pt-4 space-y-2">
          <div className="w-16 h-16 bg-gradient-to-br from-[#1677b3] to-[#74a43b] rounded-full flex items-center justify-center mx-auto shadow-md">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1
            className={`text-2xl font-bold ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            Wellness Check-in Complete!
          </h1>
          <p className={`text-sm ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
            Thank you for taking a mindful moment for your wellbeing.
          </p>
        </div>

        <div className="space-y-3">
          {completedCards.map((c) => (
            <div
              key={c.title}
              className={`${
                isDarkMode
                  ? 'bg-[#13222a] border-[#223a46]'
                  : 'bg-white border-[#dce7ee]'
              } border rounded-2xl p-5 flex items-center justify-between shadow-sm`}
            >
              <div>
                <h3
                  className={`font-semibold ${
                    isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                  }`}
                >
                  {c.title}
                </h3>
                <p className="text-xs text-[#1677b3] font-medium mt-0.5">{c.level}</p>
              </div>
              <div className="text-right">
                <span
                  className={`text-2xl font-bold tabular-nums ${
                    isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                  }`}
                >
                  {c.score}
                </span>
                <span
                  className={`text-xs ml-1 ${
                    isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                  }`}
                >
                  / {c.max}
                </span>
              </div>
            </div>
          ))}

          {goNoGoMetrics && (
            <div
              className={`${
                isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
              } border rounded-2xl p-4 flex items-center justify-between shadow-sm`}
            >
              <span className="text-sm font-medium">Go / No-Go Inhibition</span>
              <span className="font-bold text-[#74a43b] tabular-nums">
                {goNoGoMetrics.inhibitionScore}% · {goNoGoMetrics.averageReactionTime}ms
              </span>
            </div>
          )}
          {attentionMetrics && (
            <div
              className={`${
                isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
              } border rounded-2xl p-4 flex items-center justify-between shadow-sm`}
            >
              <span className="text-sm font-medium">Spatial Span</span>
              <span className="font-bold text-[#1677b3] tabular-nums">
                Span {attentionMetrics.longestSequence} · {attentionMetrics.accuracy}%
              </span>
            </div>
          )}
          {memoryMetrics && (
            <div
              className={`${
                isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
              } border rounded-2xl p-4 flex items-center justify-between shadow-sm`}
            >
              <span className="text-sm font-medium">Digit Span</span>
              <span className="font-bold text-[#1677b3] tabular-nums">
                Span {memoryMetrics.longestSpan} · {memoryMetrics.accuracy}%
              </span>
            </div>
          )}
          {countingMetrics && (
            <div
              className={`${
                isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
              } border rounded-2xl p-4 flex items-center justify-between shadow-sm`}
            >
              <span className="text-sm font-medium">Counting Accuracy</span>
              <span className="font-bold text-[#74a43b] tabular-nums">
                {countingMetrics.accuracy}%
              </span>
            </div>
          )}
        </div>

        {functionalImpairment !== null && (
          <p className={`text-xs text-center ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
            Functional impact noted: {PHQ9_FUNCTIONAL_QUESTION.options[functionalImpairment]}
          </p>
        )}

        <div
          className={`rounded-2xl p-4 border ${
            isDarkMode
              ? 'bg-[#1677b3]/15 border-[#1677b3]/35'
              : 'bg-[#e6f2f8] border-[#1677b3]/25'
          }`}
        >
          <p
            className={`text-xs leading-relaxed ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            <strong>Important:</strong> These results are for self-reflection only. If you&apos;re
            concerned about your mental health or experiencing a crisis, please speak with a
            healthcare clinician or contact crisis support.
          </p>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="w-full min-h-[52px] py-4 bg-[#1677b3] hover:bg-[#126396] text-white rounded-2xl font-semibold text-lg shadow-lg shadow-[#1677b3]/20 active:scale-[0.98] transition-all"
        >
          View My Trends
        </button>
      </div>

      {showConsentModal && (
        <ResearchConsentModal
          isDarkMode={isDarkMode}
          onChooseBackend={() => {
            writeStorage(STORAGE_KEYS.syncPreferenceAsked, true);
            writeStorage(STORAGE_KEYS.cloudBackupEnabled, true);
            writeStorage(STORAGE_KEYS.cloudBackupPreference, 'accepted');
            setShowConsentModal(false);
          }}
          onChooseLocal={() => {
            writeStorage(STORAGE_KEYS.syncPreferenceAsked, true);
            writeStorage(STORAGE_KEYS.cloudBackupEnabled, false);
            writeStorage(STORAGE_KEYS.cloudBackupPreference, 'declined');
            setShowConsentModal(false);
          }}
        />
      )}
    </div>
  );
}
