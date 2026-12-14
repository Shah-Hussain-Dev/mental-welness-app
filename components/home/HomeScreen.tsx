'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  Clock,
  Gamepad2,
  Heart,
  Phone,
  Sparkles,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';
import { SupportResourcesModal } from '@/components/shared/SupportResourcesModal';
import { getQuoteOfDay } from '@/lib/quotes';
import {
  computeNextNotificationAt,
  getDayLogData,
  getJournalEntries,
  getPreferences,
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
  const [greeting, setGreeting] = useState('Welcome back 👋');
  const [weekDays, setWeekDays] = useState<WeekDayActivity[]>([]);
  const [lastCheckInLabel, setLastCheckInLabel] = useState<string | null>(null);
  const [lastDayLogLabel, setLastDayLogLabel] = useState<string | null>(null);
  const [lastJournalLabel, setLastJournalLabel] = useState<string | null>(null);
  const [showSupport, setShowSupport] = useState(false);
  const [showNotifBanner, setShowNotifBanner] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    const prefs = getPreferences();
    const dismissed = readStorage<boolean>('mindcheck_notif_banner_dismissed', false);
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
        pool.push('Good morning 🌅', 'Rise & shine ☀️', 'Hello sunshine ☀️');
      } else if (hour >= 12 && hour < 17) {
        pool.push('Good afternoon 👋', 'Hello there 🌤️', 'Hey there 👋');
      } else if (hour >= 17 && hour < 21) {
        pool.push('Good evening 🌆', 'Evening! 🌇', 'Hello there 👋');
      } else {
        pool.push('Good evening 🌙', 'Hello there 🌙', 'Welcome back 👋');
      }
      if (dayOfWeek === 1) pool.push('Happy Monday 💪', 'Fresh start 🌱');
      if (dayOfWeek === 5) pool.push('Happy Friday 🎉', 'Almost weekend! 🎊');
      if (dayOfWeek === 0 || dayOfWeek === 6) pool.push('Happy weekend 🌸', 'Enjoy today ☀️');
      pool.push('Welcome back 👋', 'Time for yourself 🌿', 'Great to be here 💛');
      setGreeting(pool[Math.floor(Math.random() * pool.length)]);

      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());

      const lastPhq9 = readStorage<string | null>('mindcheck_last_phq9', null);
      const lastPss = readStorage<string | null>('mindcheck_last_pss', null);
      const lastRses = readStorage<string | null>('mindcheck_last_rses', null);
      const lastGad7 = readStorage<string | null>('mindcheck_last_gad7', null);
      const dayLogs = getDayLogData();
      const journals = getJournalEntries();

      const week: WeekDayActivity[] = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const isoDate = d.toISOString().split('T')[0];
        const activities: WeekDayActivity['activities'] = [];

        if ([lastPhq9, lastPss, lastRses, lastGad7].some((ts) => ts && ts.split('T')[0] === isoDate)) {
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
        if (typeof window !== 'undefined' && window.localStorage.getItem(`mindcheck_games_${isoDate}`)) {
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
      subtitle: 'Questionnaires',
      icon: ClipboardCheck,
      iconBg: isDarkMode ? 'bg-[#ffb757]/20' : 'bg-[#ffb757]/15',
      iconColor: 'text-[#ffb757]',
      lastCompleted: lastCheckInLabel,
      onClick: onStartCheckIn,
    },
    {
      id: 'daylog',
      title: 'Day Logs',
      subtitle: 'Quick daily check-ins',
      icon: Sun,
      iconBg: isDarkMode ? 'bg-[#9dc4e8]/20' : 'bg-[#9dc4e8]/15',
      iconColor: 'text-[#5b8db8]',
      tag: 'Quick · Ongoing',
      lastCompleted: lastDayLogLabel,
      onClick: onOpenDailyCheckIn,
    },
    {
      id: 'journal',
      title: 'Journal',
      subtitle: 'Open reflection',
      icon: BookOpen,
      iconBg: isDarkMode ? 'bg-[#ddc4af]/20' : 'bg-[#ddc4af]/25',
      iconColor: isDarkMode ? 'text-[#ddc4af]' : 'text-[#8d654c]',
      lastCompleted: lastJournalLabel,
      onClick: onOpenJournalEntries,
    },
    {
      id: 'games',
      title: 'Cognitive Games',
      subtitle: 'Focus & memory',
      icon: Gamepad2,
      iconBg: isDarkMode ? 'bg-[#c9ad96]/20' : 'bg-[#c9ad96]/25',
      iconColor: isDarkMode ? 'text-[#ddc4af]' : 'text-[#8d654c]',
      tag: 'Interactive',
      onClick: onNavigateToGames,
    },
  ];

  return (
    <div
      className={`min-h-screen ${
        isDarkMode ? 'bg-[#1a1410]' : 'bg-[#ece5de]'
      } pb-28 overflow-y-auto`}
    >
      <div className="px-5 pt-6 pb-8 max-w-4xl mx-auto space-y-5">
        {showNotifBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#ffb757]/15 border border-[#ffb757]/40 rounded-2xl p-4 flex items-center gap-3"
          >
            <Bell className="w-5 h-5 text-[#ffb757] flex-shrink-0" />
            <p
              className={`text-sm flex-1 ${
                isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
              }`}
            >
              Enable notifications to get your reminders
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
                writeStorage('mindcheck_notif_banner_dismissed', true);
                setShowNotifBanner(false);
              }}
              className="min-h-[36px] text-xs font-semibold text-[#ffb757] bg-[#ffb757]/20 px-3 py-1.5 rounded-xl flex-shrink-0 active:scale-95"
            >
              Enable
            </button>
            <button
              type="button"
              aria-label="Dismiss notification prompt"
              onClick={() => {
                writeStorage('mindcheck_notif_banner_dismissed', true);
                setShowNotifBanner(false);
              }}
              className={`min-h-[36px] min-w-[36px] flex items-center justify-center ${
                isDarkMode ? 'text-[#ece5de]/45' : 'text-[#8d654c]/45'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Top Greeting & Weekly Activity Banner */}
        <motion.div
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className={`rounded-3xl p-5 shadow-sm ${
            isDarkMode
              ? 'bg-gradient-to-br from-[#2a2218] to-[#231b13] border border-[#ffb757]/15'
              : 'bg-gradient-to-br from-[#f9f5f0] to-[#fffaf4] border border-[#ddc4af]/40'
          }`}
        >
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0 rounded-2xl bg-[#ffb757]/15">
                <Heart className="w-7 h-7 text-[#ffb757]" fill="#ffb757" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <h1
                  className={`text-xl sm:text-2xl font-bold leading-tight truncate ${
                    isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                  }`}
                >
                  {greeting}
                </h1>
                <p
                  className={`text-sm font-medium ${
                    isDarkMode ? 'text-[#ddc4af]/75' : 'text-[#8d654c]/70'
                  }`}
                >
                  {dateLabel}
                </p>
              </div>
            </div>
            <PWAInstallButton isDarkMode={isDarkMode} variant="compact" />
          </div>

          <div>
            <h3
              className={`text-xs font-semibold mb-2.5 ${
                isDarkMode ? 'text-[#ddc4af]/80' : 'text-[#8d654c]/80'
              }`}
            >
              This Week
            </h3>
            <div className="grid grid-cols-7 gap-2">
              {weekDays.map((day) => {
                const isToday = day.fullDate === todayIso;
                return (
                  <div key={day.fullDate} className="flex flex-col items-center">
                    <span
                      className={`text-[11px] font-medium mb-1 ${
                        isDarkMode ? 'text-[#ddc4af]/60' : 'text-[#8d654c]/60'
                      }`}
                    >
                      {day.day.charAt(0)}
                    </span>
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-xs font-semibold tabular-nums relative ${
                        isToday
                          ? 'bg-[#ffb757] text-white shadow-sm'
                          : isDarkMode
                          ? 'bg-[#1a1410]/70 text-[#ece5de]/80'
                          : 'bg-[#ece5de]/80 text-[#8d654c]'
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
                                  ? 'bg-[#ffb757]'
                                  : act === 'daylog'
                                  ? 'bg-[#5b8db8]'
                                  : act === 'journal'
                                  ? 'bg-[#c4856f]'
                                  : 'bg-[#8fbc8f]'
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

        {/* Your Progress & Streak */}
        <section className="space-y-2.5">
          <h2
            className={`text-base font-semibold ${
              isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
            }`}
          >
            Your Progress
          </h2>
          <div
            className={`${
              isDarkMode ? 'bg-[#2a2218]' : 'bg-white/75'
            } rounded-3xl p-5 shadow-sm`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <button
                  type="button"
                  onClick={onNavigateToTrends}
                  className="text-left w-full group min-h-[44px]"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <h3
                      className={`text-base font-semibold ${
                        isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                      }`}
                    >
                      View Trends
                    </h3>
                    <TrendingUp
                      className="w-4 h-4 text-[#ffb757] group-hover:translate-x-0.5 transition-transform"
                      strokeWidth={2}
                    />
                  </div>
                  <p
                    className={`text-xs ${
                      isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
                    } mb-3`}
                  >
                    See patterns in your wellbeing
                  </p>
                </button>
                <div className="bg-[#ffb757]/10 rounded-xl px-3.5 py-2.5">
                  <p
                    className={`text-xs ${
                      isDarkMode ? 'text-[#ece5de]/75' : 'text-[#8d654c]/75'
                    } leading-relaxed`}
                  >
                    The more you log, the clearer your mood, focus, and habit patterns become.
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center px-3">
                <div className="text-4xl font-bold text-[#ffb757] tabular-nums">
                  {activeDaysCount}
                </div>
                <p
                  className={`text-xs ${
                    isDarkMode ? 'text-[#ece5de]/55' : 'text-[#8d654c]/55'
                  }`}
                >
                  days
                </p>
                <p
                  className={`text-xs font-medium mt-0.5 ${
                    isDarkMode ? 'text-[#ece5de]/75' : 'text-[#8d654c]/75'
                  }`}
                >
                  Streak 🔥
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Your Check-ins */}
        <section className="space-y-3">
          <div>
            <h2
              className={`text-base font-semibold ${
                isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
              }`}
            >
              Your Check-ins
            </h2>
            <p
              className={`text-xs ${
                isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'
              }`}
            >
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
                  className={`w-full min-h-[124px] ${
                    isDarkMode ? 'bg-[#2a2218] hover:bg-[#33291d]' : 'bg-white/80 hover:bg-white'
                  } rounded-2xl p-4 text-left shadow-sm active:scale-[0.98] transition-all flex flex-col justify-between`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div
                      className={`w-9 h-9 ${card.iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className={`w-4 h-4 ${card.iconColor}`} strokeWidth={2} />
                    </div>
                    {card.lastCompleted ? (
                      <span
                        className={`text-[11px] flex items-center gap-1 whitespace-nowrap ${
                          isDarkMode ? 'text-[#ece5de]/55' : 'text-[#8d654c]/55'
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {card.lastCompleted}
                      </span>
                    ) : card.tag ? (
                      <span className="text-[11px] font-medium text-[#ffb757] whitespace-nowrap">
                        {card.tag}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3">
                    <h3
                      className={`text-sm font-semibold leading-tight ${
                        isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                      }`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`text-xs mt-0.5 ${
                        isDarkMode ? 'text-[#ece5de]/55' : 'text-[#8d654c]/55'
                      }`}
                    >
                      {card.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <p
            className={`text-center text-xs pt-1 ${
              isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/65'
            }`}
          >
            Confused? Start with a{' '}
            <button
              type="button"
              onClick={onStartCheckIn}
              className="font-semibold text-[#ffb757] hover:underline"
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
            className={`w-full min-h-[88px] ${
              isDarkMode
                ? 'bg-gradient-to-br from-[#8d654c]/30 to-[#8d654c]/15 border-[#8d654c]/25'
                : 'bg-gradient-to-br from-[#ddc4af]/50 to-[#ddc4af]/30 border-[#ddc4af]/40'
            } rounded-3xl p-5 text-left shadow-sm active:scale-[0.98] transition-all border flex items-center gap-4`}
          >
            <div className="w-12 h-12 bg-[#ffb757]/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Heart className="w-6 h-6 text-[#ffb757]" strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <h3
                className={`text-base font-bold ${
                  isDarkMode ? 'text-[#ece5de]' : 'text-[#8d654c]'
                } mb-0.5`}
              >
                Need Support?
              </h3>
              <p
                className={`text-xs ${
                  isDarkMode ? 'text-[#ece5de]/70' : 'text-[#8d654c]/70'
                } leading-relaxed`}
              >
                Access counseling &amp; crisis resources
              </p>
            </div>
            <div className="w-9 h-9 bg-[#8d654c]/10 rounded-full flex items-center justify-center flex-shrink-0">
              <Phone
                className={`w-4 h-4 ${isDarkMode ? 'text-[#ece5de]/60' : 'text-[#8d654c]/60'}`}
              />
            </div>
          </button>

          <div
            className={`${
              isDarkMode
                ? 'bg-gradient-to-br from-[#9dc4e8]/20 to-[#9dc4e8]/10 border-[#9dc4e8]/20'
                : 'bg-gradient-to-br from-[#c5dff8]/70 to-[#d4e7f5]/55 border-[#b8d8f0]/35'
            } rounded-3xl p-5 shadow-sm relative border flex flex-col justify-center`}
          >
            <div className="absolute top-4 right-4">
              <Sparkles className="w-5 h-5 text-[#5b8db8]/60" strokeWidth={2} />
            </div>
            <p
              className={`text-sm leading-relaxed mb-2 pr-7 italic ${
                isDarkMode ? 'text-[#ece5de]/90' : 'text-[#3c4b5c]'
              }`}
            >
              &ldquo;{quote.text}&rdquo;
            </p>
            <p
              className={`text-xs font-medium ${
                isDarkMode ? 'text-[#9dc4e8]' : 'text-[#5b8db8]'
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
