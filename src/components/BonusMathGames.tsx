import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Music,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  Flame,
} from 'lucide-react';
import { generateMathQuestion, type MathQuestion } from '../utils/mathQuestions';
import {
  playBackSound,
  playClickSound,
  playPullSound,
  playStreakBlastSound,
  playVictoryFanfare,
  playWrongSound,
  startBackgroundMusic,
  stopBackgroundMusic,
} from '../utils/sound';
import {
  CelebrationBurstOverlay,
  ConfettiShower,
  type CheerPopup,
} from './CelebrationBurst';
import { CountdownSplash } from './CountdownSplash';
import type { GalleryGameId, TwoPlayerGameId } from './AppGallery';

interface BonusMathGamesProps {
  gameId: Exclude<GalleryGameId, TwoPlayerGameId>;
  muted: boolean;
  onToggleMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onBackToGallery: () => void;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const GOOD_JOB_PHRASES = ['Good job!', 'Awesome!', 'Super!', 'Way to go!', 'Nice!'];

const TILE_COLORS = [
  'bg-sky-50 border-sky-300 border-b-sky-500 hover:bg-sky-100',
  'bg-emerald-50 border-emerald-300 border-b-emerald-500 hover:bg-emerald-100',
  'bg-amber-50 border-amber-300 border-b-amber-500 hover:bg-amber-100',
  'bg-violet-50 border-violet-300 border-b-violet-500 hover:bg-violet-100',
];

interface TrueFalseItem {
  id: string;
  a: number;
  b: number;
  operator: MathQuestion['operator'];
  shownResult: number;
  isCorrect: boolean;
}

function createTrueFalseItem(): TrueFalseItem {
  const q = generateMathQuestion('explorer', ['+', '-', '×']);
  const isCorrect = Math.random() < 0.5;
  const shownResult = isCorrect
    ? q.answer
    : q.options.find((o) => o !== q.answer) ?? q.answer + 2;
  return {
    id: q.id,
    a: q.a,
    b: q.b,
    operator: q.operator,
    shownResult,
    isCorrect,
  };
}

function createMissingNumberQuestion(): {
  id: string;
  a: number;
  operator: '+' | '-';
  result: number;
  missing: number;
  options: number[];
} {
  const q = generateMathQuestion('explorer', ['+', '-']);
  const distractors = q.options.filter((o) => o !== q.answer);
  const pool = Array.from(
    new Set([q.b, ...distractors, q.b + 1, Math.max(0, q.b - 1), q.b + 2])
  ).slice(0, 4);
  pool.sort(() => Math.random() - 0.5);
  return {
    id: q.id,
    a: q.a,
    operator: q.operator as '+' | '-',
    result: q.answer,
    missing: q.b,
    options: pool,
  };
}

function createCompareQuestion(): {
  id: string;
  left: number;
  right: number;
  answer: '<' | '=' | '>';
} {
  const left = randomInt(1, 30);
  const makeEqual = Math.random() < 0.2;
  let right = makeEqual ? left : randomInt(1, 30);
  if (!makeEqual && right === left) {
    right = left + 2;
  }
  const answer = left < right ? '<' : left > right ? '>' : '=';
  return {
    id: `${Date.now()}-${Math.random()}`,
    left,
    right,
    answer,
  };
}

function createNumberOrderQuestion(): {
  id: string;
  numbers: number[];
  sorted: number[];
} {
  const set = new Set<number>();
  while (set.size < 4) {
    set.add(randomInt(1, 30));
  }
  const sorted = Array.from(set).sort((a, b) => a - b);
  const numbers = [...sorted].sort(() => Math.random() - 0.5);
  return {
    id: `${Date.now()}-${Math.random()}`,
    numbers,
    sorted,
  };
}

function createCountStarsQuestion(): {
  id: string;
  count: number;
  options: number[];
} {
  const count = randomInt(3, 14);
  const set = new Set<number>([count]);
  while (set.size < 4) {
    const candidate = count + randomInt(-3, 3);
    if (candidate >= 1 && candidate <= 16) {
      set.add(candidate);
    }
  }
  const options = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    id: `${Date.now()}-${Math.random()}`,
    count,
    options,
  };
}

function createMakeTenQuestion(): {
  id: string;
  target: number;
  given: number;
  answer: number;
  options: number[];
} {
  const target = 10;
  const given = randomInt(1, 9);
  const answer = target - given;
  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const candidate = randomInt(1, 9);
    set.add(candidate);
  }
  const options = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    id: `${Date.now()}-${Math.random()}`,
    target,
    given,
    answer,
    options,
  };
}

