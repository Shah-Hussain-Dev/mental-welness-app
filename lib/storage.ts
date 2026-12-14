import { BRAND_CONFIG, LEGACY_STORAGE_KEYS, STORAGE_KEYS } from '@/config/brand';
import type {
  CheckInHistoryItem,
  DayLogDataMap,
  ErrorLogEntry,
  GameMetricRecord,
  JournalEntry,
  ReminderPreferences,
} from '@/types/mindcheck';

export const APP_VERSION = BRAND_CONFIG.version;
export const STORAGE_UPDATED_EVENT = STORAGE_KEYS.storageEvent;

const DEFAULT_PREFERENCES: ReminderPreferences = {
  frequency: 'weekly',
  timePreference: 'morning',
  reminders: false,
  nextNotificationAt: null,
};

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function getNowMs(): number {
  return Date.now();
}

export function getPerfNowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export function emitStorageUpdated(key?: string): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent(STORAGE_UPDATED_EVENT, { detail: { key } }));
}

export function subscribeStorageUpdates(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  const handler = () => callback();
  window.addEventListener(STORAGE_UPDATED_EVENT, handler);
  return () => window.removeEventListener(STORAGE_UPDATED_EVENT, handler);
}

export function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    let raw = window.localStorage.getItem(key);
    if (raw === null && LEGACY_STORAGE_KEYS[key]) {
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEYS[key]);
      if (legacyRaw !== null) {
        window.localStorage.setItem(key, legacyRaw);
        raw = legacyRaw;
      }
    }
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    window.localStorage.setItem(key, serialized);
    emitStorageUpdated(key);
  } catch (err) {
    console.error(`Error writing storage key "${key}":`, err);
    logAppError('storage', `Failed to write ${key}: ${String(err)}`);
  }
}

export function removeStorage(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
    if (LEGACY_STORAGE_KEYS[key]) {
      window.localStorage.removeItem(LEGACY_STORAGE_KEYS[key]);
    }
    emitStorageUpdated(key);
  } catch (err) {
    console.error(`Error removing storage key "${key}":`, err);
  }
}

