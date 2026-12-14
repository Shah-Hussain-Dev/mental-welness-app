export interface DailyQuote {
  text: string;
  author: string;
}

export const DAILY_QUOTES: DailyQuote[] = [
  { text: 'The obstacle is the path.', author: 'Shunryu Suzuki' },
  { text: 'Let go or be dragged.', author: 'D.T. Suzuki' },
  { text: 'When walking, walk. When eating, eat.', author: 'Thích Nhất Hạnh' },
  {
    text: 'The present moment is the only moment available to us.',
    author: 'Thích Nhất Hạnh',
  },
  {
    text: 'Be master of mind rather than mastered by mind.',
    author: 'Shunryu Suzuki',
  },
  {
    text: 'Sitting quietly, doing nothing, spring comes, and the grass grows by itself.',
    author: 'Matsuo Bashō',
  },
  {
    text: 'Before enlightenment, chop wood, carry water. After enlightenment, chop wood, carry water.',
    author: 'Wu Li',
  },
  {
    text: 'Nature does not hurry, yet everything is accomplished.',
    author: 'Lao Tzu',
  },
  {
    text: 'A journey of a thousand miles begins with a single step.',
    author: 'Lao Tzu',
  },
  {
    text: 'When I let go of what I am, I become what I might be.',
    author: 'Lao Tzu',
  },
  {
    text: 'Do you have the patience to wait till your mud settles and the water is clear?',
    author: 'Lao Tzu',
  },
  {
    text: 'The wise man is one who knows what he does not know.',
    author: 'Lao Tzu',
  },
  {
    text: 'Care about what other people think and you will always be their prisoner.',
    author: 'Lao Tzu',
  },
  {
    text: 'To the mind that is still, the whole universe surrenders.',
    author: 'Lao Tzu',
  },
  {
    text: 'You have power over your mind - not outside events. Realize this, and you will find strength.',
    author: 'Marcus Aurelius',
  },
  {
    text: 'The happiness of your life depends upon the quality of your thoughts.',
    author: 'Marcus Aurelius',
  },
  {
    text: 'Very little is needed to make a happy life.',
    author: 'Marcus Aurelius',
  },
  {
    text: 'If you are distressed by anything external, the pain is not due to the thing itself, but to your estimate of it.',
    author: 'Marcus Aurelius',
  },
  {
    text: 'We suffer more often in imagination than in reality.',
    author: 'Seneca',
  },
  {
    text: 'He who fears death will never do anything worth of a living man.',
    author: 'Seneca',
  },
  {
    text: "It's not what happens to you, but how you react to it that matters.",
    author: 'Epictetus',
  },
  {
    text: 'First say to yourself what you would be; and then do what you have to do.',
    author: 'Epictetus',
  },
  {
    text: "Don't explain your philosophy. Embody it.",
    author: 'Epictetus',
  },
  {
    text: 'Wealth consists not in having great possessions, but in having few wants.',
    author: 'Epictetus',
  },
];

export function getQuoteOfDay(date: Date = new Date()): DailyQuote {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}
