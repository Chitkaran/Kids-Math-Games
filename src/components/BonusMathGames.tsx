import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Zap,
  Trophy,
  Target,
  Sparkles,
  Award,
  Heart,
  Clock,
  LayoutGrid,
} from 'lucide-react';
import { generateMathQuestion, type MathQuestion } from '../utils/mathQuestions';
import {
  SOLO_MILESTONES,
  SOLO_TASK_SEQUENCE,
  createClockTimeQuestion,
  createCompareQuestion,
  createCountStarsQuestion,
  createDoubleItQuestion,
  createEvenOddQuestion,
  createMakeTenQuestion,
  createMissingNumberQuestion,
  createNumberOrderQuestion,
  createShapeSidesQuestion,
  createSkipCountQuestion,
  createSoloChallenge,
  createTrueFalseItem,
  getSoloLevelInfo,
  type ClockTimeItem,
  type CompareItem,
  type CountStarsItem,
  type DoubleItItem,
  type EvenOddItem,
  type MakeTargetItem,
  type MissingNumberItem,
  type NumberOrderItem,
  type ShapeSidesItem,
  type SkipCountItem,
  type SoloChallenge,
  type TrueFalseItem,
} from '../utils/soloChallenges';
import {
  playBackSound,
  playClickSound,
  playHurryTickSound,
  playPullSound,
  playStreakBlastSound,
  playVictoryFanfare,
  playWrongSound,
  setMusicTempoMultiplier,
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
  onStartPlay?: () => void;
  onBackToGallery: () => void;
}

const GOOD_JOB_PHRASES = ['Good job!', 'Awesome!', 'Super!', 'Way to go!', 'Nice!'];

const TILE_COLORS = [
  'bg-sky-50 border-sky-300 border-b-sky-500 hover:bg-sky-100',
  'bg-emerald-50 border-emerald-300 border-b-emerald-500 hover:bg-emerald-100',
  'bg-amber-50 border-amber-300 border-b-amber-500 hover:bg-amber-100',
  'bg-violet-50 border-violet-300 border-b-violet-500 hover:bg-violet-100',
];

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

interface TaskBaseline {
  correct: number;
  points: number;
  challenges: number;
}

type GameOverReason = 'wrong_streak' | 'sprint_time' | null;

