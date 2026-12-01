import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Music, RotateCcw, SlidersHorizontal, LayoutGrid } from 'lucide-react';
import {
  CelebrationBurstOverlay,
  ConfettiShower,
  type CheerPopup,
} from './CelebrationBurst';

export interface PullEvent {
  id: number;
  side: 'p1' | 'p2';
}

interface TugOfWarArenaProps {
  ropePosition: number; // -maxSteps (P1 wins) to +maxSteps (P2 wins)
  maxSteps: number;
  lastPull: PullEvent | null;
  cheerPopup: CheerPopup | null;
  winner: 'p1' | 'p2' | null;
  matchWins: { p1: number; p2: number };
  muted: boolean;
  onToggleMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onOpenMenu: () => void;
  onRestart: () => void;
  onBackToGallery: () => void;
  p2Label: string;
}

interface KidProps {
  x: number;
  facing: 'left' | 'right';
  shirtColor: string;
  shirtAccent: string;
  shortsColor: string;
  skinColor: string;
  hairColor: string;
  hatStyle: 'cap' | 'headband' | 'visor' | 'beanie';
  hatColor: string;
  isPulling: boolean;
  isBeingPulled: boolean;
  isWinner: boolean;
  isLoser: boolean;
  bobDelay: number;
}

const KidCharacter: React.FC<KidProps> = ({
  x,
  facing,
  shirtColor,
  shirtAccent,
  shortsColor,
  skinColor,
  hairColor,
  hatStyle,
  hatColor,
  isPulling,
  isBeingPulled,
  isWinner,
  isLoser,
  bobDelay,
}) => {
  // Left team faces right toward center (+1), leans back to the left (-angle) when pulling
  // Right team faces left toward center (-1), leans back to the right (+angle) when pulling
  const dir = facing === 'right' ? 1 : -1;

  let leanAngle = dir * -5; // default ready pull stance leaning away from center
  if (isWinner) {
    leanAngle = 0;
  } else if (isLoser) {
    leanAngle = dir * 10;
  } else if (isPulling) {
    leanAngle = dir * -16;
  } else if (isBeingPulled) {
    leanAngle = dir * 8;
  }

  return (
    <g transform={`translate(${x}, 312)`}>
      {/* Ground Shadow */}
      <motion.ellipse
        cx={0}
        cy={62}
        rx={28}
        ry={7}
        fill="rgba(15, 23, 42, 0.16)"
        animate={
          isWinner
            ? { rx: [28, 18, 28], opacity: [0.16, 0.08, 0.16] }
            : { rx: 28, opacity: 0.16 }
        }
        transition={
          isWinner
            ? { repeat: Infinity, duration: 0.55, delay: bobDelay }
            : { duration: 0.2 }
        }
      />

      {/* Dust puffs when pulling */}
      <AnimatePresence>
        {isPulling && (
          <motion.g
            key="dust"
            initial={{ opacity: 0.9, scale: 0.5, x: 0 }}
            animate={{ opacity: 0, scale: 1.4, x: dir * -26 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <circle cx={dir * -16} cy={56} r={7} fill="#e2e8f0" />
            <circle cx={dir * -26} cy={49} r={5} fill="#f1f5f9" />
            <circle cx={dir * -8} cy={59} r={4} fill="#cbd5e1" />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Main Kid Body (pivots around feet) */}
      <motion.g
        style={{ originX: '0px', originY: '58px' }}
        animate={
          isWinner
            ? {
                y: [0, -24, 0],
                rotate: [0, dir * -4, 0],
              }
            : {
                y: [0, -2.5, 0],
                rotate: leanAngle,
              }
        }
        transition={
          isWinner
            ? { repeat: Infinity, duration: 0.55, delay: bobDelay, ease: 'easeInOut' }
            : {
                y: { repeat: Infinity, duration: 1.8, delay: bobDelay, ease: 'easeInOut' },
                rotate: { type: 'spring', stiffness: 260, damping: 16 },
              }
        }
      >
        <g transform={`scale(${dir}, 1)`}>
          {/* Back Leg */}
          <path
            d="M -6 22 L -18 52"
            stroke={skinColor}
            strokeWidth={9}
            strokeLinecap="round"
          />
          {/* Back Shorts Leg */}
          <path
            d="M -4 14 L -12 34"
            stroke={shortsColor}
            strokeWidth={13}
            strokeLinecap="round"
          />
          {/* Back Sneaker */}
          <g transform="translate(-20, 52)">
            <rect x={-9} y={-4} width={20} height={10} rx={5} fill="#ffffff" stroke="#0f172a" strokeWidth={2} />
            <path d="M -8 4 L 10 4" stroke={shirtColor} strokeWidth={3} strokeLinecap="round" />
          </g>

          {/* Front Leg (braced forward) */}
          <path
            d="M 8 22 L 20 52"
            stroke={skinColor}
            strokeWidth={9}
            strokeLinecap="round"
          />
          {/* Front Shorts Leg */}
          <path
            d="M 6 14 L 14 34"
            stroke={shortsColor}
            strokeWidth={13}
            strokeLinecap="round"
          />
          {/* Front Sneaker */}
          <g transform="translate(22, 52)">
            <rect x={-9} y={-4} width={21} height={10} rx={5} fill="#ffffff" stroke="#0f172a" strokeWidth={2} />
            <path d="M -8 4 L 11 4" stroke={shirtColor} strokeWidth={3} strokeLinecap="round" />
          </g>

          {/* Torso / Shirt */}
          <rect
            x={-16}
            y={-22}
            width={32}
            height={40}
            rx={12}
            fill={shirtColor}
            stroke="#0f172a"
            strokeWidth={2.2}
          />
          {/* Shirt Stripe */}
          <path
            d="M -14 -2 L 14 -2"
            stroke={shirtAccent}
            strokeWidth={6}
          />

          {/* Head */}
          <g transform="translate(1, -43)">
            {/* Hair base */}
            <circle cx={-3} cy={-2} r={21} fill={hairColor} />
            {/* Face */}
            <circle cx={2} cy={0} r={19} fill={skinColor} stroke="#0f172a" strokeWidth={2.2} />

            {/* Hair fringe */}
            <path
              d="M -14 -9 Q -2 -19 16 -10 Q 6 -13 -3 -9 Q -10 -12 -14 -9 Z"
              fill={hairColor}
            />

            {/* Hat / Headwear */}
            {hatStyle === 'cap' && (
              <g>
                <path
                  d="M -17 -6 C -17 -24, 19 -24, 19 -6 Z"
                  fill={hatColor}
                  stroke="#0f172a"
                  strokeWidth={2}
                />
                <path
                  d="M 8 -6 L 28 -4 Q 29 -1 25 0 L 8 -2 Z"
                  fill={hatColor}
                  stroke="#0f172a"
                  strokeWidth={2}
                />
              </g>
            )}
            {hatStyle === 'headband' && (
              <rect
                x={-17}
                y={-12}
                width={38}
                height={7}
                rx={3.5}
                fill={hatColor}
                stroke="#0f172a"
                strokeWidth={1.8}
              />
            )}
            {hatStyle === 'visor' && (
              <g>
                <rect
                  x={-16}
                  y={-12}
                  width={36}
                  height={6}
                  rx={3}
                  fill={hatColor}
                  stroke="#0f172a"
                  strokeWidth={1.8}
                />
                <path
                  d="M 8 -8 L 28 -5 Q 28 -1 24 0 L 8 -3 Z"
                  fill={hatColor}
                  stroke="#0f172a"
                  strokeWidth={1.8}
                />
              </g>
            )}
            {hatStyle === 'beanie' && (
              <g>
                <path
                  d="M -17 -6 C -16 -26, 18 -26, 19 -6 Z"
                  fill={hatColor}
                  stroke="#0f172a"
                  strokeWidth={2}
                />
                <circle cx={0} cy={-23} r={5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.8} />
                <rect
                  x={-18}
                  y={-10}
                  width={38}
                  height={7}
                  rx={3.5}
                  fill={hatColor}
                  stroke="#0f172a"
                  strokeWidth={1.8}
                />
              </g>
            )}

            {/* Eyes */}
            <circle cx={9} cy={-1} r={3} fill="#0f172a" />
            <circle cx={10} cy={-2} r={1} fill="#ffffff" />
            {/* Rosy cheek */}
            <ellipse cx={10} cy={6} rx={4} ry={2.3} fill="#fb7185" opacity={0.45} />

            {/* Expressive Mouth */}
            {isWinner ? (
              <path
                d="M 4 7 Q 10 15 16 7 Z"
                fill="#0f172a"
              />
            ) : isBeingPulled ? (
              <ellipse cx={10} cy={9} rx={3.5} ry={4} fill="#0f172a" />
            ) : isPulling ? (
              <path
                d="M 5 8 Q 10 12 16 7"
                fill="none"
                stroke="#0f172a"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M 6 8 Q 10 11 15 8"
                fill="none"
                stroke="#0f172a"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Arms: either cheering up in victory OR gripping the rope */}
          {isWinner ? (
            <g>
              <path
                d="M -10 -12 L -24 -36"
                stroke={skinColor}
                strokeWidth={8}
                strokeLinecap="round"
              />
              <path
                d="M 10 -12 L 26 -36"
                stroke={skinColor}
                strokeWidth={8}
                strokeLinecap="round"
              />
            </g>
          ) : (
            <g>
              {/* Back arm reaching forward to rope */}
              <path
                d="M -6 -10 L 22 -5"
                stroke={skinColor}
                strokeWidth={7.5}
                strokeLinecap="round"
              />
              {/* Front arm gripping rope */}
              <path
                d="M 6 -10 L 30 -5"
                stroke={skinColor}
                strokeWidth={8}
                strokeLinecap="round"
              />
              {/* Hands gripping rope */}
              <circle cx={22} cy={-5} r={5} fill={skinColor} stroke="#0f172a" strokeWidth={1.8} />
              <circle cx={31} cy={-5} r={5} fill={skinColor} stroke="#0f172a" strokeWidth={1.8} />
            </g>
          )}
        </g>
      </motion.g>
    </g>
  );
};

const CONFETTI_COLORS = ['#2563eb', '#ea580c', '#facc15', '#10b981', '#ec4899'];

export const TugOfWarArena: React.FC<TugOfWarArenaProps> = ({
  ropePosition,
  maxSteps,
  lastPull,
  cheerPopup,
  winner,
  matchWins,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
  onOpenMenu,
  onRestart,
  onBackToGallery,
  p2Label,
}) => {
  const maxTravelPx = 140;
  const shiftPx = (ropePosition / maxSteps) * maxTravelPx;

  const isP1Pulling = lastPull?.side === 'p1';
  const isP2Pulling = lastPull?.side === 'p2';

  const advantageText =
    winner === 'p1'
      ? 'Blue Team Wins!'
      : winner === 'p2'
      ? `${p2Label} Wins!`
      : ropePosition === 0
      ? 'Center Line'
      : ropePosition < 0
      ? `Blue +${Math.abs(ropePosition)} / ${maxSteps}`
      : `${p2Label} +${ropePosition} / ${maxSteps}`;

  return (
    <section
      aria-label="Tug of War Arena"
      className="relative flex flex-col h-full w-full bg-sky-100 border-x border-slate-200 overflow-hidden"
    >
      {/* Top Arena HUD */}
      <header className="relative z-20 flex items-center justify-between gap-2 sm:gap-4 px-2.5 py-1.5 sm:px-4 sm:py-2.5 lg:px-5 lg:py-3 compact-landscape:py-1.5 bg-white/95 backdrop-blur-sm border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToGallery}
            aria-label="Back to All Games"
            title="All Games"
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-9 sm:h-10 rounded-xl border-2 border-amber-500 border-b-[4px] border-b-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-400 hover:to-amber-500 font-display text-xs sm:text-sm font-extrabold text-amber-950 shadow-xs active:translate-y-0.5 transition-all cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <LayoutGrid className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden lg:inline">All Games</span>
          </button>
          <img
            src="/logo.png"
            alt="Kids Math Games"
            className="w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 compact-landscape:w-8 compact-landscape:h-8 shrink-0"
          />
          <h1 className="hidden md:inline font-display text-base lg:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Math Tug of War
          </h1>
          <span className="hidden md:inline text-slate-300" aria-hidden="true">·</span>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap">
            <span className="text-blue-600">Blue {matchWins.p1}</span>
            <span className="text-slate-400">-</span>
            <span className="text-orange-600">
              {matchWins.p2}{' '}
              <span className="hidden sm:inline">{p2Label}</span>
              <span className="sm:hidden">{p2Label === 'Math Bot' ? 'Bot' : 'P2'}</span>
            </span>
          </div>
        </div>

        {/* Center Rope Status Text (unboxed, clean typography) */}
        <div
          className={`font-display text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap truncate ${
            winner === 'p1' || ropePosition < 0
              ? 'text-blue-700'
              : winner === 'p2' || ropePosition > 0
              ? 'text-orange-700'
              : 'text-slate-700'
          }`}
        >
          {advantageText}
        </div>

        {/* Functional Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Turn off background music' : 'Turn on background music'}
            title={musicEnabled ? 'Music On' : 'Music Off'}
            className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
              musicEnabled && !muted
                ? 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100'
                : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart round"
            className="inline-flex items-center justify-center gap-1.5 w-8 sm:w-auto sm:px-3 h-8 sm:h-9 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline compact-landscape:hidden lg:inline">
              Reset
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open game settings"
            className="inline-flex items-center justify-center gap-1.5 w-8 sm:w-auto sm:px-3 h-8 sm:h-9 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline compact-landscape:hidden lg:inline">
              Settings
            </span>
          </button>
        </div>
      </header>

      {/* Tug Progress Bar Strip */}
      <div className="relative z-10 px-4 sm:px-6 py-1.5 sm:py-2 compact-landscape:py-1 bg-white/75 border-b border-slate-200/80 shrink-0">
        <div className="relative h-2.5 sm:h-3 w-full max-w-xl mx-auto rounded-full bg-slate-200 overflow-hidden">
          {/* Center tick */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-slate-400 z-10" />
          {/* Blue side fill */}
          {ropePosition < 0 && (
            <motion.div
              className="absolute top-0 bottom-0 right-1/2 bg-blue-600 rounded-l-full"
              initial={false}
              animate={{ width: `${(Math.abs(ropePosition) / maxSteps) * 50}%` }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            />
          )}
          {/* Orange side fill */}
          {ropePosition > 0 && (
            <motion.div
              className="absolute top-0 bottom-0 left-1/2 bg-orange-600 rounded-r-full"
              initial={false}
              animate={{ width: `${(ropePosition / maxSteps) * 50}%` }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            />
          )}
        </div>
      </div>

      {/* Main Illustrated SVG Stage */}
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#bae6fd_0%,#e0f2fe_45%,#f0f9ff_68%,#4ade80_68.5%,#22c55e_75%,#16a34a_100%)]">
        <CelebrationBurstOverlay popup={cheerPopup} />
        <ConfettiShower active={winner !== null} />
        <svg
          viewBox="0 0 960 460"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full"
          role="img"
          aria-label="Animated kids playing tug of war across a dotted center line"
        >
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="65%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#f0f9ff" />
            </linearGradient>
            <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="18%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>

          {/* Sky */}
          <rect x={0} y={0} width={960} height={315} fill="url(#skyGrad)" />

          {/* Colorful Festive Pennant Bunting */}
          <path d="M 0 22 Q 240 58 480 26 Q 720 58 960 22" fill="none" stroke="#64748b" strokeWidth={2} opacity={0.45} />
          {Array.from({ length: 16 }).map((_, idx) => {
            const bx = 30 + idx * 60;
            const by = 28 + Math.sin((idx / 15) * Math.PI * 2) * 10;
            const colors = ['#ef4444', '#facc15', '#3b82f6', '#ec4899', '#10b981', '#f97316'];
            return (
              <polygon
                key={idx}
                points={`${bx - 12},${by} ${bx + 12},${by} ${bx},${by + 24}`}
                fill={colors[idx % colors.length]}
              />
            );
          })}

          {/* Cheerful Sun */}
          <g transform="translate(835, 86)">
            <circle cx={0} cy={0} r={34} fill="#fde047" />
            <circle cx={0} cy={0} r={46} fill="#fde047" opacity={0.3} />
          </g>

          {/* Drifting Clouds */}
          <g className="animate-cloud-slow" opacity={0.9}>
            <g transform="translate(150, 75)">
              <circle cx={0} cy={0} r={22} fill="#ffffff" />
              <circle cx={24} cy={-6} r={28} fill="#ffffff" />
              <circle cx={52} cy={2} r={20} fill="#ffffff" />
              <rect x={-16} y={4} width={84} height={18} rx={9} fill="#ffffff" />
            </g>
            <g transform="translate(610, 105)">
              <circle cx={0} cy={0} r={18} fill="#ffffff" />
              <circle cx={20} cy={-5} r={24} fill="#ffffff" />
              <circle cx={44} cy={2} r={18} fill="#ffffff" />
              <rect x={-14} y={3} width={72} height={15} rx={7.5} fill="#ffffff" />
            </g>
          </g>

          <g className="animate-cloud-slower" opacity={0.78}>
            <g transform="translate(385, 58)">
              <circle cx={0} cy={0} r={16} fill="#ffffff" />
              <circle cx={18} cy={-4} r={20} fill="#ffffff" />
              <circle cx={38} cy={2} r={15} fill="#ffffff" />
              <rect x={-12} y={2} width={62} height={14} rx={7} fill="#ffffff" />
            </g>
          </g>

          {/* Distant Rolling Hills */}
          <path
            d="M 0 315 Q 190 230 420 295 Q 680 225 960 300 L 960 325 L 0 325 Z"
            fill="#86efac"
          />
          <path
            d="M 0 320 Q 280 265 560 310 Q 790 260 960 315 L 960 330 L 0 330 Z"
            fill="#6ee7b7"
            opacity={0.7}
          />

          {/* Foreground Grass Field */}
          <rect x={0} y={310} width={960} height={150} fill="url(#grassGrad)" />
          {/* Dirt / Track Strip where kids pull */}
          <rect x={45} y={356} width={870} height={42} rx={21} fill="#fef3c7" opacity={0.42} />

          {/* Step Tick Marks along the track */}
          {Array.from({ length: maxSteps * 2 + 1 }).map((_, idx) => {
            const step = idx - maxSteps;
            const tickX = 480 + (step / maxSteps) * maxTravelPx;
            const isCenter = step === 0;
            const isGoal = Math.abs(step) === maxSteps;
            return (
              <g key={step}>
                <line
                  x1={tickX}
                  y1={364}
                  x2={tickX}
                  y2={isGoal ? 394 : 386}
                  stroke={
                    isCenter
                      ? '#ffffff'
                      : step < 0
                      ? '#2563eb'
                      : '#ea580c'
                  }
                  strokeWidth={isGoal ? 3.5 : 2}
                  opacity={isCenter ? 0 : 0.6}
                />
              </g>
            );
          })}

          {/* Left Victory Chalk Line & Flag */}
          <g transform={`translate(${480 - maxTravelPx}, 0)`}>
            <line
              x1={0}
              y1={322}
              x2={0}
              y2={424}
              stroke="#2563eb"
              strokeWidth={3}
              strokeDasharray="6 6"
              opacity={0.75}
            />
            <rect x={-46} y={428} width={92} height={22} rx={6} fill="#1d4ed8" />
            <text
              x={0}
              y={443}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="11"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
            >
              BLUE GOAL
            </text>
          </g>

          {/* Right Victory Chalk Line & Flag */}
          <g transform={`translate(${480 + maxTravelPx}, 0)`}>
            <line
              x1={0}
              y1={322}
              x2={0}
              y2={424}
              stroke="#ea580c"
              strokeWidth={3}
              strokeDasharray="6 6"
              opacity={0.75}
            />
            <rect x={-48} y={428} width={96} height={22} rx={6} fill="#c2410c" />
            <text
              x={0}
              y={443}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="11"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
            >
              ORANGE GOAL
            </text>
          </g>

          {/* PROMINENT DOTTED CENTER LINE */}
          <g>
            <line
              x1={480}
              y1={145}
              x2={480}
              y2={418}
              stroke="#ffffff"
              strokeWidth={5}
              strokeDasharray="10 10"
              strokeLinecap="round"
            />
            <line
              x1={480}
              y1={145}
              x2={480}
              y2={418}
              stroke="#334155"
              strokeWidth={2}
              strokeDasharray="10 10"
              strokeLinecap="round"
              opacity={0.55}
            />
            <rect x={432} y={426} width={96} height={24} rx={6} fill="#0f172a" />
            <text
              x={480}
              y={442}
              textAnchor="middle"
              fill="#ffffff"
              fontSize="11"
              fontWeight="700"
              fontFamily="Outfit, sans-serif"
            >
              CENTER LINE
            </text>
          </g>

          {/* MOVING ROPE + KIDS ASSEMBLY */}
          <motion.g
            initial={false}
            animate={{ x: shiftPx }}
            transition={{
              type: 'spring',
              stiffness: 220,
              damping: 18,
              mass: 0.9,
            }}
          >
            {/* Braided Tug Rope */}
            <g>
              {/* Rope Shadow */}
              <line
                x1={208}
                y1={313}
                x2={752}
                y2={313}
                stroke="rgba(15, 23, 42, 0.18)"
                strokeWidth={11}
                strokeLinecap="round"
              />
              {/* Rope Base */}
              <line
                x1={208}
                y1={307}
                x2={752}
                y2={307}
                stroke="#d97706"
                strokeWidth={10}
                strokeLinecap="round"
              />
              {/* Rope Braided Highlights */}
              <line
                x1={212}
                y1={307}
                x2={748}
                y2={307}
                stroke="#fcd34d"
                strokeWidth={4}
                strokeDasharray="10 10"
                strokeLinecap="round"
              />

              {/* Center Red Bandana Knot Marker */}
              <g transform="translate(480, 307)">
                <path
                  d="M -6 0 L -14 26 L 0 20 L 14 26 L 6 0 Z"
                  fill="#ef4444"
                  stroke="#7f1d1d"
                  strokeWidth={2}
                />
                <circle
                  cx={0}
                  cy={0}
                  r={10}
                  fill="#dc2626"
                  stroke="#7f1d1d"
                  strokeWidth={2.5}
                />
                <circle cx={-3} cy={-3} r={3} fill="#fca5a5" opacity={0.7} />
              </g>
            </g>

            {/* LEFT TEAM (Player 1 - Team Blue) */}
            <KidCharacter
              x={235}
              facing="right"
              shirtColor="#2563eb"
              shirtAccent="#93c5fd"
              shortsColor="#1e3a8a"
              skinColor="#fcd5b5"
              hairColor="#451a03"
              hatStyle="cap"
              hatColor="#1d4ed8"
              isPulling={isP1Pulling}
              isBeingPulled={isP2Pulling}
              isWinner={winner === 'p1'}
              isLoser={winner === 'p2'}
              bobDelay={0}
            />
            <KidCharacter
              x={312}
              facing="right"
              shirtColor="#3b82f6"
              shirtAccent="#dbeafe"
              shortsColor="#1e40af"
              skinColor="#d99b72"
              hairColor="#1c1917"
              hatStyle="headband"
              hatColor="#facc15"
              isPulling={isP1Pulling}
              isBeingPulled={isP2Pulling}
              isWinner={winner === 'p1'}
              isLoser={winner === 'p2'}
              bobDelay={0.25}
            />

            {/* RIGHT TEAM (Player 2 - Team Orange) */}
            <KidCharacter
              x={648}
              facing="left"
              shirtColor="#f97316"
              shirtAccent="#ffedd5"
              shortsColor="#9a3412"
              skinColor="#f5c39b"
              hairColor="#7c2d12"
              hatStyle="visor"
              hatColor="#ea580c"
              isPulling={isP2Pulling}
              isBeingPulled={isP1Pulling}
              isWinner={winner === 'p2'}
              isLoser={winner === 'p1'}
              bobDelay={0.15}
            />
            <KidCharacter
              x={725}
              facing="left"
              shirtColor="#ea580c"
              shirtAccent="#fed7aa"
              shortsColor="#7c2d12"
              skinColor="#8d5524"
              hairColor="#0f172a"
              hatStyle="beanie"
              hatColor="#facc15"
              isPulling={isP2Pulling}
              isBeingPulled={isP1Pulling}
              isWinner={winner === 'p2'}
              isLoser={winner === 'p1'}
              bobDelay={0.4}
            />
          </motion.g>

          {/* Animated Confetti on Win */}
          {winner && (
            <g>
              {Array.from({ length: 24 }).map((_, i) => {
                const startX = winner === 'p1' ? 80 + (i * 18) : 480 + (i * 18);
                const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
                return (
                  <rect
                    key={i}
                    x={startX}
                    y={40 + (i % 4) * 20}
                    width={10}
                    height={6}
                    rx={2}
                    fill={color}
                    style={{
                      animation: `confetti-fall ${2.1 + (i % 5) * 0.35}s linear infinite`,
                      animationDelay: `${(i % 6) * 0.25}s`,
                    }}
                  />
                );
              })}
            </g>
          )}
        </svg>
      </div>
    </section>
  );
};
