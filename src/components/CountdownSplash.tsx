import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Play, Star } from 'lucide-react';
import { playBackSound, playClickSound, playCountdownBeep } from '../utils/sound';
import { GAME_CATALOG, type GalleryGameId } from './GameCatalog';
import {
  isMobileViewport,
  tryLockLandscapeOrientation,
} from '../utils/orientation';

interface CountdownSplashProps {
  gameId: GalleryGameId;
  muted: boolean;
  onComplete: () => void;
  onBegin?: () => void;
  autoStartCountdown?: boolean;
  onBack?: () => void;
  backLabel?: string;
}

type CountdownStep = 3 | 2 | 1 | 'go';

const STEP_STYLES: Record<
  CountdownStep,
  { label: string; bg: string; ring: string; text: string }
> = {
  3: {
    label: '3',
    bg: 'from-blue-600 via-sky-500 to-cyan-400',
    ring: 'border-sky-300',
    text: 'text-white',
  },
  2: {
    label: '2',
    bg: 'from-violet-600 via-fuchsia-500 to-pink-500',
    ring: 'border-pink-300',
    text: 'text-white',
  },
  1: {
    label: '1',
    bg: 'from-orange-500 via-amber-500 to-yellow-400',
    ring: 'border-amber-200',
    text: 'text-white',
  },
  go: {
    label: 'GO!',
    bg: 'from-emerald-500 via-green-500 to-lime-400',
    ring: 'border-emerald-200',
    text: 'text-white',
  },
};