export function getOrCreateUserId(): string {
  if (!isBrowser()) return 'local-user';
  const existing = readStorage<string | null>(STORAGE_KEYS.userId, null);
  if (existing) return existing;
  const generated = `${BRAND_CONFIG.userIdPrefix}${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
  window.localStorage.setItem(STORAGE_KEYS.userId, generated);
  return generated;
}

export function getPreferences(): ReminderPreferences {
  const stored = readStorage<Partial<ReminderPreferences>>(STORAGE_KEYS.preferences, {});
  return {
    frequency: stored.frequency || DEFAULT_PREFERENCES.frequency,
    timePreference: stored.timePreference || DEFAULT_PREFERENCES.timePreference,
    reminders: Boolean(stored.reminders),
    nextNotificationAt: stored.nextNotificationAt || null,
  };
}

export function savePreferences(prefs: ReminderPreferences): void {
  writeStorage(STORAGE_KEYS.preferences, prefs);
}

export function computeNextNotificationAt(prefs: ReminderPreferences): string {
  const now = new Date();
  const next = new Date(now);
  const hourMap = { morning: 9, afternoon: 14, night: 20 };
  const targetHour = hourMap[prefs.timePreference] ?? 9;
  const daysToAdd = prefs.frequency === 'twice-weekly' ? 3 : prefs.frequency === 'monthly' ? 30 : 7;
  next.setDate(now.getDate() + daysToAdd);
  next.setHours(targetHour, 0, 0, 0);
  return next.toISOString();
}

export function getCheckInHistory(): CheckInHistoryItem[] {
  return readStorage<CheckInHistoryItem[]>(STORAGE_KEYS.history, []);
}

export function saveCheckInResult(entry: CheckInHistoryItem): void {
  const history = getCheckInHistory();
  const item: CheckInHistoryItem = {
    ...entry,
    id: entry.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  };
  history.unshift(item);
  writeStorage(STORAGE_KEYS.history, history);
}

export function getGameMetrics(): GameMetricRecord[] {
  return readStorage<GameMetricRecord[]>(STORAGE_KEYS.gameMetrics, []);
}

export function saveGameMetric(metric: GameMetricRecord): void {
  const existing = getGameMetrics();
  const today = new Date().toISOString().split('T')[0];
  const record: GameMetricRecord = {
    ...metric,
    id: metric.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: metric.timestamp || new Date().toISOString(),
  };
  existing.unshift(record);
  writeStorage(STORAGE_KEYS.gameMetrics, existing);
  if (isBrowser()) {
    window.localStorage.setItem(`${STORAGE_KEYS.gamesDatePrefix}${today}`, 'true');
  }
}

export function hasGameActivityOnDate(isoDate: string): boolean {
  if (!isBrowser()) return false;
  return Boolean(
    window.localStorage.getItem(`${STORAGE_KEYS.gamesDatePrefix}${isoDate}`) ||
      window.localStorage.getItem(`mindcheck_games_${isoDate}`)
  );
}

export function getJournalEntries(): JournalEntry[] {
  return readStorage<JournalEntry[]>(STORAGE_KEYS.journalEntries, []);
}

export function saveJournalEntry(entry: JournalEntry): void {
  const entries = getJournalEntries();
  if (!entries.some((e) => e.id === entry.id)) {
    entries.unshift(entry);
    writeStorage(STORAGE_KEYS.journalEntries, entries);
  }
  const counts = readStorage<Record<string, number>>(STORAGE_KEYS.hashtagCount, {});
  entry.hashtags.forEach((tag) => {
    counts[tag] = (counts[tag] || 0) + 1;
  });
  writeStorage(STORAGE_KEYS.hashtagCount, counts);
}

export function getDayLogData(): DayLogDataMap {
  return readStorage<DayLogDataMap>(STORAGE_KEYS.dayLogData, {});
}

export function saveDayLogSection(
  dateKey: string,
  sectionRecord: DayLogDataMap[string][number]
): void {
  const data = getDayLogData();
  if (!data[dateKey]) data[dateKey] = [];
  data[dateKey].push(sectionRecord);
  writeStorage(STORAGE_KEYS.dayLogData, data);
}

export function getErrorLogs(): ErrorLogEntry[] {
  return readStorage<ErrorLogEntry[]>(STORAGE_KEYS.errorLogs, []);
}

export function logAppError(type: ErrorLogEntry['type'], message: string, stack?: string): void {
  if (!isBrowser()) return;
  try {
    const logs = getErrorLogs();
    logs.unshift({
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      type,
      message: message.slice(0, 500),
      stack: stack?.slice(0, 500),
      appVersion: APP_VERSION,
    });
    if (logs.length > 50) logs.length = 50;
    window.localStorage.setItem(STORAGE_KEYS.errorLogs, JSON.stringify(logs));
  } catch {
    // ignore
  }
}

export function clearErrorLogs(): void {
  removeStorage(STORAGE_KEYS.errorLogs);
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  if (!isBrowser()) return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportUserData(format: 'json' | 'csv' | 'txt'): void {
  const dateStr = new Date().toISOString().split('T')[0];
  const history = getCheckInHistory();
  const games = getGameMetrics();
  const journal = getJournalEntries();
  const dayLogs = getDayLogData();

  if (format === 'json') {
    const payload = {
      brand: BRAND_CONFIG.name,
      exportedAt: new Date().toISOString(),
      appVersion: APP_VERSION,
      userId: getOrCreateUserId(),
      checkIns: history,
      cognitiveGames: games,
      journalEntries: journal,
      dayLogs,
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `${BRAND_CONFIG.exportPrefix}-export-${dateStr}.json`,
      'application/json'
    );
    return;
  }

  if (format === 'csv') {
    const rows: string[] = [
      'Category,Date,Type,PHQ9,GAD7,PSS,RSES,GameMetric,Notes',
    ];
    history.forEach((h) => {
      rows.push(
        `Check-in,"${h.date}",${h.checkInType},${h.phq9Score ?? ''},${h.gad7Score ?? ''},${h.pssScore ?? ''},${h.rsesScore ?? ''},,""`
      );
    });
    games.forEach((g) => {
      const metric =
        g.type === 'gonogo'
          ? `Inhibition ${g.inhibitionScore ?? 0}% (${g.averageReactionTime ?? 0}ms)`
          : g.type === 'attention'
          ? `Spatial Span ${g.longestSequence ?? 0} (${g.accuracy ?? 0}%)`
          : g.type === 'memory'
          ? `Digit Span ${g.longestSpan ?? 0} (${g.accuracy ?? 0}%)`
          : `Counting ${g.accuracy ?? 0}%`;
      rows.push(`Game,"${g.timestamp}",${g.type},,,,,"${metric}",""`);
    });
    journal.forEach((j) => {
      const clean = j.entry.replace(/"/g, '""').replace(/\n/g, ' ');
      rows.push(
        `Journal,"${j.date}",${j.checkin_type || 'individual'},,,,,,"${clean} [${j.emotions.join(', ')}]"`
      );
    });
    downloadFile(
      rows.join('\n'),
      `${BRAND_CONFIG.exportPrefix}-export-${dateStr}.csv`,
      'text/csv'
    );
    return;
  }

  const lines: string[] = [
    `${BRAND_CONFIG.name} Export (${dateStr})`,
    `App Version: v${APP_VERSION}`,
    '==========================================',
    '',
    `CHECK-INS (${history.length})`,
    ...history.map(
      (h) =>
        `- ${h.date} (${h.checkInType}): PHQ-9=${h.phq9Score ?? '-'} | GAD-7=${h.gad7Score ?? '-'} | PSS=${h.pssScore ?? '-'} | RSES=${h.rsesScore ?? '-'}`
    ),
    '',
    `COGNITIVE GAMES (${games.length})`,
    ...games.map(
      (g) =>
        `- ${new Date(g.timestamp).toLocaleDateString()} (${g.type}): Accuracy/Score=${g.inhibitionScore ?? g.accuracy ?? '-'}%, Avg RT=${g.averageReactionTime ?? '-'}ms`
    ),
    '',
    `JOURNAL ENTRIES (${journal.length})`,
    ...journal.map((j) => `- ${j.date} [${j.emotions.join(', ')}]: ${j.entry}`),
  ];
  downloadFile(
    lines.join('\n'),
    `${BRAND_CONFIG.exportPrefix}-export-${dateStr}.txt`,
    'text/plain'
  );
}

export function clearWellnessData(scope: 'records' | 'all'): void {
  const keysToClear = [
    STORAGE_KEYS.history,
    STORAGE_KEYS.gameMetrics,
    STORAGE_KEYS.journalEntries,
    STORAGE_KEYS.dayLogData,
    STORAGE_KEYS.dayLogHistory,
    STORAGE_KEYS.lastPhq9,
    STORAGE_KEYS.lastPss,
    STORAGE_KEYS.lastRses,
    STORAGE_KEYS.lastGad7,
    STORAGE_KEYS.lastAssessment,
    STORAGE_KEYS.hashtagCount,
    STORAGE_KEYS.usedJournalPrompts,
    STORAGE_KEYS.customEmotions,
    STORAGE_KEYS.supportFollowup,
  ];
  keysToClear.forEach((k) => removeStorage(k));

  if (isBrowser()) {
    Object.keys(window.localStorage).forEach((key) => {
      if (key.startsWith(STORAGE_KEYS.gamesDatePrefix) || key.startsWith('mindcheck_games_')) {
        window.localStorage.removeItem(key);
      }
    });
    if (scope === 'all') {
      removeStorage(STORAGE_KEYS.preferences);
      removeStorage(STORAGE_KEYS.onboarded);
      removeStorage(STORAGE_KEYS.syncPreferenceAsked);
      removeStorage(STORAGE_KEYS.cloudBackupEnabled);
      removeStorage(STORAGE_KEYS.cloudBackupPreference);
      removeStorage(STORAGE_KEYS.notifBannerDismissed);
    }
  }
  emitStorageUpdated('clear');
}
