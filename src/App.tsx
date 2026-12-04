import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppGallery,
  type GalleryGameId,
  type TwoPlayerGameId,
} from './components/AppGallery';
import { BonusMathGames } from './components/BonusMathGames';
import { PlayerPanel, type PlayerFeedback } from './components/PlayerPanel';
import { TugOfWarArena, type PullEvent } from './components/TugOfWarArena';
import { TwoPlayerRaceArena } from './components/TwoPlayerRaceArena';
import { TitleMenuOverlay, VictoryOverlay } from './components/GameOverlays';
import { type CheerPopup } from './components/CelebrationBurst';
import { CountdownSplash } from './components/CountdownSplash';
import {
  generateQuestionForGame,
  type BotSpeed,
  type DifficultyLevel,
  type GameMode,
  type MathOperator,
  type MathQuestion,
} from './utils/mathQuestions';
import {
  playBackSound,
  playClickSound,
  playPullSound,
  playStreakBlastSound,
  playVictoryFanfare,
  playWrongSound,
  startBackgroundMusic,
  stopBackgroundMusic,
} from './utils/sound';

import {
  exitFullscreenAndUnlockOrientation,
  isMobilePortraitViewport,
  isMobileViewport,
  tryLockLandscapeOrientation,
} from './utils/orientation';

type GameState = 'TITLE_MENU' | 'COUNTDOWN' | 'PLAYING' | 'GAME_OVER';

const STORAGE_WINS_KEY = 'math_tug_of_war_wins_v1';
const STORAGE_MUTED_KEY = 'math_tug_of_war_muted_v1';
const STORAGE_MUSIC_KEY = 'math_tug_of_war_music_v1';

const BOT_DELAY_MS: Record<BotSpeed, number> = {
  gentle: 4600,
  steady: 3000,
  speedy: 1900,
};

function isTwoPlayerGame(id: 'gallery' | GalleryGameId): id is TwoPlayerGameId {
  return (
    id === 'tug_of_war' ||
    id === 'rocket_race' ||
    id === 'sack_race' ||
    id === 'frog_hop' ||
    id === 'balloon_race' ||
    id === 'boat_race' ||
    id === 'dino_dash' ||
    id === 'car_rally' ||
    id === 'pattern_match' ||
    id === 'step_count' ||
    id === 'times_table'
  );
}

function loadSavedWins(): { p1: number; p2: number } {
  try {
    const raw = localStorage.getItem(STORAGE_WINS_KEY);
    if (!raw) return { p1: 0, p2: 0 };
    const parsed = JSON.parse(raw) as { p1?: unknown; p2?: unknown };
    if (typeof parsed.p1 === 'number' && typeof parsed.p2 === 'number') {
      return { p1: parsed.p1, p2: parsed.p2 };
    }
  } catch {
    // Ignore storage failures
  }
  return { p1: 0, p2: 0 };
}

function loadSavedMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadSavedMusicEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_MUSIC_KEY) !== 'false';
  } catch {
    return true;
  }
}

