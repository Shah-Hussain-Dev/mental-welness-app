import type { QuestionItem, QuestionnaireType } from '@/types/mindcheck';

export const PHQ9_QUESTIONS: QuestionItem[] = [
  {
    id: 'phq9-1',
    text: 'Little interest or pleasure in doing things',
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'phq9-2',
    text: 'Feeling down, depressed, or hopeless',
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'phq9-3',
    text: 'Trouble falling or staying asleep, or sleeping too much',
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'phq9-4',
    text: 'Feeling tired or having little energy',
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'phq9-5',
    text: 'Poor appetite or overeating',
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'phq9-6',
    text: "Feeling bad about yourself — or that you're a failure",
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'phq9-7',
    text: 'Trouble concentrating on things',
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'phq9-8',
    text: 'Moving or speaking slowly, or being fidgety or restless',
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'phq9-9',
    text: 'Thoughts that you would be better off dead, or thoughts of hurting yourself',
    category: 'PHQ-9',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
];

export const PHQ9_FUNCTIONAL_QUESTION: QuestionItem = {
  id: 'phq9-functional',
  text: 'If you checked any of these, how difficult have they made it to work, take care of things, or get along with others?',
  category: 'PHQ-9 Functional Impact',
  options: ['Not difficult', 'Somewhat difficult', 'Very difficult', 'Extremely difficult'],
};

export const PSS_QUESTIONS: QuestionItem[] = [
  {
    id: 'pss-1',
    text: 'Been upset because of something that happened unexpectedly',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-2',
    text: 'Felt unable to control important things in your life',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-3',
    text: 'Felt nervous and stressed',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-4',
    text: 'Felt confident about your ability to handle personal problems',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-5',
    text: 'Felt that things were going your way',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-6',
    text: 'Found that you could not cope with all the things you had to do',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-7',
    text: 'Been able to control irritations in your life',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-8',
    text: 'Felt that you were on top of things',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-9',
    text: 'Been angered by things outside of your control',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
  {
    id: 'pss-10',
    text: 'Felt difficulties were piling up so high you could not overcome them',
    category: 'Perceived Stress',
    timeframe: 'In the last month, how often have you',
    options: ['Never', 'Almost never', 'Sometimes', 'Fairly often', 'Very often'],
  },
];

export const RSES_QUESTIONS: QuestionItem[] = [
  {
    id: 'rses-1',
    text: 'I feel that I am a person of worth, at least on an equal plane with others',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: false,
  },
  {
    id: 'rses-2',
    text: 'I feel that I have a number of good qualities',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: false,
  },
  {
    id: 'rses-3',
    text: 'All in all, I am inclined to feel that I am a failure',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: true,
  },
  {
    id: 'rses-4',
    text: 'I am able to do things as well as most other people',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: false,
  },
  {
    id: 'rses-5',
    text: 'I feel I do not have much to be proud of',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: true,
  },
  {
    id: 'rses-6',
    text: 'I take a positive attitude toward myself',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: false,
  },
  {
    id: 'rses-7',
    text: 'On the whole, I am satisfied with myself',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: false,
  },
  {
    id: 'rses-8',
    text: 'I wish I could have more respect for myself',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: true,
  },
  {
    id: 'rses-9',
    text: 'I certainly feel useless at times',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: true,
  },
  {
    id: 'rses-10',
    text: 'At times I think I am no good at all',
    category: 'Self-Esteem',
    options: ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'],
    reverseScore: true,
  },
];

export const GAD7_QUESTIONS: QuestionItem[] = [
  {
    id: 'gad7-1',
    text: 'Feeling nervous, anxious, or on edge',
    category: 'GAD-7',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'gad7-2',
    text: 'Not being able to stop or control worrying',
    category: 'GAD-7',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'gad7-3',
    text: 'Worrying too much about different things',
    category: 'GAD-7',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'gad7-4',
    text: 'Trouble relaxing',
    category: 'GAD-7',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'gad7-5',
    text: "Being so restless that it's hard to sit still",
    category: 'GAD-7',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'gad7-6',
    text: 'Becoming easily annoyed or irritable',
    category: 'GAD-7',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
  {
    id: 'gad7-7',
    text: 'Feeling afraid as if something awful might happen',
    category: 'GAD-7',
    timeframe: 'Over the last 2 weeks',
    options: ['Not at all', 'Several days', 'More than half', 'Nearly every day'],
  },
];

const PSS_REVERSE_INDICES = new Set([3, 4, 6, 7]);
const RSES_REVERSE_INDICES = new Set([2, 4, 7, 8, 9]);

export function scorePHQ9(answers: number[]): number {
  return answers.reduce((sum, val) => sum + val, 0);
}

export function scorePSS(answers: number[]): number {
  return answers.reduce(
    (sum, val, idx) => sum + (PSS_REVERSE_INDICES.has(idx) ? 4 - val : val),
    0
  );
}

export function scoreRSES(answers: number[]): number {
  return answers.reduce(
    (sum, val, idx) => sum + (RSES_REVERSE_INDICES.has(idx) ? 3 - val : val),
    0
  );
}

export function scoreGAD7(answers: number[]): number {
  return answers.reduce((sum, val) => sum + val, 0);
}

export interface ScoreInterpretation {
  level: string;
  color: string;
  textColor: string;
  bgColor: string;
  message: string;
  encouragement: string;
}

export function interpretScore(type: QuestionnaireType, score: number): ScoreInterpretation {
  if (type === 'phq9') {
    if (score <= 4) {
      return {
        level: 'Lower range',
        color: 'from-green-400 to-emerald-500',
        textColor: 'text-green-700',
        bgColor: 'bg-green-50',
        message:
          "You're showing minimal symptoms. This is a good sign! Remember to keep checking in with yourself regularly.",
        encouragement: 'Keep nurturing your well-being! 🌱',
      };
    }
    if (score <= 9) {
      return {
        level: 'Lower-moderate range',
        color: 'from-yellow-400 to-amber-500',
        textColor: 'text-yellow-700',
        bgColor: 'bg-yellow-50',
        message:
          "You're experiencing mild symptoms. This is normal - everyone has ups and downs. Small steps can make a big difference.",
        encouragement: "You're taking positive steps forward! ✨",
      };
    }
    if (score <= 14) {
      return {
        level: 'Moderate range',
        color: 'from-orange-400 to-orange-500',
        textColor: 'text-orange-700',
        bgColor: 'bg-orange-50',
        message:
          "You're experiencing moderate symptoms. It's important to be gentle with yourself and consider reaching out for support.",
        encouragement: 'Your feelings are valid. Keep going! 💪',
      };
    }
    if (score <= 19) {
      return {
        level: 'Moderate-higher range',
        color: 'from-orange-500 to-red-400',
        textColor: 'text-orange-800',
        bgColor: 'bg-orange-100',
        message:
          "You're experiencing moderately severe symptoms. Consider talking to a mental health professional - you deserve support.",
        encouragement: 'Reaching out is a sign of strength! 🌟',
      };
    }
    return {
      level: 'Higher range',
      color: 'from-red-400 to-red-500',
      textColor: 'text-red-700',
      bgColor: 'bg-red-50',
      message:
        "You're experiencing severe symptoms. Please consider reaching out to a mental health professional or crisis support service soon.",
      encouragement: "You don't have to face this alone. Help is available! 💙",
    };
  }

  if (type === 'pss') {
    if (score <= 13) {
      return {
        level: 'Lower stress',
        color: 'from-green-400 to-emerald-500',
        textColor: 'text-green-700',
        bgColor: 'bg-green-50',
        message:
          "You're managing stress well! Your current stress levels are in a healthy range. Keep up the good practices.",
        encouragement: "You're handling things beautifully! 🌈",
      };
    }
    if (score <= 26) {
      return {
        level: 'Moderate stress',
        color: 'from-yellow-400 to-amber-500',
        textColor: 'text-yellow-700',
        bgColor: 'bg-yellow-50',
        message:
          "You're experiencing moderate stress. This is common, but it's a good reminder to prioritize self-care and stress management.",
        encouragement: 'Small breaks can make a big difference! 🌸',
      };
    }
    return {
      level: 'Higher stress',
      color: 'from-orange-400 to-red-400',
      textColor: 'text-orange-700',
      bgColor: 'bg-orange-50',
      message:
        "You're experiencing high stress levels. Consider incorporating stress-reduction techniques and reaching out for support if needed.",
      encouragement: "You're stronger than you know! 💫",
    };
  }

  if (type === 'rses') {
    if (score < 15) {
      return {
        level: 'Lower self-esteem',
        color: 'from-orange-400 to-amber-500',
        textColor: 'text-orange-700',
        bgColor: 'bg-orange-50',
        message:
          "Your self-esteem could use some support. Remember, your worth isn't defined by your thoughts - you're valuable just as you are.",
        encouragement: 'You are worthy of love and respect! 🌺',
      };
    }
    if (score <= 25) {
      return {
        level: 'Average self-esteem',
        color: 'from-green-400 to-emerald-500',
        textColor: 'text-green-700',
        bgColor: 'bg-green-50',
        message:
          'Your self-esteem is in a healthy range. Keep building on your strengths and being kind to yourself.',
        encouragement: "You're doing great! Keep believing in yourself! ⭐",
      };
    }
    return {
      level: 'Strong self-esteem',
      color: 'from-blue-400 to-cyan-500',
      textColor: 'text-blue-700',
      bgColor: 'bg-blue-50',
      message:
        'You have strong self-esteem! This is wonderful. Continue nurturing this positive relationship with yourself.',
      encouragement: 'Your confidence shines through! 🌟',
    };
  }

  if (score <= 4) {
    return {
      level: 'Minimal anxiety',
      color: 'from-green-400 to-emerald-500',
      textColor: 'text-green-700',
      bgColor: 'bg-green-50',
      message:
        "You're experiencing minimal anxiety. This is great! Keep using the coping strategies that work for you.",
      encouragement: "You're managing anxiety well! 🌿",
    };
  }
  if (score <= 9) {
    return {
      level: 'Mild anxiety',
      color: 'from-yellow-400 to-amber-500',
      textColor: 'text-yellow-700',
      bgColor: 'bg-yellow-50',
      message:
        "You're experiencing mild anxiety. This is manageable with self-care and mindfulness practices.",
      encouragement: "You've got this! Take it one step at a time! 🌸",
    };
  }
  if (score <= 14) {
    return {
      level: 'Moderate anxiety',
      color: 'from-orange-400 to-orange-500',
      textColor: 'text-orange-700',
      bgColor: 'bg-orange-50',
      message:
        "You're experiencing moderate anxiety. Consider talking to someone you trust or exploring relaxation techniques.",
      encouragement: 'Your courage in facing this is admirable! 💪',
    };
  }
  return {
    level: 'Severe anxiety',
    color: 'from-red-400 to-red-500',
    textColor: 'text-red-700',
    bgColor: 'bg-red-50',
    message:
      "You're experiencing severe anxiety. Please consider reaching out to a mental health professional for support.",
    encouragement: 'Help is available, and you deserve it! 💙',
  };
}

export const SCIENTIFIC_CITATIONS = {
  questionnaires: [
    {
      name: 'PHQ-9 (Patient Health Questionnaire-9)',
      description: 'A 9-item depression screening questionnaire',
      citation:
        'Kroenke, K., Spitzer, R. L., & Williams, J. B. (2001). The PHQ-9: Validity of a brief depression severity measure. Journal of General Internal Medicine, 16(9), 606-613.',
      doi: 'https://doi.org/10.1046/j.1525-1497.2001.016009606.x',
    },
    {
      name: 'GAD-7 (Generalized Anxiety Disorder-7)',
      description: 'A 7-item anxiety screening questionnaire',
      citation:
        'Spitzer, R. L., Kroenke, K., Williams, J. B., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: The GAD-7. Archives of Internal Medicine, 166(10), 1092-1097.',
      doi: 'https://doi.org/10.1001/archinte.166.10.1092',
    },
    {
      name: 'PSS-10 (Perceived Stress Scale)',
      description: 'A 10-item psychological instrument for measuring perceived stress',
      citation:
        'Cohen, S., Kamarck, T., & Mermelstein, R. (1983). A global measure of perceived stress. Journal of Health and Social Behavior, 24(4), 385-396.',
      doi: 'https://doi.org/10.2307/2136404',
    },
    {
      name: 'RSES (Rosenberg Self-Esteem Scale)',
      description: 'A 10-item scale measuring global self-esteem',
      citation:
        'Rosenberg, M. (1965). Society and the adolescent self-image. Princeton, NJ: Princeton University Press.',
      doi: null,
    },
  ],
  cognitiveGames: [
    {
      name: 'Go/No-Go Task',
      description: 'Measures response inhibition and impulse control',
      citation:
        'Donders, F. C. (1969). On the speed of mental processes. Acta Psychologica, 30, 412-431. Modern implementation based on: Bezdjian, S., Baker, L. A., Lozano, D. I., & Raine, A. (2009). British Journal of Developmental Psychology, 27(2), 365-383.',
      doi: 'https://doi.org/10.1348/026151008X314919',
    },
    {
      name: 'Spatial Span Task (Corsi Block-Tapping)',
      description: 'Measures visuospatial working memory and sustained attention',
      citation:
        'Corsi, P. M. (1972). Human memory and the medial temporal region of the brain. McGill University; Kessels, R. P., et al. (2000). Applied Neuropsychology, 7(4), 252-258.',
      doi: 'https://doi.org/10.1207/S15324826AN0704_8',
    },
    {
      name: 'Digit Span Task',
      description: 'Measures verbal working memory and attention span',
      citation:
        'Wechsler, D. (2008). Wechsler Adult Intelligence Scale–Fourth Edition (WAIS-IV). San Antonio, TX: Pearson.',
      doi: null,
    },
    {
      name: 'Serial Sevens Subtraction Task',
      description: 'Measures concentration, attention, and working memory calculation',
      citation:
        'Hayman, M. (1942). Two minute clinical test for measurement of intellectual impairment in psychiatric disorders. Archives of Neurology & Psychiatry, 47(3), 454-464.',
      doi: 'https://doi.org/10.1001/archneurpsyc.1942.02290030112010',
    },
  ],
};