export const BonusMathGames: React.FC<BonusMathGamesProps> = ({
  gameId,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
  onStartPlay,
  onBackToGallery,
}) => {
  const [showCountdown, setShowCountdown] = useState(true);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrongStreak, setWrongStreak] = useState(0);
  const [gameOverReason, setGameOverReason] = useState<GameOverReason>(null);
  const [challengesCompleted, setChallengesCompleted] = useState(0);
  const [questionElapsedSec, setQuestionElapsedSec] = useState(0);

  const [taskIdx, setTaskIdx] = useState(0);
  const [taskBaseline, setTaskBaseline] = useState<TaskBaseline>({
    correct: 0,
    points: 0,
    challenges: 0,
  });
  const [taskBanner, setTaskBanner] = useState<string | null>(null);
  const [levelUpBanner, setLevelUpBanner] = useState<string | null>(null);

  const [activeChallenge, setActiveChallenge] = useState<SoloChallenge | null>(null);
  const [challengeTimeLeft, setChallengeTimeLeft] = useState<number>(0);

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [questionLocked, setQuestionLocked] = useState(false);
  const [cheerPopup, setCheerPopup] = useState<CheerPopup | null>(null);
  const [milestoneConfetti, setMilestoneConfetti] = useState(false);

  const [missingQ, setMissingQ] = useState<MissingNumberItem>(() =>
    createMissingNumberQuestion(1)
  );
  const [tfItem, setTfItem] = useState<TrueFalseItem>(() => createTrueFalseItem(1));
  const [sprintQ, setSprintQ] = useState<MathQuestion>(() =>
    generateMathQuestion('starter', ['+', '-'])
  );
  const [sprintIsBonus, setSprintIsBonus] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  const [compareQ, setCompareQ] = useState<CompareItem>(() => createCompareQuestion(1));
  const [orderQ, setOrderQ] = useState<NumberOrderItem>(() =>
    createNumberOrderQuestion(1)
  );
  const [orderPicked, setOrderPicked] = useState<number[]>([]);
  const [starsQ, setStarsQ] = useState<CountStarsItem>(() => createCountStarsQuestion(1));
  const [makeTenQ, setMakeTenQ] = useState<MakeTargetItem>(() =>
    createMakeTenQuestion(1)
  );
  const [skipQ, setSkipQ] = useState<SkipCountItem>(() => createSkipCountQuestion(1));
  const [evenOddQ, setEvenOddQ] = useState<EvenOddItem>(() => createEvenOddQuestion(1));
  const [shapeQ, setShapeQ] = useState<ShapeSidesItem>(() =>
    createShapeSidesQuestion(1)
  );
  const [doubleQ, setDoubleQ] = useState<DoubleItItem>(() => createDoubleItQuestion(1));
  const [clockQ, setClockQ] = useState<ClockTimeItem>(() => createClockTimeQuestion(1));

  const popupTimerRef = useRef<number | null>(null);
  const confettiTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  // Strict double-tap prevention refs
  const questionAppearedAtRef = useRef<number>(0);
  const lastTapRef = useRef<{
    time: number;
    slot: string | null;
    questionId: string | null;
  }>({
    time: 0,
    slot: null,
    questionId: null,
  });

  const isGameOver = gameOverReason !== null;
  const isHurrying =
    !showCountdown &&
    !isGameOver &&
    (questionElapsedSec >= 15 || (gameId === 'math_sprint' && timeLeft <= 15));

  const levelInfo = useMemo(() => getSoloLevelInfo(correctCount), [correctCount]);
  const activeTask = SOLO_TASK_SEQUENCE[taskIdx % SOLO_TASK_SEQUENCE.length];

  const activeTaskProgress = useMemo(() => {
    if (activeTask.kind === 'solve') {
      return Math.min(activeTask.target, correctCount - taskBaseline.correct);
    }
    if (activeTask.kind === 'streak') {
      return Math.min(activeTask.target, streak);
    }
    if (activeTask.kind === 'challenge') {
      return Math.min(activeTask.target, challengesCompleted - taskBaseline.challenges);
    }
    return Math.min(activeTask.target, score - taskBaseline.points);
  }, [activeTask, challengesCompleted, correctCount, score, streak, taskBaseline]);

  const currentQuestionId = useMemo(() => {
    if (activeChallenge) return activeChallenge.id;
    switch (gameId) {
      case 'missing_number':
        return missingQ.id;
      case 'true_false':
        return tfItem.id;
      case 'math_sprint':
        return sprintQ.id;
      case 'compare_numbers':
        return compareQ.id;
      case 'number_order':
        return orderQ.id;
      case 'count_stars':
        return starsQ.id;
      case 'make_ten':
        return makeTenQ.id;
      case 'skip_count':
        return skipQ.id;
      case 'even_odd':
        return evenOddQ.id;
      case 'shape_sides':
        return shapeQ.id;
      case 'double_it':
        return doubleQ.id;
      case 'clock_time':
        return clockQ.id;
    }
  }, [
    activeChallenge,
    clockQ.id,
    compareQ.id,
    doubleQ.id,
    evenOddQ.id,
    gameId,
    makeTenQ.id,
    missingQ.id,
    orderQ.id,
    shapeQ.id,
    skipQ.id,
    sprintQ.id,
    starsQ.id,
    tfItem.id,
  ]);

  useEffect(() => {
    questionAppearedAtRef.current = performance.now();
    setQuestionElapsedSec(0);
  }, [currentQuestionId]);

  const clearEffectTimers = useCallback(() => {
    if (popupTimerRef.current !== null) {
      window.clearTimeout(popupTimerRef.current);
      popupTimerRef.current = null;
    }
    if (confettiTimerRef.current !== null) {
      window.clearTimeout(confettiTimerRef.current);
      confettiTimerRef.current = null;
    }
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearEffectTimers();
  }, [clearEffectTimers]);

  const spawnNextRegularQuestion = useCallback(
    (targetLevel: number, nextCorrectCount: number) => {
      const nextInfo = getSoloLevelInfo(nextCorrectCount);
      switch (gameId) {
        case 'missing_number':
          setMissingQ(createMissingNumberQuestion(targetLevel));
          break;
        case 'true_false':
          setTfItem(createTrueFalseItem(targetLevel));
          break;
        case 'math_sprint': {
          const ops =
            targetLevel === 1
              ? (['+', '-'] as const)
              : targetLevel <= 3
              ? (['+', '-', '×'] as const)
              : (['+', '-', '×', '÷'] as const);
          setSprintQ(generateMathQuestion(nextInfo.difficulty, [...ops]));
          setSprintIsBonus(nextCorrectCount > 0 && (nextCorrectCount + 1) % 5 === 0);
          break;
        }
        case 'compare_numbers':
          setCompareQ(createCompareQuestion(targetLevel));
          break;
        case 'number_order':
          setOrderQ(createNumberOrderQuestion(targetLevel));
          setOrderPicked([]);
          break;
        case 'count_stars':
          setStarsQ(createCountStarsQuestion(targetLevel));
          break;
        case 'make_ten':
          setMakeTenQ(createMakeTenQuestion(targetLevel));
          break;
        case 'skip_count':
          setSkipQ(createSkipCountQuestion(targetLevel));
          break;
        case 'even_odd':
          setEvenOddQ(createEvenOddQuestion(targetLevel));
          break;
        case 'shape_sides':
          setShapeQ(createShapeSidesQuestion(targetLevel));
          break;
        case 'double_it':
          setDoubleQ(createDoubleItQuestion(targetLevel));
          break;
        case 'clock_time':
          setClockQ(createClockTimeQuestion(targetLevel));
          break;
      }
    },
    [gameId]
  );

  const resetGame = useCallback(
    (skipIntro = false) => {
      clearEffectTimers();
      setMusicTempoMultiplier(1);
      setShowCountdown(!skipIntro);
      setScore(0);
      setCorrectCount(0);
      setStreak(0);
      setWrongStreak(0);
      setGameOverReason(null);
      setChallengesCompleted(0);
      setQuestionElapsedSec(0);
      setTaskIdx(0);
      setTaskBaseline({ correct: 0, points: 0, challenges: 0 });
      setTaskBanner(null);
      setLevelUpBanner(null);
      setActiveChallenge(null);
      setChallengeTimeLeft(0);
      setFeedback(null);
      setQuestionLocked(false);
      setCheerPopup(null);
      setMilestoneConfetti(false);

      setMissingQ(createMissingNumberQuestion(1));
      setTfItem(createTrueFalseItem(1));
      setSprintQ(generateMathQuestion('starter', ['+', '-']));
      setSprintIsBonus(false);
      setTimeLeft(60);
      setCompareQ(createCompareQuestion(1));
      setOrderQ(createNumberOrderQuestion(1));
      setOrderPicked([]);
      setStarsQ(createCountStarsQuestion(1));
      setMakeTenQ(createMakeTenQuestion(1));
      setSkipQ(createSkipCountQuestion(1));
      setEvenOddQ(createEvenOddQuestion(1));
      setShapeQ(createShapeSidesQuestion(1));
      setDoubleQ(createDoubleItQuestion(1));
      setClockQ(createClockTimeQuestion(1));
      lastTapRef.current = { time: 0, slot: null, questionId: null };
    },
    [clearEffectTimers]
  );

  useEffect(() => {
    resetGame(false);
  }, [gameId, resetGame]);

  useEffect(() => {
    const shouldPlay = !showCountdown && !isGameOver && !muted && musicEnabled;
    if (shouldPlay) {
      startBackgroundMusic(gameId, true);
    } else {
      stopBackgroundMusic();
    }
  }, [gameId, isGameOver, musicEnabled, muted, showCountdown]);

  // Adjust music speed & play hurry tick when player takes 15s+
  useEffect(() => {
    if (isHurrying) {
      setMusicTempoMultiplier(1.38);
    } else {
      setMusicTempoMultiplier(1);
    }
  }, [isHurrying]);

  useEffect(() => {
    return () => stopBackgroundMusic();
  }, []);

  // Track seconds spent on current question for 15s Hurry-Up cue
  useEffect(() => {
    if (showCountdown || isGameOver || questionLocked) return;

    const timer = window.setInterval(() => {
      setQuestionElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= 15) {
          playHurryTickSound(muted, next % 2 === 0);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isGameOver, muted, questionLocked, showCountdown]);

  // 60s Sprint Timer
  useEffect(() => {
    if (gameId !== 'math_sprint' || isGameOver || showCountdown) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setGameOverReason('sprint_time');
          setMusicTempoMultiplier(1);
          playVictoryFanfare(muted);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [gameId, isGameOver, muted, showCountdown]);

  // Timed Lightning Challenge Countdown
  useEffect(() => {
    if (
      !activeChallenge ||
      activeChallenge.kind !== 'lightning' ||
      questionLocked ||
      showCountdown ||
      isGameOver
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setChallengeTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          playWrongSound(muted);
          setQuestionLocked(true);
          setFeedback({ ok: false, text: "Time's up! Back to next round!" });
          advanceTimerRef.current = window.setTimeout(() => {
            setActiveChallenge(null);
            setFeedback(null);
            setQuestionLocked(false);
            spawnNextRegularQuestion(levelInfo.level, correctCount);
          }, 800);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    activeChallenge,
    correctCount,
    isGameOver,
    levelInfo.level,
    muted,
    questionLocked,
    showCountdown,
    spawnNextRegularQuestion,
  ]);

  const triggerConfetti = useCallback((durationMs = 2200) => {
    if (confettiTimerRef.current !== null) window.clearTimeout(confettiTimerRef.current);
    setMilestoneConfetti(true);
    confettiTimerRef.current = window.setTimeout(() => {
      setMilestoneConfetti(false);
    }, durationMs);
  }, []);

  const triggerCheer = useCallback(
    (nextStreak: number, customPhrase?: string) => {
      if (popupTimerRef.current !== null) window.clearTimeout(popupTimerRef.current);
      const isStreakBlast = nextStreak >= 2;
      const phrase =
        customPhrase ??
        (isStreakBlast
          ? nextStreak >= 5
            ? `Unstoppable! x${nextStreak}`
            : `Keep going! x${nextStreak}`
          : GOOD_JOB_PHRASES[Math.floor(Math.random() * GOOD_JOB_PHRASES.length)]);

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
        triggerConfetti(2200);
      }
    },
    [triggerConfetti]
  );

  const scheduleQuestionAdvance = useCallback(
    (
      nextCorrect: number,
      nextChallengesCompleted: number,
      wasChallenge: boolean
    ) => {
      const nextLvInfo = getSoloLevelInfo(nextCorrect);
      const shouldSpawnChallenge =
        gameId !== 'math_sprint' &&
        !wasChallenge &&
        nextCorrect > 0 &&
        nextCorrect % 4 === 0;

      const delayMs = gameId === 'math_sprint' ? 220 : 280;

      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      advanceTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
        setQuestionLocked(false);

        if (shouldSpawnChallenge) {
          const nextChallenge = createSoloChallenge(
            nextLvInfo.level,
            nextChallengesCompleted
          );
          setActiveChallenge(nextChallenge);
          setChallengeTimeLeft(nextChallenge.timeLimitSec ?? 0);
        } else {
          setActiveChallenge(null);
          spawnNextRegularQuestion(nextLvInfo.level, nextCorrect);
        }
      }, delayMs);
    },
    [gameId, spawnNextRegularQuestion]
  );

  const registerSuccess = useCallback(
    ({
      msg = 'Good job!',
      pointsEarned = 1,
      wasChallenge = false,
      advanceImmediately = true,
    }: {
      msg?: string;
      pointsEarned?: number;
      wasChallenge?: boolean;
      advanceImmediately?: boolean;
    }) => {
      const nextStreak = streak + 1;
      const nextCorrect = correctCount + 1;
      const nextChallenges = challengesCompleted + (wasChallenge ? 1 : 0);

      setWrongStreak(0);
      setQuestionElapsedSec(0);
      setMusicTempoMultiplier(1);

      const prevLv = getSoloLevelInfo(correctCount);
      const nextLv = getSoloLevelInfo(nextCorrect);
      const leveledUp = nextLv.level > prevLv.level;

      // Check active task completion
      let taskBonus = 0;
      const currentTask = SOLO_TASK_SEQUENCE[taskIdx % SOLO_TASK_SEQUENCE.length];
      let completedTaskNow = false;

      if (currentTask.kind === 'solve') {
        completedTaskNow = nextCorrect - taskBaseline.correct >= currentTask.target;
      } else if (currentTask.kind === 'streak') {
        completedTaskNow = nextStreak >= currentTask.target;
      } else if (currentTask.kind === 'challenge') {
        completedTaskNow =
          nextChallenges - taskBaseline.challenges >= currentTask.target;
      } else if (currentTask.kind === 'points') {
        completedTaskNow =
          score + pointsEarned - taskBaseline.points >= currentTask.target;
      }

      if (completedTaskNow) {
        taskBonus = currentTask.bonusPoints;
      }

      const totalAddedPoints = pointsEarned + taskBonus;
      const nextScore = score + totalAddedPoints;

      playPullSound(true, muted);
      if (leveledUp || completedTaskNow || wasChallenge) {
        playStreakBlastSound(Math.max(3, nextStreak), muted);
        triggerConfetti(2400);
      } else if (nextStreak >= 2) {
        playStreakBlastSound(nextStreak, muted);
      }

      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setStreak(nextStreak);
      if (wasChallenge) {
        setChallengesCompleted(nextChallenges);
      }
      setFeedback({ ok: true, text: msg });

      if (completedTaskNow) {
        setTaskBanner(`Task Done! +${taskBonus} Bonus Pts`);
        setTaskIdx((i) => i + 1);
        setTaskBaseline({
          correct: nextCorrect,
          points: nextScore,
          challenges: nextChallenges,
        });
        if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = window.setTimeout(() => {
          setTaskBanner(null);
          setLevelUpBanner(null);
        }, 2400);
      }

      if (leveledUp) {
        setLevelUpBanner(`Level ${nextLv.level}: ${nextLv.title}!`);
        if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = window.setTimeout(() => {
          setTaskBanner(null);
          setLevelUpBanner(null);
        }, 2500);
      }

      triggerCheer(
        nextStreak,
        leveledUp
          ? `Level ${nextLv.level}!`
          : wasChallenge
          ? `+${pointsEarned} Bonus!`
          : undefined
      );

      if (advanceImmediately) {
        setQuestionLocked(true);
        scheduleQuestionAdvance(nextCorrect, nextChallenges, wasChallenge);
      }
    },
    [
      challengesCompleted,
      correctCount,
      muted,
      scheduleQuestionAdvance,
      score,
      streak,
      taskBaseline.challenges,
      taskBaseline.correct,
      taskBaseline.points,
      taskIdx,
      triggerCheer,
      triggerConfetti,
    ]
  );

  const handleWrong = useCallback(
    (msg = 'Try again!', advanceOnWrong = false) => {
      const nextWrongStreak = wrongStreak + 1;
      playWrongSound(muted);
      setStreak(0);
      setWrongStreak(nextWrongStreak);

      if (nextWrongStreak >= 2) {
        clearEffectTimers();
        setMusicTempoMultiplier(1);
        stopBackgroundMusic();
        setQuestionLocked(true);
        setFeedback({ ok: false, text: 'Two wrong answers in a row!' });
        setGameOverReason('wrong_streak');
        return;
      }

      setFeedback({ ok: false, text: `${msg} (1 wrong left!)` });

      if (advanceOnWrong) {
        setQuestionLocked(true);
        if (advanceTimerRef.current !== null) {
          window.clearTimeout(advanceTimerRef.current);
        }
        advanceTimerRef.current = window.setTimeout(() => {
          setFeedback(null);
          setQuestionLocked(false);
          spawnNextRegularQuestion(levelInfo.level, correctCount);
        }, 420);
      }
    },
    [
      clearEffectTimers,
      correctCount,
      levelInfo.level,
      muted,
      spawnNextRegularQuestion,
      wrongStreak,
    ]
  );

  // Capture-phase tap guard inside <main>: prevents accidental double-tap from hitting current OR next question
  const handleMainClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    const btn = target?.closest('button');
    if (!btn) return;

    if (btn.dataset.bypassTapGuard === 'true') return;

    if (questionLocked || isGameOver) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }

    const now = performance.now();
    const slot = btn.dataset.tapSlot ?? btn.textContent?.trim() ?? null;

    if (now - questionAppearedAtRef.current < 420) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }

    if (
      slot !== null &&
      lastTapRef.current.slot === slot &&
      now - lastTapRef.current.time < 720
    ) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }

    const isSameMultiStepQuestion =
      gameId === 'number_order' &&
      !activeChallenge &&
      lastTapRef.current.questionId === currentQuestionId &&
      lastTapRef.current.slot !== slot;

    if (!isSameMultiStepQuestion && now - lastTapRef.current.time < 420) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }

    lastTapRef.current = { time: now, slot, questionId: currentQuestionId };
  };

  const taskPct = Math.min(
    100,
    Math.round((activeTaskProgress / Math.max(1, activeTask.target)) * 100)
  );

  const livesLeft = Math.max(0, 2 - wrongStreak);

  return (
    <div
      onDoubleClick={(e) => e.preventDefault()}
      className="relative h-full w-full overflow-hidden bg-[linear-gradient(135deg,#dbeafe_0%,#fef9c3_48%,#fce7f3_100%)] flex flex-col select-none"
    >
      {showCountdown && (
        <CountdownSplash
          gameId={gameId}
          muted={muted}
          onBegin={onStartPlay}
          onComplete={() => setShowCountdown(false)}
          onBack={onBackToGallery}
          backLabel="All Games"
        />
      )}
      <ConfettiShower
        active={gameOverReason === 'sprint_time' || milestoneConfetti}
      />
      <CelebrationBurstOverlay popup={cheerPopup} />

      {/* Top Bar */}
      <header className="relative z-20 flex items-center justify-between gap-2 sm:gap-3 px-3 py-2 md:px-6 md:py-3 compact-landscape:py-1 compact-landscape:px-3 bg-white/90 backdrop-blur-sm border-b border-slate-200 shrink-0">
        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            playBackSound(muted);
            onBackToGallery();
          }}
          className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-2.5 compact-landscape:py-1 compact-landscape:px-2.5 rounded-xl sm:rounded-2xl border-2 border-amber-500 border-b-[4px] border-b-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-400 hover:to-amber-500 font-display text-xs sm:text-base md:text-lg compact-landscape:text-xs font-extrabold text-amber-950 shadow-sm active:translate-y-0.5 cursor-pointer whitespace-nowrap transition-all"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 compact-landscape:w-3.5 compact-landscape:h-3.5 stroke-[2.75]" />
          <span>All Games</span>
        </motion.button>

        <div className="flex items-center gap-2 md:gap-2.5 min-w-0">
          <img
            src="/logo.png"
            alt="Kids Math Games"
            className="w-8 h-8 sm:w-11 sm:h-11 md:w-13 md:h-13 compact-landscape:w-7 compact-landscape:h-7 shrink-0"
          />
          <h1 className="font-display text-base sm:text-xl md:text-2xl lg:text-3xl compact-landscape:text-sm font-extrabold text-slate-900 truncate">
            {GAME_TITLES[gameId]}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3.5 text-xs sm:text-sm md:text-base lg:text-lg compact-landscape:text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap">
          {/* 2-Strike Hearts */}
          <div
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg border ${
              wrongStreak === 1
                ? 'bg-rose-50 border-rose-300 animate-pulse'
                : 'bg-slate-50 border-slate-200'
            }`}
            title="2 wrong answers in a row ends the game"
          >
            {[0, 1].map((idx) => (
              <Heart
                key={idx}
                className={`w-3.5 h-3.5 md:w-4 md:h-4 ${
                  idx < livesLeft
                    ? 'text-rose-500 fill-rose-500'
                    : 'text-slate-300 fill-slate-200'
                }`}
              />
            ))}
          </div>

          <span className="text-blue-700 font-extrabold">Pts {score}</span>

          {gameId === 'math_sprint' ? (
            <span
              className={
                timeLeft <= 15
                  ? 'text-rose-600 font-extrabold animate-pulse'
                  : 'text-violet-700 font-bold'
              }
            >
              {timeLeft}s
            </span>
          ) : (
            <span
              className={`hidden sm:inline-flex items-center gap-1 ${
                streak >= 2 ? 'text-rose-600 font-bold' : ''
              }`}
            >
              {streak >= 2 && (
                <Flame className="w-3.5 h-3.5 md:w-5 md:h-5 fill-amber-400 text-rose-500" />
              )}
              {streak} streak
            </span>
          )}

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Turn off background music' : 'Turn on background music'}
            title={musicEnabled ? 'Music On' : 'Music Off'}
            className={`inline-flex items-center justify-center w-8 h-8 md:w-10 md:h-10 compact-landscape:w-7 compact-landscape:h-7 rounded-lg md:rounded-xl border cursor-pointer transition-colors ${
              musicEnabled && !muted
                ? 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100'
                : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <Music className="w-4 h-4 compact-landscape:w-3.5 compact-landscape:h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound(!muted);
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center justify-center w-8 h-8 md:w-10 md:h-10 compact-landscape:w-7 compact-landscape:h-7 rounded-lg md:rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 compact-landscape:w-3.5 compact-landscape:h-3.5" />
            ) : (
              <Volume2 className="w-4 h-4 compact-landscape:w-3.5 compact-landscape:h-3.5" />
            )}
          </button>
        </div>
      </header>

      {/* Active Mini-Game Card (Zero-Scroll Full-Screen Coverage) */}
      <main
        onClickCapture={handleMainClickCapture}
        className="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 md:p-6 compact-landscape:p-1.5 overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`w-full h-full max-w-md md:max-w-2xl lg:max-w-3xl compact-landscape:max-w-none max-h-full overflow-hidden rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-sm border-2 shadow-xl p-3 sm:p-6 md:p-7 compact-landscape:p-2.5 flex flex-col gap-2 sm:gap-3.5 md:gap-4 compact-landscape:gap-1.5 text-center transition-colors ${
            isHurrying ? 'border-rose-400 ring-4 ring-rose-400/25' : 'border-white'
          }`}
        >
          {/* Compact Progression Strip: Level, Active Task, Milestones & Hurry Indicator */}
          <div className="flex flex-col gap-1.5 compact-landscape:gap-1 bg-slate-50/90 border border-slate-200/80 rounded-xl sm:rounded-2xl px-2.5 py-1.5 md:px-4 md:py-2 compact-landscape:py-1 compact-landscape:px-2.5 text-left shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] md:text-xs font-extrabold whitespace-nowrap ${levelInfo.badgeClass}`}
                >
                  <Sparkles className="w-3 h-3 shrink-0" />
                  Lv {levelInfo.level} · {levelInfo.title}
                </span>

                {isHurrying ? (
                  <motion.span
                    animate={{ scale: [1, 1.07, 1] }}
                    transition={{ repeat: Infinity, duration: 0.65 }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] md:text-xs font-extrabold whitespace-nowrap shadow-xs"
                  >
                    <Clock className="w-3 h-3 shrink-0" />
                    Hurry Up! {questionElapsedSec}s
                  </motion.span>
                ) : (
                  <div className="hidden sm:flex items-center gap-1.5 w-20 md:w-24">
                    <div className="h-2 flex-1 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all duration-300"
                        style={{ width: `${levelInfo.progressPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Milestone Badges */}
              <div className="flex items-center gap-1 shrink-0">
                {SOLO_MILESTONES.map((m) => {
                  const unlocked = score >= m.points;
                  return (
                    <span
                      key={m.points}
                      title={`${m.label} Milestone (${m.points} pts)`}
                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] md:text-xs font-bold border transition-all ${
                        unlocked
                          ? 'bg-amber-100 border-amber-300 text-amber-900'
                          : 'bg-white border-slate-200 text-slate-400'
                      }`}
                    >
                      <Trophy
                        className={`w-3 h-3 ${
                          unlocked ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                      {m.points}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Active Task Row */}
            <div className="flex items-center justify-between gap-2 text-[11px] md:text-xs">
              <div className="flex items-center gap-1 min-w-0 font-semibold text-slate-700">
                <Target className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="font-bold text-slate-900 truncate">
                  {activeTask.title}:
                </span>
                <span className="truncate text-slate-600">{activeTask.description}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="w-12 sm:w-20 h-1.5 sm:h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-300"
                    style={{ width: `${taskPct}%` }}
                  />
                </div>
                <span className="font-extrabold text-indigo-700 tabular-nums">
                  {activeTaskProgress}/{activeTask.target}
                </span>
              </div>
            </div>

            {(levelUpBanner || taskBanner) && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {levelUpBanner && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-[11px] font-extrabold">
                    <Award className="w-3 h-3" />
                    LEVEL UP! {levelUpBanner}
                  </span>
                )}
                {taskBanner && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold">
                    <CheckCircle2 className="w-3 h-3" />
                    {taskBanner}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* GAME STAGE: Vertical on Portrait/Desktop, 2-Column Side-by-Side on Compact Landscape Mobile (Zero Scroll) */}
          <div className="flex-1 min-h-0 flex flex-col gap-2 sm:gap-3 md:gap-4 compact-landscape:grid compact-landscape:grid-cols-2 compact-landscape:gap-2.5 compact-landscape:items-stretch">
            {/* SURPRISE MID-GAME BONUS CHALLENGE */}
            {activeChallenge && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div
                    className={`rounded-2xl text-white py-4 px-4 md:py-7 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 compact-landscape:px-3 shadow-md ${
                      activeChallenge.kind === 'lightning'
                        ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500'
                        : activeChallenge.kind === 'boss'
                        ? 'bg-gradient-to-br from-violet-700 via-purple-600 to-fuchsia-600'
                        : activeChallenge.kind === 'odd_one_out'
                        ? 'bg-gradient-to-br from-cyan-600 to-blue-600'
                        : 'bg-gradient-to-br from-emerald-600 to-teal-600'
                    }`}
                  >
                    <div className="inline-flex items-center justify-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] md:text-sm font-extrabold mb-1.5 mx-auto">
                      <Zap className="w-3.5 h-3.5 fill-amber-200 text-amber-100" />
                      <span>{activeChallenge.badgeText}</span>
                    </div>
                    <p className="text-xs md:text-base font-bold text-white/90 mb-1">
                      {activeChallenge.title}
                    </p>
                    <div
                      className={`font-display font-extrabold tabular-nums leading-tight ${
                        activeChallenge.prompt.length > 26
                          ? 'text-lg sm:text-2xl md:text-3xl compact-landscape:text-base'
                          : 'text-2xl sm:text-4xl md:text-5xl compact-landscape:text-2xl'
                      }`}
                    >
                      {activeChallenge.prompt}
                    </div>

                    {activeChallenge.kind === 'lightning' &&
                      activeChallenge.timeLimitSec && (
                        <div className="mt-2.5 w-full max-w-xs mx-auto">
                          <div className="flex justify-between text-[11px] font-bold text-white/90 mb-1">
                            <span>Speed Timer</span>
                            <span>{challengeTimeLeft}s</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-black/25 overflow-hidden">
                            <div
                              className="h-full bg-yellow-300 transition-all duration-300"
                              style={{
                                width: `${Math.round(
                                  (challengeTimeLeft / activeChallenge.timeLimitSec) * 100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                  </div>

                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-base font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 shrink-0" />
                        )}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {activeChallenge.options.map((opt, idx) => (
                    <button
                      key={`${activeChallenge.id}-${opt}`}
                      type="button"
                      data-tap-slot={`chl-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === activeChallenge.answer) {
                          registerSuccess({
                            msg: `Challenge Cleared! +${activeChallenge.bonusPoints} Pts`,
                            pointsEarned: activeChallenge.bonusPoints,
                            wasChallenge: true,
                          });
                        } else {
                          handleWrong(activeChallenge.hint, false);
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* REGULAR GAMES */}
            {!activeChallenge && gameId === 'missing_number' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white py-5 px-4 md:py-8 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5">
                      Fill in the missing number
                    </p>
                    <div className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl compact-landscape:text-2xl font-extrabold tabular-nums">
                      {missingQ.equationDisplay}
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {missingQ.options.map((opt, idx) => (
                    <button
                      key={`${missingQ.id}-${opt}`}
                      type="button"
                      data-tap-slot={`opt-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === missingQ.missing) {
                          registerSuccess({ msg: 'Good job!' });
                        } else {
                          handleWrong('Not quite, try again!');
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'true_false' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white py-5 px-4 md:py-8 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5">
                      Is this equation true or false?
                    </p>
                    <div className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl compact-landscape:text-2xl font-extrabold tabular-nums">
                      {tfItem.expression}
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  <button
                    type="button"
                    data-tap-slot="tf-true"
                    disabled={questionLocked}
                    onDoubleClick={(e) => e.preventDefault()}
                    onClick={() => {
                      if (tfItem.isCorrect) {
                        registerSuccess({ msg: 'Awesome!' });
                      } else {
                        handleWrong('Oops, that was false!', true);
                      }
                    }}
                    className="min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-emerald-400 border-b-4 md:border-b-[6px] border-b-emerald-600 bg-emerald-50 hover:bg-emerald-100 font-display text-xl md:text-3xl lg:text-4xl font-extrabold text-emerald-800 cursor-pointer transition-all active:translate-y-0.5"
                  >
                    True
                  </button>
                  <button
                    type="button"
                    data-tap-slot="tf-false"
                    disabled={questionLocked}
                    onDoubleClick={(e) => e.preventDefault()}
                    onClick={() => {
                      if (!tfItem.isCorrect) {
                        registerSuccess({ msg: 'Awesome!' });
                      } else {
                        handleWrong('Oops, that was true!', true);
                      }
                    }}
                    className="min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-rose-400 border-b-4 md:border-b-[6px] border-b-rose-600 bg-rose-50 hover:bg-rose-100 font-display text-xl md:text-3xl lg:text-4xl font-extrabold text-rose-800 cursor-pointer transition-all active:translate-y-0.5"
                  >
                    False
                  </button>
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'math_sprint' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div
                    className={`rounded-2xl text-white py-5 px-4 md:py-8 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md ${
                      sprintIsBonus
                        ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500'
                        : 'bg-gradient-to-br from-violet-600 to-fuchsia-500'
                    }`}
                  >
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/95 mb-1.5 flex items-center justify-center gap-1.5">
                      {sprintIsBonus ? (
                        <>
                          <Zap className="w-4 h-4 fill-yellow-200 text-yellow-100" />
                          <span>⚡ Bonus! +2 Pts &amp; +3s</span>
                        </>
                      ) : (
                        <span>Solve as many as you can!</span>
                      )}
                    </p>
                    <div className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl compact-landscape:text-2xl font-extrabold tabular-nums">
                      {sprintQ.a} {sprintQ.operator} {sprintQ.b} = ?
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {sprintQ.options.map((opt, idx) => (
                    <button
                      key={`${sprintQ.id}-${opt}`}
                      type="button"
                      data-tap-slot={`opt-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === sprintQ.answer) {
                          if (sprintIsBonus) {
                            setTimeLeft((t) => t + 3);
                            registerSuccess({
                              msg: '⚡ +2 Pts & +3s!',
                              pointsEarned: 2,
                              wasChallenge: true,
                            });
                          } else {
                            registerSuccess({ msg: 'Good job!' });
                          }
                        } else {
                          handleWrong('Try again!');
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'compare_numbers' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white py-5 px-4 md:py-8 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2">
                      Pick the right sign
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 md:gap-5 font-display text-2xl sm:text-4xl md:text-5xl lg:text-6xl compact-landscape:text-2xl font-extrabold tabular-nums">
                      <span>{compareQ.leftLabel}</span>
                      <span className="inline-flex items-center justify-center w-10 h-10 md:w-16 md:h-16 compact-landscape:w-9 compact-landscape:h-9 rounded-xl md:rounded-2xl bg-white text-sky-700">
                        ?
                      </span>
                      <span>{compareQ.rightLabel}</span>
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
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
                      data-tap-slot={`cmp-${sym}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (sym === compareQ.answer) {
                          registerSuccess({ msg: 'Great job!' });
                        } else {
                          handleWrong('Check both sides again!');
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${cls} flex flex-col items-center justify-center cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      <span className="font-display text-2xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-none">
                        {sym}
                      </span>
                      <span className="mt-1 text-[11px] md:text-sm lg:text-base font-semibold text-slate-600">
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'number_order' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 text-white py-4 px-3 md:py-7 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/95 mb-2">
                      {orderQ.direction === 'asc'
                        ? 'Tap SMALLEST to LARGEST'
                        : '🔄 Reverse! Tap LARGEST to SMALLEST'}
                    </p>
                    <div className="flex items-center justify-center gap-1.5 md:gap-3">
                      {orderQ.targetOrder.map((num, idx) => {
                        const picked = orderPicked[idx];
                        return (
                          <div
                            key={num}
                            className={`w-11 h-10 sm:w-12 sm:h-11 md:w-16 md:h-16 compact-landscape:w-10 compact-landscape:h-9 rounded-xl border-2 flex items-center justify-center font-display text-base sm:text-xl md:text-2xl compact-landscape:text-sm font-extrabold tabular-nums ${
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
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {orderQ.numbers.map((num, idx) => {
                    const alreadyPicked = orderPicked.includes(num);
                    return (
                      <button
                        key={`${orderQ.id}-${num}`}
                        type="button"
                        data-tap-slot={`ord-${idx}`}
                        disabled={alreadyPicked || questionLocked}
                        onDoubleClick={(e) => e.preventDefault()}
                        onClick={() => {
                          const expectedNext = orderQ.targetOrder[orderPicked.length];
                          if (num === expectedNext) {
                            const nextPicked = [...orderPicked, num];
                            if (nextPicked.length === orderQ.targetOrder.length) {
                              setOrderPicked(nextPicked);
                              registerSuccess({ msg: 'Awesome order!' });
                            } else {
                              playClickSound(muted);
                              setOrderPicked(nextPicked);
                              setFeedback({ ok: true, text: 'Keep going!' });
                            }
                          } else {
                            handleWrong(
                              orderQ.direction === 'asc'
                                ? 'Find the smallest left!'
                                : 'Find the largest left!'
                            );
                          }
                        }}
                        className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] font-display text-2xl md:text-3xl lg:text-4xl font-extrabold tabular-nums transition-all ${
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

            {!activeChallenge && gameId === 'count_stars' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-900 border border-indigo-700 py-4 px-3 md:py-7 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-sky-200 mb-2">
                      {starsQ.targetColor === 'gold'
                        ? 'How many GOLD stars do you see?'
                        : 'How many stars do you see?'}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-1.5 md:gap-3 max-w-[260px] md:max-w-[440px] mx-auto">
                      {starsQ.stars.map((color, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 md:w-8 md:h-8 compact-landscape:w-4 compact-landscape:h-4 drop-shadow-xs ${
                            color === 'gold'
                              ? 'text-amber-300 fill-amber-300'
                              : 'text-sky-400 fill-sky-400 opacity-85'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {starsQ.options.map((opt, idx) => (
                    <button
                      key={`${starsQ.id}-${opt}`}
                      type="button"
                      data-tap-slot={`opt-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === starsQ.answer) {
                          registerSuccess({ msg: 'Great counting!' });
                        } else {
                          handleWrong(
                            starsQ.targetColor === 'gold'
                              ? 'Count ONLY the gold stars!'
                              : 'Count them one by one!'
                          );
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'make_ten' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white py-5 px-4 md:py-8 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5">
                      Which number makes {makeTenQ.target}?
                    </p>
                    <div className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl compact-landscape:text-2xl font-extrabold tabular-nums">
                      {makeTenQ.given} + [ ? ] = {makeTenQ.target}
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {makeTenQ.options.map((opt, idx) => (
                    <button
                      key={`${makeTenQ.id}-${opt}`}
                      type="button"
                      data-tap-slot={`opt-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === makeTenQ.answer) {
                          registerSuccess({
                            msg: `${makeTenQ.given} + ${opt} = ${makeTenQ.target}!`,
                          });
                        } else {
                          handleWrong('Try another partner!');
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'skip_count' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 text-white py-5 px-3 md:py-8 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2">
                      {skipQ.backward
                        ? `Counting BACK by ${skipQ.step}s — fill the ?`
                        : `Counting by ${skipQ.step}s — fill the ?`}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-1.5 md:gap-3 font-display text-2xl sm:text-3xl md:text-4xl compact-landscape:text-xl font-extrabold tabular-nums">
                      {skipQ.displaySequence.map((num, i) => (
                        <span
                          key={i}
                          className={`px-2 py-1 md:px-4 md:py-2 rounded-xl ${
                            num === '?' ? 'bg-white text-teal-700' : 'bg-white/20'
                          }`}
                        >
                          {num}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {skipQ.options.map((opt, idx) => (
                    <button
                      key={`${skipQ.id}-${opt}`}
                      type="button"
                      data-tap-slot={`opt-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === skipQ.answer) {
                          registerSuccess({ msg: 'Awesome pattern!' });
                        } else {
                          handleWrong(
                            skipQ.backward
                              ? `Subtract ${skipQ.step} each step!`
                              : `Add ${skipQ.step} each step!`
                          );
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'even_odd' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 text-white py-6 px-4 md:py-9 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5">
                      Is the result Even or Odd?
                    </p>
                    <div className="font-display text-4xl sm:text-5xl md:text-7xl compact-landscape:text-3xl font-extrabold tabular-nums">
                      {evenOddQ.displayText}
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  <button
                    type="button"
                    data-tap-slot="eo-even"
                    disabled={questionLocked}
                    onDoubleClick={(e) => e.preventDefault()}
                    onClick={() => {
                      if (evenOddQ.isEven) {
                        registerSuccess({ msg: 'Yes, it is Even!' });
                      } else {
                        handleWrong('Look at the last digit!', true);
                      }
                    }}
                    className="min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-blue-400 border-b-4 md:border-b-[6px] border-b-blue-600 bg-blue-50 hover:bg-blue-100 font-display text-xl md:text-3xl lg:text-4xl font-extrabold text-blue-800 cursor-pointer transition-all active:translate-y-0.5"
                  >
                    Even
                  </button>
                  <button
                    type="button"
                    data-tap-slot="eo-odd"
                    disabled={questionLocked}
                    onDoubleClick={(e) => e.preventDefault()}
                    onClick={() => {
                      if (!evenOddQ.isEven) {
                        registerSuccess({ msg: 'Yes, it is Odd!' });
                      } else {
                        handleWrong('Look at the last digit!', true);
                      }
                    }}
                    className="min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-pink-400 border-b-4 md:border-b-[6px] border-b-pink-600 bg-pink-50 hover:bg-pink-100 font-display text-xl md:text-3xl lg:text-4xl font-extrabold text-pink-800 cursor-pointer transition-all active:translate-y-0.5"
                  >
                    Odd
                  </button>
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'shape_sides' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-fuchsia-600 to-purple-600 text-white py-4 px-4 md:py-6 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md flex flex-col items-center">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2">
                      How many sides does this {shapeQ.name} have?
                    </p>
                    <div className="w-24 h-24 md:w-36 md:h-36 compact-landscape:w-20 compact-landscape:h-20 rounded-2xl bg-white/95 flex items-center justify-center shadow-inner">
                      <svg viewBox="0 0 100 100" className="w-20 h-20 md:w-32 md:h-32 compact-landscape:w-16 compact-landscape:h-16" role="img" aria-label={shapeQ.name}>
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
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {shapeQ.options.map((opt, idx) => (
                    <button
                      key={`${shapeQ.id}-${opt}`}
                      type="button"
                      data-tap-slot={`opt-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === shapeQ.sides) {
                          registerSuccess({ msg: `A ${shapeQ.name} has ${opt} sides!` });
                        } else {
                          handleWrong('Count each straight edge!');
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'double_it' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 text-white py-5 px-4 md:py-8 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-2">
                      {doubleQ.promptLabel}
                    </p>
                    <div className="flex items-center justify-center gap-2.5 md:gap-5 font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl compact-landscape:text-2xl font-extrabold tabular-nums">
                      <span className="px-3 py-1 md:px-5 md:py-2 rounded-xl bg-white/20">
                        {doubleQ.expression}
                      </span>
                      <span>=</span>
                      <span className="px-3 py-1 md:px-5 md:py-2 rounded-xl bg-white text-rose-600">?</span>
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {doubleQ.options.map((opt, idx) => (
                    <button
                      key={`${doubleQ.id}-${opt}`}
                      type="button"
                      data-tap-slot={`opt-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === doubleQ.answer) {
                          registerSuccess({ msg: `Nice! ${doubleQ.expression} = ${opt}` });
                        } else {
                          handleWrong('Think step by step!');
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {!activeChallenge && gameId === 'clock_time' && (
              <>
                <div className="flex flex-col justify-center gap-1.5 min-h-0 compact-landscape:h-full">
                  <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white py-4 px-4 md:py-6 md:px-6 compact-landscape:flex-1 compact-landscape:flex compact-landscape:flex-col compact-landscape:justify-center compact-landscape:py-2 shadow-md flex flex-col items-center">
                    <p className="text-xs md:text-base lg:text-lg font-semibold text-white/90 mb-1.5">
                      What time does the clock show?
                    </p>
                    <div className="w-24 h-24 md:w-36 md:h-36 lg:w-44 lg:h-44 compact-landscape:w-20 compact-landscape:h-20 rounded-full bg-white border-4 border-blue-200 shadow-inner flex items-center justify-center">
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
                          x2={60 + 34 * Math.cos((clockQ.minute * Math.PI) / 30 - Math.PI / 2)}
                          y2={60 + 34 * Math.sin((clockQ.minute * Math.PI) / 30 - Math.PI / 2)}
                          stroke="#2563eb"
                          strokeWidth={3.5}
                          strokeLinecap="round"
                        />
                        <circle cx={60} cy={60} r={4} fill="#0f172a" />
                      </svg>
                    </div>
                  </div>
                  <div className="h-6 compact-landscape:h-5 flex items-center justify-center shrink-0">
                    {feedback && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-lg font-extrabold ${
                          feedback.ok ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                        <span className="truncate">{feedback.text}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 md:gap-4 flex-1 min-h-0 compact-landscape:h-full">
                  {clockQ.options.map((opt, idx) => (
                    <button
                      key={`${clockQ.id}-${opt}`}
                      type="button"
                      data-tap-slot={`opt-${idx}`}
                      disabled={questionLocked}
                      onDoubleClick={(e) => e.preventDefault()}
                      onClick={() => {
                        if (opt === clockQ.label) {
                          registerSuccess({ msg: `Great! It is ${opt}!` });
                        } else {
                          handleWrong('Check the short red hour hand!');
                        }
                      }}
                      className={`min-h-0 h-full rounded-xl md:rounded-2xl border-2 border-b-4 md:border-b-[6px] ${TILE_COLORS[idx % TILE_COLORS.length]} font-display text-2xl md:text-3xl lg:text-4xl font-extrabold text-slate-900 tabular-nums cursor-pointer transition-all active:translate-y-0.5`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </motion.div>
      </main>

      {/* GAME OVER POPUP (2 wrong answers in a row OR Sprint Time's Up) */}
      {isGameOver && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="solo-gameover-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-md p-3"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="w-full max-w-md compact-landscape:max-w-lg rounded-3xl bg-white border-4 border-white shadow-2xl p-5 sm:p-7 compact-landscape:p-4 text-center flex flex-col gap-3 sm:gap-4 compact-landscape:gap-2.5"
          >
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`w-14 h-14 compact-landscape:w-11 compact-landscape:h-11 rounded-2xl flex items-center justify-center ${
                  gameOverReason === 'sprint_time'
                    ? 'bg-violet-100 text-violet-600'
                    : 'bg-rose-100 text-rose-600'
                }`}
              >
                {gameOverReason === 'sprint_time' ? (
                  <Trophy className="w-7 h-7 compact-landscape:w-6 compact-landscape:h-6" />
                ) : (
                  <AlertCircle className="w-7 h-7 compact-landscape:w-6 compact-landscape:h-6" />
                )}
              </div>

              <h2
                id="solo-gameover-title"
                className={`font-display text-2xl sm:text-4xl compact-landscape:text-2xl font-extrabold ${
                  gameOverReason === 'sprint_time'
                    ? 'text-violet-700'
                    : 'text-rose-700'
                }`}
              >
                {gameOverReason === 'sprint_time' ? "Time's Up!" : 'Game Over!'}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-600">
                {gameOverReason === 'sprint_time'
                  ? 'Awesome 60-second sprint!'
                  : 'Oops! Two wrong answers in a row ended this round.'}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 sm:p-4 compact-landscape:p-2.5 grid grid-cols-3 gap-2 tabular-nums">
              <div>
                <div className="text-[11px] font-bold text-slate-500">Final Score</div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-blue-700">
                  {score}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-500">Level</div>
                <div className="font-display text-xl sm:text-2xl font-extrabold text-violet-700">
                  Lv {levelInfo.level}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-500">Solved</div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-700">
                  {correctCount}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                data-bypass-tap-guard="true"
                onClick={() => {
                  playClickSound(muted);
                  resetGame(true);
                }}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 border-b-4 border-emerald-700 text-white font-display text-base sm:text-lg font-extrabold cursor-pointer active:translate-y-0.5 transition-all"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Start New Game</span>
              </button>
              <button
                type="button"
                data-bypass-tap-guard="true"
                onClick={() => {
                  playBackSound(muted);
                  onBackToGallery();
                }}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-amber-300 hover:bg-amber-400 border-b-4 border-amber-500 text-amber-950 font-display text-base sm:text-lg font-extrabold cursor-pointer active:translate-y-0.5 transition-all"
              >
                <LayoutGrid className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>All Games</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
