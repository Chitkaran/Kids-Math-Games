export type DifficultyLevel = 'starter' | 'explorer' | 'champion';
export type MathOperator = '+' | '-' | '×' | '÷';
export type GameMode = 'pvp' | 'bot';
export type BotSpeed = 'gentle' | 'steady' | 'speedy';

export type TwoPlayerQuestionGameId =
  | 'tug_of_war'
  | 'rocket_race'
  | 'sack_race'
  | 'frog_hop'
  | 'balloon_race'
  | 'boat_race'
  | 'dino_dash'
  | 'car_rally'
  | 'pattern_match'
  | 'step_count'
  | 'times_table';

export interface MathQuestion {
  id: string;
  a: number;
  b: number;
  operator: MathOperator;
  answer: number | string;
  options: (number | string)[];
  promptLabel?: string;
  displayText?: string;
}

export interface NumericMathQuestion extends MathQuestion {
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

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildNumericOptions(answer: number, offsets: number[]): number[] {
  const distractors = new Set<number>();
  let attempts = 0;

  while (distractors.size < 3 && attempts < 50) {
    attempts += 1;
    const offset = offsets[randomInt(0, offsets.length - 1)];
    const candidate = answer + offset;
    if (candidate >= 0 && candidate !== answer) {
      distractors.add(candidate);
    }
  }

  let fallback = 1;
  while (distractors.size < 3) {
    if (fallback !== answer) {
      distractors.add(fallback);
    }
    fallback += 1;
  }

  return shuffleArray([answer, ...Array.from(distractors)]);
}

export function generateMathQuestion(
  difficulty: DifficultyLevel,
  enabledOperators: MathOperator[]
): NumericMathQuestion {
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

  const offsets =
    operator === '×'
      ? [-b, b, -a, a, -2, -1, 1, 2, -3, 3, -4, 4]
      : [-3, -2, -1, 1, 2, 3, -4, 4, -5, 5];

  return {
    id: makeId(),
    a,
    b,
    operator,
    answer,
    options: buildNumericOptions(answer, offsets),
  };
}

const SYMBOL_PALETTES: string[][] = [
  ['🔴', '🔵', '🟢', '🟡'],
  ['⭐', '🌙', '☀️', '☁️'],
  ['🍎', '🍌', '🍇', '🍊'],
  ['🐶', '🐱', '🐸', '🦊'],
  ['▲', '●', '■', '◆'],
];

export function generatePatternMatchQuestion(
  difficulty: DifficultyLevel
): MathQuestion {
  const useNumberPattern =
    difficulty === 'starter'
      ? Math.random() < 0.25
      : difficulty === 'explorer'
      ? Math.random() < 0.45
      : Math.random() < 0.6;

  if (useNumberPattern) {
    let sequence: (number | string)[] = [];
    let answer = 0;

    if (difficulty === 'starter') {
      const n1 = randomInt(1, 9);
      let n2 = randomInt(1, 9);
      while (n2 === n1) n2 = randomInt(1, 9);
      if (Math.random() < 0.5) {
        // ABAB -> next is B
        sequence = [n1, n2, n1, n2, n1, '?'];
        answer = n2;
      } else {
        // AAB -> next is B
        sequence = [n1, n1, n2, n1, n1, '?'];
        answer = n2;
      }
    } else if (difficulty === 'explorer') {
      const mode = randomInt(0, 2);
      if (mode === 0) {
        // ABC -> A B C A B ?
        const nums = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        sequence = [nums[0], nums[1], nums[2], nums[0], nums[1], '?'];
        answer = nums[2];
      } else if (mode === 1) {
        // AABB -> A A B B A ?
        const n1 = randomInt(2, 12);
        let n2 = randomInt(2, 12);
        while (n2 === n1) n2 = randomInt(2, 12);
        sequence = [n1, n1, n2, n2, n1, '?'];
        answer = n1;
      } else {
        // Add-constant mini pattern: a, a+d, a+2d, ?
        const start = randomInt(1, 10);
        const step = [2, 3, 4, 5][randomInt(0, 3)];
        sequence = [start, start + step, start + step * 2, '?'];
        answer = start + step * 3;
      }
    } else {
      const mode = randomInt(0, 2);
      if (mode === 0) {
        // Double each step: s, 2s, 4s, ?
        const start = randomInt(1, 4);
        sequence = [start, start * 2, start * 4, '?'];
        answer = start * 8;
      } else if (mode === 1) {
        // +1, +2, +3, +4 growing step pattern
        const start = randomInt(1, 8);
        const s1 = start + 1;
        const s2 = s1 + 2;
        const s3 = s2 + 3;
        sequence = [start, s1, s2, s3, '?'];
        answer = s3 + 4;
      } else {
        // ABCABC cycle
        const nums = shuffleArray([2, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3);
        sequence = [nums[0], nums[1], nums[2], nums[0], nums[1], '?'];
        answer = nums[2];
      }
    }

    return {
      id: makeId(),
      a: 0,
      b: 0,
      operator: '+',
      answer,
      options: buildNumericOptions(answer, [-3, -2, -1, 1, 2, 3, 4, -4, 5]),
      promptLabel: 'Complete Pattern',
      displayText: sequence.join(' '),
    };
  }

  // Visual symbol/emoji pattern
  const palette = shuffleArray(SYMBOL_PALETTES[randomInt(0, SYMBOL_PALETTES.length - 1)]);
  const [symA, symB, symC, symD] = palette;
  let seq: string[] = [];
  let answer = symB;

  if (difficulty === 'starter') {
    const kind = randomInt(0, 2);
    if (kind === 0) {
      // A B A B A ? -> B
      seq = [symA, symB, symA, symB, symA, '?'];
      answer = symB;
    } else if (kind === 1) {
      // A A B A A ? -> B
      seq = [symA, symA, symB, symA, symA, '?'];
      answer = symB;
    } else {
      // A B B A B ? -> B
      seq = [symA, symB, symB, symA, symB, '?'];
      answer = symB;
    }
  } else if (difficulty === 'explorer') {
    const kind = randomInt(0, 2);
    if (kind === 0) {
      // A B C A B ? -> C
      seq = [symA, symB, symC, symA, symB, '?'];
      answer = symC;
    } else if (kind === 1) {
      // A A B B A ? -> A
      seq = [symA, symA, symB, symB, symA, '?'];
      answer = symA;
    } else {
      // A C B A C ? -> B
      seq = [symA, symC, symB, symA, symC, '?'];
      answer = symB;
    }
  } else {
    const kind = randomInt(0, 2);
    if (kind === 0) {
      // A B C D A B ? -> C
      seq = [symA, symB, symC, symD, symA, symB, '?'];
      answer = symC;
    } else if (kind === 1) {
      // A A B C A A B ? -> C
      seq = [symA, symA, symB, symC, symA, symA, symB, '?'];
      answer = symC;
    } else {
      // A B B C A B B ? -> C
      seq = [symA, symB, symB, symC, symA, symB, symB, '?'];
      answer = symC;
    }
  }

  return {
    id: makeId(),
    a: 0,
    b: 0,
    operator: '+',
    answer,
    options: shuffleArray([symA, symB, symC, symD]),
    promptLabel: 'Next in Pattern?',
    displayText: seq.join(' '),
  };
}

export function generateStepCountQuestion(
  difficulty: DifficultyLevel
): MathQuestion {
  const stepOptions =
    difficulty === 'starter'
      ? [2, 5, 10]
      : difficulty === 'explorer'
      ? [3, 4, 5, 6, 10]
      : [6, 7, 8, 9, 11, 12];

  const step = stepOptions[randomInt(0, stepOptions.length - 1)];
  const countBackward = difficulty === 'champion' && Math.random() < 0.35;

  let startMult = 1;
  if (difficulty === 'starter') {
    startMult = randomInt(1, 3);
  } else if (difficulty === 'explorer') {
    startMult = randomInt(1, 6);
  } else {
    startMult = countBackward ? randomInt(6, 12) : randomInt(2, 9);
  }

  const terms = [0, 1, 2, 3].map((idx) =>
    countBackward ? step * (startMult - idx) : step * (startMult + idx)
  );

  const missingIndex =
    difficulty === 'starter' ? 3 : Math.random() < 0.7 ? 3 : randomInt(1, 2);
  const answer = terms[missingIndex];
  const displayTerms = terms.map((val, idx) => (idx === missingIndex ? '?' : String(val)));

  return {
    id: makeId(),
    a: step,
    b: answer,
    operator: '+',
    answer,
    options: buildNumericOptions(answer, [
      -step,
      step,
      -2,
      -1,
      1,
      2,
      -step + 1,
      step - 1,
      step + 2,
    ]),
    promptLabel: countBackward ? `Count back by ${step}s` : `Count by ${step}s`,
    displayText: displayTerms.join(', '),
  };
}

export function generateTimesTableQuestion(
  difficulty: DifficultyLevel
): NumericMathQuestion {
  const minFactor = difficulty === 'starter' ? 1 : 2;
  const maxFactor =
    difficulty === 'starter' ? 5 : difficulty === 'explorer' ? 10 : 12;

  const a =
    difficulty === 'champion'
      ? randomInt(4, maxFactor)
      : randomInt(minFactor, maxFactor);
  const b = randomInt(minFactor, maxFactor);
  const answer = a * b;

  return {
    id: makeId(),
    a,
    b,
    operator: '×',
    answer,
    options: buildNumericOptions(answer, [-b, b, -a, a, -2, -1, 1, 2, -4, 4]),
    promptLabel: 'Times Table!',
  };
}

export function generateQuestionForGame(
  gameId: TwoPlayerQuestionGameId,
  difficulty: DifficultyLevel,
  enabledOperators: MathOperator[]
): MathQuestion {
  if (gameId === 'pattern_match') {
    return generatePatternMatchQuestion(difficulty);
  }
  if (gameId === 'step_count') {
    return generateStepCountQuestion(difficulty);
  }
  if (gameId === 'times_table') {
    return generateTimesTableQuestion(difficulty);
  }
  return generateMathQuestion(difficulty, enabledOperators);
}

