'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ExternalLink, HeartPulse, Phone, X } from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { BRAND_CONFIG } from '@/config/brand';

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
          isDarkMode
            ? 'bg-[#0b161b] border-[#223a46]'
            : 'bg-[#f4f8fa] border-[#dce7ee]'
        } border rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`sticky top-0 ${
            isDarkMode ? 'bg-[#0b161b]/95 border-[#223a46]' : 'bg-[#f4f8fa]/95 border-[#dce7ee]'
          } backdrop-blur-md z-10 flex items-center justify-between p-4 border-b`}
        >
          <div className="space-y-1">
            <BrandLogo isDarkMode={isDarkMode} size="sm" />
            <h2
              className={`text-base font-semibold ${
                isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
              }`}
            >
              {BRAND_CONFIG.support.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`w-11 h-11 border ${
              isDarkMode
                ? 'bg-[#13222a] border-[#223a46]'
                : 'bg-white border-[#dce7ee]'
            } rounded-full flex items-center justify-center active:scale-95 transition-transform`}
          >
            <X className={`w-5 h-5 ${isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}`} />
          </button>
        </div>

        <div className="px-4 py-5 space-y-4">
          <div className="space-y-3">
            <h4
              className={`text-xs font-semibold uppercase tracking-wider ${
                isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
              } px-1`}
            >
              {BRAND_CONFIG.support.careSectionTitle}
            </h4>

            <div
              className={`${
                isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
              } border rounded-2xl p-4 shadow-sm`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#1677b3]/15 flex items-center justify-center flex-shrink-0">
                  <HeartPulse className="w-5 h-5 text-[#1677b3]" />
                </div>
                <div className="flex-1">
                  <h5
                    className={`font-semibold ${
                      isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                    } mb-0.5`}
                  >
                    {BRAND_CONFIG.support.primaryOrgTitle}
                  </h5>
                  <p
                    className={`text-xs ${
                      isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                    } leading-relaxed`}
                  >
                    {BRAND_CONFIG.support.primaryOrgDesc}
                  </p>
                </div>
              </div>

              <a
                href={BRAND_CONFIG.urls.website}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] py-3 bg-[#1677b3] hover:bg-[#126396] text-white rounded-xl font-medium text-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <span>{BRAND_CONFIG.support.primaryOrgCta}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-85" />
              </a>
            </div>

            <div
              className={`${
                isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
              } border rounded-2xl p-4 shadow-sm`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h5
                    className={`font-semibold ${
                      isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
                    } mb-0.5`}
                  >
                    {BRAND_CONFIG.support.helplineCardTitle}
                  </h5>
                  <p
                    className={`text-xs ${
                      isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
                    }`}
                  >
                    {BRAND_CONFIG.support.helplineCardSubtitle}
                  </p>
                </div>
                <Phone className="w-4 h-4 text-[#74a43b] flex-shrink-0 mt-1" />
              </div>

              <div className="flex flex-wrap gap-2">
                {BRAND_CONFIG.support.quickNumbers.map((item) => (
                  <a
                    key={item.number}
                    href={`tel:${item.number}`}
                    className={`min-h-[44px] px-3.5 py-2 flex items-center gap-1.5 border ${
                      isDarkMode
                        ? 'bg-[#1a2f39] border-[#223a46] text-[#eaf2f6]'
                        : 'bg-[#f4f8fa] border-[#dce7ee] text-[#133447]'
                    } rounded-xl text-xs font-semibold tabular-nums active:scale-95 transition-transform`}
                  >
                    <span className="text-[#1677b3] font-bold">{item.number}</span>
                    <span className="opacity-70">{item.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div
            className={`${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            } border rounded-2xl p-4 shadow-sm`}
          >
            <h4
              className={`font-semibold mb-3 text-sm ${
                isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'
              }`}
            >
              Additional Support Lines
            </h4>
            <ul
              className={`space-y-2 text-xs ${
                isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
              } leading-relaxed`}
            >
              {BRAND_CONFIG.support.additionalResources.map((res) => (
                <li key={res.title} className="flex gap-2">
                  <span className="text-[#74a43b] mt-0.5">•</span>
                  <span>
                    <strong className={isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]'}>
                      {res.title}:
                    </strong>{' '}
                    {res.detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p
            className={`text-center text-xs ${
              isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]'
            } px-4 pt-1`}
          >
            You&apos;re not alone. Compassionate support is available whenever you need it.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
