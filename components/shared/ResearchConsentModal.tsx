'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Cloud, Heart, Shield, Users } from 'lucide-react';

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
        className={`relative w-full max-w-md rounded-3xl p-6 ${
          isDarkMode ? 'bg-[#2a2218]' : 'bg-white'
        } shadow-2xl max-h-[90vh] overflow-y-auto`}
      >
        <div className="text-center mb-5">
          <div
            className={`inline-flex items-center justify-center w-14 h-14 rounded-full mb-3 ${
              isDarkMode ? 'bg-[#ffb757]/20' : 'bg-[#ffb757]/10'
            }`}
          >
            <Heart className="w-7 h-7 text-[#ffb757]" />
          </div>
          <h2
            className={`text-xl font-bold mb-2 ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            }`}
          >
            Support Mental Health Research
          </h2>
          <p
            className={`text-sm leading-relaxed px-2 ${
              isDarkMode ? 'text-[#ddc4af]' : 'text-[#8d654c]/75'
            }`}
          >
            Your journey can help others. Would you like to contribute anonymized wellness patterns?
          </p>
        </div>

        <div className={`rounded-2xl p-4 mb-5 ${isDarkMode ? 'bg-[#3a2f1f]' : 'bg-[#ffb757]/8'}`}>
          <h3
            className={`font-semibold mb-3 flex items-center gap-2 text-sm ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            }`}
          >
            <Cloud className="w-4 h-4 text-[#ffb757]" />
            <span>What this means:</span>
          </h3>
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-[#ffb757] mt-0.5 flex-shrink-0" />
              <p
                className={`text-xs leading-relaxed ${
                  isDarkMode ? 'text-[#ddc4af]' : 'text-[#8d654c]/80'
                }`}
              >
                <strong>Your privacy is protected:</strong> All data is anonymized. No names,
                emails, or personal identifiers are stored.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Users className="w-4 h-4 text-[#ffb757] mt-0.5 flex-shrink-0" />
              <p
                className={`text-xs leading-relaxed ${
                  isDarkMode ? 'text-[#ddc4af]' : 'text-[#8d654c]/80'
                }`}
              >
                <strong>Help improve mental health support:</strong> Anonymized insights help
                better understand wellness patterns and interventions.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Cloud className="w-4 h-4 text-[#ffb757] mt-0.5 flex-shrink-0" />
              <p
                className={`text-xs leading-relaxed ${
                  isDarkMode ? 'text-[#ddc4af]' : 'text-[#8d654c]/80'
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
            className="w-full min-h-[48px] py-3.5 rounded-2xl font-semibold text-base bg-[#ffb757] text-white hover:bg-[#ffaa3b] active:scale-[0.98] transition-all"
          >
            I Agree
          </button>
          <button
            type="button"
            onClick={onChooseLocal}
            className={`w-full min-h-[48px] py-3.5 rounded-2xl font-semibold text-base active:scale-[0.98] transition-all ${
              isDarkMode
                ? 'bg-[#3a2f1f] text-[#ddc4af] hover:bg-[#4a3a28]'
                : 'bg-[#8d654c]/10 text-[#8d654c] hover:bg-[#8d654c]/15'
            }`}
          >
            Not Now
          </button>
        </div>

        <p
          className={`text-center text-xs mt-3 ${
            isDarkMode ? 'text-[#ddc4af]/50' : 'text-[#8d654c]/50'
          }`}
        >
          You can change this preference anytime in Profile → Data &amp; Privacy
        </p>
      </motion.div>
    </div>
  );
}
