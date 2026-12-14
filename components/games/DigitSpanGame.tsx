'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, ChevronRight, Delete, X } from 'lucide-react';
import { BackButton } from '@/components/shared/BackButton';
import type { MemoryMetrics } from '@/types/mindcheck';

interface DigitSpanGameProps {
  onComplete: (metrics: MemoryMetrics) => void;
  isDarkMode?: boolean;
  onBack?: () => void;
  onSkip?: () => void;
}

const INITIAL_DIGITS = 3;
const MAX_DIGITS = 10;
const DIGIT_SHOW_MS = 950;
const DIGIT_GAP_MS = 280;

export function DigitSpanGame({
  onComplete,
  isDarkMode = false,
  onBack,
  onSkip,
}: DigitSpanGameProps) {
  const [started, setStarted] = useState(false);
  const [trialCount, setTrialCount] = useState(0);
  const [phase, setPhase] = useState<'showing' | 'input' | 'feedback'>('showing');
  const [digits, setDigits] = useState<number[]>([]);
  const [activeDigitIndex, setActiveDigitIndex] = useState(-1);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [done, setDone] = useState(false);
  const [longestSpan, setLongestSpan] = useState(0);

  const currentSpanRef = useRef<number>(INITIAL_DIGITS);
  const longestSpanRef = useRef<number>(0);
  const maxLengthReachedRef = useRef<number>(INITIAL_DIGITS);
  const correctRecallsRef = useRef<number>(0);
  const incorrectRecallsRef = useRef<number>(0);
  const levelTrialsRef = useRef<number>(0);
  const levelHitsRef = useRef<number>(0);
  const inputStartRef = useRef<number>(0);
  const reactionTimesRef = useRef<number[]>([]);

  const startNextTrial = useCallback(() => {
    const seq = Array.from({ length: currentSpanRef.current }, () => Math.floor(Math.random() * 10));
    setDigits(seq);
    setUserInput([]);
    setActiveDigitIndex(-1);
    setFeedback(null);
    setPhase('showing');
  }, []);

  useEffect(() => {
    if (started && trialCount === 0 && digits.length === 0) {
      startNextTrial();
    }
  }, [started, trialCount, digits.length, startNextTrial]);

  useEffect(() => {
    if (phase !== 'showing' || digits.length === 0) return;
    let idx = 0;
    let cancelled = false;

    const showNext = () => {
      if (cancelled) return;
      if (idx < digits.length) {
        setActiveDigitIndex(idx);
        setTimeout(() => {
          if (cancelled) return;
          setActiveDigitIndex(-1);
          idx++;
          if (idx < digits.length) {
            setTimeout(showNext, DIGIT_GAP_MS);
          } else {
            setTimeout(() => {
              if (cancelled) return;
              setPhase('input');
              inputStartRef.current = performance.now();
            }, 350);
          }
        }, DIGIT_SHOW_MS);
      }
    };

    const t = setTimeout(showNext, 500);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [phase, digits]);

  const finishGame = () => {
    setDone(true);
    const total = correctRecallsRef.current + incorrectRecallsRef.current;
    const rts = reactionTimesRef.current;
    const avgRt =
      rts.length > 0 ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 0;

    setTimeout(() => {
      onComplete({
        totalTrials: Math.max(1, total),
        correctRecalls: correctRecallsRef.current,
        incorrectRecalls: incorrectRecallsRef.current,
        longestSpan: longestSpanRef.current,
        maxSequenceLength: maxLengthReachedRef.current,
        accuracy: total > 0 ? Math.round((correctRecallsRef.current / total) * 100) : 0,
        averageReactionTime: avgRt,
      });
    }, 1200);
  };

  const handleDigitPress = (num: number) => {
    if (phase !== 'input' || userInput.length >= digits.length) return;
    setUserInput((prev) => [...prev, num]);
  };

  const handleDelete = () => {
    setUserInput((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (userInput.length !== digits.length) return;
    const rt = Math.round(performance.now() - inputStartRef.current);
    reactionTimesRef.current.push(rt);

    const isCorrect = userInput.every((val, i) => val === digits[i]);
    if (isCorrect) {
      correctRecallsRef.current += 1;
      levelHitsRef.current += 1;
      if (digits.length > longestSpanRef.current) {
        longestSpanRef.current = digits.length;
        setLongestSpan(digits.length);
      }
    } else {
      incorrectRecallsRef.current += 1;
    }

    levelTrialsRef.current += 1;
    setTrialCount((t) => t + 1);
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    setPhase('feedback');

    setTimeout(() => {
      if (levelTrialsRef.current === 3) {
        const passed = levelHitsRef.current >= 2;
        levelTrialsRef.current = 0;
        levelHitsRef.current = 0;
        if (passed && currentSpanRef.current < MAX_DIGITS) {
          currentSpanRef.current += 1;
          if (currentSpanRef.current > maxLengthReachedRef.current) {
            maxLengthReachedRef.current = currentSpanRef.current;
          }
          startNextTrial();
        } else {
          finishGame();
        }
      } else {
        startNextTrial();
      }
    }, 1200);
  };

  if (done) {
    return (
      <div
        className={`min-h-screen ${
          isDarkMode ? 'bg-[#0b161b]' : 'bg-[#f4f8fa]'
        } flex items-center justify-center p-6`}
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center max-w-sm"
        >
          <div className="w-20 h-20 bg-[#74a43b] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Check className="w-10 h-10 text-white" strokeWidth={3} />
          </div>
          <h2
            className={`text-2xl font-semibold ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            Great Memory!
          </h2>
          <p className={`text-sm mt-2 ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
            Longest span recalled: {longestSpan} digits
          </p>
        </motion.div>
      </div>
    );
  }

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
            Digit Span
          </p>
          <h1
            className={`text-4xl font-bold mb-8 ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            Number Memory
          </h1>

          <div className="flex gap-3 justify-center mb-8">
            {[5, 8, 2].map((num, idx) => (
              <motion.div
                key={num}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: idx * 0.2 }}
                className={`w-16 h-16 rounded-2xl border flex items-center justify-center text-3xl font-bold tabular-nums shadow-sm ${
                  isDarkMode
                    ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                    : 'bg-white border-[#dce7ee] text-[#133447]'
                }`}
              >
                {num}
              </motion.div>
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
                numbers
              </span>{' '}
              appear one by one. Then, enter them back in the <strong>same order</strong>!
            </p>
            <p className={`text-sm ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
              The sequence gets longer as you succeed. Test your working memory!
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
        <div className="max-w-md mx-auto flex items-center justify-between">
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
              Digit Span Game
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
      </div>

      <div className="px-6 pb-4">
        <div className="max-w-md mx-auto">
          <div
            className={`border ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            } rounded-2xl p-3.5 text-center`}
          >
            {phase === 'showing' && (
              <p className={`text-sm ${isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}`}>
                <strong>{digits.length} Digits</strong> — Watch carefully!
              </p>
            )}
            {phase === 'input' && (
              <p className={`text-sm ${isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}`}>
                <strong>Your turn!</strong> Enter the numbers ({userInput.length}/{digits.length})
              </p>
            )}
            {phase === 'feedback' && (
              <p
                className={`text-sm font-semibold ${
                  feedback === 'correct'
                    ? 'text-[#74a43b] dark:text-[#8ec450]'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {feedback === 'correct' ? '✓ Perfect recall!' : '✗ Not quite right'}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-16">
        <div className="max-w-md w-full space-y-8">
          <div className="min-h-[130px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {phase === 'showing' && activeDigitIndex >= 0 && (
                <motion.div
                  key={`digit-${activeDigitIndex}`}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="w-32 h-32 rounded-3xl flex items-center justify-center text-6xl font-bold tabular-nums bg-gradient-to-br from-[#1677b3] to-[#126396] text-white shadow-2xl"
                >
                  {digits[activeDigitIndex]}
                </motion.div>
              )}

              {phase === 'input' && (
                <div className="flex justify-center gap-2 flex-wrap">
                  {userInput.map((d, idx) => (
                    <div
                      key={idx}
                      className={`w-12 h-14 rounded-xl border flex items-center justify-center text-2xl font-bold tabular-nums ${
                        isDarkMode
                          ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                          : 'bg-white border-[#dce7ee] text-[#133447]'
                      }`}
                    >
                      {d}
                    </div>
                  ))}
                  {userInput.length < digits.length && (
                    <div
                      className={`w-12 h-14 rounded-xl border-2 border-dashed ${
                        isDarkMode ? 'border-[#3ea3df]/35' : 'border-[#1677b3]/30'
                      }`}
                    />
                  )}
                </div>
              )}

              {phase === 'feedback' && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  {feedback === 'correct' ? (
                    <Check className="w-20 h-20 text-[#74a43b]" strokeWidth={2.5} />
                  ) : (
                    <X className="w-20 h-20 text-red-500" strokeWidth={2.5} />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {phase === 'input' && (
            <div className="space-y-3">
              <div className="grid grid-cols-5 gap-2.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleDigitPress(num)}
                    className={`aspect-square min-h-[48px] rounded-2xl border text-2xl font-semibold tabular-nums active:scale-90 transition-all shadow-sm ${
                      isDarkMode
                        ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6] hover:bg-[#1a2f39]'
                        : 'bg-white border-[#dce7ee] text-[#133447] hover:bg-[#eaf2f6]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              {userInput.length > 0 && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className={`flex-1 min-h-[48px] py-3 rounded-2xl flex items-center justify-center gap-2 font-medium active:scale-95 transition-all ${
                      isDarkMode
                        ? 'bg-red-900/30 text-red-300'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    <Delete className="w-5 h-5" />
                    <span>{userInput.length === digits.length ? 'Edit' : 'Delete Last'}</span>
                  </button>

                  {userInput.length === digits.length && (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="flex-[2] min-h-[48px] bg-gradient-to-r from-[#1677b3] to-[#126396] text-white font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#1677b3]/20 active:scale-95 transition-transform"
                    >
                      <Check className="w-5 h-5" />
                      <span>Submit Answer</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
