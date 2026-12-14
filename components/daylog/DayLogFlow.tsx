'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check } from 'lucide-react';
import { DAY_LOG_SECTIONS, type DayLogSection } from '@/lib/daylog';
import { getDayLogData, saveDayLogSection, subscribeStorageUpdates } from '@/lib/storage';

interface DayLogFlowProps {
  onComplete: () => void;
  onSkip: () => void;
  isDarkMode?: boolean;
}

export function DayLogFlow({
  onComplete,
  onSkip,
  isDarkMode = false,
}: DayLogFlowProps) {
  const [selectedSection, setSelectedSection] = useState<DayLogSection | null>(null);
  const [completedSectionBanner, setCompletedSectionBanner] = useState<DayLogSection | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<unknown[]>([]);
  const [completedToday, setCompletedToday] = useState<string[]>([]);

  const [sliderValue, setSliderValue] = useState(50);
  const [textValue, setTextValue] = useState('');
  const [multiAnswers, setMultiAnswers] = useState<string[]>([]);

  useEffect(() => {
    const loadCompleted = () => {
      const todayKey = new Date().toISOString().split('T')[0];
      const data = getDayLogData();
      setCompletedToday((data[todayKey] || []).map((item) => item.section));
    };
    loadCompleted();
    return subscribeStorageUpdates(loadCompleted);
  }, []);

  useEffect(() => {
    if (!completedSectionBanner) return;
    const timer = setTimeout(() => {
      setCompletedSectionBanner(null);
      setSelectedSection(null);
      onComplete();
    }, 1600);
    return () => clearTimeout(timer);
  }, [completedSectionBanner, onComplete]);

  const handleSelectSection = (section: DayLogSection) => {
    setSelectedSection(section);
    setQuestionIndex(0);
    setAnswers([]);
    setSliderValue(50);
    setTextValue('');
    setMultiAnswers([]);
  };

  const submitAnswer = (value: unknown) => {
    if (!selectedSection) return;
    const updated = [...answers, value];
    setAnswers(updated);
    setSliderValue(50);
    setTextValue('');
    setMultiAnswers([]);

    if (questionIndex >= selectedSection.questions.length - 1) {
      const todayKey = new Date().toISOString().split('T')[0];
      const questionsPayload = selectedSection.questions.map((q, idx) => ({
        question_text: q.text,
        response: updated[idx],
      }));
      saveDayLogSection(todayKey, {
        section: selectedSection.id,
        answers: updated,
        questions: questionsPayload,
        timestamp: new Date().toISOString(),
      });
      setCompletedSectionBanner(selectedSection);
    } else {
      setQuestionIndex((i) => i + 1);
    }
  };

  if (completedSectionBanner) {
    return (
      <div
        className={`min-h-screen ${
          isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'
        } flex items-center justify-center p-6`}
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-[#ff8a65] to-[#ff6b6b] rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg">
            <Check className="w-12 h-12 text-white" strokeWidth={3} />
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-3xl">{completedSectionBanner.icon}</span>
            <h2
              className={`text-2xl font-bold ${
                isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
              }`}
            >
              {completedSectionBanner.name}
            </h2>
          </div>
          <p className={`text-lg ${isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'}`}>
            Complete! Great job checking in with yourself.
          </p>
        </motion.div>
      </div>
    );
  }

  if (selectedSection) {
    const q = selectedSection.questions[questionIndex];
    const total = selectedSection.questions.length;
    const multiReady =
      q.subQuestions && q.subQuestions.every((_, idx) => Boolean(multiAnswers[idx]));

    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'} flex flex-col`}>
        <div className="p-6 pb-4">
          <div className="max-w-md mx-auto">
            <button
              type="button"
              onClick={() => {
                if (questionIndex > 0) {
                  setQuestionIndex((i) => i - 1);
                  setAnswers((prev) => prev.slice(0, -1));
                } else {
                  setSelectedSection(null);
                }
              }}
              aria-label="Go back"
              className={`mb-4 w-11 h-11 rounded-full flex items-center justify-center ${
                isDarkMode ? 'bg-[#2a2218] text-[#ece5de]' : 'bg-white/70 text-[#8d654c]'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-1.5 mb-5">
              {Array.from({ length: total }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 flex-1 rounded-full transition-all ${
                    idx === questionIndex
                      ? 'bg-[#ff6b6b]'
                      : idx < questionIndex
                      ? 'bg-[#ffb757]'
                      : isDarkMode
                      ? 'bg-[#2a2218]'
                      : 'bg-white/60'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#ffb757] rounded-xl flex items-center justify-center text-xl">
                {selectedSection.icon}
              </div>
              <span
                className={`text-sm font-medium ${
                  isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                }`}
              >
                {selectedSection.name}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 pb-16">
          <div className="max-w-md mx-auto w-full space-y-8">
            <h2
              className={`text-2xl font-semibold text-center text-balance ${
                isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
              }`}
            >
              {q.text}
            </h2>

            {q.type === 'buttons' && q.options && (
              <div
                className={`grid gap-2.5 ${
                  q.options.length === 5
                    ? 'grid-cols-5'
                    : q.options.length === 4
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : 'grid-cols-3'
                }`}
              >
                {q.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => submitAnswer(opt)}
                    className={`min-h-[52px] py-3.5 px-2 rounded-xl font-medium text-sm active:scale-95 transition-all ${
                      isDarkMode
                        ? 'bg-[#2a2218] text-[#ece5de] hover:bg-[#3a2f1f]'
                        : 'bg-white/85 text-[#8d654c] hover:bg-white'
                    } shadow-sm`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {q.type === 'slider' && q.sliderConfig && (
              <div className="space-y-6">
                <div className="flex justify-between items-center px-2">
                  <div className="text-center">
                    <div className="text-3xl mb-1">{q.sliderConfig.leftEmoji}</div>
                    <div
                      className={`text-xs ${
                        isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                      }`}
                    >
                      {q.sliderConfig.leftLabel}
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-[#ffb757] tabular-nums">
                    {sliderValue}
                  </div>
                  <div className="text-center">
                    <div className="text-3xl mb-1">{q.sliderConfig.rightEmoji}</div>
                    <div
                      className={`text-xs ${
                        isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                      }`}
                    >
                      {q.sliderConfig.rightLabel}
                    </div>
                  </div>
                </div>

                <input
                  type="range"
                  min={q.sliderConfig.min}
                  max={q.sliderConfig.max}
                  value={sliderValue}
                  onChange={(e) => setSliderValue(Number(e.target.value))}
                  className="w-full mindcheck-slider cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #ffb757 0%, #ffb757 ${sliderValue}%, ${
                      isDarkMode ? '#2a2218' : '#ddc4af'
                    } ${sliderValue}%, ${isDarkMode ? '#2a2218' : '#ddc4af'} 100%)`,
                  }}
                />

                <button
                  type="button"
                  onClick={() => submitAnswer(sliderValue)}
                  className="w-full min-h-[52px] py-4 bg-[#ffb757] text-white rounded-2xl font-semibold shadow-lg shadow-[#ffb757]/20 active:scale-[0.98] transition-transform"
                >
                  Continue
                </button>
              </div>
            )}

            {q.type === 'multi-choice' && q.subQuestions && (
              <div className="space-y-4">
                {q.subQuestions.map((sub, subIdx) => (
                  <div
                    key={sub.text}
                    className={`p-4 rounded-2xl space-y-2.5 ${
                      isDarkMode ? 'bg-[#2a2218]' : 'bg-white/80'
                    }`}
                  >
                    <p
                      className={`text-sm font-medium ${
                        isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                      }`}
                    >
                      {sub.text}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {sub.options.map((opt) => {
                        const active = multiAnswers[subIdx] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              const next = [...multiAnswers];
                              next[subIdx] = opt;
                              setMultiAnswers(next);
                            }}
                            className={`min-h-[44px] py-2 px-2 rounded-xl text-xs font-medium transition-all ${
                              active
                                ? 'bg-[#ffb757] text-white'
                                : isDarkMode
                                ? 'bg-[#1a1410] text-[#ece5de]/80'
                                : 'bg-[#ece5de] text-[#8d654c]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  disabled={!multiReady}
                  onClick={() => submitAnswer(multiAnswers)}
                  className={`w-full min-h-[52px] py-4 rounded-2xl font-semibold transition-all ${
                    multiReady
                      ? 'bg-[#ffb757] text-white shadow-lg shadow-[#ffb757]/20'
                      : 'bg-[#8d654c]/15 text-[#8d654c]/40 cursor-not-allowed'
                  }`}
                >
                  Continue
                </button>
              </div>
            )}

            {q.type === 'text' && (
              <div className="space-y-4">
                <textarea
                  value={textValue}
                  onChange={(e) => setTextValue(e.target.value)}
                  placeholder={q.placeholder || 'Type here...'}
                  className={`w-full h-36 p-4 rounded-2xl resize-none border focus:outline-none focus:ring-2 focus:ring-[#ffb757]/40 ${
                    isDarkMode
                      ? 'bg-[#2a2218] text-[#ece5de] placeholder-[#ece5de]/40 border-[#8d654c]/25'
                      : 'bg-white/85 text-[#8d654c] placeholder-[#8d654c]/40 border-[#ddc4af]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => submitAnswer(textValue)}
                  className="w-full min-h-[52px] py-4 bg-[#ffb757] text-white rounded-2xl font-semibold shadow-lg shadow-[#ffb757]/20 active:scale-[0.98] transition-transform"
                >
                  {textValue.trim() ? 'Save & Finish' : 'Finish'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'} pb-16`}>
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Go back"
            className={`mb-4 w-11 h-11 rounded-full flex items-center justify-center active:scale-95 transition-transform ${
              isDarkMode ? 'bg-[#2a2218] text-[#ece5de]' : 'bg-white/75 text-[#8d654c]'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1
            className={`text-3xl font-bold mb-1 ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            }`}
          >
            My Day Log
          </h1>
          <p className={`text-sm ${isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'}`}>
            Choose a check-in section to complete
          </p>
        </div>

        <div
          className={`${
            isDarkMode ? 'bg-[#2a2218]' : 'bg-white/80'
          } rounded-2xl p-4 shadow-sm flex items-center justify-between`}
        >
          <span className={`text-sm font-medium ${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'}`}>
            Today&apos;s Sections
          </span>
          <span className="text-sm font-bold text-[#ffb757] tabular-nums">
            {new Set(completedToday).size} / {DAY_LOG_SECTIONS.length} completed
          </span>
        </div>

        <div className="space-y-3">
          {DAY_LOG_SECTIONS.map((sec, idx) => {
            const isDone = completedToday.includes(sec.id);
            return (
              <motion.button
                key={sec.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                onClick={() => handleSelectSection(sec)}
                className={`w-full min-h-[84px] p-5 rounded-2xl flex items-center gap-4 text-left shadow-sm transition-all active:scale-[0.98] ${
                  isDarkMode
                    ? 'bg-[#2a2218] hover:bg-[#33291d]'
                    : 'bg-white/85 hover:bg-white'
                }`}
              >
                <div className="w-14 h-14 bg-gradient-to-br from-[#ffb757] to-[#ff8a65] rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                  {sec.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3
                    className={`font-semibold text-base ${
                      isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                    }`}
                  >
                    {sec.name}
                  </h3>
                  <p className={`text-xs ${isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'}`}>
                    {sec.theme}
                  </p>
                  <p className="text-xs mt-1 text-[#ff8a65] font-medium">
                    {sec.questions.length} questions
                  </p>
                </div>
                {isDone && <Check className="w-6 h-6 text-[#ff8a65] flex-shrink-0" strokeWidth={2.5} />}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
