'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Calculator, Check, ChevronRight } from 'lucide-react';
import { BackButton } from '@/components/shared/BackButton';
import type { CountingMetrics } from '@/types/mindcheck';

interface CountingGameProps {
  onComplete: (metrics: CountingMetrics) => void;
  isDarkMode?: boolean;
  onBack?: () => void;
  onSkip?: () => void;
}

const TOTAL_STEPS = 5;
const SUBTRACT_BY = 7;

export function CountingGame({
  onComplete,
  isDarkMode = false,
  onBack,
  onSkip,
}: CountingGameProps) {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [input, setInput] = useState('');
  const [stepFeedback, setStepFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [correctSteps, setCorrectSteps] = useState(0);
  const [incorrectSteps, setIncorrectSteps] = useState(0);
  const [startTimestamp, setStartTimestamp] = useState(0);
  const [stepStartTimestamp, setStepStartTimestamp] = useState(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [startingNumber] = useState(() => Math.floor(Math.random() * 900) + 100);

  const currentNumber = startingNumber - step * SUBTRACT_BY;
  const expectedAnswer = currentNumber - SUBTRACT_BY;

  const appendDigit = (d: string) => {
    if (input.length < 3) setInput((prev) => prev + d);
  };

  const handleSubmit = () => {
    if (input === '') return;
    const rt = Date.now() - stepStartTimestamp;
    const nextRts = [...reactionTimes, rt];
    setReactionTimes(nextRts);

    const isCorrect = parseInt(input, 10) === expectedAnswer;
    const nextCorrect = isCorrect ? correctSteps + 1 : correctSteps;
    const nextIncorrect = isCorrect ? incorrectSteps : incorrectSteps + 1;

    setStepFeedback(isCorrect ? 'correct' : 'incorrect');
    setCorrectSteps(nextCorrect);
    setIncorrectSteps(nextIncorrect);

    setTimeout(() => {
      setStepFeedback(null);
      setInput('');
      if (step + 1 >= TOTAL_STEPS) {
        const end = Date.now();
        const metrics: CountingMetrics = {
          totalSteps: TOTAL_STEPS,
          correctSteps: nextCorrect,
          incorrectSteps: nextIncorrect,
          averageReactionTime: Math.round(
            nextRts.reduce((a, b) => a + b, 0) / Math.max(1, nextRts.length)
          ),
          accuracy: Math.round((nextCorrect / TOTAL_STEPS) * 100),
          totalTime: Math.round((end - startTimestamp) / 1000),
        };
        setFinished(true);
        setTimeout(() => onComplete(metrics), 1600);
      } else {
        setStep((s) => s + 1);
        setStepStartTimestamp(Date.now());
      }
    }, 900);
  };

  if (finished) {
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
            } mb-2`}
          >
            Well done!
          </h2>
          <p className={isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}>
            This helps us understand your focus and concentration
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
            Focus &amp; Calculation
          </p>
          <h1
            className={`text-4xl font-bold mb-8 ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            Count Backward
          </h1>

          <div
            className={`border ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            } rounded-3xl p-7 shadow-sm mb-8`}
          >
            <div className="flex items-center justify-center gap-4 text-2xl font-bold tabular-nums">
              <span className={isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'}>100</span>
              <span className={isDarkMode ? 'text-[#9eb7c4]/60' : 'text-[#567282]/60'}>→</span>
              <span className={isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'}>93</span>
              <span className={isDarkMode ? 'text-[#9eb7c4]/60' : 'text-[#567282]/60'}>→</span>
              <span className={isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'}>86</span>
            </div>
            <p className={`text-xs mt-3 ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
              Subtract 7 at each step
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const now = Date.now();
              setStartTimestamp(now);
              setStepStartTimestamp(now);
              setStarted(true);
            }}
            className="w-full min-h-[52px] bg-gradient-to-r from-[#1677b3] to-[#126396] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-[#1677b3]/20 flex items-center justify-center gap-2 mb-3 active:scale-[0.98] transition-transform"
          >
            <Calculator className="w-5 h-5" />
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
      <div className="p-6 pb-3">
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
                Count Backward
              </h2>
            </div>
            <span
              className={`text-sm font-medium tabular-nums ${
                isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
              }`}
            >
              {step + 1} / {TOTAL_STEPS}
            </span>
          </div>
          <div
            className={`w-full h-1.5 rounded-full overflow-hidden ${
              isDarkMode ? 'bg-[#1a2f39]' : 'bg-[#dce7ee]'
            }`}
          >
            <motion.div
              className="h-full bg-[#1677b3]"
              animate={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-10">
        <div className="max-w-md w-full space-y-4">
          <div className="text-center">
            <p className={`text-sm mb-1 ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`}>
              Subtract 7 from
            </p>
            <div
              className={`text-5xl font-bold tabular-nums ${
                isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
              }`}
            >
              {currentNumber}
            </div>
          </div>

          <div
            className={`border ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            } rounded-3xl p-4 shadow-sm min-h-[76px] flex items-center justify-center`}
          >
            {stepFeedback ? (
              <span
                className={`text-sm font-semibold ${
                  stepFeedback === 'correct'
                    ? 'text-[#74a43b] dark:text-[#8ec450]'
                    : 'text-red-500'
                }`}
              >
                {stepFeedback === 'correct' ? 'Correct! Next...' : `Expected ${expectedAnswer}. Next...`}
              </span>
            ) : (
              <div
                className={`text-4xl font-bold tabular-nums ${
                  input
                    ? isDarkMode
                      ? 'text-[#3ea3df]'
                      : 'text-[#1677b3]'
                    : isDarkMode
                    ? 'text-[#9eb7c4]/30'
                    : 'text-[#567282]/30'
                }`}
              >
                {input || '?'}
              </div>
            )}
          </div>

          {!stepFeedback && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => appendDigit(String(n))}
                    className={`min-h-[52px] rounded-2xl border text-2xl font-semibold tabular-nums active:scale-95 transition-transform shadow-sm ${
                      isDarkMode
                        ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6] hover:bg-[#1a2f39]'
                        : 'bg-white border-[#dce7ee] text-[#133447] hover:bg-[#eaf2f6]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setInput('')}
                  className={`min-h-[52px] rounded-2xl border text-sm font-semibold active:scale-95 transition-transform shadow-sm ${
                    isDarkMode
                      ? 'bg-[#13222a] border-[#223a46] text-[#9eb7c4]'
                      : 'bg-white border-[#dce7ee] text-[#567282]'
                  }`}
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => appendDigit('0')}
                  className={`min-h-[52px] rounded-2xl border text-2xl font-semibold tabular-nums active:scale-95 transition-transform shadow-sm ${
                    isDarkMode
                      ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6] hover:bg-[#1a2f39]'
                      : 'bg-white border-[#dce7ee] text-[#133447] hover:bg-[#eaf2f6]'
                  }`}
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setInput((prev) => prev.slice(0, -1))}
                  className={`min-h-[52px] rounded-2xl border text-lg font-semibold active:scale-95 transition-transform shadow-sm ${
                    isDarkMode
                      ? 'bg-[#13222a] border-[#223a46] text-[#9eb7c4]'
                      : 'bg-white border-[#dce7ee] text-[#567282]'
                  }`}
                >
                  ←
                </button>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={input === ''}
                className={`w-full min-h-[52px] rounded-2xl font-semibold text-white shadow-lg transition-all ${
                  input
                    ? 'bg-gradient-to-r from-[#1677b3] to-[#126396] shadow-[#1677b3]/20 active:scale-[0.98]'
                    : isDarkMode
                    ? 'bg-[#1a2f39] text-[#9eb7c4]/50 cursor-not-allowed'
                    : 'bg-[#dce7ee] text-[#567282]/60 cursor-not-allowed'
                }`}
              >
                Submit Answer
              </button>
            </div>
          )}
        </div>
      </div>

      {onSkip && !stepFeedback && (
        <div className="pb-4 px-6">
          <div className="max-w-md mx-auto">
            <button
              type="button"
              onClick={onSkip}
              className={`w-full min-h-[44px] py-2 font-medium ${
                isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
              }`}
            >
              Pause &amp; skip for now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
