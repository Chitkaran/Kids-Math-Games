export type DifficultyLevel = 'starter' | 'explorer' | 'champion';
export type MathOperator = '+' | '-' | '×' | '÷';
export type GameMode = 'pvp' | 'bot';
export type BotSpeed = 'gentle' | 'steady' | 'speedy';

export interface MathQuestion {
  id: string;
  a: number;
  b: number;
  operator: MathOperator;
  answer: number;
  options: number[];
}

const DIFFICULTY_MAX: Record<DifficultyLevel, number> = {
  starter: 10,
  explorer: 20,
  champion: 50,
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateMathQuestion(
  difficulty: DifficultyLevel,
  enabledOperators: MathOperator[]
): MathQuestion {
  const pool: MathOperator[] =
    enabledOperators.length > 0 ? enabledOperators : ['+'];
  const operator = pool[randomInt(0, pool.length - 1)];
  const maxVal = DIFFICULTY_MAX[difficulty];

  let a = 0;
  let b = 0;
  let answer = 0;

  if (operator === '+') {
    if (difficulty === 'starter') {
      answer = randomInt(2, 10);
      a = randomInt(1, answer - 1);
      b = answer - a;
    } else {
      a = randomInt(1, Math.floor(maxVal * 0.7));
      b = randomInt(1, maxVal - a);
      answer = a + b;
    }
  } else if (operator === '-') {
    a = randomInt(2, maxVal);
    b = randomInt(1, a);
    answer = a - b;
  } else if (operator === '×') {
    const maxFactor =
      difficulty === 'starter' ? 5 : difficulty === 'explorer' ? 10 : 12;
    const minFactor = difficulty === 'champion' ? 2 : 1;
    a = randomInt(minFactor, maxFactor);
    b = randomInt(minFactor, maxFactor);
    answer = a * b;
  } else {
    // Whole-number division with no remainders
    const maxFactor =
      difficulty === 'starter' ? 5 : difficulty === 'explorer' ? 10 : 12;
    b = randomInt(difficulty === 'starter' ? 1 : 2, maxFactor);
    answer = randomInt(1, maxFactor);
    a = answer * b;
  }

  const distractors = new Set<number>();
  const offsets =
    operator === '×'
      ? [-b, b, -a, a, -2, -1, 1, 2, -3, 3, -4, 4]
      : [-3, -2, -1, 1, 2, 3, -4, 4, -5, 5];

  let attempts = 0;
  while (distractors.size < 3 && attempts < 45) {
    attempts += 1;
    const offset = offsets[randomInt(0, offsets.length - 1)];
    const candidate = answer + offset;
    if (candidate >= 0 && candidate !== answer) {
      distractors.add(candidate);
    }
  }

  let fallback = 0;
  while (distractors.size < 3) {
    if (fallback !== answer) {
      distractors.add(fallback);
    }
    fallback += 1;
  }

  const options = shuffleArray([answer, ...Array.from(distractors)]);

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    a,
    b,
    operator,
    answer,
    options,
  };
}
