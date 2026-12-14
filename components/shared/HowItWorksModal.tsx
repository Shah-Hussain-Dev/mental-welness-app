'use client';

import React from 'react';
import {
  Activity,
  BookOpen,
  Brain,
  ClipboardCheck,
  Shield,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';

interface HowItWorksModalProps {
  onClose: () => void;
  isDarkMode?: boolean;
}

export function HowItWorksModal({ onClose, isDarkMode = false }: HowItWorksModalProps) {
  const cardBg = isDarkMode ? 'bg-[#2a2218]' : 'bg-white/80';
  const iconBox = `w-11 h-11 ${isDarkMode ? 'bg-[#ffb757]/20' : 'bg-[#ffb757]/10'} rounded-xl flex items-center justify-center flex-shrink-0`;
  const heading = `text-base font-semibold ${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'}`;
  const body = `text-sm leading-relaxed ${isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'}`;
  const bullets = `space-y-1 text-xs mt-2 ${isDarkMode ? 'text-[#ece5de]/65' : 'text-[#8d654c]/70'}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl ${
          isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`sticky top-0 z-10 flex items-center justify-between px-6 py-4 ${
            isDarkMode ? 'bg-[#1a1410]/95' : 'bg-[#ece5de]/95'
          } backdrop-blur-md`}
        >
          <h2 className={`text-xl font-bold ${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'}`}>
            How MindCheck Works
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`w-11 h-11 rounded-full flex items-center justify-center active:scale-95 transition-transform ${
              isDarkMode ? 'bg-[#2a2218] text-[#ece5de]' : 'bg-white/70 text-[#8d654c]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div className={`${cardBg} rounded-2xl p-5 shadow-sm`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={iconBox}>
                <Activity className="w-6 h-6 text-[#ffb757]" />
              </div>
              <h3 className={heading}>Full Guided Check-in</h3>
            </div>
            <p className={body}>
              Each check-in pairs a short questionnaire with a quick cognitive game, covering mood,
              anxiety, stress, and self-esteem, and ends with an optional journal prompt. Prefer to
              go at your own pace? Individual questionnaires are also available in the check-in
              section.
            </p>
          </div>

          <div className={`${cardBg} rounded-2xl p-5 shadow-sm`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={iconBox}>
                <ClipboardCheck className="w-6 h-6 text-[#ffb757]" />
              </div>
              <h3 className={heading}>Questionnaires</h3>
            </div>
            <p className={body}>
              Four short, validated scales that give you a scored snapshot of your mental wellness.
            </p>
            <div className={bullets}>
              <div>• PHQ-9: 9 questions on mood, energy, sleep, and daily interest</div>
              <div>• GAD-7: 7 questions on worry, nervousness, and anxious thoughts</div>
              <div>• PSS-10: 10 questions on how overwhelmed and out of control life has felt</div>
              <div>• RSES-10: 10 questions on self-worth and self-acceptance</div>
            </div>
          </div>

          <div className={`${cardBg} rounded-2xl p-5 shadow-sm`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={iconBox}>
                <Brain className="w-6 h-6 text-[#ffb757]" />
              </div>
              <h3 className={heading}>Cognitive Games</h3>
            </div>
            <p className={body}>
              Four quick games that measure objective indicators like reaction time, attention, and
              memory, alongside your self-reported scores.
            </p>
            <div className={bullets}>
              <div>• Go/No-Go: tap or hold back based on the color of the shape shown</div>
              <div>• Attention: tap each glowing square in the order it lights up</div>
              <div>• Digit Span: recall a sequence of numbers in the same order</div>
              <div>• Counting: count backwards from a number, subtracting 7 each time</div>
            </div>
            <p className={`${body} pt-2`}>
              Available after each questionnaire in a guided check-in, or anytime from the Games
              screen.
            </p>
          </div>

          <div className={`${cardBg} rounded-2xl p-5 shadow-sm`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={iconBox}>
                <Sun className="w-6 h-6 text-[#ffb757]" />
              </div>
              <h3 className={heading}>Day Logs</h3>
            </div>
            <p className={body}>
              A lighter everyday snapshot, separate from the full assessment. Pick how you&apos;re
              feeling across areas like sleep, diet, mood, energy, and gratitude in just a few taps.
            </p>
            <div className={bullets}>
              <div>• Available any time from the home screen</div>
              <div>• Logged separately from full check-in data</div>
            </div>
          </div>

          <div className={`${cardBg} rounded-2xl p-5 shadow-sm`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={iconBox}>
                <BookOpen className="w-6 h-6 text-[#ffb757]" />
              </div>
              <h3 className={heading}>Journal</h3>
            </div>
            <p className={body}>
              Write a short reflection whenever you feel like it. A prompt appears at the end of
              every full check-in, and you can also start a new entry directly from the home screen.
              Tag emotions and hashtags to make entries easier to look back on.
            </p>
            <div className={bullets}>
              <div>• Accessible from the home screen any time</div>
              <div>• Also prompted at the end of a full check-in</div>
              <div>• All entries stored privately on your device</div>
            </div>
          </div>

          <div className={`${cardBg} rounded-2xl p-5 shadow-sm`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={iconBox}>
                <TrendingUp className="w-6 h-6 text-[#ffb757]" />
              </div>
              <h3 className={heading}>Trends &amp; Insights</h3>
            </div>
            <p className={body}>
              Visualize your patterns over time with interactive charts, compare questionnaire
              scores, track cognitive performance, and discover patterns in mood, stress, and focus.
            </p>
          </div>

          <div
            className={`${
              isDarkMode
                ? 'bg-[#ffb757]/20 border-[#ffb757]/40'
                : 'bg-[#ffb757]/10 border-[#ffb757]/30'
            } border-2 rounded-2xl p-5`}
          >
            <div className="flex gap-3">
              <Shield className="w-5 h-5 text-[#ffb757] flex-shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className={`font-semibold ${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'}`}>
                  Your Privacy
                </h4>
                <p
                  className={`text-sm ${
                    isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'
                  } leading-relaxed`}
                >
                  Your answers, scores, and journal entries are stored only on this device and never
                  shared without your consent. You can export or delete your data anytime from
                  Profile.
                </p>
              </div>
            </div>
          </div>

          <p
            className={`text-xs ${
              isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
            } text-center leading-relaxed px-2`}
          >
            <strong>Important:</strong> MindCheck is a self-reflection tool, not a diagnostic
            instrument. These questionnaires help you notice patterns, but only a qualified
            healthcare provider can make a clinical diagnosis.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] py-3.5 bg-[#ffb757] text-white rounded-2xl font-semibold shadow-lg shadow-[#ffb757]/20 active:scale-[0.98] transition-transform"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
