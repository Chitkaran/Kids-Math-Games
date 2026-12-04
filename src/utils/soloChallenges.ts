import { generateMathQuestion, type DifficultyLevel, type MathOperator } from './mathQuestions';

export interface SoloLevelInfo {
  level: number;
  tier: 1 | 2 | 3 | 4;
  title: string;
  difficulty: DifficultyLevel;
  badgeClass: string;
  prevThreshold: number;
  nextThreshold: number;
  progressPct: number;
}

export interface SoloMilestone {
  points: number;
  label: string;
  icon: 'star' | 'bronze' | 'silver' | 'gold';
}

export const SOLO_MILESTONES: SoloMilestone[] = [
  { points: 5, label: 'Star', icon: 'star' },
  { points: 12, label: 'Bronze', icon: 'bronze' },
  { points: 22, label: 'Silver', icon: 'silver' },
  { points: 35, label: 'Gold', icon: 'gold' },
];

export interface SoloTaskDefinition {
  id: string;
  title: string;
  description: string;
  kind: 'solve' | 'streak' | 'challenge' | 'points';
  target: number;
  bonusPoints: number;
}

export const SOLO_TASK_SEQUENCE: SoloTaskDefinition[] = [
  {
    id: 'warmup_4',
    title: 'Warm-Up Explorer',
    description: 'Solve 4 questions to Level Up!',
    kind: 'solve',
    target: 4,
    bonusPoints: 2,
  },
  {
    id: 'streak_3',
    title: 'Hot Streak',
    description: 'Get 3 right in a row',
    kind: 'streak',
    target: 3,
    bonusPoints: 2,
  },
  {
    id: 'challenge_1',
    title: 'Challenge Crusher',
    description: 'Beat your next Bonus Challenge',
    kind: 'challenge',
    target: 1,
    bonusPoints: 2,
  },
  {
    id: 'solve_5',
    title: 'Level Climber',
    description: 'Solve 5 more questions',
    kind: 'solve',
    target: 5,
    bonusPoints: 3,
  },
  {
    id: 'streak_5',
    title: 'Super Streak',
    description: 'Build a 5-in-a-row streak',
    kind: 'streak',
    target: 5,
    bonusPoints: 3,
  },
  {
    id: 'challenge_2',
    title: 'Boss Hunter',
    description: 'Beat 2 Bonus Challenges',
    kind: 'challenge',
    target: 2,
    bonusPoints: 4,
  },
  {
    id: 'points_15',
    title: 'Master Collector',
    description: 'Earn 15 more points',
    kind: 'points',
    target: 15,
    bonusPoints: 4,
  },
];