export default function App() {
  const [activeApp, setActiveApp] = useState<'gallery' | GalleryGameId>('gallery');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [gameMode, setGameMode] = useState<GameMode>('pvp');
  const [botSpeed, setBotSpeed] = useState<BotSpeed>('steady');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('starter');
  const [enabledOperators, setEnabledOperators] = useState<MathOperator[]>(['+', '-']);
  const [maxSteps, setMaxSteps] = useState<number>(5);

  const [ropePosition, setRopePosition] = useState<number>(0);
  const [p1RaceProgress, setP1RaceProgress] = useState<number>(0);
  const [p2RaceProgress, setP2RaceProgress] = useState<number>(0);
  const [winner, setWinner] = useState<'p1' | 'p2' | null>(null);
  const [lastPull, setLastPull] = useState<PullEvent | null>(null);
  const [cheerPopup, setCheerPopup] = useState<CheerPopup | null>(null);

  const [p1Question, setP1Question] = useState<MathQuestion>(() =>
    generateQuestionForGame('tug_of_war', 'starter', ['+', '-'])
  );
  const [p2Question, setP2Question] = useState<MathQuestion>(() =>
    generateQuestionForGame('tug_of_war', 'starter', ['+', '-'])
  );

  const [p1Solved, setP1Solved] = useState(0);
  const [p2Solved, setP2Solved] = useState(0);
  const [p1Streak, setP1Streak] = useState(0);
  const [p2Streak, setP2Streak] = useState(0);

  const [p1Feedback, setP1Feedback] = useState<PlayerFeedback | null>(null);
  const [p2Feedback, setP2Feedback] = useState<PlayerFeedback | null>(null);
  const [p1LockedWrong, setP1LockedWrong] = useState(false);
  const [p2LockedWrong, setP2LockedWrong] = useState(false);

  const [botProgress, setBotProgress] = useState(0);

  const [matchWins, setMatchWins] = useState<{ p1: number; p2: number }>(loadSavedWins);
  const [muted, setMuted] = useState<boolean>(loadSavedMuted);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(loadSavedMusicEnabled);
  const [isMobilePortrait, setIsMobilePortrait] = useState<boolean>(
    isMobilePortraitViewport
  );
  const [soloLandscapeActive, setSoloLandscapeActive] = useState<boolean>(false);

  const pullTimeoutRef = useRef<number | null>(null);
  const cheerTimeoutRef = useRef<number | null>(null);
  const p1TimerRef = useRef<number | null>(null);
  const p2TimerRef = useRef<number | null>(null);
  const p1LastAnsweredIdRef = useRef<string | null>(null);
  const p2LastAnsweredIdRef = useRef<string | null>(null);
  const p1LastTapMsRef = useRef<number>(0);
  const p2LastTapMsRef = useRef<number>(0);
  const p1LastTapSlotRef = useRef<number | null>(null);
  const p2LastTapSlotRef = useRef<number | null>(null);
  const p1QuestionShownMsRef = useRef<number>(0);
  const p2QuestionShownMsRef = useRef<number>(0);

  const clearAllTimers = useCallback(() => {
    if (pullTimeoutRef.current !== null) {
      window.clearTimeout(pullTimeoutRef.current);
      pullTimeoutRef.current = null;
    }
    if (cheerTimeoutRef.current !== null) {
      window.clearTimeout(cheerTimeoutRef.current);
      cheerTimeoutRef.current = null;
    }
    if (p1TimerRef.current !== null) {
      window.clearTimeout(p1TimerRef.current);
      p1TimerRef.current = null;
    }
    if (p2TimerRef.current !== null) {
      window.clearTimeout(p2TimerRef.current);
      p2TimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const origin = window.location.origin;
    const currentUrl = `${origin}${window.location.pathname}`;
    const ensureMeta = (attr: 'property' | 'name', key: string, content: string) => {
      let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', currentUrl);
    ensureMeta('property', 'og:url', currentUrl);
    ensureMeta('property', 'og:image', `${origin}/og-image.jpg`);
    ensureMeta('name', 'twitter:image', `${origin}/og-image.jpg`);
  }, []);

  useEffect(() => {
    const preventDoubleClick = (e: MouseEvent) => {
      e.preventDefault();
    };
    const preventPinchZoom = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };
    const preventGesture = (e: Event) => {
      e.preventDefault();
    };

    document.addEventListener('dblclick', preventDoubleClick, { passive: false });
    document.addEventListener('touchstart', preventPinchZoom, { passive: false });
    document.addEventListener('gesturestart', preventGesture, { passive: false });

    const updateOrientation = () => {
      setIsMobilePortrait(isMobilePortraitViewport());
    };
    updateOrientation();
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    return () => {
      document.removeEventListener('dblclick', preventDoubleClick);
      document.removeEventListener('touchstart', preventPinchZoom);
      document.removeEventListener('gesturestart', preventGesture);
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
      clearAllTimers();
      stopBackgroundMusic();
    };
  }, [clearAllTimers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WINS_KEY, JSON.stringify(matchWins));
    } catch {
      // Ignore storage errors
    }
  }, [matchWins]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MUTED_KEY, String(muted));
    } catch {
      // Ignore storage errors
    }
  }, [muted]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MUSIC_KEY, String(musicEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [musicEnabled]);

  useEffect(() => {
    if (activeApp === 'gallery') {
      stopBackgroundMusic();
      return;
    }
    if (!isTwoPlayerGame(activeApp)) {
      return;
    }
    if (gameState === 'PLAYING' && !muted && musicEnabled) {
      startBackgroundMusic(activeApp, true);
    } else {
      stopBackgroundMusic();
    }
  }, [activeApp, gameState, musicEnabled, muted]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (!next) {
        playClickSound(false);
      }
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      playClickSound(muted);
      return next;
    });
  }, [muted]);

  const handleToggleOperator = useCallback(
    (op: MathOperator) => {
      playClickSound(muted);
      setEnabledOperators((prev) => {
        if (prev.includes(op)) {
          return prev.length > 1 ? prev.filter((item) => item !== op) : prev;
        }
        return [...prev, op];
      });
    },
    [muted]
  );

  const startNewRound = useCallback(() => {
    if (!isTwoPlayerGame(activeApp)) return;
    if (isMobileViewport()) {
      void tryLockLandscapeOrientation();
    }
    clearAllTimers();
    setRopePosition(0);
    setP1RaceProgress(0);
    setP2RaceProgress(0);
    setWinner(null);
    setLastPull(null);
    setCheerPopup(null);
    setP1Question(generateQuestionForGame(activeApp, difficulty, enabledOperators));
    setP2Question(generateQuestionForGame(activeApp, difficulty, enabledOperators));
    setP1Solved(0);
    setP2Solved(0);
    setP1Streak(0);
    setP2Streak(0);
    setP1Feedback(null);
    setP2Feedback(null);
    setP1LockedWrong(false);
    setP2LockedWrong(false);
    setBotProgress(0);
    p1LastAnsweredIdRef.current = null;
    p2LastAnsweredIdRef.current = null;
    p1LastTapMsRef.current = 0;
    p2LastTapMsRef.current = 0;
    p1LastTapSlotRef.current = null;
    p2LastTapSlotRef.current = null;
    p1QuestionShownMsRef.current = 0;
    p2QuestionShownMsRef.current = 0;
    setGameState('COUNTDOWN');
  }, [activeApp, clearAllTimers, difficulty, enabledOperators]);

  const triggerPullEffect = useCallback(
    (side: 'p1' | 'p2', nextStreak: number) => {
      if (pullTimeoutRef.current !== null) {
        window.clearTimeout(pullTimeoutRef.current);
      }
      if (cheerTimeoutRef.current !== null) {
        window.clearTimeout(cheerTimeoutRef.current);
      }
      setLastPull({ id: Date.now(), side });
      pullTimeoutRef.current = window.setTimeout(() => {
        setLastPull(null);
      }, 520);

      const phrases = ['Good job!', 'Awesome!', 'Super!', 'Way to go!', 'Nice!'];
      const isStreakBlast = nextStreak >= 2;
      const text = isStreakBlast
        ? nextStreak >= 4
          ? `Unstoppable! x${nextStreak}`
          : `Keep going! x${nextStreak}`
        : phrases[Math.floor(Math.random() * phrases.length)];

      setCheerPopup({
        id: Date.now(),
        side,
        text,
        streak: nextStreak,
        isStreakBlast,
      });
      cheerTimeoutRef.current = window.setTimeout(() => {
        setCheerPopup(null);
      }, 950);
    },
    []
  );

  const handleAnswer = useCallback(
    (
      side: 'p1' | 'p2',
      choice: number | string,
      slotIndex?: number,
      source: 'human' | 'bot' = 'human'
    ) => {
      if (gameState !== 'PLAYING' || winner !== null) return;
      if (!isTwoPlayerGame(activeApp)) return;

      const isP1 = side === 'p1';
      const question = isP1 ? p1Question : p2Question;
      const isLocked = isP1 ? p1LockedWrong : p2LockedWrong;
      const activeFeedback = isP1 ? p1Feedback : p2Feedback;
      if (isLocked || activeFeedback !== null) return;

      const answeredIdRef = isP1 ? p1LastAnsweredIdRef : p2LastAnsweredIdRef;
      const lastTapMsRef = isP1 ? p1LastTapMsRef : p2LastTapMsRef;
      const lastTapSlotRef = isP1 ? p1LastTapSlotRef : p2LastTapSlotRef;
      const questionShownMsRef = isP1
        ? p1QuestionShownMsRef
        : p2QuestionShownMsRef;
      const now = performance.now();

      // Prevent double-tap on the same question or spilling over to the next question
      if (answeredIdRef.current === question.id) return;
      if (source === 'human') {
        if (now - questionShownMsRef.current < 440) return;
        if (
          slotIndex !== undefined &&
          lastTapSlotRef.current === slotIndex &&
          now - lastTapMsRef.current < 720
        ) {
          return;
        }
        if (now - lastTapMsRef.current < 460) return;
        lastTapMsRef.current = now;
        lastTapSlotRef.current = slotIndex ?? null;
      }

      answeredIdRef.current = question.id;

      if (choice === question.answer) {
        const nextStreak = (isP1 ? p1Streak : p2Streak) + 1;
        playPullSound(isP1, muted);
        if (nextStreak >= 2) {
          playStreakBlastSound(nextStreak, muted);
        }
        triggerPullEffect(side, nextStreak);

        const successMsg =
          nextStreak >= 2
            ? `Keep going! x${nextStreak}`
            : activeApp === 'tug_of_war'
            ? 'Good job!'
            : activeApp === 'rocket_race'
            ? 'Awesome boost!'
            : activeApp === 'balloon_race'
            ? 'Nice lift!'
            : activeApp === 'boat_race'
            ? 'Full sail!'
            : activeApp === 'dino_dash'
            ? 'Dino dash!'
            : activeApp === 'car_rally'
            ? 'Turbo boost!'
            : activeApp === 'pattern_match'
            ? 'Pattern match!'
            : activeApp === 'times_table'
            ? 'Wave splash!'
            : 'Great hop!';

        if (isP1) {
          setP1Solved((prev) => prev + 1);
          setP1Streak(nextStreak);
          setP1Feedback({
            type: 'correct',
            message: successMsg,
            selectedValue: choice,
          });
        } else {
          setP2Solved((prev) => prev + 1);
          setP2Streak(nextStreak);
          setP2Feedback({
            type: 'correct',
            message: successMsg,
            selectedValue: choice,
          });
        }

        if (activeApp === 'tug_of_war') {
          const nextPos = isP1 ? ropePosition - 1 : ropePosition + 1;
          setRopePosition(nextPos);

          if (Math.abs(nextPos) >= maxSteps) {
            const roundWinner: 'p1' | 'p2' = nextPos <= -maxSteps ? 'p1' : 'p2';
            setWinner(roundWinner);
            setGameState('GAME_OVER');
            setMatchWins((prev) => ({
              ...prev,
              [roundWinner]: prev[roundWinner] + 1,
            }));
            playVictoryFanfare(muted);
            return;
          }
        } else {
          const nextProgress = isP1 ? p1RaceProgress + 1 : p2RaceProgress + 1;
          if (isP1) {
            setP1RaceProgress(nextProgress);
          } else {
            setP2RaceProgress(nextProgress);
          }

          if (nextProgress >= maxSteps) {
            const roundWinner: 'p1' | 'p2' = isP1 ? 'p1' : 'p2';
            setWinner(roundWinner);
            setGameState('GAME_OVER');
            setMatchWins((prev) => ({
              ...prev,
              [roundWinner]: prev[roundWinner] + 1,
            }));
            playVictoryFanfare(muted);
            return;
          }
        }

        const timerRef = isP1 ? p1TimerRef : p2TimerRef;
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          if (isP1) {
            p1QuestionShownMsRef.current = performance.now();
            setP1Question(generateQuestionForGame(activeApp, difficulty, enabledOperators));
            setP1Feedback(null);
          } else {
            p2QuestionShownMsRef.current = performance.now();
            setP2Question(generateQuestionForGame(activeApp, difficulty, enabledOperators));
            setP2Feedback(null);
            setBotProgress(0);
          }
        }, 260);
      } else {
        // Wrong answer in 2-player game gives the other player +1 point
        playWrongSound(muted);
        const otherSide: 'p1' | 'p2' = isP1 ? 'p2' : 'p1';
        const otherShortName = isP1 ? (gameMode === 'bot' ? 'Bot' : 'P2') : 'P1';

        if (pullTimeoutRef.current !== null) {
          window.clearTimeout(pullTimeoutRef.current);
        }
        if (cheerTimeoutRef.current !== null) {
          window.clearTimeout(cheerTimeoutRef.current);
        }
        setLastPull({ id: Date.now(), side: otherSide });
        pullTimeoutRef.current = window.setTimeout(() => {
          setLastPull(null);
        }, 520);

        setCheerPopup({
          id: Date.now(),
          side: otherSide,
          text: '+1 Point!',
          streak: 0,
          isStreakBlast: false,
        });
        cheerTimeoutRef.current = window.setTimeout(() => {
          setCheerPopup(null);
        }, 950);

        if (isP1) {
          setP1Streak(0);
          setP1LockedWrong(true);
          setP1Feedback({
            type: 'wrong',
            message: `Oops! +1 ${otherShortName}`,
            selectedValue: choice,
          });
          setP2Solved((prev) => prev + 1);
        } else {
          setP2Streak(0);
          setP2LockedWrong(true);
          setP2Feedback({
            type: 'wrong',
            message: 'Oops! +1 P1',
            selectedValue: choice,
          });
          setP1Solved((prev) => prev + 1);
        }

        if (activeApp === 'tug_of_war') {
          const nextPos = isP1 ? ropePosition + 1 : ropePosition - 1;
          setRopePosition(nextPos);

          if (Math.abs(nextPos) >= maxSteps) {
            const roundWinner: 'p1' | 'p2' = nextPos <= -maxSteps ? 'p1' : 'p2';
            setWinner(roundWinner);
            setGameState('GAME_OVER');
            setMatchWins((prev) => ({
              ...prev,
              [roundWinner]: prev[roundWinner] + 1,
            }));
            playVictoryFanfare(muted);
            return;
          }
        } else {
          const nextOtherProgress = isP1 ? p2RaceProgress + 1 : p1RaceProgress + 1;
          if (isP1) {
            setP2RaceProgress(nextOtherProgress);
          } else {
            setP1RaceProgress(nextOtherProgress);
          }

          if (nextOtherProgress >= maxSteps) {
            setWinner(otherSide);
            setGameState('GAME_OVER');
            setMatchWins((prev) => ({
              ...prev,
              [otherSide]: prev[otherSide] + 1,
            }));
            playVictoryFanfare(muted);
            return;
          }
        }

        const timerRef = isP1 ? p1TimerRef : p2TimerRef;
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          if (isP1) {
            setP1LockedWrong(false);
            setP1Feedback(null);
            p1QuestionShownMsRef.current = performance.now();
            setP1Question(generateQuestionForGame(activeApp, difficulty, enabledOperators));
          } else {
            setP2LockedWrong(false);
            setP2Feedback(null);
            p2QuestionShownMsRef.current = performance.now();
            setP2Question(generateQuestionForGame(activeApp, difficulty, enabledOperators));
            setBotProgress(0);
          }
        }, 650);
      }
    },
    [
      activeApp,
      difficulty,
      enabledOperators,
      gameMode,
      gameState,
      maxSteps,
      muted,
      p1Feedback,
      p1LockedWrong,
      p1Question,
      p1RaceProgress,
      p1Streak,
      p2Feedback,
      p2LockedWrong,
      p2Question,
      p2RaceProgress,
      p2Streak,
      ropePosition,
      triggerPullEffect,
      winner,
    ]
  );

  // Bot automatic solver when playing 1 Player vs Bot
  useEffect(() => {
    if (
      !isTwoPlayerGame(activeApp) ||
      gameState !== 'PLAYING' ||
      gameMode !== 'bot' ||
      winner !== null
    ) {
      setBotProgress(0);
      return;
    }

    const totalMs = BOT_DELAY_MS[botSpeed];
    const startTime = performance.now();
    let solvedCurrent = false;

    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      setBotProgress(pct);

      if (!solvedCurrent && elapsed >= totalMs) {
        solvedCurrent = true;
        window.clearInterval(interval);
        const shouldMiss = botSpeed === 'gentle' && Math.random() < 0.14;
        if (shouldMiss) {
          const wrongOption =
            p2Question.options.find((opt) => opt !== p2Question.answer) ??
            p2Question.answer;
          handleAnswer('p2', wrongOption, undefined, 'bot');
        } else {
          handleAnswer('p2', p2Question.answer, undefined, 'bot');
        }
      }
    }, 60);

    return () => {
      window.clearInterval(interval);
    };
  }, [activeApp, botSpeed, gameMode, gameState, handleAnswer, p2Question, winner]);

  // Keyboard shortcuts for simultaneous 2-player desktop play
  useEffect(() => {
    if (!isTwoPlayerGame(activeApp) || gameState !== 'PLAYING') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      const p1Map: Record<string, number> = { q: 0, w: 1, a: 2, s: 3 };
      if (key in p1Map) {
        const val = p1Question.options[p1Map[key]];
        if (val !== undefined) handleAnswer('p1', val);
        return;
      }

      if (gameMode === 'bot') {
        const soloMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3 };
        if (key in soloMap) {
          const val = p1Question.options[soloMap[key]];
          if (val !== undefined) handleAnswer('p1', val);
          return;
        }
      }

      if (gameMode === 'pvp') {
        const p2Map: Record<string, number> = { o: 0, p: 1, k: 2, l: 3 };
        if (key in p2Map) {
          const val = p2Question.options[p2Map[key]];
          if (val !== undefined) handleAnswer('p2', val);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeApp, gameMode, gameState, handleAnswer, p1Question, p2Question]);

  const p2Label = gameMode === 'bot' ? 'Math Bot' : 'Player 2';

  const handleSelectGalleryGame = useCallback(
    (gameId: GalleryGameId) => {
      playClickSound(muted);
      clearAllTimers();
      setSoloLandscapeActive(false);
      setActiveApp(gameId);
      if (isTwoPlayerGame(gameId)) {
        setRopePosition(0);
        setP1RaceProgress(0);
        setP2RaceProgress(0);
        setWinner(null);
        setCheerPopup(null);
        setP1Question(generateQuestionForGame(gameId, difficulty, enabledOperators));
        setP2Question(generateQuestionForGame(gameId, difficulty, enabledOperators));
        setGameState('TITLE_MENU');
      }
    },
    [clearAllTimers, difficulty, enabledOperators, muted]
  );

  const handleBackToGallery = useCallback(() => {
    playBackSound(muted);
    clearAllTimers();
    setCheerPopup(null);
    setSoloLandscapeActive(false);
    void exitFullscreenAndUnlockOrientation();
    setActiveApp('gallery');
  }, [clearAllTimers, muted]);

  const wrapLandscape = (content: React.ReactNode, allowLandscape: boolean) => (
    <div
      className={
        allowLandscape && isMobilePortrait
          ? 'forced-landscape'
          : 'w-full h-full overflow-hidden'
      }
    >
      {content}
    </div>
  );

  if (activeApp === 'gallery') {
    return wrapLandscape(
      <AppGallery
        onSelectGame={handleSelectGalleryGame}
        tugWinsTotal={matchWins.p1 + matchWins.p2}
        muted={muted}
        onToggleMute={handleToggleMute}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
      />,
      false
    );
  }

  if (!isTwoPlayerGame(activeApp)) {
    return wrapLandscape(
      <BonusMathGames
        gameId={activeApp}
        muted={muted}
        onToggleMute={handleToggleMute}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
        onStartPlay={() => setSoloLandscapeActive(true)}
        onBackToGallery={handleBackToGallery}
      />,
      soloLandscapeActive
    );
  }

  return wrapLandscape(
    <main className="relative w-full h-full overflow-hidden grid grid-cols-[20%_60%_20%] bg-slate-50">
      {/* Left Panel (20vw) — Player 1 */}
      <PlayerPanel
        side="left"
        title="Player 1"
        teamName="Team Blue"
        question={p1Question}
        solvedCount={p1Solved}
        streak={p1Streak}
        disabled={gameState !== 'PLAYING'}
        lockedWrong={p1LockedWrong}
        feedback={p1Feedback}
        shortcutKeys={gameMode === 'bot' ? ['1', '2', '3', '4'] : ['Q', 'W', 'A', 'S']}
        onAnswer={(choice, slotIdx) => handleAnswer('p1', choice, slotIdx, 'human')}
      />

      {/* Center Panel (60vw) — Animated 2-Player Arena */}
      <div className="relative h-full w-full overflow-hidden">
        {activeApp === 'tug_of_war' ? (
          <TugOfWarArena
            ropePosition={ropePosition}
            maxSteps={maxSteps}
            lastPull={lastPull}
            cheerPopup={cheerPopup}
            winner={winner}
            matchWins={matchWins}
            muted={muted}
            onToggleMute={handleToggleMute}
            musicEnabled={musicEnabled}
            onToggleMusic={handleToggleMusic}
            onOpenMenu={() => {
              playClickSound(muted);
              void exitFullscreenAndUnlockOrientation();
              setGameState('TITLE_MENU');
            }}
            onRestart={() => startNewRound()}
            onBackToGallery={handleBackToGallery}
            p2Label={p2Label}
          />
        ) : (
          <TwoPlayerRaceArena
            gameId={activeApp}
            p1Progress={p1RaceProgress}
            p2Progress={p2RaceProgress}
            maxSteps={maxSteps}
            lastAction={lastPull}
            cheerPopup={cheerPopup}
            winner={winner}
            matchWins={matchWins}
            muted={muted}
            onToggleMute={handleToggleMute}
            musicEnabled={musicEnabled}
            onToggleMusic={handleToggleMusic}
            onOpenMenu={() => {
              playClickSound(muted);
              void exitFullscreenAndUnlockOrientation();
              setGameState('TITLE_MENU');
            }}
            onRestart={() => startNewRound()}
            onBackToGallery={handleBackToGallery}
            p2Label={p2Label}
          />
        )}

        {gameState === 'GAME_OVER' && winner && (
          <VictoryOverlay
            gameId={activeApp}
            winner={winner}
            p1Solved={p1Solved}
            p2Solved={p2Solved}
            p2Label={p2Label}
            onPlayAgain={() => startNewRound()}
            onOpenMenu={() => {
              playClickSound(muted);
              void exitFullscreenAndUnlockOrientation();
              setGameState('TITLE_MENU');
            }}
          />
        )}
      </div>

      {/* Right Panel (20vw) — Player 2 */}
      <PlayerPanel
        side="right"
        title={p2Label}
        teamName="Team Orange"
        question={p2Question}
        solvedCount={p2Solved}
        streak={p2Streak}
        disabled={gameState !== 'PLAYING'}
        lockedWrong={p2LockedWrong}
        feedback={p2Feedback}
        shortcutKeys={['O', 'P', 'K', 'L']}
        isBot={gameMode === 'bot'}
        botProgress={botProgress}
        onAnswer={(choice, slotIdx) => handleAnswer('p2', choice, slotIdx, 'human')}
      />

      {/* Pre-game 3-2-1-GO Splash Screen */}
      {gameState === 'COUNTDOWN' && (
        <CountdownSplash
          gameId={activeApp}
          muted={muted}
          autoStartCountdown
          onComplete={() => setGameState('PLAYING')}
          onBack={() => {
            void exitFullscreenAndUnlockOrientation();
            setGameState('TITLE_MENU');
          }}
          backLabel="Settings"
        />
      )}

      {/* Title / Settings Main Screen */}
      {gameState === 'TITLE_MENU' && (
        <TitleMenuOverlay
          gameId={activeApp}
          gameMode={gameMode}
          botSpeed={botSpeed}
          difficulty={difficulty}
          enabledOperators={enabledOperators}
          maxSteps={maxSteps}
          matchWins={matchWins}
          onChangeGameMode={(mode) => {
            playClickSound(muted);
            setGameMode(mode);
          }}
          onChangeBotSpeed={(speed) => {
            playClickSound(muted);
            setBotSpeed(speed);
          }}
          onChangeDifficulty={(level) => {
            playClickSound(muted);
            setDifficulty(level);
          }}
          onToggleOperator={handleToggleOperator}
          onChangeMaxSteps={(steps) => {
            playClickSound(muted);
            setMaxSteps(steps);
          }}
          onStartGame={() => startNewRound()}
          onBackToGallery={handleBackToGallery}
        />
      )}
    </main>,
    gameState !== 'TITLE_MENU'
  );
}
