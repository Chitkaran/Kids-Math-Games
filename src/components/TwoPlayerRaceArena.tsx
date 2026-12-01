import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Music,
  RotateCcw,
  SlidersHorizontal,
  LayoutGrid,
} from 'lucide-react';
import type { PullEvent } from './TugOfWarArena';
import {
  CelebrationBurstOverlay,
  ConfettiShower,
  type CheerPopup,
} from './CelebrationBurst';

export type TwoPlayerRaceGameId =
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

interface TwoPlayerRaceArenaProps {
  gameId: TwoPlayerRaceGameId;
  p1Progress: number;
  p2Progress: number;
  maxSteps: number;
  lastAction: PullEvent | null;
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

const GAME_META: Record<
  TwoPlayerRaceGameId,
  { title: string; containerBg: string }
> = {
  rocket_race: {
    title: 'Rocket Race',
    containerBg:
      'bg-[linear-gradient(180deg,#0f172a_0%,#1e1b4b_50%,#312e81_100%)]',
  },
  sack_race: {
    title: 'Sack Race',
    containerBg:
      'bg-[linear-gradient(180deg,#bae6fd_0%,#e0f2fe_46%,#4ade80_47%,#22c55e_75%,#16a34a_100%)]',
  },
  frog_hop: {
    title: 'Lily Pad Hop',
    containerBg:
      'bg-[linear-gradient(180deg,#86efac_0%,#86efac_14%,#38bdf8_15%,#0284c7_85%,#4ade80_86%,#22c55e_100%)]',
  },
  balloon_race: {
    title: 'Balloon Race',
    containerBg:
      'bg-[linear-gradient(180deg,#38bdf8_0%,#bae6fd_65%,#4ade80_85%,#22c55e_100%)]',
  },
  boat_race: {
    title: 'Pirate Ship Race',
    containerBg:
      'bg-[linear-gradient(180deg,#7dd3fc_0%,#bae6fd_34%,#0284c7_35%,#0369a1_100%)]',
  },
  dino_dash: {
    title: 'Dino Dash',
    containerBg:
      'bg-[linear-gradient(180deg,#fef3c7_0%,#fde68a_42%,#65a30d_43%,#4d7c0f_100%)]',
  },
  car_rally: {
    title: 'Turbo Car Rally',
    containerBg:
      'bg-[linear-gradient(180deg,#4ade80_0%,#22c55e_22%,#334155_23%,#1e293b_77%,#22c55e_78%,#16a34a_100%)]',
  },
  pattern_match: {
    title: 'Pattern Match',
    containerBg:
      'bg-[linear-gradient(180deg,#f3e8ff_0%,#e9d5ff_38%,#86efac_39%,#4ade80_100%)]',
  },
  step_count: {
    title: 'Step Counting',
    containerBg:
      'bg-[linear-gradient(180deg,#bae6fd_0%,#e0f2fe_40%,#4ade80_41%,#16a34a_100%)]',
  },
  times_table: {
    title: 'Times Table Challenge',
    containerBg:
      'bg-[linear-gradient(180deg,#7dd3fc_0%,#bae6fd_36%,#0ea5e9_37%,#0284c7_100%)]',
  },
};

const CONFETTI_COLORS = ['#2563eb', '#ea580c', '#facc15', '#10b981', '#ec4899'];

const RocketShip: React.FC<{
  bodyColor: string;
  wingColor: string;
  skinColor: string;
  isBoosting: boolean;
  isWinner: boolean;
}> = ({ bodyColor, wingColor, skinColor, isBoosting, isWinner }) => (
  <g>
    {/* Exhaust Flames */}
    <motion.g
      animate={
        isBoosting
          ? { scaleX: [1, 1.75, 1.2], opacity: [0.95, 1, 0.9] }
          : { scaleX: [0.85, 1.08, 0.85], opacity: 0.85 }
      }
      transition={
        isBoosting
          ? { duration: 0.35 }
          : { repeat: Infinity, duration: 0.5, ease: 'easeInOut' }
      }
      style={{ originX: '-36px', originY: '0px' }}
    >
      <path d="M -36 -11 L -68 0 L -36 11 Z" fill="#f97316" />
      <path d="M -36 -6 L -54 0 L -36 6 Z" fill="#fde047" />
    </motion.g>

    {/* Top & Bottom Fins */}
    <path d="M -32 -16 L -44 -32 L -14 -18 Z" fill={wingColor} stroke="#0f172a" strokeWidth={2} />
    <path d="M -32 16 L -44 32 L -14 18 Z" fill={wingColor} stroke="#0f172a" strokeWidth={2} />

    {/* Rocket Body */}
    <path
      d="M -36 -18 Q 10 -24 44 0 Q 10 24 -36 18 Z"
      fill={bodyColor}
      stroke="#0f172a"
      strokeWidth={2.4}
    />
    {/* Nose Cone */}
    <path
      d="M 22 -14 Q 36 -8 44 0 Q 36 8 22 14 Z"
      fill="#ffffff"
      opacity={0.9}
      stroke="#0f172a"
      strokeWidth={2}
    />

    {/* Kid Astronaut Porthole */}
    <circle cx={0} cy={0} r={14} fill="#e0f2fe" stroke="#0f172a" strokeWidth={2.4} />
    <circle cx={0} cy={1} r={9.5} fill={skinColor} />
    {/* Smiling Astronaut Eyes */}
    <circle cx={-3} cy={-1} r={1.8} fill="#0f172a" />
    <circle cx={4} cy={-1} r={1.8} fill="#0f172a" />
    <path
      d={isWinner ? 'M -4 4 Q 0.5 9 5 4 Z' : 'M -3 4 Q 0.5 7 4 4'}
      fill={isWinner ? '#0f172a' : 'none'}
      stroke="#0f172a"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </g>
);

const SackKid: React.FC<{
  shirtColor: string;
  hatColor: string;
  skinColor: string;
  hairColor: string;
  isHopping: boolean;
  isWinner: boolean;
}> = ({ shirtColor, hatColor, skinColor, hairColor, isHopping, isWinner }) => (
  <g>
    {/* Shadow on grass */}
    <motion.ellipse
      cx={0}
      cy={38}
      rx={22}
      ry={6}
      fill="rgba(15, 23, 42, 0.2)"
      animate={
        isHopping || isWinner
          ? { rx: [22, 13, 22], opacity: [0.22, 0.08, 0.22] }
          : { rx: 22, opacity: 0.2 }
      }
      transition={
        isWinner
          ? { repeat: Infinity, duration: 0.55 }
          : { duration: 0.42 }
      }
    />

    {/* Dust puff when hopping */}
    <AnimatePresence>
      {isHopping && (
        <motion.g
          key="sack-dust"
          initial={{ opacity: 0.9, scale: 0.5, x: 0 }}
          animate={{ opacity: 0, scale: 1.5, x: -24 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <circle cx={-12} cy={34} r={6} fill="#f1f5f9" />
          <circle cx={-22} cy={28} r={4} fill="#e2e8f0" />
        </motion.g>
      )}
    </AnimatePresence>

    {/* Bouncing Kid */}
    <motion.g
      animate={
        isWinner
          ? { y: [0, -24, 0], rotate: [0, 5, 0] }
          : isHopping
          ? { y: [0, -34, 0], rotate: [0, 10, 0] }
          : { y: [0, -2.5, 0], rotate: 0 }
      }
      transition={
        isWinner
          ? { repeat: Infinity, duration: 0.55, ease: 'easeInOut' }
          : isHopping
          ? { duration: 0.42, ease: 'easeOut' }
          : { repeat: Infinity, duration: 1.5, ease: 'easeInOut' }
      }
    >
      {/* Burlap Sack */}
      <path
        d="M -18 -2 L -20 30 Q 0 38 20 30 L 18 -2 Q 0 4 -18 -2 Z"
        fill="#d97706"
        stroke="#78350f"
        strokeWidth={2.2}
      />
      <path
        d="M -16 10 Q 0 15 16 10"
        fill="none"
        stroke="#b45309"
        strokeWidth={2}
        strokeDasharray="4 4"
      />
      {/* Shirt */}
      <rect
        x={-14}
        y={-28}
        width={28}
        height={28}
        rx={9}
        fill={shirtColor}
        stroke="#0f172a"
        strokeWidth={2.1}
      />
      {/* Hands holding sack */}
      <circle cx={-14} cy={-2} r={5} fill={skinColor} stroke="#0f172a" strokeWidth={1.8} />
      <circle cx={14} cy={-2} r={5} fill={skinColor} stroke="#0f172a" strokeWidth={1.8} />

      {/* Head */}
      <g transform="translate(0, -45)">
        <circle cx={0} cy={0} r={16} fill={skinColor} stroke="#0f172a" strokeWidth={2.1} />
        <path
          d="M -14 -7 Q -2 -18 14 -8 Q 4 -11 -4 -8 Z"
          fill={hairColor}
        />
        <path
          d="M -14 -6 C -14 -21, 14 -21, 14 -6 Z"
          fill={hatColor}
          stroke="#0f172a"
          strokeWidth={1.8}
        />
        <circle cx={5} cy={-1} r={2.4} fill="#0f172a" />
        <circle cx={-3} cy={-1} r={2.4} fill="#0f172a" />
        <path
          d={isWinner ? 'M -5 5 Q 1 12 7 5 Z' : 'M -3 6 Q 1 9 6 6'}
          fill={isWinner ? '#0f172a' : 'none'}
          stroke="#0f172a"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </g>
    </motion.g>
  </g>
);

const FrogCharacter: React.FC<{
  bodyColor: string;
  scarfColor: string;
  isHopping: boolean;
  isWinner: boolean;
}> = ({ bodyColor, scarfColor, isHopping, isWinner }) => (
  <g>
    {/* Water Ripple on Hop */}
    <AnimatePresence>
      {isHopping && (
        <motion.ellipse
          key="ripple"
          cx={0}
          cy={14}
          rx={18}
          ry={7}
          fill="none"
          stroke="#ffffff"
          strokeWidth={2.5}
          initial={{ scale: 0.7, opacity: 0.9 }}
          animate={{ scale: 2.1, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        />
      )}
    </AnimatePresence>

    <motion.g
      animate={
        isWinner
          ? { y: [0, -24, 0] }
          : isHopping
          ? { y: [0, -34, 0], scale: [1, 1.08, 1] }
          : { y: [0, -2, 0] }
      }
      transition={
        isWinner
          ? { repeat: Infinity, duration: 0.55 }
          : isHopping
          ? { duration: 0.4, ease: 'easeOut' }
          : { repeat: Infinity, duration: 1.7, ease: 'easeInOut' }
      }
    >
      {/* Back legs */}
      <ellipse cx={-16} cy={12} rx={10} ry={6} fill={bodyColor} stroke="#0f172a" strokeWidth={2} />
      <ellipse cx={16} cy={12} rx={10} ry={6} fill={bodyColor} stroke="#0f172a" strokeWidth={2} />

      {/* Body */}
      <ellipse cx={0} cy={2} rx={22} ry={17} fill={bodyColor} stroke="#0f172a" strokeWidth={2.2} />
      <ellipse cx={0} cy={5} rx={13} ry={10} fill="#ffffff" opacity={0.45} />

      {/* Scarf */}
      <rect x={-16} y={-8} width={32} height={7} rx={3.5} fill={scarfColor} stroke="#0f172a" strokeWidth={1.6} />

      {/* Big Cute Eyes */}
      <circle cx={-10} cy={-14} r={7.5} fill={bodyColor} stroke="#0f172a" strokeWidth={2} />
      <circle cx={10} cy={-14} r={7.5} fill={bodyColor} stroke="#0f172a" strokeWidth={2} />
      <circle cx={-10} cy={-14} r={4.5} fill="#ffffff" />
      <circle cx={10} cy={-14} r={4.5} fill="#ffffff" />
      <circle cx={-9} cy={-14} r={2.3} fill="#0f172a" />
      <circle cx={11} cy={-14} r={2.3} fill="#0f172a" />

      {/* Rosy Cheeks & Smile */}
      <circle cx={-13} cy={-3} r={3} fill="#fb7185" opacity={0.5} />
      <circle cx={13} cy={-3} r={3} fill="#fb7185" opacity={0.5} />
      <path
        d={isWinner ? 'M -7 -3 Q 0 5 7 -3 Z' : 'M -7 -4 Q 0 1 7 -4'}
        fill={isWinner ? '#0f172a' : 'none'}
        stroke="#0f172a"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </motion.g>
  </g>
);

const HotAirBalloon: React.FC<{
  mainColor: string;
  stripeColor: string;
  isLifting: boolean;
  isWinner: boolean;
}> = ({ mainColor, stripeColor, isLifting, isWinner }) => (
  <motion.g
    animate={
      isWinner
        ? { y: [0, -14, 0], rotate: [-4, 4, -4] }
        : isLifting
        ? { scale: [1, 1.1, 1], y: [0, -8, 0] }
        : { y: [0, -4, 0] }
    }
    transition={
      isWinner
        ? { repeat: Infinity, duration: 0.7 }
        : isLifting
        ? { duration: 0.38 }
        : { repeat: Infinity, duration: 2.2, ease: 'easeInOut' }
    }
  >
    {/* Burner glow */}
    {(isLifting || isWinner) && (
      <ellipse cx={0} cy={36} rx={7} ry={10} fill="#fde047" opacity={0.9} />
    )}
    {/* Ropes */}
    <line x1={-12} y1={28} x2={-9} y2={48} stroke="#78350f" strokeWidth={2.2} />
    <line x1={12} y1={28} x2={9} y2={48} stroke="#78350f" strokeWidth={2.2} />
    {/* Basket */}
    <rect x={-14} y={48} width={28} height={18} rx={4} fill="#d97706" stroke="#78350f" strokeWidth={2.2} />
    <line x1={-14} y1={55} x2={14} y2={55} stroke="#92400e" strokeWidth={2} />
    {/* Balloon Envelope */}
    <path
      d="M 0 -46 C 36 -46, 40 -6, 15 30 L -15 30 C -40 -6, -36 -46, 0 -46 Z"
      fill={mainColor}
      stroke="#0f172a"
      strokeWidth={2.4}
    />
    <path
      d="M 0 -46 C 14 -38, 16 -4, 7 30 L -7 30 C -16 -4, -14 -38, 0 -46 Z"
      fill={stripeColor}
      opacity={0.9}
    />
  </motion.g>
);

const PirateShip: React.FC<{
  hullColor: string;
  sailColor: string;
  flagColor: string;
  isSailing: boolean;
  isWinner: boolean;
}> = ({ hullColor, sailColor, flagColor, isSailing, isWinner }) => (
  <g>
    {/* Wake Splash */}
    {isSailing && (
      <motion.path
        d="M -42 18 Q -58 14 -68 20 Q -56 26 -42 22 Z"
        fill="#e0f2fe"
        initial={{ opacity: 0.9, x: 0 }}
        animate={{ opacity: 0, x: -18 }}
        transition={{ duration: 0.45 }}
      />
    )}
    <motion.g
      animate={
        isWinner
          ? { y: [0, -14, 0], rotate: [-4, 4, -4] }
          : isSailing
          ? { rotate: [-4, 2, 0], y: [0, -6, 0] }
          : { y: [0, -3, 0], rotate: [-1.5, 1.5, -1.5] }
      }
      transition={
        isWinner
          ? { repeat: Infinity, duration: 0.65 }
          : isSailing
          ? { duration: 0.35 }
          : { repeat: Infinity, duration: 2.0, ease: 'easeInOut' }
      }
    >
      {/* Mast */}
      <line x1={0} y1={8} x2={0} y2={-62} stroke="#78350f" strokeWidth={4.5} strokeLinecap="round" />
      {/* Flag */}
      <polygon points="2,-62 28,-54 2,-46" fill={flagColor} stroke="#0f172a" strokeWidth={1.6} />
      {/* Main Sail */}
      <path
        d="M 3 -44 Q 36 -26 3 -4 Z"
        fill={sailColor}
        stroke="#0f172a"
        strokeWidth={2.2}
      />
      {/* Back Sail */}
      <path
        d="M -3 -38 Q -24 -22 -3 -6 Z"
        fill={sailColor}
        opacity={0.92}
        stroke="#0f172a"
        strokeWidth={2}
      />
      {/* Hull */}
      <path
        d="M -40 4 L 44 4 L 30 26 L -28 26 Z"
        fill={hullColor}
        stroke="#0f172a"
        strokeWidth={2.4}
      />
      <circle cx={-12} cy={14} r={4} fill="#fde047" />
      <circle cx={6} cy={14} r={4} fill="#fde047" />
      <circle cx={24} cy={14} r={4} fill="#fde047" />
    </motion.g>
  </g>
);

const DinoRunner: React.FC<{
  bodyColor: string;
  bellyColor: string;
  spikeColor: string;
  isDashing: boolean;
  isWinner: boolean;
}> = ({ bodyColor, bellyColor, spikeColor, isDashing, isWinner }) => (
  <g>
    <ellipse cx={0} cy={30} rx={28} ry={7} fill="rgba(15, 23, 42, 0.18)" />
    <motion.g
      animate={
        isWinner
          ? { y: [0, -24, 0] }
          : isDashing
          ? { y: [0, -18, 0], rotate: [0, 6, 0] }
          : { y: [0, -3, 0] }
      }
      transition={
        isWinner
          ? { repeat: Infinity, duration: 0.55 }
          : isDashing
          ? { duration: 0.34 }
          : { repeat: Infinity, duration: 1.5, ease: 'easeInOut' }
      }
    >
      {/* Tail */}
      <path d="M -18 8 Q -42 4 -46 -10 Q -30 0 -16 -2 Z" fill={bodyColor} stroke="#0f172a" strokeWidth={2} />
      {/* Back Spikes */}
      <polygon points="-14,-10 -8,-22 -2,-10" fill={spikeColor} stroke="#0f172a" strokeWidth={1.5} />
      <polygon points="-2,-12 4,-24 10,-12" fill={spikeColor} stroke="#0f172a" strokeWidth={1.5} />
      {/* Legs */}
      <rect x={-12} y={14} width={10} height={15} rx={4} fill={bodyColor} stroke="#0f172a" strokeWidth={2} />
      <rect x={6} y={14} width={10} height={15} rx={4} fill={bodyColor} stroke="#0f172a" strokeWidth={2} />
      {/* Body */}
      <ellipse cx={0} cy={4} rx={22} ry={16} fill={bodyColor} stroke="#0f172a" strokeWidth={2.2} />
      <ellipse cx={4} cy={7} rx={12} ry={10} fill={bellyColor} opacity={0.85} />
      {/* Head */}
      <circle cx={20} cy={-16} r={14} fill={bodyColor} stroke="#0f172a" strokeWidth={2.2} />
      <ellipse cx={30} cy={-14} rx={8} ry={7} fill={bodyColor} stroke="#0f172a" strokeWidth={2} />
      <circle cx={23} cy={-20} r={4} fill="#ffffff" />
      <circle cx={24} cy={-20} r={2} fill="#0f172a" />
      <path d="M 24 -10 Q 29 -7 34 -10" fill="none" stroke="#0f172a" strokeWidth={2} strokeLinecap="round" />
    </motion.g>
  </g>
);

const RaceCar: React.FC<{
  bodyColor: string;
  cabinColor: string;
  stripeColor: string;
  isBoosting: boolean;
  isWinner: boolean;
}> = ({ bodyColor, cabinColor, stripeColor, isBoosting, isWinner }) => (
  <g>
    {/* Speed lines */}
    {isBoosting && (
      <g>
        <line x1={-46} y1={-8} x2={-78} y2={-8} stroke="#fde047" strokeWidth={3.5} strokeLinecap="round" />
        <line x1={-50} y1={4} x2={-86} y2={4} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
      </g>
    )}
    <motion.g
      animate={
        isWinner
          ? { y: [0, -10, 0] }
          : isBoosting
          ? { x: [0, 8, 0], y: [0, -4, 0] }
          : { y: [0, -1.5, 0] }
      }
      transition={
        isWinner
          ? { repeat: Infinity, duration: 0.5 }
          : isBoosting
          ? { duration: 0.3 }
          : { repeat: Infinity, duration: 0.8, ease: 'easeInOut' }
      }
    >
      {/* Spoiler */}
      <polygon points="-40,-10 -48,-24 -32,-24 -28,-10" fill={stripeColor} stroke="#0f172a" strokeWidth={1.8} />
      {/* Car Body */}
      <rect x={-40} y={-10} width={84} height={24} rx={10} fill={bodyColor} stroke="#0f172a" strokeWidth={2.4} />
      {/* Racing Stripe */}
      <rect x={-38} y={-2} width={80} height={6} fill={stripeColor} opacity={0.9} />
      {/* Cabin */}
      <path d="M -16 -10 Q 0 -28 20 -10 Z" fill={cabinColor} stroke="#0f172a" strokeWidth={2.2} />
      {/* Wheels */}
      <circle cx={-22} cy={16} r={10} fill="#0f172a" stroke="#e2e8f0" strokeWidth={2.5} />
      <circle cx={-22} cy={16} r={4} fill="#94a3b8" />
      <circle cx={22} cy={16} r={10} fill="#0f172a" stroke="#e2e8f0" strokeWidth={2.5} />
      <circle cx={22} cy={16} r={4} fill="#94a3b8" />
      {/* Headlight */}
      <circle cx={40} cy={0} r={4} fill="#fde047" />
    </motion.g>
  </g>
);

const ToyTrain: React.FC<{
  bodyColor: string;
  cabColor: string;
  trimColor: string;
  isChugging: boolean;
  isWinner: boolean;
}> = ({ bodyColor, cabColor, trimColor, isChugging, isWinner }) => (
  <g>
    {/* Steam Puffs */}
    <motion.g
      animate={
        isChugging
          ? { y: [-2, -16], x: [-2, -16], scale: [0.8, 1.5], opacity: [0.9, 0] }
          : { y: [-2, -10], x: [-1, -10], scale: [0.7, 1.1], opacity: [0.65, 0] }
      }
      transition={{ repeat: Infinity, duration: isChugging ? 0.5 : 1.1, ease: 'easeOut' }}
    >
      <circle cx={20} cy={-38} r={7} fill="#ffffff" opacity={0.85} />
      <circle cx={10} cy={-44} r={5} fill="#f8fafc" opacity={0.75} />
    </motion.g>

    <motion.g
      animate={
        isWinner
          ? { y: [0, -10, 0] }
          : isChugging
          ? { x: [0, 7, 0], y: [0, -4, 0] }
          : { y: [0, -1.5, 0] }
      }
      transition={
        isWinner
          ? { repeat: Infinity, duration: 0.55 }
          : isChugging
          ? { duration: 0.32 }
          : { repeat: Infinity, duration: 0.9, ease: 'easeInOut' }
      }
    >
      {/* Chimney */}
      <rect x={16} y={-34} width={11} height={18} rx={3} fill="#0f172a" />
      <rect x={14} y={-37} width={15} height={5} rx={2} fill={trimColor} />
      {/* Cab */}
      <rect x={-38} y={-30} width={28} height={36} rx={5} fill={cabColor} stroke="#0f172a" strokeWidth={2.2} />
      <rect x={-42} y={-34} width={36} height={7} rx={3} fill={trimColor} stroke="#0f172a" strokeWidth={1.8} />
      <rect x={-32} y={-22} width={16} height={13} rx={3} fill="#e0f2fe" stroke="#0f172a" strokeWidth={1.6} />
      {/* Boiler */}
      <rect x={-12} y={-18} width={44} height={24} rx={6} fill={bodyColor} stroke="#0f172a" strokeWidth={2.2} />
      {/* Front Cowcatcher */}
      <polygon points="32,-4 44,8 32,8" fill={trimColor} stroke="#0f172a" strokeWidth={1.8} />
      {/* Wheels */}
      <circle cx={-24} cy={12} r={10} fill="#334155" stroke="#0f172a" strokeWidth={2.2} />
      <circle cx={-24} cy={12} r={4} fill={trimColor} />
      <circle cx={2} cy={12} r={8.5} fill="#334155" stroke="#0f172a" strokeWidth={2.2} />
      <circle cx={2} cy={12} r={3.5} fill={trimColor} />
      <circle cx={22} cy={12} r={8.5} fill="#334155" stroke="#0f172a" strokeWidth={2.2} />
      <circle cx={22} cy={12} r={3.5} fill={trimColor} />
    </motion.g>
  </g>
);

const HoppingBunny: React.FC<{
  furColor: string;
  earInnerColor: string;
  vestColor: string;
  isHopping: boolean;
  isWinner: boolean;
}> = ({ furColor, earInnerColor, vestColor, isHopping, isWinner }) => (
  <motion.g
    animate={
      isWinner
        ? { y: [0, -24, 0] }
        : isHopping
        ? { y: [0, -26, 0], rotate: [0, -8, 0] }
        : { y: [0, -3, 0] }
    }
    transition={
      isWinner
        ? { repeat: Infinity, duration: 0.55, ease: 'easeInOut' }
        : isHopping
        ? { duration: 0.42, ease: 'easeOut' }
        : { repeat: Infinity, duration: 1.1, ease: 'easeInOut' }
    }
  >
    {/* Fluffy Tail */}
    <circle cx={-26} cy={12} r={8} fill="#ffffff" stroke="#0f172a" strokeWidth={1.8} />
    {/* Back Foot */}
    <ellipse cx={-8} cy={28} rx={14} ry={6} fill={furColor} stroke="#0f172a" strokeWidth={2} />
    {/* Body */}
    <ellipse cx={-4} cy={10} rx={20} ry={18} fill={vestColor} stroke="#0f172a" strokeWidth={2.2} />
    {/* Front Paws */}
    <ellipse cx={16} cy={10} rx={8} ry={5} fill={furColor} stroke="#0f172a" strokeWidth={1.8} />
    {/* Ears */}
    <g transform="translate(-4, -30) rotate(-14)">
      <ellipse cx={0} cy={0} rx={6} ry={18} fill={furColor} stroke="#0f172a" strokeWidth={2} />
      <ellipse cx={0} cy={1} rx={3} ry={12} fill={earInnerColor} />
    </g>
    <g transform="translate(8, -31) rotate(8)">
      <ellipse cx={0} cy={0} rx={6} ry={18} fill={furColor} stroke="#0f172a" strokeWidth={2} />
      <ellipse cx={0} cy={1} rx={3} ry={12} fill={earInnerColor} />
    </g>
    {/* Head */}
    <circle cx={6} cy={-12} r={16} fill={furColor} stroke="#0f172a" strokeWidth={2.2} />
    {/* Eye & Nose */}
    <circle cx={12} cy={-15} r={2.8} fill="#0f172a" />
    <circle cx={13} cy={-16} r={1} fill="#ffffff" />
    <ellipse cx={20} cy={-11} rx={3} ry={2.2} fill="#fb7185" />
  </motion.g>
);

const JetSkiRacer: React.FC<{
  hullColor: string;
  stripeColor: string;
  helmetColor: string;
  isBoosting: boolean;
  isWinner: boolean;
}> = ({ hullColor, stripeColor, helmetColor, isBoosting, isWinner }) => (
  <g>
    {/* Water Spray */}
    <motion.g
      animate={
        isBoosting
          ? { scale: [1, 1.5, 1], opacity: [0.95, 0.5, 0.95] }
          : { scale: [0.9, 1.1, 0.9], opacity: 0.7 }
      }
      transition={{ repeat: Infinity, duration: isBoosting ? 0.35 : 0.8 }}
    >
      <path d="M -36 10 Q -58 2 -66 14 Q -50 18 -34 16 Z" fill="#e0f2fe" />
      <circle cx={-58} cy={-2} r={4} fill="#ffffff" />
      <circle cx={-66} cy={6} r={3} fill="#ffffff" />
    </motion.g>

    <motion.g
      animate={
        isWinner
          ? { y: [0, -14, 0], rotate: [0, -6, 0] }
          : isBoosting
          ? { x: [0, 8, 0], y: [0, -7, 0], rotate: [0, -5, 0] }
          : { y: [0, -3, 0], rotate: [-1.5, 1.5, -1.5] }
      }
      transition={
        isWinner
          ? { repeat: Infinity, duration: 0.55 }
          : isBoosting
          ? { duration: 0.35 }
          : { repeat: Infinity, duration: 1.1, ease: 'easeInOut' }
      }
    >
      {/* Rider */}
      <rect x={-12} y={-20} width={16} height={18} rx={6} fill={hullColor} stroke="#0f172a" strokeWidth={2} />
      <circle cx={0} cy={-29} r={10.5} fill={helmetColor} stroke="#0f172a" strokeWidth={2} />
      <rect x={4} y={-33} width={8} height={6} rx={2} fill="#0f172a" />
      {/* Jet Ski Hull */}
      <path d="M -38 4 L 32 4 L 46 -6 L 18 -10 L 6 -2 L -32 -4 Z" fill={hullColor} stroke="#0f172a" strokeWidth={2.2} />
      <path d="M -34 4 L 32 4 L 24 14 L -28 14 Z" fill={stripeColor} stroke="#0f172a" strokeWidth={2} />
    </motion.g>
  </g>
);

export const TwoPlayerRaceArena: React.FC<TwoPlayerRaceArenaProps> = ({
  gameId,
  p1Progress,
  p2Progress,
  maxSteps,
  lastAction,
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
  const meta = GAME_META[gameId];
  const startX = 130;
  const endX = 830;
  const trackWidth = endX - startX;

  const p1X = startX + (p1Progress / maxSteps) * trackWidth;
  const p2X = startX + (p2Progress / maxSteps) * trackWidth;

  const statusText =
    winner === 'p1'
      ? 'Blue Team Wins!'
      : winner === 'p2'
      ? `${p2Label} Wins!`
      : `Blue ${p1Progress}/${maxSteps} · ${p2Progress}/${maxSteps}`;

  return (
    <section
      aria-label={`${meta.title} Arena`}
      className="relative flex flex-col h-full w-full bg-slate-50 border-x border-slate-200 overflow-hidden"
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
            {meta.title}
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

        <div
          className={`font-display text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap truncate ${
            winner === 'p1'
              ? 'text-blue-700'
              : winner === 'p2'
              ? 'text-orange-700'
              : 'text-slate-700'
          }`}
        >
          {statusText}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Turn off background music' : 'Turn on background music'}
            title={musicEnabled ? 'Music On' : 'Music Off'}
            className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg border transition-colors cursor-pointer ${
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
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart round"
            className="inline-flex items-center justify-center gap-1.5 w-8 sm:w-auto sm:px-3 h-8 sm:h-9 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
            className="inline-flex items-center justify-center gap-1.5 w-8 sm:w-auto sm:px-3 h-8 sm:h-9 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline compact-landscape:hidden lg:inline">
              Settings
            </span>
          </button>
        </div>
      </header>

      {/* Dual Progress Strip */}
      <div className="relative z-10 px-4 sm:px-6 py-1.5 compact-landscape:py-1 bg-white/85 border-b border-slate-200/80 shrink-0">
        <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto">
          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
            <motion.div
              className="h-full bg-blue-600 rounded-full"
              initial={false}
              animate={{ width: `${(p1Progress / maxSteps) * 100}%` }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            />
          </div>
          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
            <motion.div
              className="h-full bg-orange-600 rounded-full"
              initial={false}
              animate={{ width: `${(p2Progress / maxSteps) * 100}%` }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            />
          </div>
        </div>
      </div>

      {/* Main Animated SVG Race Stage */}
      <div
        className={`relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden ${meta.containerBg}`}
      >
        <CelebrationBurstOverlay popup={cheerPopup} />
        <ConfettiShower active={winner !== null} />
        <svg
          viewBox="0 0 960 460"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full"
          role="img"
          aria-label={`Animated ${meta.title} race`}
        >
          {gameId === 'rocket_race' && (
            <>
              <defs>
                <linearGradient id="spaceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="50%" stopColor="#1e1b4b" />
                  <stop offset="100%" stopColor="#312e81" />
                </linearGradient>
              </defs>
              <rect x={0} y={0} width={960} height={460} fill="url(#spaceGrad)" />

              {/* Twinkling Stars */}
              {[
                [90, 55], [190, 88], [320, 44], [470, 75], [610, 48],
                [750, 86], [240, 230], [430, 215], [670, 240], [160, 400],
                [380, 415], [590, 390], [790, 415],
              ].map(([sx, sy], i) => (
                <circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r={i % 3 === 0 ? 3 : 2}
                  fill="#fde047"
                  opacity={0.7}
                />
              ))}

              {/* Saturn planet */}
              <g transform="translate(520, 76)" opacity={0.45}>
                <circle cx={0} cy={0} r={24} fill="#c084fc" />
                <ellipse
                  cx={0}
                  cy={0}
                  rx={42}
                  ry={9}
                  fill="none"
                  stroke="#e9d5ff"
                  strokeWidth={4}
                  transform="rotate(-14)"
                />
              </g>

              {/* Lane Track Guides */}
              <line x1={startX} y1={150} x2={endX} y2={150} stroke="#60a5fa" strokeWidth={2} strokeDasharray="8 8" opacity={0.45} />
              <line x1={startX} y1={315} x2={endX} y2={315} stroke="#fb923c" strokeWidth={2} strokeDasharray="8 8" opacity={0.45} />

              {/* Finish Line + Moon */}
              <g transform={`translate(${endX + 42}, 230)`}>
                <circle cx={14} cy={0} r={54} fill="#e2e8f0" />
                <circle cx={-4} cy={-16} r={9} fill="#cbd5e1" />
                <circle cx={22} cy={14} r={12} fill="#cbd5e1" />
                <circle cx={8} cy={22} r={6} fill="#cbd5e1" />
              </g>
              <line
                x1={endX}
                y1={70}
                x2={endX}
                y2={395}
                stroke="#fde047"
                strokeWidth={4}
                strokeDasharray="10 8"
              />
              <text
                x={endX}
                y={52}
                textAnchor="middle"
                fill="#fde047"
                fontSize="14"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                MOON FINISH
              </text>

              {/* Blue Rocket (Top Lane) */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 150 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18 }}
              >
                <RocketShip
                  bodyColor="#2563eb"
                  wingColor="#60a5fa"
                  skinColor="#fcd5b5"
                  isBoosting={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Rocket (Bottom Lane) */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 315 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18 }}
              >
                <RocketShip
                  bodyColor="#ea580c"
                  wingColor="#fdba74"
                  skinColor="#f5c39b"
                  isBoosting={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'sack_race' && (
            <>
              <defs>
                <linearGradient id="sackSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#bae6fd" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
              </defs>
              <rect x={0} y={0} width={960} height={220} fill="url(#sackSky)" />
              <circle cx={845} cy={66} r={30} fill="#fde047" />
              <path d="M 0 220 Q 220 155 480 205 Q 740 150 960 210 L 960 230 L 0 230 Z" fill="#86efac" />
              <rect x={0} y={215} width={960} height={245} fill="#22c55e" />

              {/* Two Track Lanes */}
              <rect x={60} y={240} width={840} height={74} rx={37} fill="#fef3c7" opacity={0.48} />
              <rect x={60} y={350} width={840} height={74} rx={37} fill="#fef3c7" opacity={0.48} />

              {/* Start & Checkered Finish Tape */}
              <line x1={startX} y1={228} x2={startX} y2={435} stroke="#ffffff" strokeWidth={4} strokeDasharray="8 6" />
              <line x1={endX} y1={210} x2={endX} y2={440} stroke="#0f172a" strokeWidth={5} strokeDasharray="10 10" />
              <line x1={endX + 5} y1={210} x2={endX + 5} y2={440} stroke="#ffffff" strokeWidth={5} strokeDasharray="10 10" strokeDashoffset={10} />
              <rect x={endX - 42} y={180} width={88} height={24} rx={6} fill="#0f172a" />
              <text
                x={endX + 2}
                y={196}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                FINISH
              </text>

              {/* Blue Kid in Sack */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 266 }}
                transition={{ type: 'spring', stiffness: 210, damping: 18 }}
              >
                <SackKid
                  shirtColor="#2563eb"
                  hatColor="#1d4ed8"
                  skinColor="#fcd5b5"
                  hairColor="#451a03"
                  isHopping={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Kid in Sack */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 376 }}
                transition={{ type: 'spring', stiffness: 210, damping: 18 }}
              >
                <SackKid
                  shirtColor="#ea580c"
                  hatColor="#facc15"
                  skinColor="#f5c39b"
                  hairColor="#7c2d12"
                  isHopping={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'frog_hop' && (
            <>
              {/* Grassy Banks + Pond */}
              <rect x={0} y={0} width={960} height={68} fill="#86efac" />
              <rect x={0} y={66} width={960} height={328} fill="#0ea5e9" />
              <rect x={0} y={392} width={960} height={68} fill="#4ade80" />

              {/* Lily Pads for each step */}
              {Array.from({ length: maxSteps + 1 }).map((_, step) => {
                const padX = startX + (step / maxSteps) * trackWidth;
                const isFinish = step === maxSteps;
                return (
                  <g key={step}>
                    {[175, 315].map((padY) => (
                      <g key={padY} transform={`translate(${padX}, ${padY + 14})`}>
                        <ellipse
                          cx={0}
                          cy={0}
                          rx={isFinish ? 38 : 30}
                          ry={isFinish ? 17 : 13}
                          fill={isFinish ? '#fde047' : '#22c55e'}
                          stroke={isFinish ? '#ca8a04' : '#15803d'}
                          strokeWidth={2.5}
                        />
                        <path
                          d="M 0 0 L 22 -7 L 26 2 Z"
                          fill="#0ea5e9"
                        />
                      </g>
                    ))}
                  </g>
                );
              })}

              <text
                x={endX}
                y={114}
                textAnchor="middle"
                fill="#fef08a"
                fontSize="13"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                GOLD PAD FINISH
              </text>

              {/* Blue Frog */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 175 }}
                transition={{ type: 'spring', stiffness: 210, damping: 17 }}
              >
                <FrogCharacter
                  bodyColor="#3b82f6"
                  scarfColor="#facc15"
                  isHopping={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Frog */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 315 }}
                transition={{ type: 'spring', stiffness: 210, damping: 17 }}
              >
                <FrogCharacter
                  bodyColor="#f97316"
                  scarfColor="#fef08a"
                  isHopping={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'balloon_race' && (
            <>
              {/* Sky + Sun + Fluffy Clouds + Grass Launchpad */}
              <rect x={0} y={0} width={960} height={405} fill="#bae6fd" />
              <circle cx={850} cy={70} r={32} fill="#fde047" />
              <rect x={0} y={405} width={960} height={55} fill="#22c55e" />

              {/* Decorative Clouds */}
              <g opacity={0.85}>
                <ellipse cx={140} cy={160} rx={52} ry={22} fill="#ffffff" />
                <ellipse cx={820} cy={240} rx={56} ry={24} fill="#ffffff" />
              </g>

              {/* Vertical Guide Lines */}
              <line x1={310} y1={95} x2={310} y2={395} stroke="#3b82f6" strokeWidth={2.5} strokeDasharray="8 8" opacity={0.4} />
              <line x1={650} y1={95} x2={650} y2={395} stroke="#f97316" strokeWidth={2.5} strokeDasharray="8 8" opacity={0.4} />

              {/* Finish Cloud Arch */}
              <g transform="translate(480, 74)">
                <ellipse cx={-170} cy={0} rx={72} ry={26} fill="#ffffff" stroke="#7dd3fc" strokeWidth={2.5} />
                <ellipse cx={170} cy={0} rx={72} ry={26} fill="#ffffff" stroke="#7dd3fc" strokeWidth={2.5} />
                <rect x={-230} y={14} width={460} height={6} rx={3} fill="#fde047" />
                <text
                  x={0}
                  y={6}
                  textAnchor="middle"
                  fill="#0369a1"
                  fontSize="16"
                  fontWeight="800"
                  fontFamily="Outfit, sans-serif"
                >
                  CLOUD FINISH LINE
                </text>
              </g>

              {/* Blue Balloon (Left) */}
              <motion.g
                initial={false}
                animate={{ x: 310, y: 365 - (p1Progress / maxSteps) * 265 }}
                transition={{ type: 'spring', stiffness: 190, damping: 18 }}
              >
                <HotAirBalloon
                  mainColor="#2563eb"
                  stripeColor="#93c5fd"
                  isLifting={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Balloon (Right) */}
              <motion.g
                initial={false}
                animate={{ x: 650, y: 365 - (p2Progress / maxSteps) * 265 }}
                transition={{ type: 'spring', stiffness: 190, damping: 18 }}
              >
                <HotAirBalloon
                  mainColor="#ea580c"
                  stripeColor="#fde047"
                  isLifting={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'boat_race' && (
            <>
              {/* Sky + Sun + Ocean */}
              <rect x={0} y={0} width={960} height={155} fill="#bae6fd" />
              <circle cx={110} cy={62} r={28} fill="#fde047" />
              <rect x={0} y={155} width={960} height={305} fill="#0284c7" />

              {/* Sparkling Wave Lines */}
              {[205, 265, 345, 415].map((wy, i) => (
                <path
                  key={wy}
                  d={`M ${40 + i * 20} ${wy} Q 180 ${wy - 10} 320 ${wy} T 600 ${wy} T 840 ${wy}`}
                  fill="none"
                  stroke="#7dd3fc"
                  strokeWidth={3}
                  opacity={0.45}
                  strokeLinecap="round"
                />
              ))}

              {/* Treasure Island Finish */}
              <g transform={`translate(${endX + 44}, 250)`}>
                <ellipse cx={16} cy={40} rx={58} ry={85} fill="#fde68a" stroke="#d97706" strokeWidth={2.5} />
                <path d="M 10 -20 Q 24 -70 36 -85" fill="none" stroke="#92400e" strokeWidth={6} strokeLinecap="round" />
                <ellipse cx={38} cy={-86} rx={24} ry={8} fill="#22c55e" />
                <ellipse cx={22} cy={-80} rx={20} ry={7} fill="#16a34a" transform="rotate(-24 22 -80)" />
                <rect x={-6} y={24} width={32} height={22} rx={4} fill="#b45309" stroke="#78350f" strokeWidth={2} />
                <rect x={-6} y={24} width={32} height={8} rx={2} fill="#facc15" />
              </g>
              <line x1={endX} y1={145} x2={endX} y2={445} stroke="#fde047" strokeWidth={4} strokeDasharray="10 8" />
              <text
                x={endX}
                y={132}
                textAnchor="middle"
                fill="#0369a1"
                fontSize="13"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                TREASURE ISLAND
              </text>

              {/* Blue Pirate Ship */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 230 }}
                transition={{ type: 'spring', stiffness: 195, damping: 18 }}
              >
                <PirateShip
                  hullColor="#1d4ed8"
                  sailColor="#ffffff"
                  flagColor="#38bdf8"
                  isSailing={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Pirate Ship */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 365 }}
                transition={{ type: 'spring', stiffness: 195, damping: 18 }}
              >
                <PirateShip
                  hullColor="#ea580c"
                  sailColor="#fef08a"
                  flagColor="#fb7185"
                  isSailing={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'dino_dash' && (
            <>
              {/* Prehistoric Sky + Volcano + Jungle Ground */}
              <rect x={0} y={0} width={960} height={195} fill="#fef3c7" />
              <polygon points="440,195 520,58 600,195" fill="#78716c" />
              <polygon points="498,96 520,58 542,96" fill="#ef4444" />
              <circle cx={520} cy={38} r={14} fill="#cbd5e1" opacity={0.7} />
              <circle cx={536} cy={22} r={18} fill="#e2e8f0" opacity={0.6} />

              <rect x={0} y={195} width={960} height={265} fill="#65a30d" />
              <rect x={60} y={230} width={830} height={68} rx={34} fill="#bef264" opacity={0.45} />
              <rect x={60} y={345} width={830} height={68} rx={34} fill="#bef264" opacity={0.45} />

              {/* Golden Nest Finish */}
              <line x1={endX} y1={195} x2={endX} y2={445} stroke="#fde047" strokeWidth={4} strokeDasharray="9 7" />
              <g transform={`translate(${endX + 44}, 325)`}>
                <ellipse cx={0} cy={14} rx={36} ry={16} fill="#92400e" />
                <ellipse cx={-10} cy={2} rx={12} ry={16} fill="#fde047" stroke="#ca8a04" strokeWidth={2} />
                <ellipse cx={12} cy={4} rx={12} ry={16} fill="#fef08a" stroke="#ca8a04" strokeWidth={2} />
              </g>
              <text
                x={endX}
                y={180}
                textAnchor="middle"
                fill="#713f12"
                fontSize="13"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                GOLDEN NEST
              </text>

              {/* Blue Dino */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 256 }}
                transition={{ type: 'spring', stiffness: 210, damping: 17 }}
              >
                <DinoRunner
                  bodyColor="#2563eb"
                  bellyColor="#93c5fd"
                  spikeColor="#fde047"
                  isDashing={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Dino */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 372 }}
                transition={{ type: 'spring', stiffness: 210, damping: 17 }}
              >
                <DinoRunner
                  bodyColor="#ea580c"
                  bellyColor="#fed7aa"
                  spikeColor="#facc15"
                  isDashing={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'car_rally' && (
            <>
              {/* Green Verges + Asphalt Speedway */}
              <rect x={0} y={0} width={960} height={95} fill="#22c55e" />
              <rect x={0} y={95} width={960} height={270} fill="#334155" />
              <rect x={0} y={365} width={960} height={95} fill="#22c55e" />

              {/* Track Curbs */}
              <line x1={0} y1={98} x2={960} y2={98} stroke="#ef4444" strokeWidth={8} strokeDasharray="24 24" />
              <line x1={0} y1={98} x2={960} y2={98} stroke="#ffffff" strokeWidth={8} strokeDasharray="24 24" strokeDashoffset={24} />
              <line x1={0} y1={362} x2={960} y2={362} stroke="#ef4444" strokeWidth={8} strokeDasharray="24 24" />
              <line x1={0} y1={362} x2={960} y2={362} stroke="#ffffff" strokeWidth={8} strokeDasharray="24 24" strokeDashoffset={24} />

              {/* Center Dashed Lane Line */}
              <line x1={30} y1={230} x2={930} y2={230} stroke="#f8fafc" strokeWidth={5} strokeDasharray="26 18" />

              {/* Checkered Finish Line */}
              <line x1={endX} y1={102} x2={endX} y2={358} stroke="#0f172a" strokeWidth={10} strokeDasharray="14 14" />
              <line x1={endX} y1={102} x2={endX} y2={358} stroke="#ffffff" strokeWidth={10} strokeDasharray="14 14" strokeDashoffset={14} />
              <rect x={endX - 42} y={56} width={86} height={26} rx={6} fill="#0f172a" />
              <text
                x={endX + 1}
                y={74}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="13"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                FINISH
              </text>

              {/* Blue Race Car */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 164 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              >
                <RaceCar
                  bodyColor="#2563eb"
                  cabinColor="#93c5fd"
                  stripeColor="#fde047"
                  isBoosting={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Race Car */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 296 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              >
                <RaceCar
                  bodyColor="#ea580c"
                  cabinColor="#fed7aa"
                  stripeColor="#ffffff"
                  isBoosting={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'pattern_match' && (
            <>
              {/* Playroom Sky + Rainbow Pattern Blocks + Grass */}
              <rect x={0} y={0} width={960} height={175} fill="#f3e8ff" />
              <rect x={0} y={175} width={960} height={285} fill="#4ade80" />
              {/* Decorative Pattern Arch */}
              <path d="M 330 175 A 150 110 0 0 1 630 175" fill="none" stroke="#c084fc" strokeWidth={18} opacity={0.5} />
              <path d="M 356 175 A 124 88 0 0 1 604 175" fill="none" stroke="#f472b6" strokeWidth={14} opacity={0.5} />
              <path d="M 380 175 A 100 66 0 0 1 580 175" fill="none" stroke="#facc15" strokeWidth={12} opacity={0.6} />

              {/* Train Tracks */}
              {[256, 368].map((trackY, idx) => (
                <g key={idx}>
                  <rect x={40} y={trackY + 18} width={860} height={14} rx={7} fill="#a855f7" opacity={0.25} />
                  {Array.from({ length: 22 }).map((_, t) => (
                    <rect
                      key={t}
                      x={56 + t * 38}
                      y={trackY + 14}
                      width={12}
                      height={18}
                      rx={3}
                      fill={t % 2 === 0 ? '#78350f' : '#92400e'}
                    />
                  ))}
                  <line x1={48} y1={trackY + 19} x2={896} y2={trackY + 19} stroke="#e2e8f0" strokeWidth={4} />
                  <line x1={48} y1={trackY + 26} x2={896} y2={trackY + 26} stroke="#cbd5e1" strokeWidth={4} />
                </g>
              ))}

              {/* Star Finish Station */}
              <line x1={endX} y1={175} x2={endX} y2={440} stroke="#9333ea" strokeWidth={4} strokeDasharray="10 7" />
              <g transform={`translate(${endX + 42}, 288)`}>
                <rect x={-26} y={-44} width={52} height={116} rx={12} fill="#facc15" stroke="#a16207" strokeWidth={3} />
                <polygon
                  points="0,-24 7,-8 24,-8 10,2 15,18 0,9 -15,18 -10,2 -24,-8 -7,-8"
                  fill="#ffffff"
                  stroke="#a16207"
                  strokeWidth={2}
                />
              </g>
              <text
                x={endX}
                y={162}
                textAnchor="middle"
                fill="#6b21a8"
                fontSize="13"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                STAR STATION
              </text>

              {/* Blue Toy Train */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 248 }}
                transition={{ type: 'spring', stiffness: 205, damping: 18 }}
              >
                <ToyTrain
                  bodyColor="#2563eb"
                  cabColor="#1d4ed8"
                  trimColor="#fde047"
                  isChugging={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Toy Train */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 360 }}
                transition={{ type: 'spring', stiffness: 205, damping: 18 }}
              >
                <ToyTrain
                  bodyColor="#ea580c"
                  cabColor="#c2410c"
                  trimColor="#fef08a"
                  isChugging={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'step_count' && (
            <>
              {/* Sunny Meadow + Stepping Stones */}
              <rect x={0} y={0} width={960} height={180} fill="#bae6fd" />
              <circle cx={120} cy={70} r={34} fill="#fde047" opacity={0.9} />
              <rect x={0} y={180} width={960} height={280} fill="#22c55e" />

              {Array.from({ length: maxSteps + 1 }).map((_, idx) => {
                const stoneX = startX + (idx / maxSteps) * trackWidth;
                return (
                  <g key={idx}>
                    <ellipse cx={stoneX} cy={272} rx={26} ry={10} fill="#fef08a" stroke="#ca8a04" strokeWidth={2.5} />
                    <ellipse cx={stoneX} cy={386} rx={26} ry={10} fill="#fef08a" stroke="#ca8a04" strokeWidth={2.5} />
                    <text
                      x={stoneX}
                      y={276}
                      textAnchor="middle"
                      fill="#854d0e"
                      fontSize="12"
                      fontWeight="800"
                      fontFamily="Outfit, sans-serif"
                    >
                      {idx}
                    </text>
                    <text
                      x={stoneX}
                      y={390}
                      textAnchor="middle"
                      fill="#854d0e"
                      fontSize="12"
                      fontWeight="800"
                      fontFamily="Outfit, sans-serif"
                    >
                      {idx}
                    </text>
                  </g>
                );
              })}

              {/* Golden Carrot Finish Trophy */}
              <line x1={endX} y1={182} x2={endX} y2={440} stroke="#ffffff" strokeWidth={4} strokeDasharray="8 6" />
              <g transform={`translate(${endX + 46}, 315)`}>
                <ellipse cx={0} cy={36} rx={22} ry={8} fill="#15803d" />
                <polygon points="0,-24 14,22 -14,22" fill="#f97316" stroke="#9a3412" strokeWidth={2} />
                <path d="M -8 -24 Q 0 -42 8 -24 Z" fill="#16a34a" stroke="#14532d" strokeWidth={1.6} />
              </g>
              <text
                x={endX}
                y={168}
                textAnchor="middle"
                fill="#065f46"
                fontSize="13"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                FINISH
              </text>

              {/* Blue Bunny */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 238 }}
                transition={{ type: 'spring', stiffness: 215, damping: 16 }}
              >
                <HoppingBunny
                  furColor="#93c5fd"
                  earInnerColor="#f472b6"
                  vestColor="#2563eb"
                  isHopping={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Bunny */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 352 }}
                transition={{ type: 'spring', stiffness: 215, damping: 16 }}
              >
                <HoppingBunny
                  furColor="#fed7aa"
                  earInnerColor="#fb7185"
                  vestColor="#ea580c"
                  isHopping={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {gameId === 'times_table' && (
            <>
              {/* Sparkling Ocean Wave Race */}
              <rect x={0} y={0} width={960} height={162} fill="#bae6fd" />
              <circle cx={820} cy={66} r={32} fill="#fde047" />
              <rect x={0} y={162} width={960} height={298} fill="#0284c7" />
              <path d="M 0 162 Q 120 148 240 162 T 480 162 T 720 162 T 960 162 L 960 190 L 0 190 Z" fill="#38bdf8" opacity={0.65} />
              <line x1={40} y1={314} x2={900} y2={314} stroke="#7dd3fc" strokeWidth={3} strokeDasharray="16 14" opacity={0.65} />

              {/* Golden Trophy Buoy Finish */}
              <line x1={endX} y1={164} x2={endX} y2={445} stroke="#fde047" strokeWidth={4} strokeDasharray="10 7" />
              <g transform={`translate(${endX + 44}, 308)`}>
                <ellipse cx={0} cy={22} rx={24} ry={10} fill="#facc15" stroke="#a16207" strokeWidth={2.5} />
                <rect x={-12} y={-22} width={24} height={34} rx={6} fill="#fde047" stroke="#a16207" strokeWidth={2.5} />
                <text x={0} y={1} textAnchor="middle" fill="#854d0e" fontSize="18" fontWeight="900" fontFamily="Outfit, sans-serif">
                  ×
                </text>
              </g>
              <text
                x={endX}
                y={150}
                textAnchor="middle"
                fill="#0369a1"
                fontSize="13"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                TROPHY BUOY
              </text>

              {/* Blue Jet Ski */}
              <motion.g
                initial={false}
                animate={{ x: p1X, y: 246 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              >
                <JetSkiRacer
                  hullColor="#2563eb"
                  stripeColor="#60a5fa"
                  helmetColor="#fde047"
                  isBoosting={lastAction?.side === 'p1'}
                  isWinner={winner === 'p1'}
                />
              </motion.g>

              {/* Orange Jet Ski */}
              <motion.g
                initial={false}
                animate={{ x: p2X, y: 374 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              >
                <JetSkiRacer
                  hullColor="#ea580c"
                  stripeColor="#fdba74"
                  helmetColor="#ffffff"
                  isBoosting={lastAction?.side === 'p2'}
                  isWinner={winner === 'p2'}
                />
              </motion.g>
            </>
          )}

          {/* Confetti on Win */}
          {winner && (
            <g>
              {Array.from({ length: 24 }).map((_, i) => {
                const startConfX = 120 + i * 30;
                const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
                return (
                  <rect
                    key={i}
                    x={startConfX}
                    y={30 + (i % 4) * 18}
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