export function getSoloLevelInfo(correctCount: number): SoloLevelInfo {
  const thresholds = [0, 4, 9, 15, 22, 30, 39, 49, 60];
  let level = 1;
  for (let i = 1; i < thresholds.length; i += 1) {
    if (correctCount >= thresholds[i]) {
      level = i + 1;
    } else {
      break;
    }
  }
  if (correctCount >= 60) {
    level = 9 + Math.floor((correctCount - 60) / 12);
  }

  const prevThreshold =
    level <= thresholds.length
      ? thresholds[level - 1]
      : 60 + (level - 9) * 12;
  const nextThreshold =
    level < thresholds.length
      ? thresholds[level]
      : level === thresholds.length
      ? 60
      : prevThreshold + 12;

  const span = Math.max(1, nextThreshold - prevThreshold);
  const progressPct = Math.min(
    100,
    Math.round(((correctCount - prevThreshold) / span) * 100)
  );

  const tier: 1 | 2 | 3 | 4 =
    level === 1 ? 1 : level === 2 ? 2 : level === 3 ? 3 : 4;

  const title =
    level === 1
      ? 'Rookie'
      : level === 2
      ? 'Explorer'
      : level === 3
      ? 'Challenger'
      : level === 4
      ? 'Champion'
      : 'Math Master';

  const difficulty: DifficultyLevel =
    level === 1 ? 'starter' : level <= 3 ? 'explorer' : 'champion';

  const badgeClass =
    level === 1
      ? 'bg-sky-100 text-sky-800 border-sky-300'
      : level === 2
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
      : level === 3
      ? 'bg-amber-100 text-amber-900 border-amber-300'
      : level === 4
      ? 'bg-violet-100 text-violet-800 border-violet-300'
      : 'bg-rose-100 text-rose-800 border-rose-300';

  return {
    level,
    tier,
    title,
    difficulty,
    badgeClass,
    prevThreshold,
    nextThreshold,
    progressPct,
  };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeNumericOptions(answer: number, offsets: number[], minVal = 0): number[] {
  const set = new Set<number>([answer]);
  let guard = 0;
  while (set.size < 4 && guard < 60) {
    guard += 1;
    const candidate = answer + offsets[randomInt(0, offsets.length - 1)];
    if (candidate >= minVal && candidate !== answer) {
      set.add(candidate);
    }
  }
  let fallback = Math.max(minVal, answer - 3);
  while (set.size < 4) {
    if (fallback >= minVal) set.add(fallback);
    fallback += 1;
  }
  return shuffle(Array.from(set));
}

function makeId(prefix = 'q'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ==========================================
// Level-aware Solo Game Question Generators
// ==========================================

export interface MissingNumberItem {
  id: string;
  equationDisplay: string;
  missing: number;
  options: number[];
}

export function createMissingNumberQuestion(level: number): MissingNumberItem {
  const tier = Math.min(4, Math.max(1, level));
  if (tier >= 3 && Math.random() < 0.45) {
    // Multiplication or division missing factor
    const maxF = tier === 3 ? 9 : 12;
    const a = randomInt(2, maxF);
    const b = randomInt(2, maxF);
    const prod = a * b;
    if (tier === 4 && Math.random() < 0.4) {
      const missingFirst = Math.random() < 0.5;
      const equationDisplay = missingFirst
        ? `[ ? ] ÷ ${b} = ${a}`
        : `${prod} ÷ [ ? ] = ${a}`;
      const missing = missingFirst ? prod : b;
      return {
        id: makeId('mn'),
        equationDisplay,
        missing,
        options: makeNumericOptions(missing, [-b, b, -2, -1, 1, 2, 3, -3], 1),
      };
    }
    const missingFirst = Math.random() < 0.5;
    const equationDisplay = missingFirst
      ? `[ ? ] × ${b} = ${prod}`
      : `${a} × [ ? ] = ${prod}`;
    const missing = missingFirst ? a : b;
    return {
      id: makeId('mn'),
      equationDisplay,
      missing,
      options: makeNumericOptions(missing, [-3, -2, -1, 1, 2, 3, 4], 1),
    };
  }

  const diff: DifficultyLevel = tier === 1 ? 'starter' : tier === 2 ? 'explorer' : 'champion';
  const q = generateMathQuestion(diff, ['+', '-']);
  const missingFirst = tier >= 2 && Math.random() < 0.45;
  const equationDisplay = missingFirst
    ? `[ ? ] ${q.operator} ${q.b} = ${q.answer}`
    : `${q.a} ${q.operator} [ ? ] = ${q.answer}`;
  const missing = missingFirst ? q.a : q.b;
  return {
    id: q.id,
    equationDisplay,
    missing,
    options: makeNumericOptions(missing, [-4, -3, -2, -1, 1, 2, 3, 4, 5], 0),
  };
}

export interface TrueFalseItem {
  id: string;
  expression: string;
  isCorrect: boolean;
}

export function createTrueFalseItem(level: number): TrueFalseItem {
  const tier = Math.min(4, Math.max(1, level));
  if (tier >= 4 && Math.random() < 0.45) {
    // Two-step expression: a × b ± c = shown
    const a = randomInt(2, 8);
    const b = randomInt(2, 8);
    const c = randomInt(1, 9);
    const add = Math.random() < 0.5;
    const real = add ? a * b + c : Math.max(1, a * b - c);
    const isCorrect = Math.random() < 0.5;
    const wrongOffset = [-4, -2, -1, 1, 2, 4][randomInt(0, 5)];
    const shown = isCorrect ? real : Math.max(1, real + wrongOffset);
    return {
      id: makeId('tf'),
      expression: `${a} × ${b} ${add ? '+' : '-'} ${c} = ${shown}`,
      isCorrect,
    };
  }

  const ops: MathOperator[] =
    tier === 1 ? ['+', '-'] : tier === 2 ? ['+', '-', '×'] : ['+', '-', '×', '÷'];
  const diff: DifficultyLevel = tier === 1 ? 'starter' : tier === 2 ? 'explorer' : 'champion';
  const q = generateMathQuestion(diff, ops);
  const isCorrect = Math.random() < 0.5;
  const shownResult = isCorrect
    ? q.answer
    : q.options.find((o) => o !== q.answer) ?? q.answer + 2;
  return {
    id: q.id,
    expression: `${q.a} ${q.operator} ${q.b} = ${shownResult}`,
    isCorrect,
  };
}

export interface CompareItem {
  id: string;
  leftLabel: string;
  rightLabel: string;
  answer: '<' | '=' | '>';
}

export function createCompareQuestion(level: number): CompareItem {
  const tier = Math.min(4, Math.max(1, level));
  if (tier === 3) {
    // Expression vs number
    const a = randomInt(3, 15);
    const b = randomInt(2, 15);
    const isPlus = Math.random() < 0.65;
    const leftVal = isPlus ? a + b : a + 10 - b;
    const leftLabel = isPlus ? `${a} + ${b}` : `${a + 10} - ${b}`;
    const makeEqual = Math.random() < 0.25;
    const rightVal = makeEqual ? leftVal : Math.max(1, leftVal + [-3, -2, -1, 1, 2, 3][randomInt(0, 5)]);
    const answer = leftVal < rightVal ? '<' : leftVal > rightVal ? '>' : '=';
    return { id: makeId('cmp'), leftLabel, rightLabel: String(rightVal), answer };
  }

  if (tier >= 4) {
    // Expression vs expression
    const a = randomInt(2, 9);
    const b = randomInt(2, 9);
    const leftVal = a * b;
    const leftLabel = `${a} × ${b}`;
    const c = randomInt(10, 45);
    const diff = [-4, -2, 0, 0, 2, 4][randomInt(0, 5)];
    const targetRight = Math.max(4, leftVal + diff);
    const addSide = targetRight >= c;
    const d = addSide ? targetRight - c : c - targetRight;
    const rightLabel = addSide ? `${c} + ${d}` : `${c} - ${d}`;
    const answer = leftVal < targetRight ? '<' : leftVal > targetRight ? '>' : '=';
    return { id: makeId('cmp'), leftLabel, rightLabel, answer };
  }

  const max = tier === 1 ? 25 : 99;
  const min = tier === 1 ? 1 : 10;
  const left = randomInt(min, max);
  const makeEqual = Math.random() < 0.2;
  let right = makeEqual ? left : randomInt(min, max);
  if (!makeEqual && right === left) right = left + 2;
  const answer = left < right ? '<' : left > right ? '>' : '=';
  return {
    id: makeId('cmp'),
    leftLabel: String(left),
    rightLabel: String(right),
    answer,
  };
}

export interface NumberOrderItem {
  id: string;
  numbers: number[];
  targetOrder: number[];
  direction: 'asc' | 'desc';
}

export function createNumberOrderQuestion(level: number): NumberOrderItem {
  const tier = Math.min(4, Math.max(1, level));
  const direction: 'asc' | 'desc' = tier >= 3 && Math.random() < 0.4 ? 'desc' : 'asc';
  const set = new Set<number>();

  if (tier === 1) {
    while (set.size < 4) set.add(randomInt(1, 25));
  } else if (tier === 2) {
    while (set.size < 4) set.add(randomInt(10, 99));
  } else if (tier === 3) {
    const base = randomInt(20, 75);
    while (set.size < 4) set.add(base + randomInt(0, 18));
  } else {
    while (set.size < 4) set.add(randomInt(100, 499));
  }

  const targetOrder = Array.from(set).sort((a, b) =>
    direction === 'asc' ? a - b : b - a
  );
  const numbers = shuffle(targetOrder);
  return {
    id: makeId('ord'),
    numbers,
    targetOrder,
    direction,
  };
}

export interface CountStarsItem {
  id: string;
  stars: ('gold' | 'blue')[];
  targetColor: 'all' | 'gold';
  answer: number;
  options: number[];
}

export function createCountStarsQuestion(level: number): CountStarsItem {
  const tier = Math.min(4, Math.max(1, level));
  if (tier >= 3) {
    const goldCount = tier === 3 ? randomInt(6, 12) : randomInt(9, 15);
    const blueCount = tier === 3 ? randomInt(3, 6) : randomInt(5, 9);
    const stars = shuffle([
      ...Array<'gold'>(goldCount).fill('gold'),
      ...Array<'blue'>(blueCount).fill('blue'),
    ]);
    return {
      id: makeId('str'),
      stars,
      targetColor: 'gold',
      answer: goldCount,
      options: makeNumericOptions(goldCount, [-3, -2, -1, 1, 2, 3, blueCount - goldCount], 1),
    };
  }

  const count = tier === 1 ? randomInt(3, 10) : randomInt(9, 16);
  return {
    id: makeId('str'),
    stars: Array<'gold'>(count).fill('gold'),
    targetColor: 'all',
    answer: count,
    options: makeNumericOptions(count, [-3, -2, -1, 1, 2, 3], 1),
  };
}

export interface MakeTargetItem {
  id: string;
  target: number;
  given: number;
  answer: number;
  options: number[];
}

export function createMakeTenQuestion(level: number): MakeTargetItem {
  const tier = Math.min(4, Math.max(1, level));
  const target = tier === 1 ? 10 : tier === 2 ? 20 : tier === 3 ? 50 : 100;
  const given =
    tier === 1
      ? randomInt(1, 9)
      : tier === 2
      ? randomInt(2, 18)
      : tier === 3
      ? randomInt(6, 44)
      : randomInt(12, 88);
  const answer = target - given;
  const offsets = tier <= 2 ? [-3, -2, -1, 1, 2, 3] : [-10, -5, -2, -1, 1, 2, 5, 10];
  return {
    id: makeId('mk'),
    target,
    given,
    answer,
    options: makeNumericOptions(answer, offsets, 1),
  };
}

export interface SkipCountItem {
  id: string;
  displaySequence: (number | '?')[];
  answer: number;
  step: number;
  backward: boolean;
  options: number[];
}

export function createSkipCountQuestion(level: number): SkipCountItem {
  const tier = Math.min(4, Math.max(1, level));
  const stepPool =
    tier === 1
      ? [2, 5, 10]
      : tier === 2
      ? [3, 4, 5, 6]
      : tier === 3
      ? [6, 7, 8, 9, 12]
      : [7, 8, 9, 11, 12, 15];
  const step = stepPool[randomInt(0, stepPool.length - 1)];
  const backward = tier >= 4 && Math.random() < 0.45;
  const startMult = backward ? randomInt(6, 11) : randomInt(1, tier <= 2 ? 5 : 8);
  const terms = [0, 1, 2, 3].map((i) =>
    backward ? step * (startMult - i) : step * (startMult + i)
  );
  const missingIdx = tier >= 3 ? randomInt(1, 3) : 3;
  const answer = terms[missingIdx];
  const displaySequence = terms.map((v, i) => (i === missingIdx ? '?' : v));
  return {
    id: makeId('skp'),
    displaySequence,
    answer,
    step,
    backward,
    options: makeNumericOptions(answer, [-step, step, -2, -1, 1, 2, -step + 1, step - 1], 1),
  };
}

export interface EvenOddItem {
  id: string;
  displayText: string;
  isEven: boolean;
}

export function createEvenOddQuestion(level: number): EvenOddItem {
  const tier = Math.min(4, Math.max(1, level));
  if (tier >= 4 && Math.random() < 0.5) {
    const a = randomInt(6, 25);
    const b = randomInt(3, 20);
    const isPlus = Math.random() < 0.5;
    const val = isPlus ? a + b : a * b;
    return {
      id: makeId('eo'),
      displayText: `${a} ${isPlus ? '+' : '×'} ${b}`,
      isEven: val % 2 === 0,
    };
  }
  const num =
    tier === 1
      ? randomInt(2, 30)
      : tier === 2
      ? randomInt(20, 99)
      : randomInt(100, 999);
  return {
    id: makeId('eo'),
    displayText: String(num),
    isEven: num % 2 === 0,
  };
}

const SHAPE_LIST = [
  { name: 'Triangle', sides: 3, color: '#f59e0b' },
  { name: 'Square', sides: 4, color: '#3b82f6' },
  { name: 'Pentagon', sides: 5, color: '#ec4899' },
  { name: 'Hexagon', sides: 6, color: '#10b981' },
  { name: 'Heptagon', sides: 7, color: '#8b5cf6' },
  { name: 'Octagon', sides: 8, color: '#ef4444' },
  { name: 'Nonagon', sides: 9, color: '#06b6d4' },
  { name: 'Decagon', sides: 10, color: '#f97316' },
];

export interface ShapeSidesItem {
  id: string;
  name: string;
  sides: number;
  color: string;
  options: number[];
}

export function createShapeSidesQuestion(level: number): ShapeSidesItem {
  const tier = Math.min(4, Math.max(1, level));
  const maxIndex = tier === 1 ? 3 : tier === 2 ? 5 : 7;
  const minIndex = tier >= 3 ? 2 : 0;
  const picked = SHAPE_LIST[randomInt(minIndex, maxIndex)];
  const set = new Set<number>([picked.sides]);
  while (set.size < 4) {
    set.add(randomInt(3, maxIndex + 3));
  }
  const options = Array.from(set).sort((a, b) => a - b);
  return {
    id: makeId('shp'),
    ...picked,
    options,
  };
}

export interface DoubleItItem {
  id: string;
  promptLabel: string;
  expression: string;
  answer: number;
  options: number[];
}

export function createDoubleItQuestion(level: number): DoubleItItem {
  const tier = Math.min(4, Math.max(1, level));
  if (tier >= 4 && Math.random() < 0.4) {
    // Half of an even number
    const half = randomInt(8, 45);
    const full = half * 2;
    return {
      id: makeId('dbl'),
      promptLabel: 'Find HALF of the number!',
      expression: `${full} ÷ 2`,
      answer: half,
      options: makeNumericOptions(half, [-4, -2, -1, 1, 2, 4, 6], 2),
    };
  }
  if (tier >= 3 && Math.random() < 0.35) {
    const input = randomInt(4, 18);
    const answer = input * 3;
    return {
      id: makeId('dbl'),
      promptLabel: 'TRIPLE the number!',
      expression: `${input} × 3`,
      answer,
      options: makeNumericOptions(answer, [-6, -3, -2, 2, 3, 6], 3),
    };
  }
  const input =
    tier === 1
      ? randomInt(2, 12)
      : tier === 2
      ? randomInt(11, 28)
      : randomInt(22, 65);
  const answer = input * 2;
  return {
    id: makeId('dbl'),
    promptLabel: 'Double the number!',
    expression: `${input} × 2`,
    answer,
    options: makeNumericOptions(answer, [-6, -4, -2, -1, 1, 2, 4, 6], 2),
  };
}

export interface ClockTimeItem {
  id: string;
  hour: number;
  minute: number;
  label: string;
  options: string[];
}

function formatClockMinutes(hour: number, minute: number): string {
  return `${hour}:${minute < 10 ? `0${minute}` : minute}`;
}

export function createClockTimeQuestion(level: number): ClockTimeItem {
  const tier = Math.min(4, Math.max(1, level));
  const minutePool =
    tier === 1
      ? [0, 30]
      : tier === 2
      ? [0, 15, 30, 45]
      : [5, 10, 15, 20, 25, 35, 40, 45, 50, 55];

  const hour = randomInt(1, 12);
  const minute = minutePool[randomInt(0, minutePool.length - 1)];
  const label = formatClockMinutes(hour, minute);
  const set = new Set<string>([label]);

  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard += 1;
    const h = tier >= 3 && Math.random() < 0.5 ? hour : randomInt(1, 12);
    const m = minutePool[randomInt(0, minutePool.length - 1)];
    set.add(formatClockMinutes(h, m));
  }
  return {
    id: makeId('clk'),
    hour,
    minute,
    label,
    options: shuffle(Array.from(set)),
  };
}

// ==========================================
// Mid-Game Surprise Challenges (Break Monotony)
// ==========================================

export type SoloChallengeKind = 'lightning' | 'boss' | 'odd_one_out' | 'riddle';

export interface SoloChallenge {
  id: string;
  kind: SoloChallengeKind;
  badgeText: string;
  title: string;
  prompt: string;
  bonusPoints: number;
  timeLimitSec?: number;
  answer: string | number;
  options: (string | number)[];
  hint: string;
}

export function createSoloChallenge(level: number, challengeIndex: number): SoloChallenge {
  const kinds: SoloChallengeKind[] = ['lightning', 'boss', 'odd_one_out', 'riddle'];
  const kind = kinds[challengeIndex % kinds.length];
  const tier = Math.min(4, Math.max(1, level));

  if (kind === 'lightning') {
    const ops: MathOperator[] = tier === 1 ? ['+', '-'] : ['+', '-', '×'];
    const diff: DifficultyLevel = tier === 1 ? 'starter' : tier <= 3 ? 'explorer' : 'champion';
    const q = generateMathQuestion(diff, ops);
    return {
      id: makeId('chl'),
      kind: 'lightning',
      badgeText: '⚡ Lightning Round · +2 Pts',
      title: 'Beat the Timer!',
      prompt: `${q.a} ${q.operator} ${q.b} = ?`,
      bonusPoints: 2,
      timeLimitSec: tier >= 3 ? 8 : 10,
      answer: q.answer,
      options: q.options,
      hint: 'Quick! Solve before time runs out!',
    };
  }

  if (kind === 'boss') {
    const a = randomInt(2, tier === 1 ? 5 : 9);
    const b = randomInt(2, tier === 1 ? 5 : 9);
    const c = randomInt(2, tier === 1 ? 6 : 12);
    if (tier === 1) {
      const answer = a + b + c;
      return {
        id: makeId('chl'),
        kind: 'boss',
        badgeText: '👑 Boss Puzzle · +3 Pts',
        title: 'Triple-Sum Boss!',
        prompt: `${a} + ${b} + ${c} = ?`,
        bonusPoints: 3,
        answer,
        options: makeNumericOptions(answer, [-3, -2, -1, 1, 2, 3, 4], 1),
        hint: `First add ${a} + ${b} = ${a + b}, then add ${c}!`,
      };
    }
    const useSub = Math.random() < 0.45 && a * b > c;
    const answer = useSub ? a * b - c : a * b + c;
    return {
      id: makeId('chl'),
      kind: 'boss',
      badgeText: '👑 Boss Puzzle · +3 Pts',
      title: 'Two-Step Boss!',
      prompt: `(${a} × ${b}) ${useSub ? '-' : '+'} ${c} = ?`,
      bonusPoints: 3,
      answer,
      options: makeNumericOptions(answer, [-4, -2, -1, 1, 2, 4, 5], 1),
      hint: `Multiply ${a} × ${b} = ${a * b} first!`,
    };
  }

  if (kind === 'odd_one_out') {
    const mode = randomInt(0, 1);
    if (mode === 0) {
      // 3 Even, 1 Odd (or 3 Odd, 1 Even)
      const findOdd = Math.random() < 0.5;
      const basePool = new Set<number>();
      while (basePool.size < 3) {
        const n = randomInt(2, tier === 1 ? 12 : 24) * 2 + (findOdd ? 0 : 1);
        basePool.add(n);
      }
      const oddOne = randomInt(2, tier === 1 ? 12 : 24) * 2 + (findOdd ? 1 : 0);
      return {
        id: makeId('chl'),
        kind: 'odd_one_out',
        badgeText: '🔍 Odd One Out · +2 Pts',
        title: 'Spot the Different Number!',
        prompt: findOdd
          ? 'Three are EVEN. Which ONE is ODD?'
          : 'Three are ODD. Which ONE is EVEN?',
        bonusPoints: 2,
        answer: oddOne,
        options: shuffle([...Array.from(basePool), oddOne]),
        hint: findOdd ? 'Look at the last digit: 1, 3, 5, 7, 9!' : 'Look for a number ending in 0, 2, 4, 6, 8!',
      };
    }

    // Multiples of step (e.g. 5 or 3 or 4)
    const step = tier === 1 ? 5 : [3, 4, 5, 10][randomInt(0, 3)];
    const mults = shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 3).map((m) => m * step);
    let impostor = mults[1] + 2;
    if (impostor % step === 0) impostor += 1;
    return {
      id: makeId('chl'),
      kind: 'odd_one_out',
      badgeText: '🔍 Odd One Out · +2 Pts',
      title: `Count-by-${step}s Detective!`,
      prompt: `Which number does NOT belong in ${step}s?`,
      bonusPoints: 2,
      answer: impostor,
      options: shuffle([...mults, impostor]),
      hint: `Three numbers are multiples of ${step}!`,
    };
  }

  // Riddle challenge
  const secret = randomInt(3, tier === 1 ? 9 : 16);
  const extra = randomInt(2, tier === 1 ? 6 : 10);
  const doubled = secret * 2 + extra;
  return {
    id: makeId('chl'),
    kind: 'riddle',
    badgeText: '🧩 Brain Riddle · +2 Pts',
    title: 'Number Detective',
    prompt: `Double my secret number and add ${extra} to get ${doubled}. What is it?`,
    bonusPoints: 2,
    answer: secret,
    options: makeNumericOptions(secret, [-3, -2, -1, 1, 2, 3], 1),
    hint: `Subtract ${extra} from ${doubled} (${doubled - extra}), then split in half!`,
  };
}
