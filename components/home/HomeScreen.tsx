'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  ClipboardCheck,
  Clock,
  Flame,
  Gamepad2,
  HeartPulse,
  Phone,
  Sparkles,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { SupportResourcesModal } from '@/components/shared/SupportResourcesModal';
import { STORAGE_KEYS } from '@/config/brand';
import { getQuoteOfDay } from '@/lib/quotes';
import {
  computeNextNotificationAt,
  getDayLogData,
  getJournalEntries,
  getPreferences,
  hasGameActivityOnDate,
  readStorage,
  savePreferences,
  subscribeStorageUpdates,
  writeStorage,
} from '@/lib/storage';

interface HomeScreenProps {
  isDarkMode: boolean;
  onStartCheckIn: () => void;
  onNavigateToGames: () => void;
  onOpenDailyCheckIn: () => void;
  onOpenJournalEntries: () => void;
  onNavigateToTrends: () => void;
}

interface WeekDayActivity {
  date: number;
  day: string;
  fullDate: string;
  activities: Array<'questionnaire' | 'daylog' | 'journal' | 'game'>;
}

function formatRelativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function HomeScreen({
  isDarkMode,
  onStartCheckIn,
  onNavigateToGames,
  onOpenDailyCheckIn,
  onOpenJournalEntries,
  onNavigateToTrends,
}: HomeScreenProps) {
  const [dateLabel, setDateLabel] = useState('');
  const [greeting, setGreeting] = useState('Welcome back');
  const [weekDays, setWeekDays] = useState<WeekDayActivity[]>([]);
  const [lastCheckInLabel, setLastCheckInLabel] = useState<string | null>(null);
  const [lastDayLogLabel, setLastDayLogLabel] = useState<string | null>(null);
  const [lastJournalLabel, setLastJournalLabel] = useState<string | null>(null);
  const [showSupport, setShowSupport] = useState(false);
  const [showNotifBanner, setShowNotifBanner] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    const prefs = getPreferences();
    const dismissed = readStorage<boolean>(STORAGE_KEYS.notifBannerDismissed, false);
    return prefs.reminders && Notification.permission !== 'granted' && !dismissed;
  });

  const quote = getQuoteOfDay();

  useEffect(() => {
    const refresh = () => {
      const now = new Date();
      setDateLabel(
        now.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        })
      );

      const hour = now.getHours();
      const dayOfWeek = now.getDay();
      const pool: string[] = [];
      if (hour >= 5 && hour < 12) {
        pool.push('Good morning', 'Healthy morning', 'Rise & shine');
      } else if (hour >= 12 && hour < 17) {
        pool.push('Good afternoon', 'Mindful afternoon', 'Hello there');
      } else if (hour >= 17 && hour < 21) {
        pool.push('Good evening', 'Unwind gently', 'Hello there');
      } else {
        pool.push('Good evening', 'Restful night', 'Welcome back');
      }
      if (dayOfWeek === 1) pool.push('Fresh start', 'Happy Monday');
      if (dayOfWeek === 5) pool.push('Happy Friday', 'Calm Friday');
      if (dayOfWeek === 0 || dayOfWeek === 6) pool.push('Restful weekend', 'Enjoy today');
      pool.push('Time for yourself', 'Welcome back');
      setGreeting(pool[Math.floor(Math.random() * pool.length)]);

      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());

      const lastPhq9 = readStorage<string | null>(STORAGE_KEYS.lastPhq9, null);
      const lastPss = readStorage<string | null>(STORAGE_KEYS.lastPss, null);
      const lastRses = readStorage<string | null>(STORAGE_KEYS.lastRses, null);
      const lastGad7 = readStorage<string | null>(STORAGE_KEYS.lastGad7, null);
      const dayLogs = getDayLogData();
      const journals = getJournalEntries();

      const week: WeekDayActivity[] = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const isoDate = d.toISOString().split('T')[0];
        const activities: WeekDayActivity['activities'] = [];

        if (
          [lastPhq9, lastPss, lastRses, lastGad7].some((ts) => ts && ts.split('T')[0] === isoDate)
        ) {
          activities.push('questionnaire');
        }
        if (dayLogs[isoDate]?.length) {
          activities.push('daylog');
        }
        if (
          journals.some((j) => {
            const iso = new Date(j.timestamp).toISOString().split('T')[0];
            return iso === isoDate;
          })
        ) {
          activities.push('journal');
        }
        if (hasGameActivityOnDate(isoDate)) {
          activities.push('game');
        }

        week.push({
          date: d.getDate(),
          day: d.toLocaleDateString('en-US', { weekday: 'short' }),
          fullDate: isoDate,
          activities,
        });
      }
      setWeekDays(week);

      const assessmentTimestamps = [lastPhq9, lastPss, lastRses, lastGad7]
        .filter((x): x is string => Boolean(x))
        .map((x) => new Date(x));
      if (assessmentTimestamps.length > 0) {
        const latest = new Date(Math.max(...assessmentTimestamps.map((d) => d.getTime())));
        setLastCheckInLabel(formatRelativeTime(latest));
      } else {
        setLastCheckInLabel(null);
      }

      const logDates = Object.keys(dayLogs).sort().reverse();
      if (logDates.length > 0) {
        setLastDayLogLabel(formatRelativeTime(new Date(logDates[0])));
      } else {
        setLastDayLogLabel(null);
      }

      if (journals.length > 0) {
        setLastJournalLabel(formatRelativeTime(new Date(journals[0].timestamp)));
      } else {
        setLastJournalLabel(null);
      }
    };

    refresh();
    return subscribeStorageUpdates(refresh);
  }, []);

  const todayIso = new Date().toISOString().split('T')[0];
  const activeDaysCount = weekDays.filter((d) => d.activities.length > 0).length;

  const checkInCards = [
    {
      id: 'guided',
      title: 'Guided Check-in',
      subtitle: 'Clinical mood & stress',
      icon: ClipboardCheck,
      surfaceClass: isDarkMode
        ? 'bg-gradient-to-br from-[#1677b3]/20 via-[#11222b] to-[#11222b] border-[#1677b3]/35 hover:border-[#3ea3df]/60'
        : 'bg-gradient-to-br from-[#e7f4fc] via-white to-white border-[#c8e3f4] hover:border-[#1677b3]/50',
      iconWrap: 'bg-gradient-to-br from-[#1677b3] to-[#116094] text-white shadow-sm shadow-[#1677b3]/25',
      tagColor: isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]',
      lastCompleted: lastCheckInLabel,
      onClick: onStartCheckIn,
    },
    {
      id: 'daylog',
      title: 'Day Logs',
      subtitle: 'Quick daily vitals',
      icon: Sun,
      surfaceClass: isDarkMode
        ? 'bg-gradient-to-br from-[#74a43b]/20 via-[#11222b] to-[#11222b] border-[#74a43b]/35 hover:border-[#8ec450]/60'
        : 'bg-gradient-to-br from-[#eef7e5] via-white to-white border-[#cde4b4] hover:border-[#74a43b]/55',
      iconWrap: 'bg-gradient-to-br from-[#74a43b] to-[#578323] text-white shadow-sm shadow-[#74a43b]/25',
      tagColor: isDarkMode ? 'text-[#8ec450]' : 'text-[#5a8427]',
      tag: 'Quick · Ongoing',
      lastCompleted: lastDayLogLabel,
      onClick: onOpenDailyCheckIn,
    },
    {
      id: 'journal',
      title: 'Journal',
      subtitle: 'Private reflection',
      icon: BookOpen,
      surfaceClass: isDarkMode
        ? 'bg-gradient-to-br from-[#0d9488]/20 via-[#11222b] to-[#11222b] border-[#0d9488]/35 hover:border-teal-400/60'
        : 'bg-gradient-to-br from-[#e5f7f5] via-white to-white border-[#bfeae4] hover:border-[#0d9488]/50',
      iconWrap: 'bg-gradient-to-br from-[#0d9488] to-[#0a766c] text-white shadow-sm shadow-[#0d9488]/25',
      tagColor: isDarkMode ? 'text-teal-300' : 'text-[#0d9488]',
      lastCompleted: lastJournalLabel,
      onClick: onOpenJournalEntries,
    },
    {
      id: 'games',
      title: 'Cognitive Games',
      subtitle: 'Focus & memory',
      icon: Gamepad2,
      surfaceClass: isDarkMode
        ? 'bg-gradient-to-br from-[#4f7cac]/25 via-[#11222b] to-[#11222b] border-[#4f7cac]/35 hover:border-sky-400/60'
        : 'bg-gradient-to-br from-[#ebf2fb] via-white to-white border-[#c9dbf0] hover:border-[#4f7cac]/55',
      iconWrap: 'bg-gradient-to-br from-[#4f7cac] to-[#365f8a] text-white shadow-sm shadow-[#4f7cac]/25',
      tagColor: isDarkMode ? 'text-sky-300' : 'text-[#365f8a]',
      tag: 'Interactive',
      onClick: onNavigateToGames,
    },
  ];

  return (
    <div
      className={`min-h-screen ${
        isDarkMode
          ? 'bg-gradient-to-b from-[#07141a] via-[#0b1b23] to-[#08151c]'
          : 'bg-gradient-to-b from-[#dff0fa] via-[#eef6fa] to-[#f4faf6]'
      } pb-28 overflow-y-auto`}
    >
      <div className="px-4 sm:px-5 pt-4 pb-8 max-w-4xl mx-auto space-y-5">
        {/* Top Brand Header */}
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 border backdrop-blur-md shadow-sm ${
            isDarkMode
              ? 'bg-[#11222b]/90 border-[#203d4c]'
              : 'bg-white/90 border-[#d0e3ee]'
          }`}
        >
          <BrandLogo isDarkMode={isDarkMode} size="md" priority showLabel showTagline />
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton isDarkMode={isDarkMode} variant="compact" />
          </div>
        </div>

        {showNotifBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-4 flex items-center gap-3 border shadow-sm ${
              isDarkMode
                ? 'bg-[#1677b3]/20 border-[#1677b3]/40'
                : 'bg-[#e6f3fb] border-[#1677b3]/30'
            }`}
          >
            <Bell className="w-5 h-5 text-[#1677b3] flex-shrink-0" />
            <p className={`text-sm flex-1 ${isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'}`}>
              Enable notifications to receive gentle wellness reminders
            </p>
            <button
              type="button"
              onClick={async () => {
                if (typeof window !== 'undefined' && 'Notification' in window) {
                  try {
                    const perm = await Notification.requestPermission();
                    if (perm === 'granted') {
                      const prefs = getPreferences();
                      savePreferences({
                        ...prefs,
                        reminders: true,
                        nextNotificationAt: computeNextNotificationAt({ ...prefs, reminders: true }),
                      });
                    }
                  } catch {
                    // ignore
                  }
                }
                writeStorage(STORAGE_KEYS.notifBannerDismissed, true);
                setShowNotifBanner(false);
              }}
              className="min-h-[36px] text-xs font-semibold text-white bg-[#1677b3] hover:bg-[#126396] px-3.5 py-1.5 rounded-xl flex-shrink-0 active:scale-95 transition-all"
            >
              Enable
            </button>
            <button
              type="button"
              aria-label="Dismiss notification prompt"
              onClick={() => {
                writeStorage(STORAGE_KEYS.notifBannerDismissed, true);
                setShowNotifBanner(false);
              }}
              className={`min-h-[36px] min-w-[36px] flex items-center justify-center ${
                isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Hero Greeting & Weekly Activity Card */}
        <motion.div
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="rounded-3xl overflow-hidden shadow-[0_12px_32px_-8px_rgba(22,119,179,0.22)] border border-[#1677b3]/20"
        >
          {/* Gradient Header Strip */}
          <div
            className={`px-5 pt-5 pb-5 ${
              isDarkMode
                ? 'bg-gradient-to-br from-[#145d8b] via-[#106d8e] to-[#0b7880]'
                : 'bg-gradient-to-br from-[#1677b3] via-[#1387bc] to-[#0e9aa7]'
            } text-white`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/25 flex items-center justify-center flex-shrink-0">
                  <HeartPulse className="w-6 h-6 text-white" strokeWidth={2.1} />
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-bold leading-tight truncate text-white">
                    {greeting}
                  </h1>
                  <p className="text-sm font-medium text-white/85">{dateLabel}</p>
                </div>
              </div>

              <div className="bg-white/15 backdrop-blur-sm border border-white/25 rounded-2xl px-3 py-1.5 flex items-center gap-1.5 shrink-0">
                <Flame className="w-4 h-4 text-[#b7ef72]" />
                <span className="text-xs font-semibold tabular-nums text-white">
                  {activeDaysCount}/7 days
                </span>
              </div>
            </div>
          </div>

          {/* Weekly Strip Panel */}
          <div
            className={`px-5 py-4 ${
              isDarkMode ? 'bg-[#11222b]' : 'bg-white'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <h3
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'
                }`}
              >
                This Week&apos;s Activity
              </h3>
              <span
                className={`text-[11px] font-medium ${
                  isDarkMode ? 'text-[#8ec450]' : 'text-[#5a8427]'
                }`}
              >
                Check-ins · Logs · Journal
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {weekDays.map((day) => {
                const isToday = day.fullDate === todayIso;
                return (
                  <div key={day.fullDate} className="flex flex-col items-center">
                    <span
                      className={`text-[11px] font-semibold mb-1.5 ${
                        isToday
                          ? isDarkMode
                            ? 'text-[#3ea3df]'
                            : 'text-[#1677b3]'
                          : isDarkMode
                          ? 'text-[#98b8c8]/80'
                          : 'text-[#4b6b7d]'
                      }`}
                    >
                      {day.day.charAt(0)}
                    </span>
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-bold tabular-nums relative transition-all ${
                        isToday
                          ? 'bg-gradient-to-br from-[#1677b3] to-[#0e9aa7] text-white shadow-md shadow-[#1677b3]/30 ring-2 ring-[#1677b3]/20'
                          : day.activities.length > 0
                          ? isDarkMode
                            ? 'bg-[#18303c] text-[#eaf4f8] border border-[#74a43b]/40'
                            : 'bg-[#eef7e5] text-[#0f2f42] border border-[#74a43b]/30'
                          : isDarkMode
                          ? 'bg-[#162a34] text-[#98b8c8]'
                          : 'bg-[#eef6fa] text-[#0f2f42]'
                      }`}
                    >
                      {day.date}
                      {day.activities.length > 0 && (
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                          {day.activities.slice(0, 3).map((act, idx) => (
                            <span
                              key={idx}
                              title={act}
                              className={`w-1.5 h-1.5 rounded-full ${
                                act === 'questionnaire'
                                  ? 'bg-[#1677b3]'
                                  : act === 'daylog'
                                  ? 'bg-[#74a43b]'
                                  : act === 'journal'
                                  ? 'bg-[#0d9488]'
                                  : 'bg-[#4f7cac]'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Wellness Progress & Streak */}
        <section className="space-y-2.5">
          <h2
            className={`text-base font-bold tracking-tight ${
              isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
            }`}
          >
            Your Wellness Progress
          </h2>
          <div
            className={`border rounded-3xl p-5 shadow-[0_6px_22px_-8px_rgba(22,119,179,0.12)] ${
              isDarkMode
                ? 'bg-[#11222b] border-[#203d4c]'
                : 'bg-white border-[#d0e3ee]'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0 space-y-2.5">
                <button
                  type="button"
                  onClick={onNavigateToTrends}
                  className="text-left group block w-full"
                >
                  <div className="flex items-center gap-2">
                    <h3
                      className={`text-base font-bold ${
                        isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
                      }`}
                    >
                      View Clinical Trends
                    </h3>
                    <span
                      className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
                        isDarkMode
                          ? 'bg-[#1677b3]/25 text-[#3ea3df]'
                          : 'bg-[#e6f3fb] text-[#1677b3]'
                      }`}
                    >
                      Insights
                      <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </div>
                  <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'}`}>
                    Track mood, stress, and cognitive focus over time
                  </p>
                </button>

                <div
                  className={`rounded-2xl px-3.5 py-2.5 border ${
                    isDarkMode
                      ? 'bg-[#162a34] border-[#203d4c]'
                      : 'bg-[#f1f8fc] border-[#d7e8f3]'
                  }`}
                >
                  <p
                    className={`text-xs leading-relaxed ${
                      isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'
                    }`}
                  >
                    Consistent check-ins reveal meaningful patterns in your emotional balance and
                    cognitive clarity.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onNavigateToTrends}
                className="flex flex-col items-center justify-center rounded-2xl px-4 py-3 bg-gradient-to-br from-[#74a43b] to-[#568621] text-white shadow-md shadow-[#74a43b]/25 shrink-0 active:scale-95 transition-transform"
              >
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-white/90" />
                  <span className="text-3xl font-bold tabular-nums leading-none">
                    {activeDaysCount}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-white/90 mt-1">days active</span>
                <span className="text-[11px] font-bold text-white">Streak</span>
              </button>
            </div>
          </div>
        </section>

        {/* Daily Wellness Tools */}
        <section className="space-y-3">
          <div>
            <h2
              className={`text-base font-bold tracking-tight ${
                isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
              }`}
            >
              Daily Wellness Tools
            </h2>
            <p className={`text-xs ${isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'}`}>
              Choose how you&apos;d like to check in with yourself today.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {checkInCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.button
                  key={card.id}
                  type="button"
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.05 * idx }}
                  onClick={card.onClick}
                  className={`w-full min-h-[128px] border ${card.surfaceClass} rounded-2xl p-4 text-left shadow-[0_6px_18px_-8px_rgba(22,119,179,0.14)] active:scale-[0.98] transition-all flex flex-col justify-between`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div
                      className={`w-10 h-10 ${card.iconWrap} rounded-xl flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2.1} />
                    </div>
                    {card.lastCompleted ? (
                      <span
                        className={`text-[11px] font-medium flex items-center gap-1 whitespace-nowrap ${
                          isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {card.lastCompleted}
                      </span>
                    ) : card.tag ? (
                      <span className={`text-[11px] font-semibold whitespace-nowrap ${card.tagColor}`}>
                        {card.tag}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3">
                    <h3
                      className={`text-sm font-bold leading-tight ${
                        isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
                      }`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`text-xs mt-0.5 ${
                        isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'
                      }`}
                    >
                      {card.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <p className={`text-center text-xs pt-1 ${isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'}`}>
            Not sure where to start? Try a{' '}
            <button
              type="button"
              onClick={onStartCheckIn}
              className={`font-semibold hover:underline ${
                isDarkMode ? 'text-[#3ea3df]' : 'text-[#1677b3]'
              }`}
            >
              Guided Check-in
            </button>
          </p>
        </section>

        {/* Bottom Support & Daily Quote Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setShowSupport(true)}
            className={`w-full min-h-[92px] ${
              isDarkMode
                ? 'bg-gradient-to-br from-[#1677b3]/25 via-[#11222b] to-[#11222b] border-[#1677b3]/40'
                : 'bg-gradient-to-br from-[#e4f2fb] via-[#f2f9fd] to-white border-[#c3dff2]'
            } rounded-3xl p-5 text-left shadow-sm active:scale-[0.98] transition-all border flex items-center gap-4`}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-[#1677b3] to-[#0e9aa7] rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm shadow-[#1677b3]/25">
              <HeartPulse className="w-6 h-6 text-white" strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <h3
                className={`text-base font-bold ${
                  isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
                } mb-0.5`}
              >
                Need Care &amp; Support?
              </h3>
              <p
                className={`text-xs ${
                  isDarkMode ? 'text-[#98b8c8]' : 'text-[#4b6b7d]'
                } leading-relaxed`}
              >
                Access clinical guidance &amp; 24/7 crisis helplines
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#1677b3] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <Phone className="w-4 h-4" />
            </div>
          </button>

          <div
            className={`${
              isDarkMode
                ? 'bg-gradient-to-br from-[#74a43b]/20 via-[#11222b] to-[#11222b] border-[#74a43b]/35'
                : 'bg-gradient-to-br from-[#eef7e5] via-[#f6fbf1] to-white border-[#cbe3b2]'
            } rounded-3xl p-5 shadow-sm relative border border-l-4 border-l-[#74a43b] flex flex-col justify-center`}
          >
            <div className="absolute top-4 right-4">
              <Sparkles className="w-5 h-5 text-[#74a43b]" strokeWidth={2} />
            </div>
            <p
              className={`text-sm leading-relaxed mb-2 pr-7 italic ${
                isDarkMode ? 'text-[#eaf4f8]' : 'text-[#0f2f42]'
              }`}
            >
              &ldquo;{quote.text}&rdquo;
            </p>
            <p
              className={`text-xs font-bold ${
                isDarkMode ? 'text-[#8ec450]' : 'text-[#557e23]'
              }`}
            >
              — {quote.author}
            </p>
          </div>
        </div>
      </div>

      {showSupport && (
        <SupportResourcesModal isDarkMode={isDarkMode} onClose={() => setShowSupport(false)} />
      )}
    </div>
  );
}
