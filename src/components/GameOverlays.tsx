import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Play,
  RotateCcw,
  Trophy,
  Users,
  Bot,
  Star,
  Sparkles,
} from 'lucide-react';
import type {
  BotSpeed,
  DifficultyLevel,
  GameMode,
  MathOperator,
} from '../utils/mathQuestions';
import type { TwoPlayerGameId } from './AppGallery';

interface TitleMenuOverlayProps {
  gameId: TwoPlayerGameId;
  gameMode: GameMode;
  botSpeed: BotSpeed;
  difficulty: DifficultyLevel;
  enabledOperators: MathOperator[];
  maxSteps: number;
  matchWins: { p1: number; p2: number };
  onChangeGameMode: (mode: GameMode) => void;
  onChangeBotSpeed: (speed: BotSpeed) => void;
  onChangeDifficulty: (level: DifficultyLevel) => void;
  onToggleOperator: (op: MathOperator) => void;
  onChangeMaxSteps: (steps: number) => void;
  onStartGame: () => void;
  onBackToGallery: () => void;
}

const OPERATION_CHOICES: {
  op: MathOperator;
  label: string;
  activeClass: string;
}[] = [
  {
    op: '+',
    label: 'Add',
    activeClass:
      'bg-sky-500 border-sky-600 border-b-sky-700 text-white shadow-md shadow-sky-500/25',
  },
  {
    op: '-',
    label: 'Subtract',
    activeClass:
      'bg-rose-500 border-rose-600 border-b-rose-700 text-white shadow-md shadow-rose-500/25',
  },
  {
    op: '×',
    label: 'Multiply',
    activeClass:
      'bg-amber-500 border-amber-600 border-b-amber-700 text-white shadow-md shadow-amber-500/25',
  },
  {
    op: '÷',
    label: 'Divide',
    activeClass:
      'bg-violet-500 border-violet-600 border-b-violet-700 text-white shadow-md shadow-violet-500/25',
  },
];

const GAME_SETUP_INFO: Record<
  TwoPlayerGameId,
  { title: string; subtitle: string; stepLabel: string; stepUnit: string; victorySub: string }
> = {
  tug_of_war: {
    title: 'Math Tug of War',
    subtitle: 'Pick your math operations and pull the rope across the center line to win!',
    stepLabel: 'Pulls to Win',
    stepUnit: 'Pulls',
    victorySub: 'Great teamwork pulling the rope across the goal line.',
  },
  rocket_race: {
    title: 'Rocket Race',
    subtitle: 'Solve problems faster to blast your rocket to the Moon finish line first!',
    stepLabel: 'Boosts to Win',
    stepUnit: 'Boosts',
    victorySub: 'First rocket to reach the Moon finish line!',
  },
  sack_race: {
    title: 'Sack Race',
    subtitle: 'Solve math questions to hop your way across the meadow finish tape!',
    stepLabel: 'Hops to Win',
    stepUnit: 'Hops',
    victorySub: 'Hopped across the checkered finish tape first!',
  },
  frog_hop: {
    title: 'Lily Pad Hop',
    subtitle: 'Answer correctly to leap from lily pad to lily pad to the Golden Pad!',
    stepLabel: 'Hops to Win',
    stepUnit: 'Hops',
    victorySub: 'Leapt onto the Golden Lily Pad first!',
  },
  balloon_race: {
    title: 'Balloon Race',
    subtitle: 'Solve math problems to lift your hot-air balloon into the sky first!',
    stepLabel: 'Lifts to Win',
    stepUnit: 'Lifts',
    victorySub: 'Floated past the rainbow Cloud Arch first!',
  },
  boat_race: {
    title: 'Pirate Ship Race',
    subtitle: 'Answer fast to catch the wind and sail to Treasure Island first!',
    stepLabel: 'Sails to Win',
    stepUnit: 'Sails',
    victorySub: 'First pirate ship to reach Treasure Island!',
  },
  dino_dash: {
    title: 'Dino Dash',
    subtitle: 'Solve math questions to sprint through the jungle to the Golden Nest!',
    stepLabel: 'Dashes to Win',
    stepUnit: 'Dashes',
    victorySub: 'Dashed to the Golden Nest first!',
  },
  car_rally: {
    title: 'Turbo Car Rally',
    subtitle: 'Answer faster to turbo-boost your race car past the checkered flag!',
    stepLabel: 'Boosts to Win',
    stepUnit: 'Boosts',
    victorySub: 'Crossed the speedway checkered flag first!',
  },
  pattern_match: {
    title: 'Pattern Match',
    subtitle: 'Spot what comes next in shape and number patterns to chug your train ahead!',
    stepLabel: 'Moves to Win',
    stepUnit: 'Moves',
    victorySub: 'Rolled into Star Station first with super pattern skills!',
  },
  step_count: {
    title: 'Step Counting',
    subtitle: 'Follow the skip-counting sequence to hop your bunny to the finish first!',
    stepLabel: 'Hops to Win',
    stepUnit: 'Hops',
    victorySub: 'Hopped across the stepping stones to victory first!',
  },
  times_table: {
    title: 'Times Table Challenge',
    subtitle: 'Answer multiplication challenges faster to ride your jet ski to the trophy!',
    stepLabel: 'Waves to Win',
    stepUnit: 'Waves',
    victorySub: 'Rode the waves to the Trophy Buoy first!',
  },
};

