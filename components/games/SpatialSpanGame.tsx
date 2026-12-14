'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, ChevronRight, Eye, X } from 'lucide-react';
import { BackButton } from '@/components/shared/BackButton';
import { getPerfNowMs } from '@/lib/storage';
import type { AttentionMetrics } from '@/types/mindcheck';

interface SpatialSpanGameProps {
  onComplete: (metrics: AttentionMetrics) => void;
  isDarkMode?: boolean;
  onBack?: () => void;
  onSkip?: () => void;
}

const GRID_SIZE = 4;
const INITIAL_SPAN = 2;
const MAX_SPAN = 9;
const FLASH_DURATION_MS = 500;
const FLASH_GAP_MS = 250;

export function SpatialSpanGame({
  onComplete,
  isDarkMode = false,
  onBack,
  onSkip,
}: SpatialSpanGameProps) {
  const [started, setStarted] = useState(false);
  const [trialCount, setTrialCount] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [highlightedCell, setHighlightedCell] = useState<number | null>(null);
  const [phase, setPhase] = useState<'showing' | 'input' | 'feedback'>('showing');
  const [feedbackType, setFeedbackType] = useState<'correct' | 'incorrect' | null>(null);

  const inputStartRef = useRef<number>(0);
  const currentSpanRef = useRef<number>(INITIAL_SPAN);
  const correctSequencesRef = useRef<number>(0);
  const totalTrialsRef = useRef<number>(0);
  const longestSequenceRef = useRef<number>(0);
  const reactionTimesRef = useRef<number[]>([]);
  const levelTrialsRef = useRef<number>(0);
  const levelHitsRef = useRef<number>(0);

  const generateSequence = useCallback((len: number): number[] => {
    const isAdjacent = (a: number, b: number) => {
      const diff = Math.abs(a - b);
      if (diff === 1) return Math.floor(a / GRID_SIZE) === Math.floor(b / GRID_SIZE);
      return diff === GRID_SIZE;
    };
    const seq: number[] = [];
    let guard = 0;
    while (seq.length < len && guard < 1000) {
      guard++;
      const cell = Math.floor(Math.random() * (GRID_SIZE * GRID_SIZE));
      if (!seq.includes(cell) && (seq.length === 0 || !isAdjacent(seq[seq.length - 1], cell))) {
        seq.push(cell);
      }
    }
    return seq;
  }, []);

  const startNextTrial = useCallback(() => {
    const nextSeq = generateSequence(currentSpanRef.current);
    setSequence(nextSeq);
    setUserInput([]);
    setPhase('showing');
    setFeedbackType(null);
  }, [generateSequence]);

  useEffect(() => {
    if (started && trialCount === 0 && sequence.length === 0) {
      startNextTrial();
    }
  }, [started, trialCount, sequence.length, startNextTrial]);

  useEffect(() => {
    if (phase !== 'showing' || sequence.length === 0) return;

    let idx = 0;
    let cancelled = false;

    const showStep = () => {
      if (cancelled) return;
      if (idx < sequence.length) {
        setHighlightedCell(sequence[idx]);
        setTimeout(() => {
          if (cancelled) return;
          setHighlightedCell(null);
          idx++;
          if (idx < sequence.length) {
            setTimeout(showStep, FLASH_GAP_MS);
          } else {
            setTimeout(() => {
              if (cancelled) return;
              setPhase('input');
              inputStartRef.current = performance.now();
            }, 400);
          }
        }, FLASH_DURATION_MS);
      }
    };

    const timer = setTimeout(showStep, 700);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phase, sequence]);

  const finishGame = () => {
    const total = Math.max(1, totalTrialsRef.current);
    const correct = correctSequencesRef.current;
    const longest = longestSequenceRef.current;
    const rts = reactionTimesRef.current;
    const avgRt =
      rts.length > 0 ? Math.round(rts.reduce((sum, val) => sum + val, 0) / rts.length) : 0;

    setTimeout(() => {
      onComplete({
        totalTrials: total,
        correctSequences: correct,
        longestSequence: longest,
        averageSpan: longest,
        accuracy: Math.round((correct / total) * 100),
        averageReactionTime: avgRt,
      });
    }, 500);
  };

  const handleCellTap = (cellIndex: number) => {
    if (phase !== 'input') return;
    if (userInput.includes(cellIndex)) return;

    const updated = [...userInput, cellIndex];
    setUserInput(updated);

    if (updated.length === sequence.length) {
      const isCorrect = updated.every((val, i) => val === sequence[i]);
      const rt = Math.round(getPerfNowMs() - inputStartRef.current);
      reactionTimesRef.current.push(rt);
      totalTrialsRef.current += 1;
      setTrialCount((t) => t + 1);
      levelTrialsRef.current += 1;

      if (isCorrect) {
        levelHitsRef.current += 1;
        correctSequencesRef.current += 1;
        if (currentSpanRef.current > longestSequenceRef.current) {
          longestSequenceRef.current = currentSpanRef.current;
        }
      }

      setTimeout(() => {
        setPhase('feedback');
        setFeedbackType(isCorrect ? 'correct' : 'incorrect');

        if (levelTrialsRef.current === 3) {
          const passed = levelHitsRef.current >= 2;
          levelTrialsRef.current = 0;
          levelHitsRef.current = 0;
          if (passed && currentSpanRef.current < MAX_SPAN) {
            currentSpanRef.current += 1;
            setTimeout(() => startNextTrial(), 1300);
          } else {
            setTimeout(() => finishGame(), 1200);
          }
        } else {
          setTimeout(() => startNextTrial(), 1300);
        }
      }, 250);
    }
  };

  if (!started) {
    return (
      <div
        className={`min-h-screen ${
          isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'
        } flex items-center justify-center p-6`}
      >
        <div className="max-w-md w-full text-center relative">
          {onBack && (
            <div className="absolute -top-2 left-0">
              <BackButton onClick={onBack} isDarkMode={isDarkMode} />
            </div>
          )}

          <p
            className={`text-sm font-semibold mb-2 ${
              isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
            }`}
          >
            Spatial Span
          </p>
          <h1
            className={`text-4xl font-bold mb-8 ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            Memory Grid
          </h1>

          <div className="grid grid-cols-4 gap-2 max-w-[200px] mx-auto mb-8">
            {Array.from({ length: 16 }).map((_, idx) => (
              <motion.div
                key={idx}
                className={`aspect-square rounded-lg border ${
                  isDarkMode
                    ? 'bg-[#13222a] border-[#223a46]'
                    : 'bg-white border-[#dce7ee]'
                }`}
                animate={
                  idx === 1 || idx === 6 || idx === 11
                    ? {
                        backgroundColor: [
                          isDarkMode ? '#13222a' : '#ffffff',
                          '#1677b3',
                          isDarkMode ? '#13222a' : '#ffffff',
                        ],
                        scale: [1, 1.08, 1],
                      }
                    : {}
                }
                transition={{
                  duration: 0.6,
                  delay: idx === 1 ? 0 : idx === 6 ? 0.9 : idx === 11 ? 1.8 : 0,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                }}
              />
            ))}
          </div>

          <div
            className={`border ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            } rounded-2xl p-6 mb-8 text-left space-y-2`}
          >
            <p className={`${isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'} leading-relaxed`}>
              Watch the{' '}
              <span className={`font-semibold ${isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'}`}>
                blue squares
              </span>{' '}
              flash in sequence, then tap them back in the <strong>same order</strong>!
            </p>
            <p className={`text-sm ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
              Test your spatial working memory and attention.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setStarted(true)}
            className="w-full min-h-[52px] bg-gradient-to-r from-[#1677b3] to-[#126396] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-[#1677b3]/20 flex items-center justify-center gap-2 mb-3 active:scale-[0.98] transition-transform"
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
                  ? 'text-[#9eb7c4] hover:text-[#eaf2f6]'
                  : 'text-[#567282] hover:text-[#133447]'
              }`}
            >
              Skip for now
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'} flex flex-col`}>
      <div className="p-6 pb-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Go back"
                  className={`w-11 h-11 border ${
                    isDarkMode
                      ? 'bg-[#13222a] border-[#223a46]'
                      : 'bg-white border-[#dce7ee]'
                  } rounded-full flex items-center justify-center active:scale-95 transition-transform`}
                >
                  <ArrowLeft
                    className={`w-5 h-5 ${isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}`}
                  />
                </button>
              )}
              <h2
                className={`text-lg font-semibold ${
                  isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                }`}
              >
                Spatial Span Game
              </h2>
            </div>
            <span
              className={`text-sm font-medium tabular-nums ${
                isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
              }`}
            >
              Trial {trialCount + 1}
            </span>
          </div>
          <div
            className={`w-full h-1.5 rounded-full overflow-hidden ${
              isDarkMode ? 'bg-[#1a2f39]' : 'bg-[#dce7ee]'
            }`}
          >
            <motion.div
              className="h-full bg-[#1677b3]"
              animate={{ width: `${Math.min((trialCount + 1) * 8, 95)}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>
        </div>
      </div>

      <div className="px-6 pb-4">
        <div className="max-w-md mx-auto">
          <div
            className={`w-full h-[108px] flex flex-col items-center justify-center rounded-2xl p-4 text-sm text-center border transition-colors ${
              phase === 'feedback'
                ? feedbackType === 'correct'
                  ? 'bg-[#eef6e5] border-[#74a43b]/30 text-[#4c7322] dark:bg-[#74a43b]/20 dark:border-[#74a43b]/40 dark:text-[#b4de7b]'
                  : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/30 dark:border-red-800/40 dark:text-red-200'
                : isDarkMode
                ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                : 'bg-white border-[#dce7ee] text-[#133447]'
            }`}
          >
            {phase === 'showing' && (
              <>
                <Eye
                  className={`w-6 h-6 mb-1.5 ${
                    isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
                  }`}
                />
                <p>
                  <strong>Watch carefully!</strong> Remember the sequence...
                </p>
              </>
            )}
            {phase === 'input' && (
              <p>
                <strong>Your turn!</strong> Tap the squares in order ({userInput.length}/
                {sequence.length})
              </p>
            )}
            {phase === 'feedback' && (
              <>
                {feedbackType === 'correct' ? (
                  <>
                    <Check className="w-6 h-6 mb-1" />
                    <p>
                      <strong>Perfect!</strong> Sequence length: {sequence.length}
                    </p>
                  </>
                ) : (
                  <>
                    <X className="w-6 h-6 mb-1" />
                    <p>
                      <strong>Not quite!</strong> Let&apos;s try the next one
                    </p>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 pb-16">
        <div className="max-w-sm w-full">
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
              const isFlashing = highlightedCell === idx;
              const isPicked = phase === 'input' && userInput.includes(idx);
              return (
                <motion.button
                  key={idx}
                  type="button"
                  onClick={() => handleCellTap(idx)}
                  disabled={phase !== 'input'}
                  whileTap={phase === 'input' ? { scale: 0.92 } : undefined}
                  className={`aspect-square rounded-2xl border transition-all flex items-center justify-center ${
                    isFlashing
                      ? 'bg-[#1677b3] border-[#1677b3] shadow-xl scale-105'
                      : isPicked
                      ? 'bg-[#74a43b] border-[#74a43b] shadow-md'
                      : isDarkMode
                      ? 'bg-[#13222a] border-[#223a46]'
                      : 'bg-white border-[#dce7ee]'
                  }`}
                >
                  <AnimatePresence>
                    {isPicked && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="w-3.5 h-3.5 rounded-full bg-white"
                      />
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
