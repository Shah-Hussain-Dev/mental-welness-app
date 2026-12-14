'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Cloud, HeartPulse, Shield, Users } from 'lucide-react';
import { BRAND_CONFIG } from '@/config/brand';

interface ResearchConsentModalProps {
  isDarkMode?: boolean;
  onChooseBackend: () => void;
  onChooseLocal: () => void;
}

export function ResearchConsentModal({
  isDarkMode = false,
  onChooseBackend,
  onChooseLocal,
}: ResearchConsentModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ type: 'spring', duration: 0.45, bounce: 0.25 }}
        className={`relative w-full max-w-md rounded-3xl p-6 border ${
          isDarkMode
            ? 'bg-[#13222a] border-[#223a46]'
            : 'bg-white border-[#dce7ee]'
        } shadow-2xl max-h-[90vh] overflow-y-auto`}
      >
        <div className="text-center mb-5">
          <div
            className={`inline-flex items-center justify-center w-14 h-14 rounded-full mb-3 ${
              isDarkMode ? 'bg-[#1677b3]/20' : 'bg-[#e6f2f8]'
            }`}
          >
            <HeartPulse className="w-7 h-7 text-[#1677b3]" />
          </div>
          <h2
            className={`text-xl font-bold mb-2 ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            Support Preventive Wellness Research
          </h2>
          <p
            className={`text-sm leading-relaxed px-2 ${
              isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
            }`}
          >
            Your wellness journey with {BRAND_CONFIG.shortName} can help others. Would you like to
            contribute anonymized patterns?
          </p>
        </div>

        <div
          className={`rounded-2xl p-4 mb-5 border ${
            isDarkMode
              ? 'bg-[#1a2f39] border-[#223a46]'
              : 'bg-[#f4f8fa] border-[#dce7ee]'
          }`}
        >
          <h3
            className={`font-semibold mb-3 flex items-center gap-2 text-sm ${
              isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
            }`}
          >
            <Cloud className="w-4 h-4 text-[#1677b3]" />
            <span>What this means:</span>
          </h3>
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-[#74a43b] mt-0.5 flex-shrink-0" />
              <p
                className={`text-xs leading-relaxed ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                <strong>Your privacy is protected:</strong> All data is anonymized. No names,
                emails, or personal identifiers are stored.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Users className="w-4 h-4 text-[#1677b3] mt-0.5 flex-shrink-0" />
              <p
                className={`text-xs leading-relaxed ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                <strong>Advance mental wellness care:</strong> Anonymized insights help clinicians
                and researchers understand stress and mood patterns.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Cloud className="w-4 h-4 text-[#1677b3] mt-0.5 flex-shrink-0" />
              <p
                className={`text-xs leading-relaxed ${
                  isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                }`}
              >
                <strong>Preference saved locally:</strong> Your records remain safely stored on
                this device with your choice recorded.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={onChooseBackend}
            className="w-full min-h-[48px] py-3.5 rounded-2xl font-semibold text-base bg-[#1677b3] text-white hover:bg-[#126396] active:scale-[0.98] transition-all"
          >
            I Agree
          </button>
          <button
            type="button"
            onClick={onChooseLocal}
            className={`w-full min-h-[48px] py-3.5 rounded-2xl font-semibold text-base active:scale-[0.98] transition-all ${
              isDarkMode
                ? 'bg-[#1a2f39] text-[#eaf2f6] hover:bg-[#223a46]'
                : 'bg-[#eaf2f6] text-[#133447] hover:bg-[#dce7ee]'
            }`}
          >
            Not Now
          </button>
        </div>

        <p
          className={`text-center text-xs mt-3 ${
            isDarkMode ? 'text-[#9eb7c4]/70' : 'text-[#567282]/80'
          }`}
        >
          You can change this preference anytime in Profile → Data &amp; Privacy
        </p>
      </motion.div>
    </div>
  );
}