export const CountdownSplash: React.FC<CountdownSplashProps> = ({
  gameId,
  muted,
  onComplete,
  onBegin,
  autoStartCountdown = false,
  onBack,
  backLabel = 'Back',
}) => {
  const [phase, setPhase] = useState<'intro' | 'counting'>(
    autoStartCountdown ? 'counting' : 'intro'
  );
  const [step, setStep] = useState<CountdownStep>(3);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const game = GAME_CATALOG[gameId];

  useEffect(() => {
    if (phase !== 'counting') return;

    setStep(3);
    playCountdownBeep(3, mutedRef.current);

    const t1 = window.setTimeout(() => {
      setStep(2);
      playCountdownBeep(2, mutedRef.current);
    }, 750);

    const t2 = window.setTimeout(() => {
      setStep(1);
      playCountdownBeep(1, mutedRef.current);
    }, 1500);

    const t3 = window.setTimeout(() => {
      setStep('go');
      playCountdownBeep('go', mutedRef.current);
    }, 2250);

    const t4 = window.setTimeout(() => {
      onCompleteRef.current();
    }, 2950);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [phase]);

  const handleBegin = () => {
    if (isMobileViewport()) {
      void tryLockLandscapeOrientation();
    }
    playClickSound(muted);
    onBegin?.();
    setPhase('counting');
  };

  if (phase === 'intro') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="splash-game-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="relative w-full max-w-md md:max-w-xl lg:max-w-2xl compact-landscape:max-w-md rounded-3xl bg-white border-4 border-white shadow-2xl p-6 sm:p-8 md:p-10 compact-landscape:p-4 flex flex-col items-center text-center gap-4 md:gap-6 compact-landscape:gap-2.5"
        >
          <div className="w-full flex items-center justify-between gap-2">
            {onBack ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  playBackSound(muted);
                  onBack();
                }}
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl border-2 border-amber-500 border-b-[5px] border-b-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-400 hover:to-amber-500 font-display text-sm sm:text-base md:text-lg font-extrabold text-amber-950 shadow-md active:translate-y-0.5 cursor-pointer whitespace-nowrap transition-all"
              >
                <ArrowLeft className="w-5 h-5 stroke-[2.75]" />
                <span>{backLabel}</span>
              </motion.button>
            ) : (
              <span />
            )}
            <div className="inline-flex items-center gap-2">
              <img
                src="/logo.png"
                alt="Kids Math Games"
                className="w-11 h-11 sm:w-14 sm:h-14 compact-landscape:w-9 compact-landscape:h-9 shrink-0"
              />
              <span className="font-display text-sm sm:text-base font-extrabold text-slate-700">
                Kids Math Games
              </span>
            </div>
          </div>

          <motion.div
            initial={{ scale: 0.85, rotate: -4 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18 }}
            className="w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-48 lg:h-48 compact-landscape:w-20 compact-landscape:h-20 rounded-[28px] md:rounded-[36px] compact-landscape:rounded-2xl border-4 border-slate-100 shadow-xl overflow-hidden bg-white shrink-0"
          >
            {game.icon}
          </motion.div>

          <div className="flex flex-col gap-2">
            <h2
              id="splash-game-title"
              className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl compact-landscape:text-xl font-extrabold text-slate-900"
            >
              {game.title}
            </h2>
            <p className="text-sm sm:text-base md:text-xl lg:text-2xl compact-landscape:text-xs font-semibold text-slate-600 leading-snug">
              {game.howToPlay}
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleBegin}
            className={`w-full inline-flex items-center justify-center gap-3 py-3.5 sm:py-4 md:py-5 compact-landscape:py-2.5 px-6 rounded-2xl bg-gradient-to-r ${game.accentGradient} border-b-[6px] border-black/25 text-white font-display text-xl sm:text-2xl md:text-3xl compact-landscape:text-lg font-extrabold shadow-lg cursor-pointer transition-all active:translate-y-0.5`}
          >
            <Play className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 fill-current" />
            <span>Start Game</span>
          </motion.button>
        </motion.div>
      </div>
    );
  }

  const current = STEP_STYLES[step];

  return (
    <div
      role="status"
      aria-live="assertive"
      aria-label={`Get ready for ${game.title}: ${current.label}`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-md p-4"
    >
      <div className="flex items-center gap-3 mb-6 compact-landscape:mb-3">
        <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-white shadow-md">
          {game.icon}
        </div>
        <p className="font-display text-xl sm:text-3xl md:text-4xl font-extrabold text-white drop-shadow-sm">
          {game.title}
        </p>
      </div>

      <div className="relative flex items-center justify-center">
        <motion.div
          key={`circle-${step}`}
          initial={{ scale: 0.4, opacity: 0, rotate: -10 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
          className={`relative w-36 h-36 sm:w-48 sm:h-48 md:w-60 md:h-60 lg:w-68 lg:h-68 compact-landscape:w-32 compact-landscape:h-32 rounded-full bg-gradient-to-br ${current.bg} border-8 ${current.ring} shadow-2xl flex items-center justify-center`}
        >
          <motion.div
            key={`ring-${step}`}
            initial={{ scale: 0.9, opacity: 0.85 }}
            animate={{ scale: 1.45, opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className={`absolute inset-0 rounded-full border-4 ${current.ring}`}
          />

          {step === 'go' && (
            <>
              <Star className="absolute -top-4 -left-4 w-8 h-8 md:w-12 md:h-12 text-yellow-300 fill-yellow-300" />
              <Star className="absolute -top-4 -right-4 w-8 h-8 md:w-12 md:h-12 text-yellow-300 fill-yellow-300" />
              <Star className="absolute -bottom-4 left-4 w-7 h-7 md:w-10 md:h-10 text-yellow-300 fill-yellow-300" />
              <Star className="absolute -bottom-4 right-4 w-7 h-7 md:w-10 md:h-10 text-yellow-300 fill-yellow-300" />
            </>
          )}

          <span
            className={`font-display font-extrabold tracking-tight drop-shadow-md ${
              step === 'go'
                ? 'text-5xl sm:text-6xl md:text-7xl lg:text-8xl compact-landscape:text-4xl'
                : 'text-6xl sm:text-8xl md:text-9xl compact-landscape:text-5xl'
            } ${current.text}`}
          >
            {current.label}
          </span>
        </motion.div>
      </div>
    </div>
  );
};
