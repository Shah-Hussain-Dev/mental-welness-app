'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Calendar, ExternalLink, Heart, Phone, X } from 'lucide-react';

interface SupportResourcesModalProps {
  onClose: () => void;
  isDarkMode?: boolean;
}

export function SupportResourcesModal({
  onClose,
  isDarkMode = false,
}: SupportResourcesModalProps) {
  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`${
          isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'
        } rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`sticky top-0 ${
            isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'
          } z-10 flex items-center justify-between p-4`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#ffb757] flex items-center justify-center">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <h2
              className={`text-lg font-semibold ${
                isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
              }`}
            >
              Support Resources
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`w-11 h-11 ${
              isDarkMode ? 'bg-[#2a2218]' : 'bg-white/70'
            } rounded-full flex items-center justify-center active:scale-95 transition-transform`}
          >
            <X className={`w-5 h-5 ${isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'}`} />
          </button>
        </div>

        <div className="px-4 pb-6 space-y-4">
          <div className="space-y-3">
            <h4
              className={`text-sm font-semibold ${
                isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
              } px-1`}
            >
              Institute Support
            </h4>

            <div
              className={`${
                isDarkMode ? 'bg-[#2a2218]' : 'bg-white/80'
              } rounded-2xl p-4 shadow-sm`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-[#ffb757]/20 flex items-center justify-center flex-shrink-0">
                  <Heart className="w-5 h-5 text-[#ffb757]" />
                </div>
                <div className="flex-1">
                  <h5
                    className={`font-semibold ${
                      isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                    } mb-0.5`}
                  >
                    Center For Mental Health and Wellbeing (CMHW)
                  </h5>
                  <p
                    className={`text-xs ${
                      isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'
                    } leading-relaxed`}
                  >
                    IIT Kanpur — Professional counseling and mental health support available on
                    campus.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <a
                  href="https://www.iitk.ac.in/counsel/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full min-h-[44px] py-3 ${
                    isDarkMode
                      ? 'bg-[#1a1410] border-[#ddc4af]/20 text-[#ece5de]'
                      : 'bg-[#ece5de] border-[#ddc4af]/40 text-[#8d654c]'
                  } border rounded-xl font-medium text-sm active:scale-[0.98] transition-transform flex items-center justify-center gap-2`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book an Appointment</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>

                <a
                  href="tel:+915122597784"
                  className={`w-full min-h-[44px] py-3 ${
                    isDarkMode
                      ? 'bg-[#1a1410] border-[#ddc4af]/20 text-[#ece5de]'
                      : 'bg-[#ece5de] border-[#ddc4af]/40 text-[#8d654c]'
                  } border rounded-xl font-medium text-sm active:scale-[0.98] transition-transform flex items-center justify-between px-4`}
                >
                  <div className="flex flex-col items-start gap-0.5">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <span>Talk to a Counsellor</span>
                    </div>
                    <span className="text-xs opacity-60 ml-6">Mon-Fri, 10AM-9PM</span>
                  </div>
                  <span className="text-xs opacity-70 tabular-nums">+91 512 2597784</span>
                </a>
              </div>
            </div>

            <div
              className={`${
                isDarkMode ? 'bg-[#2a2218]' : 'bg-white/80'
              } rounded-2xl p-4 shadow-sm`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h5
                    className={`font-semibold ${
                      isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                    } mb-0.5`}
                  >
                    Health Center Emergency
                  </h5>
                  <p
                    className={`text-xs ${
                      isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                    }`}
                  >
                    IIT Kanpur Campus - 24/7 Emergency
                  </p>
                </div>
                <Phone className="w-4 h-4 text-[#ffb757] flex-shrink-0 mt-1" />
              </div>

              <div className="flex flex-wrap gap-2">
                {['7777', '7666', '2222'].map((num) => (
                  <a
                    key={num}
                    href={`tel:${num}`}
                    className={`min-h-[44px] px-4 py-2 flex items-center ${
                      isDarkMode ? 'bg-[#1a1410] text-[#ece5de]' : 'bg-[#ece5de] text-[#8d654c]'
                    } rounded-xl text-xs font-bold tabular-nums active:scale-95 transition-transform`}
                  >
                    {num}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div
            className={`${
              isDarkMode ? 'bg-[#2a2218]' : 'bg-white/80'
            } rounded-2xl p-4 shadow-sm`}
          >
            <h4
              className={`font-semibold mb-3 text-sm ${
                isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
              }`}
            >
              Other resources:
            </h4>
            <ul
              className={`space-y-2 text-xs ${
                isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'
              } leading-relaxed`}
            >
              <li className="flex gap-2">
                <span className="text-[#ffb757] mt-0.5">•</span>
                <span>
                  <strong>National Emergency:</strong> Call 112 (India) / 988 (US) or go to your
                  nearest emergency room
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#ffb757] mt-0.5">•</span>
                <span>
                  <strong>Snehi:</strong> 011-65978181 (Delhi-based crisis helpline)
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#ffb757] mt-0.5">•</span>
                <span>
                  <strong>Parivarthan:</strong> +91 7676602602 (Bengaluru crisis helpline)
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#ffb757] mt-0.5">•</span>
                <span>
                  Reach out to a trusted friend, family member, or mental health professional
                </span>
              </li>
            </ul>
          </div>

          <p
            className={`text-center text-xs ${
              isDarkMode ? 'text-[#ece5de]/50' : 'text-[#8d654c]/50'
            } px-4 pt-1`}
          >
            You&apos;re not alone. Support is available whenever you need it.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
