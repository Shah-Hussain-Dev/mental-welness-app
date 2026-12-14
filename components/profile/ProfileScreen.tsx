'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  FileText,
  HelpCircle,
  Heart,
  LogOut,
  Moon,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { HowItWorksModal } from '@/components/shared/HowItWorksModal';
import { SupportResourcesModal } from '@/components/shared/SupportResourcesModal';
import { BRAND_CONFIG, STORAGE_KEYS } from '@/config/brand';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { SCIENTIFIC_CITATIONS } from '@/lib/questionnaires';
import {
  APP_VERSION,
  clearErrorLogs,
  clearWellnessData,
  computeNextNotificationAt,
  downloadFile,
  exportUserData,
  getErrorLogs,
  getOrCreateUserId,
  getPreferences,
  readStorage,
  savePreferences,
  subscribeStorageUpdates,
  writeStorage,
} from '@/lib/storage';
import type {
  ErrorLogEntry,
  ReminderFrequency,
  ReminderPreferences,
  TimePreference,
} from '@/types/mindcheck';

interface ProfileScreenProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout: () => void;
}

export function ProfileScreen({
  isDarkMode,
  onToggleDarkMode,
  onLogout,
}: ProfileScreenProps) {
  const { isInstallable, isInstalled, isIOS } = usePWAInstall();
  const [prefs, setPrefs] = useState<ReminderPreferences>(() => getPreferences());
  const [userId, setUserId] = useState('');
  const [cloudBackup, setCloudBackup] = useState(false);

  const [expandFrequency, setExpandFrequency] = useState(false);
  const [expandTime, setExpandTime] = useState(false);
  const [expandUserId, setExpandUserId] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const [showExportModal, setShowExportModal] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showCitationsModal, setShowCitationsModal] = useState(false);
  const [showErrorLogsModal, setShowErrorLogsModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [errorLogs, setErrorLogs] = useState<ErrorLogEntry[]>([]);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [devTapCount, setDevTapCount] = useState(0);
  const [devUnlocked, setDevUnlocked] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setPrefs(getPreferences());
      setUserId(getOrCreateUserId());
      setCloudBackup(Boolean(readStorage<boolean>(STORAGE_KEYS.cloudBackupEnabled, false)));
      setErrorLogs(getErrorLogs());
    };
    refresh();
    return subscribeStorageUpdates(refresh);
  }, []);

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2600);
  };

  const updateFrequency = (frequency: ReminderFrequency) => {
    const updated: ReminderPreferences = {
      ...prefs,
      frequency,
      nextNotificationAt: prefs.reminders
        ? computeNextNotificationAt({ ...prefs, frequency })
        : null,
    };
    setPrefs(updated);
    savePreferences(updated);
    setExpandFrequency(false);
  };

  const updateTimePreference = (timePreference: TimePreference) => {
    const updated: ReminderPreferences = {
      ...prefs,
      timePreference,
      nextNotificationAt: prefs.reminders
        ? computeNextNotificationAt({ ...prefs, timePreference })
        : null,
    };
    setPrefs(updated);
    savePreferences(updated);
    setExpandTime(false);
  };

  const handleToggleReminders = async () => {
    setNotifFeedback(null);
    if (prefs.reminders) {
      const updated = { ...prefs, reminders: false, nextNotificationAt: null };
      setPrefs(updated);
      savePreferences(updated);
      return;
    }

    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifFeedback(
        isIOS
          ? `Install ${BRAND_CONFIG.shortName} to your Home Screen via Safari to enable reminders on iOS.`
          : 'Browser notifications are not supported in this environment.'
      );
      return;
    }

    if (Notification.permission === 'denied') {
      setNotifFeedback('Notifications are blocked in your browser settings.');
      return;
    }

    try {
      const result =
        Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission();
      if (result === 'granted') {
        const updated: ReminderPreferences = {
          ...prefs,
          reminders: true,
          nextNotificationAt: computeNextNotificationAt({ ...prefs, reminders: true }),
        };
        setPrefs(updated);
        savePreferences(updated);
        setNotifFeedback('Gentle reminders enabled.');
      } else {
        setNotifFeedback('Notification permission was not granted.');
      }
    } catch {
      setNotifFeedback('Unable to request notification permission.');
    }
  };

  const handleToggleCloudBackup = () => {
    const next = !cloudBackup;
    setCloudBackup(next);
    writeStorage(STORAGE_KEYS.cloudBackupEnabled, next);
    writeStorage(STORAGE_KEYS.syncPreferenceAsked, true);
    showNotice(next ? 'Backup preference enabled' : 'Local-only mode active');
  };

  const handleCopyUserId = async () => {
    try {
      await navigator.clipboard.writeText(userId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      showNotice('Copy unavailable on this device');
    }
  };

  const handleVersionTap = () => {
    const next = devTapCount + 1;
    if (next >= 5) {
      setDevUnlocked(true);
      setDevTapCount(0);
    } else {
      setDevTapCount(next);
    }
  };

  const cardClass = isDarkMode
    ? 'bg-[#13222a] border border-[#223a46]'
    : 'bg-white border border-[#dce7ee]';
  const headingClass = isDarkMode ? 'text-[#eaf2f6]' : 'text-[#133447]';
  const mutedClass = isDarkMode ? 'text-[#9eb7c4]' : 'text-[#567282]';
  const dividerClass = isDarkMode ? 'border-[#223a46]' : 'border-[#dce7ee]';
  const iconAccentClass = isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]';

  const freqLabel =
    prefs.frequency === 'weekly'
      ? 'Weekly'
      : prefs.frequency === 'twice-weekly'
      ? 'Twice a week'
      : 'Monthly';
  const timeLabel =
    prefs.timePreference === 'morning'
      ? 'Morning (9 AM)'
      : prefs.timePreference === 'afternoon'
      ? 'Afternoon (2 PM)'
      : 'Evening (8 PM)';

  return (
    <div
      className={`min-h-screen ${
        isDarkMode
          ? 'bg-gradient-to-b from-[#07141a] via-[#0b1b23] to-[#08151c]'
          : 'bg-gradient-to-b from-[#dff0fa] via-[#eef6fa] to-[#f4faf6]'
      } pb-28`}
    >
      <div className="max-w-3xl mx-auto px-5 pt-6 pb-8 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BrandLogo isDarkMode={isDarkMode} size="sm" />
            <div>
              <h1 className={`text-2xl font-bold ${headingClass}`}>Profile &amp; Settings</h1>
              <p className={`text-xs ${mutedClass}`}>
                Preferences, privacy controls, and support tools
              </p>
            </div>
          </div>
          {statusMessage && (
            <span
              className={`text-xs font-semibold ${
                isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
              }`}
            >
              {statusMessage}
            </span>
          )}
        </div>

        {/* PWA Install Card */}
        {!isInstalled && (isInstallable || isIOS) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${cardClass} rounded-3xl p-5 shadow-sm space-y-3`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isDarkMode ? 'bg-[#1677b3]/20' : 'bg-[#e6f2f8]'
                }`}
              >
                <Smartphone className={`w-5 h-5 ${iconAccentClass}`} />
              </div>
              <div>
                <h2 className={`text-sm font-semibold ${headingClass}`}>
                  Install {BRAND_CONFIG.name}
                </h2>
                <p className={`text-xs ${mutedClass}`}>
                  Add {BRAND_CONFIG.shortName} to your device for faster access and offline support.
                </p>
              </div>
            </div>
            <PWAInstallButton isDarkMode={isDarkMode} variant="card" />
          </motion.div>
        )}

        {/* Appearance */}
        <section className={`${cardClass} rounded-3xl p-5 shadow-sm space-y-3`}>
          <h2 className={`text-xs font-semibold uppercase tracking-wider ${mutedClass}`}>
            Appearance
          </h2>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-full min-h-[48px] flex items-center justify-between gap-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  isDarkMode ? 'bg-[#1677b3]/20' : 'bg-[#e6f2f8]'
                }`}
              >
                {isDarkMode ? (
                  <Moon className="w-5 h-5 text-[#3ea3df]" />
                ) : (
                  <Sun className="w-5 h-5 text-[#1677b3]" />
                )}
              </div>
              <div>
                <div className={`text-sm font-semibold ${headingClass}`}>
                  {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                </div>
                <div className={`text-xs ${mutedClass}`}>
                  Switch between clean wellness light and calm dark theme
                </div>
              </div>
            </div>
            <div
              className={`w-13 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                isDarkMode ? 'bg-[#1677b3]' : 'bg-[#dce7ee]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  isDarkMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </div>
          </button>
        </section>

        {/* Check-in & Reminders */}
        <section className={`${cardClass} rounded-3xl p-5 shadow-sm space-y-1`}>
          <h2 className={`text-xs font-semibold uppercase tracking-wider mb-2 ${mutedClass}`}>
            Check-in &amp; Reminders
          </h2>

          {/* Frequency */}
          <div className={`border-b ${dividerClass} pb-1`}>
            <button
              type="button"
              onClick={() => setExpandFrequency(!expandFrequency)}
              className="w-full min-h-[52px] flex items-center justify-between gap-3 py-2 text-left"
            >
              <div className="flex items-center gap-3">
                <Calendar className={`w-5 h-5 ${iconAccentClass}`} />
                <div>
                  <div className={`text-sm font-semibold ${headingClass}`}>Check-in Frequency</div>
                  <div className={`text-xs ${mutedClass}`}>{freqLabel}</div>
                </div>
              </div>
              {expandFrequency ? (
                <ChevronDown className={`w-4 h-4 ${mutedClass}`} />
              ) : (
                <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
              )}
            </button>

            {expandFrequency && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pb-3 pt-1">
                {[
                  { id: 'weekly' as const, label: 'Weekly' },
                  { id: 'twice-weekly' as const, label: 'Twice a week' },
                  { id: 'monthly' as const, label: 'Monthly' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateFrequency(opt.id)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                      prefs.frequency === opt.id
                        ? 'bg-[#1677b3] text-white'
                        : isDarkMode
                        ? 'bg-[#1a2f39] text-[#eaf2f6]'
                        : 'bg-[#eaf2f6] text-[#133447]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {prefs.frequency === opt.id && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Preferred Time */}
          <div className={`border-b ${dividerClass} py-1`}>
            <button
              type="button"
              onClick={() => setExpandTime(!expandTime)}
              className="w-full min-h-[52px] flex items-center justify-between gap-3 py-2 text-left"
            >
              <div className="flex items-center gap-3">
                <Clock className={`w-5 h-5 ${iconAccentClass}`} />
                <div>
                  <div className={`text-sm font-semibold ${headingClass}`}>Preferred Time</div>
                  <div className={`text-xs ${mutedClass}`}>{timeLabel}</div>
                </div>
              </div>
              {expandTime ? (
                <ChevronDown className={`w-4 h-4 ${mutedClass}`} />
              ) : (
                <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
              )}
            </button>

            {expandTime && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pb-3 pt-1">
                {[
                  { id: 'morning' as const, label: 'Morning (9 AM)' },
                  { id: 'afternoon' as const, label: 'Afternoon (2 PM)' },
                  { id: 'night' as const, label: 'Evening (8 PM)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateTimePreference(opt.id)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                      prefs.timePreference === opt.id
                        ? 'bg-[#1677b3] text-white'
                        : isDarkMode
                        ? 'bg-[#1a2f39] text-[#eaf2f6]'
                        : 'bg-[#eaf2f6] text-[#133447]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {prefs.timePreference === opt.id && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reminders Toggle */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleToggleReminders}
              className="w-full min-h-[52px] flex items-center justify-between gap-3 py-2 text-left"
            >
              <div className="flex items-center gap-3">
                <Bell className={`w-5 h-5 ${iconAccentClass}`} />
                <div>
                  <div className={`text-sm font-semibold ${headingClass}`}>Gentle Reminders</div>
                  <div className={`text-xs ${mutedClass}`}>
                    {prefs.reminders ? 'Enabled for scheduled check-ins' : 'Off'}
                  </div>
                </div>
              </div>
              <div
                className={`w-13 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                  prefs.reminders ? 'bg-[#74a43b]' : isDarkMode ? 'bg-[#1a2f39]' : 'bg-[#dce7ee]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    prefs.reminders ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </div>
            </button>
            {notifFeedback && (
              <p
                className={`text-xs pl-8 pb-1 ${
                  isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
                }`}
              >
                {notifFeedback}
              </p>
            )}
          </div>
        </section>

        {/* Data & Privacy */}
        <section className={`${cardClass} rounded-3xl p-5 shadow-sm space-y-1`}>
          <h2 className={`text-xs font-semibold uppercase tracking-wider mb-2 ${mutedClass}`}>
            Data &amp; Privacy
          </h2>

          <a
            href={BRAND_CONFIG.urls.privacyPolicy}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full min-h-[52px] flex items-center justify-between gap-3 py-2 border-b ${dividerClass}`}
          >
            <div className="flex items-center gap-3">
              <Shield className={`w-5 h-5 ${iconAccentClass}`} />
              <div>
                <div className={`text-sm font-semibold ${headingClass}`}>Privacy Policy</div>
                <div className={`text-xs ${mutedClass}`}>Read how your data is protected</div>
              </div>
            </div>
            <ExternalLink className={`w-4 h-4 ${mutedClass}`} />
          </a>

          <div className={`border-b ${dividerClass}`}>
            <button
              type="button"
              onClick={() => setExpandUserId(!expandUserId)}
              className="w-full min-h-[52px] flex items-center justify-between gap-3 py-2 text-left"
            >
              <div className="flex items-center gap-3">
                <User className={`w-5 h-5 ${iconAccentClass}`} />
                <div>
                  <div className={`text-sm font-semibold ${headingClass}`}>Anonymous User ID</div>
                  <div className={`text-xs ${mutedClass}`}>View or copy your local identifier</div>
                </div>
              </div>
              {expandUserId ? (
                <ChevronDown className={`w-4 h-4 ${mutedClass}`} />
              ) : (
                <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
              )}
            </button>

            {expandUserId && (
              <div className="pb-3 pt-1 flex items-center justify-between gap-2">
                <code
                  className={`flex-1 text-xs font-mono px-3 py-2 rounded-xl truncate ${
                    isDarkMode ? 'bg-[#0b161b] text-[#eaf2f6]' : 'bg-[#f4f8fa] text-[#133447]'
                  }`}
                >
                  {userId}
                </code>
                <button
                  type="button"
                  onClick={handleCopyUserId}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1677b3] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  {copiedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleCloudBackup}
            className={`w-full min-h-[52px] flex items-center justify-between gap-3 py-2 border-b ${dividerClass} text-left`}
          >
            <div className="flex items-center gap-3">
              <Cloud className={`w-5 h-5 ${iconAccentClass}`} />
              <div>
                <div className={`text-sm font-semibold ${headingClass}`}>Backup Preference</div>
                <div className={`text-xs ${mutedClass}`}>
                  {cloudBackup ? 'Opted in to backup sync' : 'On-device storage only'}
                </div>
              </div>
            </div>
            <div
              className={`w-13 h-7 rounded-full p-1 transition-colors flex-shrink-0 ${
                cloudBackup ? 'bg-[#74a43b]' : isDarkMode ? 'bg-[#1a2f39]' : 'bg-[#dce7ee]'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  cloudBackup ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowExportModal(true)}
            className={`w-full min-h-[52px] flex items-center justify-between gap-3 py-2 border-b ${dividerClass} text-left`}
          >
            <div className="flex items-center gap-3">
              <Download className={`w-5 h-5 ${iconAccentClass}`} />
              <div>
                <div className={`text-sm font-semibold ${headingClass}`}>Export My Data</div>
                <div className={`text-xs ${mutedClass}`}>Download as JSON, CSV, or TXT</div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowClearModal(true)}
            className="w-full min-h-[52px] flex items-center justify-between gap-3 py-2 text-left"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-red-500" />
              <div>
                <div className="text-sm font-semibold text-red-600 dark:text-red-400">
                  Clear All Data
                </div>
                <div className={`text-xs ${mutedClass}`}>Delete records or reset app</div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
          </button>
        </section>

        {/* Help & Support */}
        <section className={`${cardClass} rounded-3xl p-5 shadow-sm space-y-1`}>
          <h2 className={`text-xs font-semibold uppercase tracking-wider mb-2 ${mutedClass}`}>
            Help &amp; Support
          </h2>

          <button
            type="button"
            onClick={() => setShowSupportModal(true)}
            className={`w-full min-h-[52px] flex items-center justify-between gap-3 py-2 border-b ${dividerClass} text-left`}
          >
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-[#74a43b]" />
              <div>
                <div className={`text-sm font-semibold ${headingClass}`}>Support Resources</div>
                <div className={`text-xs ${mutedClass}`}>
                  Clinical guidance, 24/7 helplines &amp; care
                </div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowHowItWorks(true)}
            className={`w-full min-h-[52px] flex items-center justify-between gap-3 py-2 border-b ${dividerClass} text-left`}
          >
            <div className="flex items-center gap-3">
              <HelpCircle className={`w-5 h-5 ${iconAccentClass}`} />
              <div>
                <div className={`text-sm font-semibold ${headingClass}`}>How It Works</div>
                <div className={`text-xs ${mutedClass}`}>Overview of tools &amp; reflection guide</div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowCitationsModal(true)}
            className={`w-full min-h-[52px] flex items-center justify-between gap-3 py-2 border-b ${dividerClass} text-left`}
          >
            <div className="flex items-center gap-3">
              <BookOpen className={`w-5 h-5 ${iconAccentClass}`} />
              <div>
                <div className={`text-sm font-semibold ${headingClass}`}>Scientific Citations</div>
                <div className={`text-xs ${mutedClass}`}>Validated questionnaires &amp; tasks</div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorLogs(getErrorLogs());
              setShowErrorLogsModal(true);
            }}
            className="w-full min-h-[52px] flex items-center justify-between gap-3 py-2 text-left"
          >
            <div className="flex items-center gap-3">
              <FileText className={`w-5 h-5 ${iconAccentClass}`} />
              <div>
                <div className={`text-sm font-semibold ${headingClass}`}>Error Logs</div>
                <div className={`text-xs ${mutedClass}`}>
                  {errorLogs.length === 0
                    ? 'No errors recorded'
                    : `${errorLogs.length} recorded event${errorLogs.length === 1 ? '' : 's'}`}
                </div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${mutedClass}`} />
          </button>
        </section>

        {/* Log Out & Version */}
        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className={`w-full min-h-[52px] rounded-2xl border p-4 font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
              isDarkMode
                ? 'bg-[#13222a] border-[#223a46] text-red-400 hover:bg-[#1a2f39]'
                : 'bg-white border-[#dce7ee] text-red-600 hover:bg-red-50/40'
            } shadow-sm`}
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={handleVersionTap}
              className={`text-xs font-medium py-2 px-4 ${mutedClass}`}
            >
              {BRAND_CONFIG.copy.footerLabel} v{APP_VERSION} {devUnlocked ? '(dev)' : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowExportModal(false)}
        >
          <div
            className={`w-full max-w-sm rounded-3xl border p-6 shadow-2xl space-y-4 ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${headingClass}`}>Export My Data</h3>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#1677b3]/10"
              >
                <X className={`w-5 h-5 ${headingClass}`} />
              </button>
            </div>
            <p className={`text-xs ${mutedClass}`}>
              Choose a format to download your check-ins, cognitive game runs, journal entries, and
              day logs.
            </p>
            <div className="space-y-2.5">
              {[
                { format: 'json' as const, label: 'JSON (Complete Backup)', desc: 'Full structured archive' },
                { format: 'csv' as const, label: 'CSV (Spreadsheet)', desc: 'Import into Excel or Sheets' },
                { format: 'txt' as const, label: 'TXT (Readable Summary)', desc: 'Plain text wellness log' },
              ].map((opt) => (
                <button
                  key={opt.format}
                  type="button"
                  onClick={() => {
                    exportUserData(opt.format);
                    setShowExportModal(false);
                    showNotice(`Exported ${opt.format.toUpperCase()}`);
                  }}
                  className={`w-full min-h-[54px] p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    isDarkMode
                      ? 'bg-[#1a2f39] border-[#223a46] hover:bg-[#223a46]'
                      : 'bg-[#f4f8fa] border-[#dce7ee] hover:bg-[#e6f2f8]'
                  }`}
                >
                  <div>
                    <div className={`text-sm font-semibold ${headingClass}`}>{opt.label}</div>
                    <div className={`text-xs ${mutedClass}`}>{opt.desc}</div>
                  </div>
                  <Download className={`w-4 h-4 ${iconAccentClass}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Clear Data Modal */}
      {showClearModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowClearModal(false)}
        >
          <div
            className={`w-full max-w-sm rounded-3xl border p-6 shadow-2xl space-y-4 ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
              <h3 className={`text-lg font-bold ${headingClass}`}>Clear Data</h3>
            </div>
            <p className={`text-xs leading-relaxed ${mutedClass}`}>
              This action permanently removes stored entries from this device. Export a backup first
              if you want to keep a copy.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  clearWellnessData('records');
                  setShowClearModal(false);
                  showNotice('Records cleared');
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#1677b3] text-white text-sm font-semibold active:scale-[0.98] transition-transform"
              >
                Clear Records Only (Keep Settings)
              </button>
              <button
                type="button"
                onClick={() => {
                  clearWellnessData('all');
                  setShowClearModal(false);
                  onLogout();
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-red-500 text-white text-sm font-semibold active:scale-[0.98] transition-transform"
              >
                Full App Reset (Erase Everything)
              </button>
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className={`w-full min-h-[44px] py-2.5 rounded-2xl text-sm font-medium ${mutedClass}`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scientific Citations Modal */}
      {showCitationsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCitationsModal(false)}
        >
          <div
            className={`w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl border shadow-2xl ${
              isDarkMode ? 'bg-[#0b161b] border-[#223a46]' : 'bg-[#f4f8fa] border-[#dce7ee]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`sticky top-0 z-10 flex items-center justify-between px-6 py-4 ${
                isDarkMode ? 'bg-[#0b161b]/95' : 'bg-[#f4f8fa]/95'
              } backdrop-blur-md`}
            >
              <h3 className={`text-lg font-bold ${headingClass}`}>Scientific Citations</h3>
              <button
                type="button"
                onClick={() => setShowCitationsModal(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#1677b3]/10"
              >
                <X className={`w-5 h-5 ${headingClass}`} />
              </button>
            </div>

            <div className="px-6 pb-6 space-y-5">
              <div className="space-y-3">
                <h4 className={`text-xs font-semibold uppercase tracking-wider ${mutedClass}`}>
                  Validated Questionnaires
                </h4>
                {SCIENTIFIC_CITATIONS.questionnaires.map((c) => (
                  <div key={c.name} className={`${cardClass} rounded-2xl p-4 space-y-1.5`}>
                    <h5 className={`text-sm font-semibold ${headingClass}`}>{c.name}</h5>
                    <p className={`text-xs ${mutedClass}`}>{c.description}</p>
                    <p className={`text-xs leading-relaxed ${headingClass} opacity-85`}>
                      {c.citation}
                    </p>
                    {c.doi && (
                      <a
                        href={c.doi}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline pt-0.5 ${iconAccentClass}`}
                      >
                        <span>View DOI</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h4 className={`text-xs font-semibold uppercase tracking-wider ${mutedClass}`}>
                  Cognitive Tasks
                </h4>
                {SCIENTIFIC_CITATIONS.cognitiveGames.map((c) => (
                  <div key={c.name} className={`${cardClass} rounded-2xl p-4 space-y-1.5`}>
                    <h5 className={`text-sm font-semibold ${headingClass}`}>{c.name}</h5>
                    <p className={`text-xs ${mutedClass}`}>{c.description}</p>
                    <p className={`text-xs leading-relaxed ${headingClass} opacity-85`}>
                      {c.citation}
                    </p>
                    {c.doi && (
                      <a
                        href={c.doi}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline pt-0.5 ${iconAccentClass}`}
                      >
                        <span>View DOI</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Logs Modal */}
      {showErrorLogsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowErrorLogsModal(false)}
        >
          <div
            className={`w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl border p-6 shadow-2xl space-y-4 ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${headingClass}`}>Error Logs</h3>
              <button
                type="button"
                onClick={() => setShowErrorLogsModal(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#1677b3]/10"
              >
                <X className={`w-5 h-5 ${headingClass}`} />
              </button>
            </div>

            {errorLogs.length === 0 ? (
              <p className={`text-sm py-6 text-center ${mutedClass}`}>
                No application errors logged.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {errorLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`rounded-2xl border p-3 text-xs space-y-1 ${
                      isDarkMode
                        ? 'bg-[#0b161b] border-[#223a46]'
                        : 'bg-[#f4f8fa] border-[#dce7ee]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className={`uppercase ${iconAccentClass}`}>{log.type}</span>
                      <span className={mutedClass}>
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className={`${headingClass} break-words`}>{log.message}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                disabled={errorLogs.length === 0}
                onClick={() => {
                  const text = errorLogs
                    .map(
                      (l) =>
                        `[${l.timestamp}] (${l.type}, v${l.appVersion}) ${l.message}${
                          l.stack ? `\n${l.stack}` : ''
                        }`
                    )
                    .join('\n\n');
                  downloadFile(
                    text,
                    `${BRAND_CONFIG.exportPrefix}-error-logs-${new Date().toISOString().split('T')[0]}.txt`,
                    'text/plain'
                  );
                }}
                className="flex-1 min-h-[44px] py-2.5 rounded-2xl bg-[#1677b3] text-white text-xs font-semibold disabled:opacity-40"
              >
                Download Logs
              </button>
              <button
                type="button"
                disabled={errorLogs.length === 0}
                onClick={() => {
                  clearErrorLogs();
                  setErrorLogs([]);
                }}
                className={`flex-1 min-h-[44px] py-2.5 rounded-2xl text-xs font-semibold disabled:opacity-40 ${
                  isDarkMode ? 'bg-[#1a2f39] text-[#eaf2f6]' : 'bg-[#eaf2f6] text-[#133447]'
                }`}
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Log Out Confirmation Modal */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            className={`w-full max-w-sm rounded-3xl border p-6 shadow-2xl space-y-4 ${
              isDarkMode ? 'bg-[#13222a] border-[#223a46]' : 'bg-white border-[#dce7ee]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={`text-lg font-bold ${headingClass}`}>Log Out?</h3>
            <p className={`text-sm leading-relaxed ${mutedClass}`}>
              Your check-in history and journal entries stay saved on this device, and you&apos;ll
              return to the welcome screen.
            </p>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className={`flex-1 min-h-[44px] py-2.5 rounded-2xl text-sm font-semibold ${
                  isDarkMode ? 'bg-[#1a2f39] text-[#eaf2f6]' : 'bg-[#eaf2f6] text-[#133447]'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogout();
                }}
                className="flex-1 min-h-[44px] py-2.5 rounded-2xl bg-red-500 text-white text-sm font-semibold"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {showSupportModal && (
        <SupportResourcesModal
          isDarkMode={isDarkMode}
          onClose={() => setShowSupportModal(false)}
        />
      )}

      {showHowItWorks && (
        <HowItWorksModal
          isDarkMode={isDarkMode}
          onClose={() => setShowHowItWorks(false)}
        />
      )}
    </div>
  );
}