function createSkipCountQuestion(): {
  id: string;
  sequence: number[];
  answer: number;
  step: number;
  options: number[];
} {
  const step = [2, 3, 4, 5, 10][randomInt(0, 4)];
  const startMult = randomInt(1, 5);
  const start = step * startMult;
  const sequence = [start, start + step, start + step * 2];
  const answer = start + step * 3;
  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const offset = randomInt(-2, 2) * (Math.random() < 0.5 ? 1 : step);
    const candidate = answer + offset;
    if (candidate > 0 && candidate !== answer) set.add(candidate);
  }
  const options = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    id: `${Date.now()}-${Math.random()}`,
    sequence,
    answer,
    step,
    options,
  };
}

function createEvenOddQuestion(): {
  id: string;
  num: number;
  isEven: boolean;
} {
  const num = randomInt(2, 99);
  return {
    id: `${Date.now()}-${Math.random()}`,
    num,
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
];

function createShapeSidesQuestion(): {
  id: string;
  name: string;
  sides: number;
  color: string;
  options: number[];
} {
  const picked = SHAPE_LIST[randomInt(0, SHAPE_LIST.length - 1)];
  const set = new Set<number>([picked.sides]);
  while (set.size < 4) {
    set.add(randomInt(3, 8));
  }
  const options = Array.from(set).sort((a, b) => a - b);
  return {
    id: `${Date.now()}-${Math.random()}`,
    ...picked,
    options,
  };
}

function getPolygonPoints(sides: number, cx = 50, cy = 50, r = 38): string {
  return Array.from({ length: sides })
    .map((_, i) => {
      const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function createDoubleItQuestion(): {
  id: string;
  input: number;
  answer: number;
  options: number[];
} {
  const input = randomInt(2, 20);
  const answer = input * 2;
  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const candidate = answer + randomInt(-4, 4);
    if (candidate > 0) set.add(candidate);
  }
  const options = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    id: `${Date.now()}-${Math.random()}`,
    input,
    answer,
    options,
  };
}

function formatClock(hour: number, minute: number): string {
  return `${hour}:${minute === 0 ? '00' : '30'}`;
}

function createClockTimeQuestion(): {
  id: string;
  hour: number;
  minute: 0 | 30;
  label: string;
  options: string[];
} {
  const hour = randomInt(1, 12);
  const minute: 0 | 30 = Math.random() < 0.5 ? 0 : 30;
  const label = formatClock(hour, minute);
  const set = new Set<string>([label]);
  while (set.size < 4) {
    const h = randomInt(1, 12);
    const m: 0 | 30 = Math.random() < 0.5 ? 0 : 30;
    set.add(formatClock(h, m));
  }
  const options = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    id: `${Date.now()}-${Math.random()}`,
    hour,
    minute,
    label,
    options,
  };
}

const GAME_TITLES: Record<Exclude<GalleryGameId, TwoPlayerGameId>, string> = {
  missing_number: 'Missing Number',
  true_false: 'True or False',
  math_sprint: 'Math Sprint',
  compare_numbers: 'Greater or Less',
  number_order: 'Number Order',
  count_stars: 'Count Stars',
  make_ten: 'Make Ten',
  skip_count: 'Skip Counting',
  even_odd: 'Even or Odd',
  shape_sides: 'Shape Sides',
  double_it: 'Double Machine',
  clock_time: 'Tell the Time',
};

export const BonusMathGames: React.FC<BonusMathGamesProps> = ({
  gameId,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
  onBackToGallery,
}) => {
  const [showCountdown, setShowCountdown] = useState(true);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [cheerPopup, setCheerPopup] = useState<CheerPopup | null>(null);
  const [milestoneConfetti, setMilestoneConfetti] = useState(false);

  const [missingQ, setMissingQ] = useState(() => createMissingNumberQuestion());
  const [tfItem, setTfItem] = useState(() => createTrueFalseItem());
  const [sprintQ, setSprintQ] = useState(() =>
    generateMathQuestion('explorer', ['+', '-', '×'])
  );
  const [timeLeft, setTimeLeft] = useState(60);
  const [sprintFinished, setSprintFinished] = useState(false);

  const [compareQ, setCompareQ] = useState(() => createCompareQuestion());
  const [orderQ, setOrderQ] = useState(() => createNumberOrderQuestion());
  const [orderPicked, setOrderPicked] = useState<number[]>([]);
  const [starsQ, setStarsQ] = useState(() => createCountStarsQuestion());
  const [makeTenQ, setMakeTenQ] = useState(() => createMakeTenQuestion());
  const [skipQ, setSkipQ] = useState(() => createSkipCountQuestion());
  const [evenOddQ, setEvenOddQ] = useState(() => createEvenOddQuestion());
  const [shapeQ, setShapeQ] = useState(() => createShapeSidesQuestion());
  const [doubleQ, setDoubleQ] = useState(() => createDoubleItQuestion());
  const [clockQ, setClockQ] = useState(() => createClockTimeQuestion());

  const popupTimerRef = useRef<number | null>(null);
  const confettiTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ time: number; btn: HTMLButtonElement | null }>({
    time: 0,
    btn: null,
  });
  const lastSolveMsRef = useRef<number>(0);

  const clearEffectTimers = useCallback(() => {
    if (popupTimerRef.current !== null) {
      window.clearTimeout(popupTimerRef.current);
      popupTimerRef.current = null;
    }
    if (confettiTimerRef.current !== null) {
      window.clearTimeout(confettiTimerRef.current);
      confettiTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearEffectTimers();
  }, [clearEffectTimers]);

  const resetGame = useCallback(() => {
    clearEffectTimers();
    setShowCountdown(true);
    setScore(0);
    setStreak(0);
    setFeedback(null);
    setCheerPopup(null);
    setMilestoneConfetti(false);
    setMissingQ(createMissingNumberQuestion());
    setTfItem(createTrueFalseItem());
    setSprintQ(generateMathQuestion('explorer', ['+', '-', '×']));
    setTimeLeft(60);
    setSprintFinished(false);
    setCompareQ(createCompareQuestion());
    setOrderQ(createNumberOrderQuestion());
    setOrderPicked([]);
    setStarsQ(createCountStarsQuestion());
    setMakeTenQ(createMakeTenQuestion());
    setSkipQ(createSkipCountQuestion());
    setEvenOddQ(createEvenOddQuestion());
    setShapeQ(createShapeSidesQuestion());
    setDoubleQ(createDoubleItQuestion());
    setClockQ(createClockTimeQuestion());
  }, [clearEffectTimers]);

  useEffect(() => {
    resetGame();
  }, [gameId, resetGame]);

  useEffect(() => {
    const shouldPlay = !showCountdown && !sprintFinished && !muted && musicEnabled;
    if (shouldPlay) {
      startBackgroundMusic(gameId, true);
    } else {
      stopBackgroundMusic();
    }
  }, [gameId, musicEnabled, muted, showCountdown, sprintFinished]);

  useEffect(() => {
    return () => stopBackgroundMusic();
  }, []);

  useEffect(() => {
    if (gameId !== 'math_sprint' || sprintFinished || showCountdown) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setSprintFinished(true);
          playVictoryFanfare(muted);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [gameId, muted, showCountdown, sprintFinished]);

  const triggerCheer = (nextStreak: number) => {
    if (popupTimerRef.current !== null) window.clearTimeout(popupTimerRef.current);
    const isStreakBlast = nextStreak >= 2;
    const phrase = isStreakBlast
      ? nextStreak >= 5
        ? `Unstoppable! x${nextStreak}`
        : `Keep going! x${nextStreak}`
      : GOOD_JOB_PHRASES[Math.floor(Math.random() * GOOD_JOB_PHRASES.length)];

    setCheerPopup({
      id: Date.now(),
      side: nextStreak % 2 === 0 ? 'p2' : 'p1',
      text: phrase,
      streak: nextStreak,
      isStreakBlast,
    });
    popupTimerRef.current = window.setTimeout(() => {
      setCheerPopup(null);
    }, 950);

    if (nextStreak > 0 && nextStreak % 5 === 0) {
      if (confettiTimerRef.current !== null) window.clearTimeout(confettiTimerRef.current);
      setMilestoneConfetti(true);
      confettiTimerRef.current = window.setTimeout(() => {
        setMilestoneConfetti(false);
      }, 2400);
    }
  };

  const handleCorrect = (msg = 'Good job!') => {
    lastSolveMsRef.current = performance.now();
    const nextStreak = streak + 1;
    playPullSound(true, muted);
    if (nextStreak >= 2) {
      playStreakBlastSound(nextStreak, muted);
    }
    setScore((s) => s + 1);
    setStreak(nextStreak);
    setFeedback({ ok: true, text: msg });
    triggerCheer(nextStreak);
  };

  const handleWrong = (msg = 'Try again!') => {
    playWrongSound(muted);
    setStreak(0);
    setFeedback({ ok: false, text: msg });
  };

  const handleMainClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    const btn = target?.closest('button');
    if (!btn) return;

    const now = performance.now();
    if (
      (now - lastTapRef.current.time < 350 && lastTapRef.current.btn === btn) ||
      now - lastSolveMsRef.current < 280
    ) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }

    lastTapRef.current = { time: now, btn };
  };

  return (
    <div className="relative h-full w-full overflow-y-auto bg-[linear-gradient(135deg,#dbeafe_0%,#fef9c3_48%,#fce7f3_100%)] flex flex-col">
      {showCountdown && (
        <CountdownSplash
          gameId={gameId}
          muted={muted}
          onComplete={() => setShowCountdown(false)}
          onBack={onBackToGallery}
          backLabel="All Games"
        />
      )}
      <ConfettiShower active={sprintFinished || milestoneConfetti} />
      <CelebrationBurstOverlay popup={cheerPopup} />

      {/* Top Bar */}
      <header className="relative z-20 flex items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-3.5 compact-landscape:py-2 bg-white/90 backdrop-blur-sm border-b border-slate-200 shrink-0">
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            playBackSound(muted);
            onBackToGallery();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 md:px-5 md:py-2.5 rounded-2xl border-2 border-amber-500 border-b-[5px] border-b-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-400 hover:to-amber-500 font-display text-sm sm:text-base md:text-lg font-extrabold text-amber-950 shadow-sm active:translate-y-0.5 cursor-pointer whitespace-nowrap transition-all"
        >
          <ArrowLeft className="w-5 h-5 md:w-6 md:h-6 stroke-[2.75]" />
          <span>All Games</span>
        </motion.button>

        <div className="flex items-center gap-2 md:gap-2.5 min-w-0">
          <img
            src="/logo.png"
            alt="Kids Math Games"
            className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 compact-landscape:w-9 compact-landscape:h-9 shrink-0"
          />
          <h1 className="font-display text-lg sm:text-xl md:text-2xl lg:text-3xl font-extrabold text-slate-900 truncate">
            {GAME_TITLES[gameId]}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 md:gap-4 text-xs sm:text-sm md:text-base lg:text-lg font-semibold text-slate-700 tabular-nums whitespace-nowrap">
          <span className="text-blue-700 font-bold">Score {score}</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          {gameId === 'math_sprint' ? (
            <span className={timeLeft <= 10 ? 'text-rose-600 font-bold' : 'text-violet-700 font-bold'}>
              {timeLeft}s
            </span>
          ) : (
            <span className={`inline-flex items-center gap-1 ${streak >= 2 ? 'text-rose-600 font-bold' : ''}`}>
              {streak >= 2 && <Flame className="w-3.5 h-3.5 md:w-5 md:h-5 fill-amber-400 text-rose-500" />}
              {streak} streak
            </span>
          )}
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Turn off background music' : 'Turn on background music'}
            title={musicEnabled ? 'Music On' : 'Music Off'}
            className={`inline-flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl border cursor-pointer transition-colors ${
              musicEnabled && !muted
                ? 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100'
                : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <Music className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound(!muted);
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 md:w-5 md:h-5" /> : <Volume2 className="w-4 h-4 md:w-5 md:h-5" />}
          </button>
        </div>
      </header>

      {/* Active Mini-Game Card */}
      <main
        onClickCapture={handleMainClickCapture}
        className="relative z-10 flex-1 flex items-center justify-center p-3 sm:p-5 md:p-8 compact-landscape:p-2.5"
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md md:max-w-2xl lg:max-w-3xl compact-landscape:max-w-lg rounded-3xl bg-white/95 backdrop-blur-sm border-2 border-white shadow-xl p-5 sm:p-7 md:p-9 lg:p-10 compact-landscape:p-4 flex flex-col gap-4 md:gap-6 compact-landscape:gap-2.5 text-center"
        >
          {gameId === 'missing_number' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white py-5 px-4 md:py-7 md:px-6 lg:py-9 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5 md:mb-2.5">
                  Fill in the missing number
                </p>
                <div className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tabular-nums">
                  {missingQ.a} {missingQ.operator} [ ? ] = {missingQ.result}
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {missingQ.options.map((opt, idx) => (
                  <button
                    key={`${missingQ.id}-${opt}`}
                    type="button"
                    onClick={() => {
                      if (opt === missingQ.missing) {
                        handleCorrect('Good job!');
                        setMissingQ(createMissingNumberQuestion());
                      } else {
                        handleWrong('Not quite, try again!');
                      }
                    }}
                    className={`min-h-[56px] sm:min-h-[64px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}

          {gameId === 'true_false' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white py-5 px-4 md:py-7 md:px-6 lg:py-9 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5 md:mb-2.5">
                  Is this equation true or false?
                </p>
                <div className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tabular-nums">
                  {tfItem.a} {tfItem.operator} {tfItem.b} = {tfItem.shownResult}
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                <button
                  type="button"
                  onClick={() => {
                    if (tfItem.isCorrect) handleCorrect('Awesome!');
                    else handleWrong('Oops, that was false!');
                    setTfItem(createTrueFalseItem());
                  }}
                  className="min-h-[60px] md:min-h-[96px] lg:min-h-[112px] compact-landscape:min-h-[52px] rounded-xl md:rounded-2xl border-2 border-emerald-400 border-b-4 md:border-b-[6px] border-b-emerald-600 bg-emerald-50 hover:bg-emerald-100 font-display text-xl md:text-3xl lg:text-4xl font-extrabold text-emerald-800 cursor-pointer transition-all active:translate-y-0.5"
                >
                  True
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!tfItem.isCorrect) handleCorrect('Awesome!');
                    else handleWrong('Oops, that was true!');
                    setTfItem(createTrueFalseItem());
                  }}
                  className="min-h-[60px] md:min-h-[96px] lg:min-h-[112px] compact-landscape:min-h-[52px] rounded-xl md:rounded-2xl border-2 border-rose-400 border-b-4 md:border-b-[6px] border-b-rose-600 bg-rose-50 hover:bg-rose-100 font-display text-xl md:text-3xl lg:text-4xl font-extrabold text-rose-800 cursor-pointer transition-all active:translate-y-0.5"
                >
                  False
                </button>
              </div>
            </>
          )}

          {gameId === 'math_sprint' && !sprintFinished && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white py-5 px-4 md:py-7 md:px-6 lg:py-9 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5 md:mb-2.5">
                  Solve as many as you can!
                </p>
                <div className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tabular-nums">
                  {sprintQ.a} {sprintQ.operator} {sprintQ.b} = ?
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {sprintQ.options.map((opt, idx) => (
                  <button
                    key={`${sprintQ.id}-${opt}`}
                    type="button"
                    onClick={() => {
                      if (opt === sprintQ.answer) {
                        handleCorrect('Good job!');
                        setSprintQ(generateMathQuestion('explorer', ['+', '-', '×']));
                      } else {
                        handleWrong('Try again!');
                      }
                    }}
                    className={`min-h-[56px] sm:min-h-[64px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}

          {gameId === 'math_sprint' && sprintFinished && (
            <div className="flex flex-col gap-4 md:gap-6 py-2 md:py-4">
              <h2 className="font-display text-3xl md:text-5xl font-extrabold text-violet-700">
                Time&apos;s Up!
              </h2>
              <p className="text-slate-600 text-sm md:text-lg">
                Awesome effort! You solved <span className="font-bold text-slate-900 tabular-nums">{score}</span> problems in 60 seconds!
              </p>
              <button
                type="button"
                onClick={resetGame}
                className="inline-flex items-center justify-center gap-2 py-3 px-5 md:py-4 md:px-8 rounded-xl md:rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-display text-base md:text-xl font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
                <span>Play Again</span>
              </button>
            </div>
          )}

          {gameId === 'compare_numbers' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white py-5 px-4 md:py-7 md:px-6 lg:py-9 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2 md:mb-3">
                  Pick the right sign
                </p>
                <div className="flex items-center justify-center gap-4 md:gap-6 font-display text-4xl md:text-6xl lg:text-7xl font-extrabold tabular-nums">
                  <span>{compareQ.left}</span>
                  <span className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 rounded-xl md:rounded-2xl bg-white text-sky-700">
                    ?
                  </span>
                  <span>{compareQ.right}</span>
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 md:gap-4 lg:gap-5">
                {(
                  [
                    { sym: '<', label: 'Less', cls: TILE_COLORS[0] },
                    { sym: '=', label: 'Equal', cls: TILE_COLORS[1] },
                    { sym: '>', label: 'Greater', cls: TILE_COLORS[2] },
                  ] as const
                ).map(({ sym, label, cls }) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => {
                      if (sym === compareQ.answer) {
                        handleCorrect('Great job!');
                        setCompareQ(createCompareQuestion());
                      } else {
                        handleWrong('Check the numbers again!');
                      }
                    }}
                    className={`min-h-[64px] md:min-h-[96px] lg:min-h-[112px] compact-landscape:min-h-[54px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${cls} flex flex-col items-center justify-center cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    <span className="font-display text-2xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-none">
                      {sym}
                    </span>
                    <span className="mt-1 md:mt-1.5 text-[11px] md:text-sm lg:text-base font-semibold text-slate-600">
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {gameId === 'number_order' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 text-white py-4 px-4 md:py-7 md:px-6 lg:py-8 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2 md:mb-3">
                  Tap numbers from smallest to largest
                </p>
                <div className="flex items-center justify-center gap-2 md:gap-3.5 min-h-[44px] md:min-h-[64px]">
                  {orderQ.sorted.map((num, idx) => {
                    const picked = orderPicked[idx];
                    return (
                      <div
                        key={num}
                        className={`w-12 h-11 md:w-16 md:h-16 lg:w-20 lg:h-20 rounded-xl md:rounded-2xl border-2 flex items-center justify-center font-display text-xl md:text-3xl lg:text-4xl font-extrabold tabular-nums ${
                          picked !== undefined
                            ? 'bg-white border-white text-pink-600'
                            : 'bg-pink-400/40 border-white/50 text-white/75'
                        }`}
                      >
                        {picked !== undefined ? picked : idx + 1}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {orderQ.numbers.map((num, idx) => {
                  const alreadyPicked = orderPicked.includes(num);
                  return (
                    <button
                      key={`${orderQ.id}-${num}`}
                      type="button"
                      disabled={alreadyPicked}
                      onClick={() => {
                        const expectedNext = orderQ.sorted[orderPicked.length];
                        if (num === expectedNext) {
                          const nextPicked = [...orderPicked, num];
                          if (nextPicked.length === orderQ.sorted.length) {
                            handleCorrect('Awesome order!');
                            setOrderQ(createNumberOrderQuestion());
                            setOrderPicked([]);
                          } else {
                            playClickSound(muted);
                            setOrderPicked(nextPicked);
                            setFeedback({ ok: true, text: 'Keep going!' });
                          }
                        } else {
                          handleWrong('Find the smallest left!');
                        }
                      }}
                      className={`min-h-[58px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] font-display text-2xl md:text-3xl lg:text-4xl font-extrabold tabular-nums transition-all ${
                        alreadyPicked
                          ? 'bg-slate-100 border-slate-200 border-b-slate-200 text-slate-300 cursor-default'
                          : `${TILE_COLORS[idx % TILE_COLORS.length]} text-slate-900 cursor-pointer active:translate-y-0.5`
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {gameId === 'count_stars' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-900 border border-indigo-700 py-5 px-4 md:py-7 md:px-6 lg:py-8 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-sky-300 mb-3 md:mb-4">
                  How many stars do you see?
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 md:gap-3.5 max-w-[260px] md:max-w-[420px] lg:max-w-[480px] mx-auto">
                  {Array.from({ length: starsQ.count }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-7 h-7 md:w-10 md:h-10 lg:w-11 lg:h-11 compact-landscape:w-6 compact-landscape:h-6 text-amber-300 fill-amber-300 drop-shadow-xs"
                    />
                  ))}
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {starsQ.options.map((opt, idx) => (
                  <button
                    key={`${starsQ.id}-${opt}`}
                    type="button"
                    onClick={() => {
                      if (opt === starsQ.count) {
                        handleCorrect('Great counting!');
                        setStarsQ(createCountStarsQuestion());
                      } else {
                        handleWrong('Count them one by one!');
                      }
                    }}
                    className={`min-h-[56px] sm:min-h-[64px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}

          {gameId === 'make_ten' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white py-5 px-4 md:py-7 md:px-6 lg:py-9 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5 md:mb-2.5">
                  Which number makes 10?
                </p>
                <div className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tabular-nums">
                  {makeTenQ.given} + [ ? ] = {makeTenQ.target}
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {makeTenQ.options.map((opt, idx) => (
                  <button
                    key={`${makeTenQ.id}-${opt}`}
                    type="button"
                    onClick={() => {
                      if (opt === makeTenQ.answer) {
                        handleCorrect(`${makeTenQ.given} + ${opt} = 10!`);
                        setMakeTenQ(createMakeTenQuestion());
                      } else {
                        handleWrong('Try another partner!');
                      }
                    }}
                    className={`min-h-[56px] sm:min-h-[64px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}

          {gameId === 'skip_count' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 text-white py-5 px-4 md:py-7 md:px-6 lg:py-9 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2 md:mb-3">
                  Counting by {skipQ.step}s — what comes next?
                </p>
                <div className="flex items-center justify-center gap-2 md:gap-3 font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tabular-nums">
                  {skipQ.sequence.map((num, i) => (
                    <span key={i} className="px-2.5 py-1 md:px-4 md:py-2 rounded-xl bg-white/20">
                      {num}
                    </span>
                  ))}
                  <span className="px-3 py-1 md:px-4 md:py-2 rounded-xl bg-white text-teal-700">?</span>
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {skipQ.options.map((opt, idx) => (
                  <button
                    key={`${skipQ.id}-${opt}`}
                    type="button"
                    onClick={() => {
                      if (opt === skipQ.answer) {
                        handleCorrect('Awesome pattern!');
                        setSkipQ(createSkipCountQuestion());
                      } else {
                        handleWrong(`Add ${skipQ.step} to the last number!`);
                      }
                    }}
                    className={`min-h-[56px] sm:min-h-[64px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}

          {gameId === 'even_odd' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 text-white py-6 px-4 md:py-8 md:px-6 lg:py-10 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5 md:mb-2.5">
                  Is this number Even or Odd?
                </p>
                <div className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tabular-nums">
                  {evenOddQ.num}
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                <button
                  type="button"
                  onClick={() => {
                    if (evenOddQ.isEven) {
                      handleCorrect('Yes, it is Even!');
                      setEvenOddQ(createEvenOddQuestion());
                    } else {
                      handleWrong('Look at the last digit!');
                    }
                  }}
                  className="min-h-[64px] md:min-h-[96px] lg:min-h-[112px] compact-landscape:min-h-[52px] rounded-xl md:rounded-2xl border-2 border-blue-400 border-b-4 md:border-b-[6px] border-b-blue-600 bg-blue-50 hover:bg-blue-100 font-display text-xl md:text-3xl lg:text-4xl font-extrabold text-blue-800 cursor-pointer transition-all active:translate-y-0.5"
                >
                  Even
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!evenOddQ.isEven) {
                      handleCorrect('Yes, it is Odd!');
                      setEvenOddQ(createEvenOddQuestion());
                    } else {
                      handleWrong('Look at the last digit!');
                    }
                  }}
                  className="min-h-[64px] md:min-h-[96px] lg:min-h-[112px] compact-landscape:min-h-[52px] rounded-xl md:rounded-2xl border-2 border-pink-400 border-b-4 md:border-b-[6px] border-b-pink-600 bg-pink-50 hover:bg-pink-100 font-display text-xl md:text-3xl lg:text-4xl font-extrabold text-pink-800 cursor-pointer transition-all active:translate-y-0.5"
                >
                  Odd
                </button>
              </div>
            </>
          )}

          {gameId === 'shape_sides' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-fuchsia-600 to-purple-600 text-white py-4 px-4 md:py-7 md:px-6 lg:py-8 lg:px-8 compact-landscape:py-3 shadow-md flex flex-col items-center">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2 md:mb-3">
                  How many sides does this {shapeQ.name} have?
                </p>
                <div className="w-28 h-28 md:w-40 md:h-40 lg:w-48 lg:h-48 compact-landscape:w-24 compact-landscape:h-24 rounded-2xl bg-white/95 flex items-center justify-center shadow-inner">
                  <svg viewBox="0 0 100 100" className="w-24 h-24 md:w-36 md:h-36 lg:w-44 lg:h-44 compact-landscape:w-20 compact-landscape:h-20" role="img" aria-label={shapeQ.name}>
                    <polygon
                      points={getPolygonPoints(shapeQ.sides)}
                      fill={shapeQ.color}
                      stroke="#0f172a"
                      strokeWidth={3.5}
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {shapeQ.options.map((opt, idx) => (
                  <button
                    key={`${shapeQ.id}-${opt}`}
                    type="button"
                    onClick={() => {
                      if (opt === shapeQ.sides) {
                        handleCorrect(`A ${shapeQ.name} has ${opt} sides!`);
                        setShapeQ(createShapeSidesQuestion());
                      } else {
                        handleWrong('Count each straight edge!');
                      }
                    }}
                    className={`min-h-[56px] sm:min-h-[64px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}

          {gameId === 'double_it' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 text-white py-5 px-4 md:py-7 md:px-6 lg:py-9 lg:px-8 compact-landscape:py-3.5 shadow-md">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2 md:mb-3">
                  Double the number!
                </p>
                <div className="flex items-center justify-center gap-3 md:gap-5 font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tabular-nums">
                  <span className="px-3 py-1 md:px-5 md:py-2 rounded-xl bg-white/20">{doubleQ.input}</span>
                  <span>× 2 =</span>
                  <span className="px-3 py-1 md:px-5 md:py-2 rounded-xl bg-white text-rose-600">?</span>
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {doubleQ.options.map((opt, idx) => (
                  <button
                    key={`${doubleQ.id}-${opt}`}
                    type="button"
                    onClick={() => {
                      if (opt === doubleQ.answer) {
                        handleCorrect(`Double ${doubleQ.input} is ${opt}!`);
                        setDoubleQ(createDoubleItQuestion());
                      } else {
                        handleWrong(`Try ${doubleQ.input} + ${doubleQ.input}!`);
                      }
                    }}
                    className={`min-h-[56px] sm:min-h-[64px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}

          {gameId === 'clock_time' && (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white py-4 px-4 md:py-7 md:px-6 lg:py-8 lg:px-8 compact-landscape:py-3 shadow-md flex flex-col items-center">
                <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2 md:mb-3">
                  What time does the clock show?
                </p>
                <div className="w-32 h-32 md:w-44 md:h-44 lg:w-52 lg:h-52 compact-landscape:w-28 compact-landscape:h-28 rounded-full bg-white border-4 border-blue-200 shadow-inner flex items-center justify-center">
                  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Analog clock">
                    <circle cx={60} cy={60} r={54} fill="#ffffff" />
                    {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
                      const angle = (idx * Math.PI) / 6 - Math.PI / 2;
                      const x = 60 + 42 * Math.cos(angle);
                      const y = 60 + 42 * Math.sin(angle) + 3.5;
                      return (
                        <text
                          key={num}
                          x={x}
                          y={y}
                          textAnchor="middle"
                          fill="#1e293b"
                          fontSize="10"
                          fontWeight="800"
                          fontFamily="Outfit, sans-serif"
                        >
                          {num}
                        </text>
                      );
                    })}
                    {/* Hour hand */}
                    <line
                      x1={60}
                      y1={60}
                      x2={60 + 23 * Math.cos((((clockQ.hour % 12) + clockQ.minute / 60) * Math.PI) / 6 - Math.PI / 2)}
                      y2={60 + 23 * Math.sin((((clockQ.hour % 12) + clockQ.minute / 60) * Math.PI) / 6 - Math.PI / 2)}
                      stroke="#ef4444"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                    />
                    {/* Minute hand */}
                    <line
                      x1={60}
                      y1={60}
                      x2={60 + 34 * Math.cos((clockQ.minute === 0 ? 0 : Math.PI) - Math.PI / 2)}
                      y2={60 + 34 * Math.sin((clockQ.minute === 0 ? 0 : Math.PI) - Math.PI / 2)}
                      stroke="#2563eb"
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                    <circle cx={60} cy={60} r={4} fill="#0f172a" />
                  </svg>
                </div>
              </div>

              <div className="h-6 md:h-8 flex items-center justify-center">
                {feedback && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm md:text-lg font-extrabold ${
                      feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {feedback.ok ? <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" /> : <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />}
                    {feedback.text}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 lg:gap-5">
                {clockQ.options.map((opt, idx) => (
                  <button
                    key={`${clockQ.id}-${opt}`}
                    type="button"
                    onClick={() => {
                      if (opt === clockQ.label) {
                        handleCorrect(`Great! It is ${opt}!`);
                        setClockQ(createClockTimeQuestion());
                      } else {
                        handleWrong('Check the short red hour hand!');
                      }
                    }}
                    className={`min-h-[56px] sm:min-h-[64px] md:min-h-[88px] lg:min-h-[104px] compact-landscape:min-h-[50px] rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
};
