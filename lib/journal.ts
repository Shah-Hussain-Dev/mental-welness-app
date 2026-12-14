import type { CustomEmotion } from '@/types/mindcheck';

export const JOURNAL_PROMPTS: string[] = [
  'How are you feeling today?',
  "What's something that brought you peace recently?",
  "What's one thing you're grateful for right now?",
  'How would you describe your energy level today?',
  "What's something you're looking forward to?",
  'How has your day been treating you?',
  "What's on your mind at this moment?",
  'What would make today feel complete for you?',
  'How are you taking care of yourself today?',
  'What emotions have you noticed today?',
  "What's something small that made you smile?",
  'How connected do you feel to others right now?',
  'What would you tell a friend if they felt this way?',
  "What's one thing that's going well for you?",
  'How does your body feel right now?',
  'What are you proud of yourself for lately?',
  "What's something you've learned about yourself recently?",
  'How can you be kind to yourself today?',
  "What's been on your heart lately?",
  'What do you need more of in your life right now?',
];

export function getNextJournalPrompt(): string {
  if (typeof window === 'undefined') return JOURNAL_PROMPTS[0];
  let used: number[] = [];
  try {
    used = JSON.parse(window.localStorage.getItem('mindcheck_used_journal_prompts') || '[]');
  } catch {
    used = [];
  }
  if (used.length >= JOURNAL_PROMPTS.length) {
    used = [];
    window.localStorage.setItem('mindcheck_used_journal_prompts', '[]');
  }
  const available = JOURNAL_PROMPTS.map((_, idx) => idx).filter((idx) => !used.includes(idx));
  const chosen = available[Math.floor(Math.random() * available.length)] ?? 0;
  used.push(chosen);
  window.localStorage.setItem('mindcheck_used_journal_prompts', JSON.stringify(used));
  return JOURNAL_PROMPTS[chosen];
}

export const DEFAULT_EMOTIONS: CustomEmotion[] = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '😢', label: 'Sad' },
  { emoji: '😰', label: 'Anxious' },
  { emoji: '😡', label: 'Angry' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '😴', label: 'Tired' },
  { emoji: '🤔', label: 'Thoughtful' },
  { emoji: '💪', label: 'Strong' },
  { emoji: '😔', label: 'Down' },
  { emoji: '✨', label: 'Hopeful' },
];

const EMOTION_EMOJI_MAP: Record<string, string> = {
  happy: '😊',
  joy: '😄',
  excited: '🤩',
  ecstatic: '🥳',
  cheerful: '😁',
  grateful: '🙏',
  blessed: '🙏',
  thankful: '🙏',
  appreciative: '🙏',
  loved: '❤️',
  loving: '🥰',
  affectionate: '🥰',
  adored: '😍',
  proud: '😌',
  confident: '😎',
  accomplished: '💪',
  strong: '💪',
  energized: '⚡',
  energetic: '⚡',
  pumped: '🔥',
  motivated: '🔥',
  hopeful: '✨',
  optimistic: '🌟',
  inspired: '✨',
  uplifted: '🌈',
  peaceful: '😌',
  calm: '😌',
  relaxed: '😊',
  serene: '🕊️',
  playful: '😜',
  silly: '🤪',
  goofy: '😝',
  fun: '🎉',
  sad: '😢',
  unhappy: '😞',
  down: '😔',
  depressed: '😭',
  anxious: '😰',
  worried: '😟',
  nervous: '😬',
  stressed: '😫',
  angry: '😡',
  mad: '😠',
  furious: '🤬',
  irritated: '😤',
  frustrated: '😤',
  annoyed: '😒',
  bothered: '😑',
  tired: '😴',
  exhausted: '😩',
  drained: '😓',
  weary: '😪',
  lonely: '😔',
  isolated: '😞',
  alone: '🥺',
  abandoned: '💔',
  scared: '😨',
  afraid: '😱',
  fearful: '😰',
  terrified: '😱',
  confused: '😕',
  uncertain: '🤔',
  lost: '😵',
  overwhelmed: '😵‍💫',
  hurt: '😞',
  pain: '😣',
  aching: '💔',
  broken: '💔',
  guilty: '😔',
  ashamed: '😳',
  regretful: '😞',
  remorseful: '😔',
  disappointed: '😞',
  'let down': '😔',
  discouraged: '😟',
  empty: '😶',
  numb: '😐',
  blank: '😶',
  hollow: '🫥',
  jealous: '😒',
  envious: '😠',
  bitter: '😤',
  thoughtful: '🤔',
  pensive: '🤔',
  contemplative: '💭',
  reflective: '🤔',
  surprised: '😮',
  shocked: '😲',
  amazed: '😯',
  astonished: '🤯',
  curious: '🤨',
  interested: '🧐',
  intrigued: '🤔',
  nostalgic: '🥺',
  wistful: '😌',
  sentimental: '🥺',
  bored: '😑',
  uninterested: '😐',
  indifferent: '😶',
  restless: '😬',
  uneasy: '😟',
  uncomfortable: '😣',
};

export function suggestEmotionEmoji(name: string): string {
  const normalized = name.toLowerCase().trim();
  if (EMOTION_EMOJI_MAP[normalized]) return EMOTION_EMOJI_MAP[normalized];
  for (const [key, emoji] of Object.entries(EMOTION_EMOJI_MAP)) {
    if (normalized.includes(key) || key.includes(normalized)) return emoji;
  }
  return '';
}

export function getCustomEmotions(): CustomEmotion[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(window.localStorage.getItem('mindcheck_custom_emotions') || '[]');
  } catch {
    return [];
  }
}

export function getEmotionEmoji(label: string): string {
  const custom = getCustomEmotions().find((e) => e.label === label);
  if (custom) return custom.emoji;
  return DEFAULT_EMOTIONS.find((e) => e.label === label)?.emoji || '🙂';
}
