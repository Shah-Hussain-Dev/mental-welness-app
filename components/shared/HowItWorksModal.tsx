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
import { BrandLogo } from '@/components/shared/BrandLogo';
import { BRAND_CONFIG } from '@/config/brand';

interface HowItWorksModalProps {
  onClose: () => void;
  isDarkMode?: boolean;
}

export function HowItWorksModal({ onClose, isDarkMode = false }: HowItWorksModalProps) {
  const cardBg = isDarkMode
    ? 'bg-[#13222a] border border-[#223a46]'
    : 'bg-white border border-[#dce7ee]';
  const iconBox = `w-11 h-11 ${
    isDarkMode ? 'bg-[#1677b3]/20' : 'bg-[#e6f2f8]'
  } rounded-xl flex items-center justify-center flex-shrink-0`;
  const heading = `text-base font-semibold ${isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}`;
  const body = `text-sm leading-relaxed ${isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'}`;
  const bullets = `space-y-1 text-xs mt-2 ${isDarkMode ? 'text-[#9eb7c4]/90' : 'text-[#567282]'}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border ${
          isDarkMode ? 'bg-[#0b161b] border-[#223a46]' : 'bg-[#f4f8fa] border-[#dce7ee]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`sticky top-0 z-10 flex items-center justify-between gap-3 px-6 py-4 border-b ${
            isDarkMode
              ? 'bg-[#0b161b]/95 border-[#223a46]'
              : 'bg-[#f4f8fa]/95 border-[#dce7ee]'
          } backdrop-blur-md`}
        >
          <div className="space-y-1 min-w-0">
            <BrandLogo isDarkMode={isDarkMode} size="sm" />
            <h2
              className={`text-lg font-bold ${
                isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
              }`}
            >
              {BRAND_CONFIG.copy.howItWorksHeading}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`w-11 h-11 rounded-full flex items-center justify-center active:scale-95 transition-transform border flex-shrink-0 ${
              isDarkMode
                ? 'bg-[#13222a] border-[#223a46] text-[#eaf2f6]'
                : 'bg-white border-[#dce7ee] text-[#133447]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className={`${cardBg} rounded-2xl p-5 shadow-sm`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={iconBox}>
                <Activity className="w-6 h-6 text-[#1677b3]" />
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
                <ClipboardCheck className="w-6 h-6 text-[#1677b3]" />
              </div>
              <h3 className={heading}>Clinical Wellness Questionnaires</h3>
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
              <div className="w-11 h-11 bg-[#74a43b]/15 rounded-xl flex items-center justify-center flex-shrink-0">
                <Brain className="w-6 h-6 text-[#74a43b]" />
              </div>
              <h3 className={heading}>Cognitive Focus Games</h3>
            </div>
            <p className={body}>
              Four quick games that measure objective indicators like reaction time, attention, and
              memory, alongside your self-reported scores.
            </p>
            <div className={bullets}>
              <div>• Go/No-Go: tap or hold back based on the color and shape shown</div>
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
                <Sun className="w-6 h-6 text-[#1677b3]" />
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
              <div className="w-11 h-11 bg-[#74a43b]/15 rounded-xl flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-6 h-6 text-[#74a43b]" />
              </div>
              <h3 className={heading}>Wellness Journal</h3>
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
                <TrendingUp className="w-6 h-6 text-[#1677b3]" />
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
                ? 'bg-[#1677b3]/15 border-[#1677b3]/40'
                : 'bg-[#e6f2f8] border-[#1677b3]/25'
            } border rounded-2xl p-5`}
          >
            <div className="flex gap-3">
              <Shield className="w-5 h-5 text-[#1677b3] flex-shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className={`font-semibold ${isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}`}>
                  Your Privacy
                </h4>
                <p
                  className={`text-sm ${
                    isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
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
              isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
            } text-center leading-relaxed px-2`}
          >
            {BRAND_CONFIG.copy.howItWorksDisclaimer}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] py-3.5 bg-[#1677b3] hover:bg-[#126396] text-white rounded-2xl font-semibold shadow-lg shadow-[#1677b3]/20 active:scale-[0.98] transition-all"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