const HeroGameBadge: React.FC<{ gameId: TwoPlayerGameId }> = ({ gameId }) => {
  if (gameId === 'rocket_race') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-[#1e1b4b] border-2 border-indigo-400 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Rocket Race illustration">
          <circle cx={30} cy={20} r={2} fill="#fde047" />
          <circle cx={90} cy={16} r={2.5} fill="#fde047" />
          <circle cx={154} cy={50} r={22} fill="#e2e8f0" />
          <motion.g
            animate={{ x: [-4, 6, -4] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
          >
            <g transform="translate(65, 32)">
              <path d="M -20 -6 L -38 0 L -20 6 Z" fill="#f97316" />
              <path d="M -20 -10 Q 6 -14 26 0 Q 6 14 -20 10 Z" fill="#2563eb" stroke="#ffffff" strokeWidth={1.6} />
              <circle cx={2} cy={0} r={6} fill="#e0f2fe" />
            </g>
            <g transform="translate(80, 68)">
              <path d="M -20 -6 L -38 0 L -20 6 Z" fill="#fde047" />
              <path d="M -20 -10 Q 6 -14 26 0 Q 6 14 -20 10 Z" fill="#ea580c" stroke="#ffffff" strokeWidth={1.6} />
              <circle cx={2} cy={0} r={6} fill="#ffedd5" />
            </g>
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'sack_race') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-gradient-to-b from-sky-200 to-emerald-200 border-2 border-emerald-400 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Sack Race illustration">
          <rect x={0} y={62} width={180} height={38} fill="#22c55e" />
          <line x1={146} y1={24} x2={146} y2={95} stroke="#0f172a" strokeWidth={3} strokeDasharray="5 5" />
          <motion.g
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
            transform="translate(56, 62)"
          >
            <path d="M -11 -2 L -12 18 Q 0 22 12 18 L 11 -2 Z" fill="#d97706" stroke="#78350f" strokeWidth={1.6} />
            <rect x={-8} y={-18} width={16} height={17} rx={5} fill="#2563eb" stroke="#0f172a" strokeWidth={1.4} />
            <circle cx={0} cy={-26} r={8.5} fill="#fcd5b5" stroke="#0f172a" strokeWidth={1.4} />
          </motion.g>
          <motion.g
            animate={{ y: [-8, 0, -8] }}
            transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
            transform="translate(106, 66)"
          >
            <path d="M -11 -2 L -12 18 Q 0 22 12 18 L 11 -2 Z" fill="#d97706" stroke="#78350f" strokeWidth={1.6} />
            <rect x={-8} y={-18} width={16} height={17} rx={5} fill="#ea580c" stroke="#0f172a" strokeWidth={1.4} />
            <circle cx={0} cy={-26} r={8.5} fill="#f5c39b" stroke="#0f172a" strokeWidth={1.4} />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'frog_hop') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-sky-500 border-2 border-sky-300 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Lily Pad Hop illustration">
          <ellipse cx={54} cy={72} rx={24} ry={10} fill="#22c55e" stroke="#15803d" strokeWidth={2} />
          <ellipse cx={126} cy={72} rx={24} ry={10} fill="#fde047" stroke="#ca8a04" strokeWidth={2} />
          <motion.g
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
            transform="translate(54, 54)"
          >
            <ellipse cx={0} cy={2} rx={15} ry={12} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.6} />
            <circle cx={-6} cy={-9} r={4.5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.4} />
            <circle cx={6} cy={-9} r={4.5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.4} />
            <circle cx={-5} cy={-9} r={2} fill="#0f172a" />
            <circle cx={7} cy={-9} r={2} fill="#0f172a" />
          </motion.g>
          <motion.g
            animate={{ y: [-8, 0, -8] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
            transform="translate(126, 54)"
          >
            <ellipse cx={0} cy={2} rx={15} ry={12} fill="#f97316" stroke="#0f172a" strokeWidth={1.6} />
            <circle cx={-6} cy={-9} r={4.5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.4} />
            <circle cx={6} cy={-9} r={4.5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.4} />
            <circle cx={-5} cy={-9} r={2} fill="#0f172a" />
            <circle cx={7} cy={-9} r={2} fill="#0f172a" />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'balloon_race') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-gradient-to-b from-sky-300 to-sky-100 border-2 border-cyan-400 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Balloon Race illustration">
          <ellipse cx={90} cy={18} rx={48} ry={10} fill="#ffffff" />
          <motion.g animate={{ y: [-4, 4, -4] }} transition={{ repeat: Infinity, duration: 2.1, ease: 'easeInOut' }}>
            <g transform="translate(56, 52)">
              <path d="M 0 16 L -5 24 L 5 24 Z" fill="#92400e" />
              <ellipse cx={0} cy={-2} rx={15} ry={18} fill="#2563eb" stroke="#1e3a8a" strokeWidth={1.6} />
              <rect x={-6} y={24} width={12} height={8} rx={2} fill="#d97706" />
            </g>
            <g transform="translate(124, 58)">
              <path d="M 0 16 L -5 24 L 5 24 Z" fill="#92400e" />
              <ellipse cx={0} cy={-2} rx={15} ry={18} fill="#ea580c" stroke="#9a3412" strokeWidth={1.6} />
              <rect x={-6} y={24} width={12} height={8} rx={2} fill="#d97706" />
            </g>
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'boat_race') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-sky-200 border-2 border-teal-400 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Pirate Ship Race illustration">
          <rect x={0} y={58} width={180} height={42} fill="#0284c7" />
          <motion.g animate={{ x: [-4, 5, -4] }} transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}>
            <g transform="translate(54, 52)">
              <path d="M -18 0 L 18 0 L 12 12 L -12 12 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth={1.5} />
              <line x1={0} y1={0} x2={0} y2={-26} stroke="#78350f" strokeWidth={2.5} />
              <path d="M 1 -24 L 18 -8 L 1 -5 Z" fill="#ffffff" stroke="#0f172a" strokeWidth={1.2} />
            </g>
            <g transform="translate(116, 66)">
              <path d="M -18 0 L 18 0 L 12 12 L -12 12 Z" fill="#ea580c" stroke="#0f172a" strokeWidth={1.5} />
              <line x1={0} y1={0} x2={0} y2={-26} stroke="#78350f" strokeWidth={2.5} />
              <path d="M 1 -24 L 18 -8 L 1 -5 Z" fill="#fef08a" stroke="#0f172a" strokeWidth={1.2} />
            </g>
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'dino_dash') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-amber-100 border-2 border-lime-500 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Dino Dash illustration">
          <rect x={0} y={64} width={180} height={36} fill="#65a30d" />
          <motion.g animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }} transform="translate(58, 60)">
            <ellipse cx={0} cy={0} rx={15} ry={11} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={10} cy={-13} r={8.5} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={13} cy={-15} r={1.8} fill="#0f172a" />
          </motion.g>
          <motion.g animate={{ y: [-6, 0, -6] }} transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }} transform="translate(116, 62)">
            <ellipse cx={0} cy={0} rx={15} ry={11} fill="#ea580c" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={10} cy={-13} r={8.5} fill="#ea580c" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={13} cy={-15} r={1.8} fill="#0f172a" />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'car_rally') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-slate-700 border-2 border-rose-400 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Turbo Car Rally illustration">
          <line x1={12} y1={50} x2={168} y2={50} stroke="#ffffff" strokeWidth={3} strokeDasharray="10 8" />
          <motion.g animate={{ x: [-4, 6, -4] }} transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}>
            <g transform="translate(68, 30)">
              <rect x={-22} y={-8} width={44} height={16} rx={6} fill="#2563eb" stroke="#ffffff" strokeWidth={1.5} />
              <circle cx={-12} cy={9} r={5} fill="#0f172a" stroke="#e2e8f0" strokeWidth={1.4} />
              <circle cx={12} cy={9} r={5} fill="#0f172a" stroke="#e2e8f0" strokeWidth={1.4} />
            </g>
            <g transform="translate(94, 70)">
              <rect x={-22} y={-8} width={44} height={16} rx={6} fill="#ea580c" stroke="#ffffff" strokeWidth={1.5} />
              <circle cx={-12} cy={9} r={5} fill="#0f172a" stroke="#e2e8f0" strokeWidth={1.4} />
              <circle cx={12} cy={9} r={5} fill="#0f172a" stroke="#e2e8f0" strokeWidth={1.4} />
            </g>
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'pattern_match') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-purple-100 border-2 border-purple-400 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Pattern Match illustration">
          <rect x={0} y={62} width={180} height={38} fill="#4ade80" />
          <circle cx={38} cy={26} r={9} fill="#ef4444" />
          <polygon points="72,17 82,35 62,35" fill="#2563eb" />
          <circle cx={106} cy={26} r={9} fill="#ef4444" />
          <text x={142} y={33} textAnchor="middle" fill="#7e22ce" fontSize="22" fontWeight="900" fontFamily="Outfit, sans-serif">?</text>
          <motion.g animate={{ x: [-4, 6, -4] }} transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}>
            <rect x={32} y={54} width={42} height={20} rx={6} fill="#2563eb" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={42} cy={77} r={5} fill="#0f172a" />
            <circle cx={64} cy={77} r={5} fill="#0f172a" />
            <rect x={102} y={54} width={42} height={20} rx={6} fill="#ea580c" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={112} cy={77} r={5} fill="#0f172a" />
            <circle cx={134} cy={77} r={5} fill="#0f172a" />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'step_count') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-sky-200 border-2 border-lime-500 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Step Counting illustration">
          <rect x={0} y={62} width={180} height={38} fill="#22c55e" />
          <ellipse cx={45} cy={80} rx={18} ry={8} fill="#fef08a" stroke="#ca8a04" strokeWidth={1.8} />
          <ellipse cx={90} cy={80} rx={18} ry={8} fill="#fef08a" stroke="#ca8a04" strokeWidth={1.8} />
          <ellipse cx={135} cy={80} rx={18} ry={8} fill="#fef08a" stroke="#ca8a04" strokeWidth={1.8} />
          <motion.g animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1, ease: 'easeInOut' }} transform="translate(56, 52)">
            <ellipse cx={-4} cy={-14} rx={3.5} ry={9} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.4} />
            <ellipse cx={4} cy={-14} rx={3.5} ry={9} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.4} />
            <circle cx={0} cy={0} r={10} fill="#2563eb" stroke="#0f172a" strokeWidth={1.5} />
          </motion.g>
          <motion.g animate={{ y: [-9, 0, -9] }} transition={{ repeat: Infinity, duration: 1, ease: 'easeInOut' }} transform="translate(124, 52)">
            <ellipse cx={-4} cy={-14} rx={3.5} ry={9} fill="#f97316" stroke="#0f172a" strokeWidth={1.4} />
            <ellipse cx={4} cy={-14} rx={3.5} ry={9} fill="#f97316" stroke="#0f172a" strokeWidth={1.4} />
            <circle cx={0} cy={0} r={10} fill="#ea580c" stroke="#0f172a" strokeWidth={1.5} />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (gameId === 'times_table') {
    return (
      <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-sky-500 border-2 border-amber-300 flex items-center justify-center overflow-hidden shadow-md shrink-0">
        <svg viewBox="0 0 180 100" className="w-full h-full" role="img" aria-label="Times Table Challenge illustration">
          <rect x={0} y={56} width={180} height={44} fill="#0284c7" />
          <text x={90} y={32} textAnchor="middle" fill="#fef08a" fontSize="22" fontWeight="900" fontFamily="Outfit, sans-serif">
            6 × 7 = ?
          </text>
          <motion.g animate={{ x: [-4, 5, -4] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}>
            <path d="M 32 68 L 70 68 L 78 58 L 42 58 Z" fill="#2563eb" stroke="#ffffff" strokeWidth={1.5} />
            <path d="M 102 82 L 140 82 L 148 72 L 112 72 Z" fill="#ea580c" stroke="#ffffff" strokeWidth={1.5} />
          </motion.g>
        </svg>
      </div>
    );
  }

  return (
    <div className="w-28 h-16 sm:w-36 sm:h-20 compact-landscape:w-24 compact-landscape:h-14 rounded-2xl bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200 border-2 border-blue-400 flex items-center justify-center overflow-hidden shadow-md shrink-0">
      <svg
        viewBox="0 0 180 100"
        className="w-full h-full"
        role="img"
        aria-label="Tug of war icon showing two teams pulling a rope"
      >
        <rect x={0} y={70} width={180} height={30} fill="#22c55e" />
        <line
          x1={90}
          y1={14}
          x2={90}
          y2={94}
          stroke="#ffffff"
          strokeWidth={3}
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
        <motion.g
          animate={{ x: [-4, 4, -4] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
        >
          <line x1={32} y1={56} x2={148} y2={56} stroke="#d97706" strokeWidth={5} strokeLinecap="round" />
          <line
            x1={34}
            y1={56}
            x2={146}
            y2={56}
            stroke="#fcd34d"
            strokeWidth={2}
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
          <path d="M 86 56 L 82 70 L 90 66 L 98 70 L 94 56 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth={1.3} />
          <circle cx={90} cy={56} r={5} fill="#dc2626" stroke="#7f1d1d" strokeWidth={1.5} />

          <g transform="translate(42, 56) rotate(-12)">
            <path d="M -3 10 L -10 22" stroke="#fcd5b5" strokeWidth={4.5} strokeLinecap="round" />
            <path d="M 4 10 L 12 22" stroke="#fcd5b5" strokeWidth={4.5} strokeLinecap="round" />
            <rect x={-9} y={-8} width={18} height={20} rx={6} fill="#2563eb" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={0} cy={-18} r={10} fill="#fcd5b5" stroke="#0f172a" strokeWidth={1.5} />
            <path d="M -9 -21 C -9 -31, 9 -31, 9 -21 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth={1.3} />
            <path d="M 4 -21 L 14 -20" stroke="#1d4ed8" strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={4} cy={-18} r={1.6} fill="#0f172a" />
            <path d="M 2 -2 L 18 2" stroke="#fcd5b5" strokeWidth={4} strokeLinecap="round" />
            <circle cx={19} cy={2} r={2.8} fill="#fcd5b5" stroke="#0f172a" strokeWidth={1.2} />
          </g>

          <g transform="translate(138, 56) rotate(12) scale(-1, 1)">
            <path d="M -3 10 L -10 22" stroke="#f5c39b" strokeWidth={4.5} strokeLinecap="round" />
            <path d="M 4 10 L 12 22" stroke="#f5c39b" strokeWidth={4.5} strokeLinecap="round" />
            <rect x={-9} y={-8} width={18} height={20} rx={6} fill="#ea580c" stroke="#0f172a" strokeWidth={1.5} />
            <circle cx={0} cy={-18} r={10} fill="#f5c39b" stroke="#0f172a" strokeWidth={1.5} />
            <path d="M -9 -21 C -9 -31, 9 -31, 9 -21 Z" fill="#facc15" stroke="#0f172a" strokeWidth={1.3} />
            <circle cx={0} cy={-29} r={2.5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.2} />
            <circle cx={4} cy={-18} r={1.6} fill="#0f172a" />
            <path d="M 2 -2 L 18 2" stroke="#f5c39b" strokeWidth={4} strokeLinecap="round" />
            <circle cx={19} cy={2} r={2.8} fill="#f5c39b" stroke="#0f172a" strokeWidth={1.2} />
          </g>
        </motion.g>
      </svg>
    </div>
  );
};

const BOT_SPEED_STEPS: BotSpeed[] = ['gentle', 'steady', 'speedy'];
const BOT_SPEED_LABELS: Record<BotSpeed, string> = {
  gentle: 'Gentle',
  steady: 'Steady',
  speedy: 'Speedy',
};

export const TitleMenuOverlay: React.FC<TitleMenuOverlayProps> = ({
  gameId,
  gameMode,
  botSpeed,
  difficulty,
  enabledOperators,
  maxSteps,
  matchWins,
  onChangeGameMode,
  onChangeBotSpeed,
  onChangeDifficulty,
  onToggleOperator,
  onChangeMaxSteps,
  onStartGame,
  onBackToGallery,
}) => {
  const hasWins = matchWins.p1 > 0 || matchWins.p2 > 0;
  const info = GAME_SETUP_INFO[gameId];
  const botSpeedIndex = BOT_SPEED_STEPS.indexOf(botSpeed);
  const stepsPct = ((maxSteps - 3) / (10 - 3)) * 100;
  const botPct = (botSpeedIndex / 2) * 100;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[linear-gradient(160deg,#7dd3fc_0%,#bae6fd_32%,#fef9c3_66%,#86efac_100%)] p-3 sm:p-6 compact-landscape:p-2.5 flex items-center justify-center">
      {/* Animated Playful Playground Background Decorations */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Sun */}
        <motion.div
          animate={{ scale: [1, 1.07, 1], rotate: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
          className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-yellow-300/80 shadow-[0_0_60px_rgba(253,224,71,0.7)]"
        />

        {/* Floating Clouds */}
        <motion.div
          animate={{ x: [-20, 25, -20] }}
          transition={{ repeat: Infinity, duration: 14, ease: 'easeInOut' }}
          className="hidden sm:block absolute top-10 left-[8%] w-36 h-12 rounded-full bg-white/80 blur-[1px]"
        />
        <motion.div
          animate={{ x: [20, -25, 20] }}
          transition={{ repeat: Infinity, duration: 18, ease: 'easeInOut' }}
          className="hidden sm:block absolute top-24 right-[18%] w-44 h-14 rounded-full bg-white/75 blur-[1px]"
        />

        {/* Floating Playful Stars & Math Symbols */}
        <motion.div
          animate={{ y: [0, -18, 0], rotate: [0, 15, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
          className="hidden md:flex absolute top-[18%] left-[4%] w-14 h-14 rounded-2xl bg-blue-500/20 border-2 border-blue-400/40 items-center justify-center font-display text-3xl font-extrabold text-blue-700/55"
        >
          +
        </motion.div>
        <motion.div
          animate={{ y: [0, 18, 0], rotate: [0, -12, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
          className="hidden md:flex absolute bottom-[16%] left-[6%] w-14 h-14 rounded-2xl bg-pink-500/20 border-2 border-pink-400/40 items-center justify-center font-display text-3xl font-extrabold text-pink-700/55"
        >
          ×
        </motion.div>
        <motion.div
          animate={{ y: [0, -16, 0], rotate: [0, -15, 0] }}
          transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
          className="hidden md:flex absolute top-[26%] right-[5%] w-14 h-14 rounded-2xl bg-amber-500/20 border-2 border-amber-400/40 items-center justify-center"
        >
          <Star className="w-8 h-8 text-amber-500/60 fill-amber-400/60" />
        </motion.div>
        <motion.div
          animate={{ y: [0, 15, 0], rotate: [0, 14, 0] }}
          transition={{ repeat: Infinity, duration: 6.5, ease: 'easeInOut' }}
          className="hidden md:flex absolute bottom-[18%] right-[6%] w-14 h-14 rounded-2xl bg-violet-500/20 border-2 border-violet-400/40 items-center justify-center font-display text-3xl font-extrabold text-violet-700/55"
        >
          ÷
        </motion.div>
      </div>

      {/* Spacious Kids Setup Board */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-5xl xl:max-w-6xl max-h-[calc(100%-16px)] overflow-y-auto rounded-3xl bg-white/90 backdrop-blur-md border-4 border-white shadow-2xl p-4 sm:p-6 lg:p-8 compact-landscape:p-3.5 flex flex-col gap-3.5 sm:gap-5 lg:gap-6 compact-landscape:gap-2.5"
      >
        {/* Top Navigation + Scoreboard + Hero Title */}
        <div className="flex flex-col gap-3 compact-landscape:gap-2">
          <div className="flex items-center justify-between gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={onBackToGallery}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 compact-landscape:py-2 rounded-2xl border-2 border-amber-500 border-b-[5px] border-b-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-400 hover:to-amber-500 font-display text-sm sm:text-base font-extrabold text-amber-950 shadow-md active:translate-y-0.5 cursor-pointer whitespace-nowrap transition-all"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.75]" />
              <span>All Games</span>
            </motion.button>

            <div className="flex items-center gap-2.5">
              {hasWins && (
                <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-xs sm:text-sm font-bold tabular-nums">
                  <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-blue-700">Blue {matchWins.p1}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-orange-700">Orange {matchWins.p2}</span>
                </div>
              )}
              <div className="flex items-center gap-2.5 shrink-0">
                <img
                  src="/logo.png"
                  alt="Kids Math Games"
                  className="w-11 h-11 sm:w-14 sm:h-14 md:w-16 md:h-16 compact-landscape:w-10 compact-landscape:h-10 shrink-0"
                />
                <span className="hidden sm:inline font-display text-base md:text-lg font-extrabold text-slate-800 whitespace-nowrap">
                  Kids Math Games
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-3.5 sm:p-4 compact-landscape:p-2.5 text-white shadow-md">
            <HeroGameBadge gameId={gameId} />
            <div className="text-center sm:text-left min-w-0 flex-1">
              <h1 className="font-display text-2xl sm:text-4xl compact-landscape:text-xl font-extrabold tracking-tight drop-shadow-xs">
                {info.title}
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm text-blue-100 font-medium">
                {info.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* 2-Column Wide Kid-Friendly Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 compact-landscape:grid-cols-2 gap-3.5 sm:gap-5 compact-landscape:gap-2.5">
          {/* LEFT COLUMN: Players + Math Operations */}
          <div className="flex flex-col gap-3.5 sm:gap-4 compact-landscape:gap-2.5">
            {/* Players Mode Card */}
            <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3.5 sm:p-4 compact-landscape:p-2.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm sm:text-base font-extrabold text-sky-900">
                  1. Who is Playing?
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onChangeGameMode('pvp')}
                  className={`flex items-center justify-center gap-2 py-2.5 sm:py-3 compact-landscape:py-2 px-3 rounded-xl border-2 border-b-[5px] font-display text-sm sm:text-base font-bold transition-all active:translate-y-0.5 cursor-pointer whitespace-nowrap ${
                    gameMode === 'pvp'
                      ? 'bg-blue-600 border-blue-700 border-b-blue-800 text-white shadow-md shadow-blue-500/20'
                      : 'bg-white border-sky-200 border-b-sky-300 text-slate-700 hover:bg-sky-100/60'
                  }`}
                >
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>2 Players</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGameMode('bot')}
                  className={`flex items-center justify-center gap-2 py-2.5 sm:py-3 compact-landscape:py-2 px-3 rounded-xl border-2 border-b-[5px] font-display text-sm sm:text-base font-bold transition-all active:translate-y-0.5 cursor-pointer whitespace-nowrap ${
                    gameMode === 'bot'
                      ? 'bg-orange-500 border-orange-600 border-b-orange-700 text-white shadow-md shadow-orange-500/20'
                      : 'bg-white border-sky-200 border-b-sky-300 text-slate-700 hover:bg-sky-100/60'
                  }`}
                >
                  <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>1 Player vs Bot</span>
                </button>
              </div>

              {/* Cute Bot Speed Slider */}
              {gameMode === 'bot' && (
                <div className="mt-1 pt-2.5 border-t border-sky-200/80 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="bot-speed-slider"
                      className="text-xs sm:text-sm font-bold text-orange-900"
                    >
                      Bot Speed
                    </label>
                    <span className="font-display text-sm font-extrabold text-orange-600">
                      {BOT_SPEED_LABELS[botSpeed]}
                    </span>
                  </div>
                  <input
                    id="bot-speed-slider"
                    type="range"
                    min={0}
                    max={2}
                    step={1}
                    value={botSpeedIndex}
                    onChange={(e) =>
                      onChangeBotSpeed(BOT_SPEED_STEPS[Number(e.target.value)])
                    }
                    className="kid-slider w-full text-orange-500"
                    style={{
                      background: `linear-gradient(to right, #f97316 ${botPct}%, #fed7aa ${botPct}%)`,
                    }}
                  />
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>Gentle</span>
                    <span>Steady</span>
                    <span>Speedy</span>
                  </div>
                </div>
              )}
            </div>

            {/* Mathematical Operations / Puzzle Focus Card */}
            {gameId === 'pattern_match' || gameId === 'step_count' || gameId === 'times_table' ? (
              <div className="rounded-2xl bg-fuchsia-50 border-2 border-fuchsia-200 p-3.5 sm:p-4 compact-landscape:p-2.5 flex flex-col gap-1.5">
                <span className="font-display text-sm sm:text-base font-extrabold text-fuchsia-950">
                  {gameId === 'pattern_match'
                    ? '2. Pattern Mix'
                    : gameId === 'step_count'
                    ? '2. Skip-Count Mode'
                    : '2. Multiplication Mode'}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-fuchsia-800 leading-snug">
                  {gameId === 'pattern_match'
                    ? 'Includes colorful shapes, emojis, and number sequences!'
                    : gameId === 'step_count'
                    ? 'Practice counting up and down in equal number steps!'
                    : 'Focused 1× to 12× times table multiplication battles!'}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-fuchsia-50 border-2 border-fuchsia-200 p-3.5 sm:p-4 compact-landscape:p-2.5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm sm:text-base font-extrabold text-fuchsia-950">
                    2. Pick Math Operations
                  </span>
                  <span className="text-[11px] font-bold text-fuchsia-700">
                    Tap 1 or more
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                  {OPERATION_CHOICES.map(({ op, label, activeClass }) => {
                    const active = enabledOperators.includes(op);
                    return (
                      <motion.button
                        key={op}
                        type="button"
                        aria-pressed={active}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => onToggleOperator(op)}
                        className={`relative flex flex-col items-center justify-center py-2.5 sm:py-3 compact-landscape:py-1.5 px-1.5 rounded-xl border-2 border-b-[5px] transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? activeClass
                            : 'bg-white border-slate-200 border-b-slate-300 text-slate-500 hover:border-slate-300 hover:text-slate-800'
                        }`}
                      >
                        {active && (
                          <Check className="w-3.5 h-3.5 text-white absolute top-1.5 right-1.5 stroke-[3]" />
                        )}
                        <span className="font-display text-2xl sm:text-3xl compact-landscape:text-xl font-extrabold leading-none">
                          {op}
                        </span>
                        <span className="mt-1 text-[11px] font-bold">
                          {label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Level + Cute Goal Slider */}
          <div className="flex flex-col gap-3.5 sm:gap-4 compact-landscape:gap-2.5">
            {/* Difficulty Card */}
            <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5 sm:p-4 compact-landscape:p-2.5 flex flex-col gap-2.5">
              <span className="font-display text-sm sm:text-base font-extrabold text-amber-950">
                3. Choose Difficulty
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    {
                      id: 'starter',
                      label: 'Easy',
                      range:
                        gameId === 'times_table'
                          ? '1×–5×'
                          : gameId === 'step_count'
                          ? '2s, 5s, 10s'
                          : gameId === 'pattern_match'
                          ? 'Simple AB'
                          : '1–10',
                      active: 'bg-emerald-500 border-emerald-600 border-b-emerald-700 text-white shadow-md shadow-emerald-500/20',
                    },
                    {
                      id: 'explorer',
                      label: 'Medium',
                      range:
                        gameId === 'times_table'
                          ? '2×–10×'
                          : gameId === 'step_count'
                          ? '3s–10s'
                          : gameId === 'pattern_match'
                          ? 'ABC & #'
                          : '1–20',
                      active: 'bg-amber-500 border-amber-600 border-b-amber-700 text-white shadow-md shadow-amber-500/20',
                    },
                    {
                      id: 'champion',
                      label: 'Hard',
                      range:
                        gameId === 'times_table'
                          ? '4×–12×'
                          : gameId === 'step_count'
                          ? '6s–12s'
                          : gameId === 'pattern_match'
                          ? 'Pro Mix'
                          : '1–50',
                      active: 'bg-rose-500 border-rose-600 border-b-rose-700 text-white shadow-md shadow-rose-500/20',
                    },
                  ] as const
                ).map((item) => {
                  const isActive = difficulty === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onChangeDifficulty(item.id)}
                      className={`flex flex-col items-center justify-center py-2.5 sm:py-3 compact-landscape:py-1.5 px-2 rounded-xl border-2 border-b-[5px] transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? item.active
                          : 'bg-white border-amber-200 border-b-amber-300 text-slate-700 hover:bg-amber-100/60'
                      }`}
                    >
                      <span className="font-display text-sm sm:text-base font-extrabold">
                        {item.label}
                      </span>
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          isActive ? 'text-white/90' : 'text-slate-500'
                        }`}
                      >
                        {item.range}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Cute Kid-Style Pulls/Steps Slider Card */}
            <div className="flex-1 rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3.5 sm:p-4 compact-landscape:p-2.5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="steps-goal-slider"
                  className="font-display text-sm sm:text-base font-extrabold text-emerald-950"
                >
                  4. {info.stepLabel}
                </label>
                <span className="font-display text-lg sm:text-2xl font-extrabold text-emerald-700 tabular-nums">
                  {maxSteps} {info.stepUnit}
                </span>
              </div>

              <div className="py-1">
                <input
                  id="steps-goal-slider"
                  type="range"
                  min={3}
                  max={10}
                  step={1}
                  value={maxSteps}
                  onChange={(e) => onChangeMaxSteps(Number(e.target.value))}
                  className="kid-slider w-full text-emerald-600"
                  style={{
                    background: `linear-gradient(to right, #10b981 ${stepsPct}%, #a7f3d0 ${stepsPct}%)`,
                  }}
                />
                <div className="mt-2 flex justify-between px-1">
                  {[3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onChangeMaxSteps(num)}
                      className={`w-6 h-6 rounded-lg text-xs font-extrabold tabular-nums cursor-pointer transition-colors ${
                        maxSteps === num
                          ? 'bg-emerald-600 text-white'
                          : 'text-emerald-800/70 hover:bg-emerald-200/70'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Big Bold 3D Launch Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStartGame}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 sm:py-4 compact-landscape:py-2.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 border-2 border-emerald-600 border-b-[6px] border-b-emerald-700 text-white font-display text-lg sm:text-2xl font-extrabold shadow-lg shadow-emerald-500/25 transition-all active:translate-y-0.5 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-200" />
          <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
          <span>Let&apos;s Play!</span>
        </motion.button>
      </motion.div>
    </div>
  );
};

interface VictoryOverlayProps {
  gameId: TwoPlayerGameId;
  winner: 'p1' | 'p2';
  p1Solved: number;
  p2Solved: number;
  p2Label: string;
  onPlayAgain: () => void;
  onOpenMenu: () => void;
}

export const VictoryOverlay: React.FC<VictoryOverlayProps> = ({
  gameId,
  winner,
  p1Solved,
  p2Solved,
  p2Label,
  onPlayAgain,
  onOpenMenu,
}) => {
  const isP1 = winner === 'p1';
  const info = GAME_SETUP_INFO[gameId];

  return (
    <div className="absolute inset-0 z-30 flex items-center sm:items-start compact-landscape:items-center justify-center sm:pt-14 compact-landscape:pt-0 bg-slate-900/20 p-2.5 sm:p-5 compact-landscape:p-2 pointer-events-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="w-full max-w-md md:max-w-lg lg:max-w-xl max-h-[calc(100%-16px)] overflow-y-auto rounded-3xl bg-white/95 backdrop-blur-sm border-4 border-white shadow-2xl p-5 sm:p-7 md:p-8 compact-landscape:p-4 text-center flex flex-col gap-3 sm:gap-4 compact-landscape:gap-2"
      >
        <div
          className={`mx-auto w-14 h-14 md:w-18 md:h-18 rounded-2xl flex items-center justify-center ${
            isP1 ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'
          }`}
        >
          <Trophy className="w-7 h-7 md:w-9 md:h-9" />
        </div>

        <div>
          <h2
            className={`font-display text-3xl md:text-4xl font-extrabold tracking-tight ${
              isP1 ? 'text-blue-700' : 'text-orange-700'
            }`}
          >
            {isP1 ? 'Blue Team Wins!' : `${p2Label} Wins!`}
          </h2>
          <p className="mt-1 text-sm md:text-base text-slate-600">{info.victorySub}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 py-3 md:py-4 border-y border-slate-100 tabular-nums">
          <div>
            <div className="text-xs md:text-sm font-semibold text-slate-500">Player 1 (Blue)</div>
            <div className="font-display text-2xl md:text-3xl font-bold text-blue-700">
              {p1Solved} {p1Solved === 1 ? 'pt' : 'pts'}
            </div>
          </div>
          <div>
            <div className="text-xs md:text-sm font-semibold text-slate-500">{p2Label} (Orange)</div>
            <div className="font-display text-2xl md:text-3xl font-bold text-orange-700">
              {p2Solved} {p2Solved === 1 ? 'pt' : 'pts'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="flex-1 py-3 md:py-3.5 px-4 rounded-xl border-2 border-slate-200 border-b-4 border-b-slate-300 bg-white text-sm md:text-base font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer whitespace-nowrap"
          >
            Settings
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className={`flex-1 inline-flex items-center justify-center gap-2 py-3 md:py-3.5 px-4 rounded-xl border-b-4 text-sm md:text-base font-bold text-white transition-all cursor-pointer whitespace-nowrap ${
              isP1
                ? 'bg-blue-600 hover:bg-blue-700 border-b-blue-800'
                : 'bg-orange-600 hover:bg-orange-700 border-b-orange-800'
            }`}
          >
            <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
            <span>Play Again</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
