'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, ChevronRight, X, Zap } from 'lucide-react';
import { BackButton } from '@/components/shared/BackButton';
import type { GoNoGoMetrics } from '@/types/mindcheck';

interface GoNoGoGameProps {
  onComplete: (metrics: GoNoGoMetrics) => void;
  isDarkMode?: boolean;
  onBack?: () => void;
  onSkip?: () => void;
}

interface TrialOutcome {
  type: 'go' | 'no-go';
  responded: boolean;
  correct: boolean;
  reactionTime: number | null;
}

const TOTAL_TRIALS = 20;
const STIMULUS_DURATION_MS = 800;
const ISI_DURATION_MS = 400;
const GO_RATIO = 0.8;

export function GoNoGoGame({
  onComplete,
  isDarkMode = false,
  onBack,
  onSkip,
}: GoNoGoGameProps) {
  const [started, setStarted] = useState(false);
  const [trialIndex, setTrialIndex] = useState(0);
  const [stimulus, setStimulus] = useState<'go' | 'no-go' | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [results, setResults] = useState<TrialOutcome[]>([]);
  const [finished, setFinished] = useState(false);

  const stimulusStartRef = useRef<number>(0);
  const respondedRef = useRef<boolean>(false);
  const trialTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isiTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!started || finished || trialIndex >= TOTAL_TRIALS) return;

    respondedRef.current = false;
    const nextType: 'go' | 'no-go' = Math.random() < GO_RATIO ? 'go' : 'no-go';

    isiTimeoutRef.current = setTimeout(() => {
      setStimulus(nextType);
      stimulusStartRef.current = performance.now();

      trialTimeoutRef.current = setTimeout(() => {
        if (!respondedRef.current) {
          const correct = nextType === 'no-go';
          setResults((prev) => [
            ...prev,
            { type: nextType, responded: false, correct, reactionTime: null },
          ]);
          setFeedback(correct ? 'correct' : 'incorrect');
          setTimeout(() => {
            setStimulus(null);
            setFeedback(null);
            if (trialIndex + 1 >= TOTAL_TRIALS) {
              setFinished(true);
            } else {
              setTrialIndex((i) => i + 1);
            }
          }, 350);
        }
      }, STIMULUS_DURATION_MS);
    }, ISI_DURATION_MS);

    return () => {
      if (isiTimeoutRef.current) clearTimeout(isiTimeoutRef.current);
      if (trialTimeoutRef.current) clearTimeout(trialTimeoutRef.current);
    };
  }, [started, trialIndex, finished]);

  const handleStimulusTap = () => {
    if (!stimulus || respondedRef.current) return;
    respondedRef.current = true;
    if (trialTimeoutRef.current) clearTimeout(trialTimeoutRef.current);

    const rt = Math.round(performance.now() - stimulusStartRef.current);
    const correct = stimulus === 'go';

    setResults((prev) => [
      ...prev,
      { type: stimulus, responded: true, correct, reactionTime: rt },
    ]);
    setFeedback(correct ? 'correct' : 'incorrect');

    setTimeout(() => {
      setStimulus(null);
      setFeedback(null);
      if (trialIndex + 1 >= TOTAL_TRIALS) {
        setFinished(true);
      } else {
        setTrialIndex((i) => i + 1);
      }
    }, 350);
  };

  const computeMetrics = (outcomes: TrialOutcome[]): GoNoGoMetrics => {
    const goTrials = outcomes.filter((r) => r.type === 'go');
    const noGoTrials = outcomes.filter((r) => r.type === 'no-go');
    const hits = goTrials.filter((r) => r.responded && r.correct).length;
    const misses = goTrials.filter((r) => !r.responded).length;
    const falseAlarms = noGoTrials.filter((r) => r.responded).length;
    const correctRejections = noGoTrials.filter((r) => !r.responded && r.correct).length;
    const rts = outcomes
      .filter((r) => r.type === 'go' && r.reactionTime !== null)
      .map((r) => r.reactionTime as number);
    const avgRt = rts.length > 0 ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 0;
    const inhibition =
      noGoTrials.length > 0 ? Math.round((correctRejections / noGoTrials.length) * 100) : 100;

    return {
      totalTrials: TOTAL_TRIALS,
      hits,
      misses,
      falseAlarms,
      correctRejections,
      averageReactionTime: avgRt,
      inhibitionScore: inhibition,
    };
  };

  if (finished) {
    const metrics = computeMetrics(results);
    return (
      <div
        className={`min-h-screen ${
          isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'
        } flex items-center justify-center p-6`}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center"
        >
          <p className="text-sm font-semibold text-[#ffb757] mb-2">Response Control</p>
          <h1
            className={`text-3xl font-bold mb-4 ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            }`}
          >
            Go / No-Go
          </h1>
          <div className="w-24 h-24 bg-[#ffb757]/15 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-12 h-12 text-[#ffb757]" fill="currentColor" />
          </div>
          <h2
            className={`text-xl font-bold mb-6 ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            }`}
          >
            {metrics.inhibitionScore >= 80 ? 'Great Focus!' : 'Keep Practicing!'}
          </h2>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div
              className={`${
                isDarkMode ? 'bg-[#2a2218]' : 'bg-white/85'
              } rounded-2xl p-4 shadow-sm`}
            >
              <div
                className={`text-2xl font-bold tabular-nums ${
                  isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                }`}
              >
                {metrics.hits}
              </div>
              <div
                className={`text-xs mt-1 ${
                  isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                }`}
              >
                Hits
              </div>
            </div>
            <div
              className={`${
                isDarkMode ? 'bg-[#2a2218]' : 'bg-white/85'
              } rounded-2xl p-4 shadow-sm`}
            >
              <div
                className={`text-2xl font-bold tabular-nums ${
                  isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                }`}
              >
                {metrics.inhibitionScore}%
              </div>
              <div
                className={`text-xs mt-1 ${
                  isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                }`}
              >
                Inhibition
              </div>
            </div>
            <div
              className={`${
                isDarkMode ? 'bg-[#2a2218]' : 'bg-white/85'
              } rounded-2xl p-4 shadow-sm`}
            >
              <div
                className={`text-2xl font-bold tabular-nums ${
                  isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                }`}
              >
                {metrics.averageReactionTime}ms
              </div>
              <div
                className={`text-xs mt-1 ${
                  isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                }`}
              >
                Avg Time
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onComplete(metrics)}
            className="w-full min-h-[52px] bg-gradient-to-r from-[#ff8a65] to-[#ff7043] text-white font-semibold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <span>Continue Journey</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    );
  }

  if (started) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'} flex flex-col`}>
        <div className="p-6 pb-4">
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    aria-label="Go back"
                    className={`w-11 h-11 ${
                      isDarkMode ? 'bg-[#2a2218]' : 'bg-white/70'
                    } rounded-full flex items-center justify-center active:scale-95 transition-transform`}
                  >
                    <ArrowLeft
                      className={`w-5 h-5 ${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'}`}
                    />
                  </button>
                )}
                <h2
                  className={`text-lg font-semibold ${
                    isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                  }`}
                >
                  Focus Game
                </h2>
              </div>
              <span
                className={`text-sm font-medium tabular-nums ${
                  isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'
                }`}
              >
                {Math.min(trialIndex + 1, TOTAL_TRIALS)} / {TOTAL_TRIALS}
              </span>
            </div>
            <div className="w-full h-1.5 bg-white/30 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#ffb757]"
                initial={{ width: 0 }}
                animate={{ width: `${(Math.min(trialIndex + 1, TOTAL_TRIALS) / TOTAL_TRIALS) * 100}%` }}
                transition={{ duration: 0.25 }}
              />
            </div>
          </div>
        </div>

        <div className="px-6 pb-2">
          <div className="max-w-md mx-auto">
            <div
              className={`${
                isDarkMode ? 'bg-[#2a2218]' : 'bg-white/70'
              } rounded-2xl p-4 text-sm ${
                isDarkMode ? 'text-[#ece5de]/85' : 'text-[#8d654c]/85'
              } space-y-1`}
            >
              <p>
                <strong>Tap</strong> when you see the{' '}
                <span className="text-[#ffb757] font-semibold">yellow circle</span>
              </p>
              <p>
                <strong>Don&apos;t tap</strong> when you see the{' '}
                <span className="font-semibold">dark square</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 pb-20">
          <AnimatePresence mode="wait">
            {stimulus && (
              <motion.button
                key={trialIndex}
                type="button"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.15 }}
                onClick={handleStimulusTap}
                className={`w-44 h-44 ${
                  stimulus === 'go' ? 'rounded-full bg-[#ffb757]' : 'rounded-2xl bg-[#2c3e50]'
                } shadow-2xl active:scale-95 transition-transform relative flex items-center justify-center`}
                aria-label={stimulus === 'go' ? 'Yellow circle - tap' : 'Dark square - wait'}
              >
                {feedback && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center justify-center"
                  >
                    {feedback === 'correct' ? (
                      <Check className="w-16 h-16 text-white" strokeWidth={3} />
                    ) : (
                      <X className="w-16 h-16 text-white" strokeWidth={3} />
                    )}
                  </motion.div>
                )}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${
        isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'
      } flex items-center justify-center p-6`}
    >
      <div className="max-w-md w-full text-center relative">
        {onBack && (
          <div className="absolute -top-2 left-0">
            <BackButton onClick={onBack} isDarkMode={isDarkMode} />
          </div>
        )}

        <p className="text-sm font-semibold text-[#ffb757] mb-2">Response Control</p>
        <h1
          className={`text-4xl font-bold mb-8 ${
            isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
          }`}
        >
          Go / No-Go
        </h1>

        <div className="flex items-center justify-center gap-8 mb-8">
          <div className="flex flex-col items-center gap-3">
            <div className="w-20 h-20 rounded-2xl bg-amber-50 border-2 border-[#ffb757]/30 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-[#ffb757]" />
            </div>
            <span className="text-sm font-bold text-[#ffb757]">TAP!</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 border-2 border-slate-300 flex items-center justify-center">
              <div className="w-12 h-12 rounded-lg bg-[#2c3e50]" />
            </div>
            <span className={`text-sm font-bold ${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'}`}>
              WAIT!
            </span>
          </div>
        </div>

        <div
          className={`${
            isDarkMode ? 'bg-[#2a2218]' : 'bg-white/80'
          } rounded-2xl p-6 mb-8 text-left space-y-3`}
        >
          <p className={`${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'} leading-relaxed`}>
            When you see a <span className="font-semibold text-[#ffb757]">yellow circle</span>, tap
            as fast as you can!
          </p>
          <p className={`${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'} leading-relaxed`}>
            When you see a <span className="font-semibold">dark square</span>, don&apos;t tap!
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStarted(true)}
          className="w-full min-h-[52px] bg-gradient-to-r from-[#ff8a65] to-[#ff7043] text-white font-semibold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 mb-3 active:scale-[0.98] transition-transform"
        >
          <span>Start Challenge</span>
          <ChevronRight className="w-5 h-5" />
        </button>

        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className={`w-full min-h-[44px] py-3 rounded-2xl font-medium transition-colors ${
              isDarkMode
                ? 'text-[#ece5de]/60 hover:text-[#ece5de]'
                : 'text-[#8d654c]/60 hover:text-[#8d654c]'
            }`}
          >
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
}
