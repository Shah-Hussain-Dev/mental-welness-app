export type QuestionnaireType = 'phq9' | 'pss' | 'rses' | 'gad7';
export type CheckInMode = 'full' | QuestionnaireType;
export type GameType = 'gonogo' | 'attention' | 'memory' | 'counting';
export type AppTab = 'home' | 'checkin' | 'trends' | 'profile';
export type ReminderFrequency = 'weekly' | 'twice-weekly' | 'monthly';
export type TimePreference = 'morning' | 'afternoon' | 'night';

export interface QuestionItem {
  id: string;
  text: string;
  category: string;
  timeframe?: string;
  options: string[];
  reverseScore?: boolean;
}

export interface CheckInHistoryItem {
  id?: string;
  timestamp: number;
  date: string;
  checkInType: CheckInMode;
  phq9Score?: number | null;
  pssScore?: number | null;
  rsesScore?: number | null;
  gad7Score?: number | null;
  phq9Answers?: number[] | null;
  pssAnswers?: number[] | null;
  rsesAnswers?: number[] | null;
  gad7Answers?: number[] | null;
  functionalImpairment?: number | null;
  type?: string;
  score?: number;
}

export interface GoNoGoMetrics {
  totalTrials: number;
  hits: number;
  misses: number;
  falseAlarms: number;
  correctRejections: number;
  averageReactionTime: number;
  inhibitionScore: number;
}

export interface AttentionMetrics {
  totalTrials: number;
  correctSequences: number;
  longestSequence: number;
  averageSpan: number;
  accuracy: number;
  averageReactionTime: number;
}

export interface MemoryMetrics {
  totalTrials: number;
  correctRecalls: number;
  incorrectRecalls: number;
  longestSpan: number;
  maxSequenceLength: number;
  accuracy: number;
  averageReactionTime: number;
}

export interface CountingMetrics {
  totalSteps: number;
  correctSteps: number;
  incorrectSteps: number;
  averageReactionTime: number;
  accuracy: number;
  totalTime: number;
}

export type GameMetricRecord = {
  id?: string;
  type: GameType;
  timestamp: string;
} & Partial<GoNoGoMetrics> &
  Partial<AttentionMetrics> &
  Partial<MemoryMetrics> &
  Partial<CountingMetrics>;

export interface JournalMedia {
  type: 'photo' | 'video';
  url: string;
}

export interface JournalEntry {
  id: string;
  entry: string;
  emotions: string[];
  hashtags: string[];
  moodIntensities?: Record<string, number>;
  media?: JournalMedia | null;
  prompt?: string | null;
  checkin_type?: 'guided' | 'individual';
  timestamp: number;
  date: string;
  userId?: string;
}

export interface CustomEmotion {
  emoji: string;
  label: string;
}

export interface DayLogAnswerItem {
  question_text: string;
  response: unknown;
}

export interface DayLogSectionRecord {
  section: 'morning' | 'afternoon' | 'evening' | 'night';
  answers: unknown[];
  questions?: DayLogAnswerItem[];
  timestamp: string;
}

export type DayLogDataMap = Record<string, DayLogSectionRecord[]>;

export interface ReminderPreferences {
  frequency: ReminderFrequency;
  timePreference: TimePreference;
  reminders: boolean;
  nextNotificationAt?: string | null;
}

export interface ErrorLogEntry {
  id: string;
  timestamp: string;
  type: 'js' | 'react' | 'storage';
  message: string;
  stack?: string;
  appVersion: string;
}
