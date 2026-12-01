import React from 'react';

export type TwoPlayerGameId =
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

export type GalleryGameId =
  | TwoPlayerGameId
  | 'missing_number'
  | 'true_false'
  | 'math_sprint'
  | 'compare_numbers'
  | 'number_order'
  | 'count_stars'
  | 'make_ten'
  | 'skip_count'
  | 'even_odd'
  | 'shape_sides'
  | 'double_it'
  | 'clock_time';

export const TugOfWarAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Tug of War game icon">
    <defs>
      <linearGradient id="iconSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7dd3fc" />
        <stop offset="100%" stopColor="#e0f2fe" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={120} height={82} fill="url(#iconSky)" />
    <rect x={0} y={80} width={120} height={40} fill="#22c55e" />
    <circle cx={96} cy={22} r={10} fill="#fde047" />
    <line
      x1={60}
      y1={14}
      x2={60}
      y2={112}
      stroke="#ffffff"
      strokeWidth={3}
      strokeDasharray="5 5"
      strokeLinecap="round"
    />
    <line x1={16} y1={68} x2={104} y2={68} stroke="#d97706" strokeWidth={5.5} strokeLinecap="round" />
    <line
      x1={18}
      y1={68}
      x2={102}
      y2={68}
      stroke="#fcd34d"
      strokeWidth={2.2}
      strokeDasharray="5 5"
      strokeLinecap="round"
    />
    <path d="M 56 68 L 52 82 L 60 77 L 68 82 L 64 68 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth={1.3} />
    <circle cx={60} cy={68} r={5} fill="#dc2626" stroke="#7f1d1d" strokeWidth={1.5} />

    <g transform="translate(27, 68) rotate(-12)">
      <path d="M -3 10 L -9 21" stroke="#fcd5b5" strokeWidth={4.5} strokeLinecap="round" />
      <path d="M 4 10 L 10 21" stroke="#fcd5b5" strokeWidth={4.5} strokeLinecap="round" />
      <rect x={-9} y={-8} width={18} height={20} rx={6} fill="#2563eb" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={0} cy={-18} r={9.5} fill="#fcd5b5" stroke="#0f172a" strokeWidth={1.6} />
      <path d="M -9 -20 C -9 -30, 9 -30, 9 -20 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth={1.4} />
      <path d="M 4 -20 L 14 -19" stroke="#1d4ed8" strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={4} cy={-18} r={1.6} fill="#0f172a" />
      <path d="M 2 -2 L 16 2" stroke="#fcd5b5" strokeWidth={4} strokeLinecap="round" />
      <circle cx={17} cy={2} r={2.8} fill="#fcd5b5" stroke="#0f172a" strokeWidth={1.2} />
    </g>

    <g transform="translate(93, 68) rotate(12) scale(-1, 1)">
      <path d="M -3 10 L -9 21" stroke="#f5c39b" strokeWidth={4.5} strokeLinecap="round" />
      <path d="M 4 10 L 10 21" stroke="#f5c39b" strokeWidth={4.5} strokeLinecap="round" />
      <rect x={-9} y={-8} width={18} height={20} rx={6} fill="#ea580c" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={0} cy={-18} r={9.5} fill="#f5c39b" stroke="#0f172a" strokeWidth={1.6} />
      <path d="M -9 -20 C -9 -30, 9 -30, 9 -20 Z" fill="#facc15" stroke="#0f172a" strokeWidth={1.4} />
      <circle cx={0} cy={-28} r={2.4} fill="#ffffff" stroke="#0f172a" strokeWidth={1.2} />
      <circle cx={4} cy={-18} r={1.6} fill="#0f172a" />
      <path d="M 2 -2 L 16 2" stroke="#f5c39b" strokeWidth={4} strokeLinecap="round" />
      <circle cx={17} cy={2} r={2.8} fill="#f5c39b" stroke="#0f172a" strokeWidth={1.2} />
    </g>
  </svg>
);

export const RocketRaceAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Rocket Race game icon">
    <rect x={0} y={0} width={120} height={120} fill="#1e1b4b" />
    <circle cx={24} cy={22} r={2} fill="#fde047" />
    <circle cx={92} cy={20} r={2.5} fill="#fde047" />
    <circle cx={102} cy={58} r={14} fill="#e2e8f0" />
    <circle cx={97} cy={54} r={3} fill="#cbd5e1" />
    <circle cx={106} cy={62} r={3.5} fill="#cbd5e1" />

    <g transform="translate(46, 38)">
      <path d="M -18 -5 L -32 0 L -18 5 Z" fill="#f97316" />
      <path d="M -18 -9 Q 4 -12 22 0 Q 4 12 -18 9 Z" fill="#2563eb" stroke="#ffffff" strokeWidth={1.5} />
      <circle cx={0} cy={0} r={6} fill="#e0f2fe" />
    </g>

    <g transform="translate(58, 78)">
      <path d="M -18 -5 L -32 0 L -18 5 Z" fill="#fde047" />
      <path d="M -18 -9 Q 4 -12 22 0 Q 4 12 -18 9 Z" fill="#ea580c" stroke="#ffffff" strokeWidth={1.5} />
      <circle cx={0} cy={0} r={6} fill="#ffedd5" />
    </g>
  </svg>
);

export const SackRaceAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Sack Race game icon">
    <rect x={0} y={0} width={120} height={68} fill="#bae6fd" />
    <rect x={0} y={68} width={120} height={52} fill="#22c55e" />
    <line x1={96} y1={28} x2={96} y2={112} stroke="#0f172a" strokeWidth={3} strokeDasharray="5 5" />

    <g transform="translate(36, 70)">
      <path d="M -10 -2 L -11 18 Q 0 22 11 18 L 10 -2 Z" fill="#d97706" stroke="#78350f" strokeWidth={1.8} />
      <rect x={-8} y={-18} width={16} height={17} rx={5} fill="#2563eb" stroke="#0f172a" strokeWidth={1.5} />
      <circle cx={0} cy={-27} r={9} fill="#fcd5b5" stroke="#0f172a" strokeWidth={1.5} />
      <path d="M -8 -30 C -8 -39, 8 -39, 8 -30 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth={1.3} />
    </g>

    <g transform="translate(70, 82)">
      <path d="M -10 -2 L -11 18 Q 0 22 11 18 L 10 -2 Z" fill="#d97706" stroke="#78350f" strokeWidth={1.8} />
      <rect x={-8} y={-18} width={16} height={17} rx={5} fill="#ea580c" stroke="#0f172a" strokeWidth={1.5} />
      <circle cx={0} cy={-27} r={9} fill="#f5c39b" stroke="#0f172a" strokeWidth={1.5} />
      <path d="M -8 -30 C -8 -39, 8 -39, 8 -30 Z" fill="#facc15" stroke="#0f172a" strokeWidth={1.3} />
    </g>
  </svg>
);

export const FrogHopAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Lily Pad Hop game icon">
    <rect x={0} y={0} width={120} height={120} fill="#0ea5e9" />
    <ellipse cx={36} cy={82} rx={22} ry={10} fill="#22c55e" stroke="#15803d" strokeWidth={2} />
    <ellipse cx={86} cy={88} rx={22} ry={10} fill="#fde047" stroke="#ca8a04" strokeWidth={2} />

    <g transform="translate(36, 62)">
      <ellipse cx={0} cy={2} rx={15} ry={12} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.8} />
      <circle cx={-7} cy={-9} r={5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.5} />
      <circle cx={7} cy={-9} r={5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.5} />
      <circle cx={-6} cy={-9} r={2} fill="#0f172a" />
      <circle cx={8} cy={-9} r={2} fill="#0f172a" />
    </g>

    <g transform="translate(82, 68)">
      <ellipse cx={0} cy={2} rx={15} ry={12} fill="#f97316" stroke="#0f172a" strokeWidth={1.8} />
      <circle cx={-7} cy={-9} r={5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.5} />
      <circle cx={7} cy={-9} r={5} fill="#ffffff" stroke="#0f172a" strokeWidth={1.5} />
      <circle cx={-6} cy={-9} r={2} fill="#0f172a" />
      <circle cx={8} cy={-9} r={2} fill="#0f172a" />
    </g>
  </svg>
);

export const MissingNumberAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Missing Number game icon">
    <rect x={0} y={0} width={120} height={120} fill="#fef3c7" />
    <rect x={14} y={34} width={26} height={52} rx={8} fill="#ffffff" stroke="#f59e0b" strokeWidth={3} />
    <text x={27} y={68} textAnchor="middle" fill="#0f172a" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
      4
    </text>
    <text x={48} y={66} textAnchor="middle" fill="#b45309" fontSize="20" fontWeight="800" fontFamily="Outfit, sans-serif">
      +
    </text>
    <rect x={57} y={34} width={28} height={52} rx={8} fill="#f59e0b" stroke="#b45309" strokeWidth={3} />
    <text x={71} y={69} textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="800" fontFamily="Outfit, sans-serif">
      ?
    </text>
    <text x={97} y={66} textAnchor="middle" fill="#b45309" fontSize="18" fontWeight="800" fontFamily="Outfit, sans-serif">
      =9
    </text>
  </svg>
);

export const TrueFalseAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="True or False game icon">
    <rect x={0} y={0} width={120} height={120} fill="#dcfce7" />
    <rect x={16} y={24} width={40} height={72} rx={12} fill="#10b981" stroke="#047857" strokeWidth={2.5} />
    <path d="M 27 61 L 34 68 L 47 51" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={64} y={24} width={40} height={72} rx={12} fill="#fb7185" stroke="#be123c" strokeWidth={2.5} />
    <path d="M 76 52 L 92 68 M 92 52 L 76 68" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" />
  </svg>
);

export const MathSprintAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Math Sprint game icon">
    <rect x={0} y={0} width={120} height={120} fill="#ede9fe" />
    <rect x={48} y={14} width={24} height={9} rx={4} fill="#7c3aed" />
    <circle cx={60} cy={64} r={36} fill="#ffffff" stroke="#7c3aed" strokeWidth={4} />
    <circle cx={60} cy={64} r={28} fill="#f5f3ff" />
    <path d="M 60 64 L 60 44 M 60 64 L 74 72" stroke="#6d28d9" strokeWidth={4.5} strokeLinecap="round" />
    <circle cx={60} cy={64} r={4} fill="#5b21b6" />
  </svg>
);

export const CompareNumbersAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Compare Numbers game icon">
    <rect x={0} y={0} width={120} height={120} fill="#e0f2fe" />
    <rect x={12} y={36} width={30} height={48} rx={9} fill="#ffffff" stroke="#0284c7" strokeWidth={2.8} />
    <text x={27} y={68} textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">
      9
    </text>
    <circle cx={60} cy={60} r={16} fill="#0284c7" />
    <path d="M 55 53 L 66 60 L 55 67" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={78} y={36} width={30} height={48} rx={9} fill="#ffffff" stroke="#0284c7" strokeWidth={2.8} />
    <text x={93} y={68} textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">
      4
    </text>
  </svg>
);

export const NumberOrderAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Number Order game icon">
    <rect x={0} y={0} width={120} height={120} fill="#fce7f3" />
    <rect x={14} y={66} width={26} height={34} rx={7} fill="#f472b6" stroke="#be185d" strokeWidth={2.2} />
    <text x={27} y={90} textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="800" fontFamily="Outfit, sans-serif">
      1
    </text>
    <rect x={47} y={48} width={26} height={52} rx={7} fill="#ec4899" stroke="#be185d" strokeWidth={2.2} />
    <text x={60} y={81} textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="800" fontFamily="Outfit, sans-serif">
      2
    </text>
    <rect x={80} y={28} width={26} height={72} rx={7} fill="#db2777" stroke="#9d174d" strokeWidth={2.2} />
    <text x={93} y={71} textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="800" fontFamily="Outfit, sans-serif">
      3
    </text>
  </svg>
);

export const CountStarsAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Count the Stars game icon">
    <rect x={0} y={0} width={120} height={120} fill="#1e293b" />
    <path
      d="M 40 24 L 44 34 L 55 34 L 46 40 L 49 51 L 40 44 L 31 51 L 34 40 L 25 34 L 36 34 Z"
      fill="#fde047"
    />
    <path
      d="M 80 30 L 84 40 L 95 40 L 86 46 L 89 57 L 80 50 L 71 57 L 74 46 L 65 40 L 76 40 Z"
      fill="#fde047"
    />
    <path
      d="M 58 62 L 62 72 L 73 72 L 64 78 L 67 89 L 58 82 L 49 89 L 52 78 L 43 72 L 54 72 Z"
      fill="#facc15"
    />
    <circle cx={90} cy={88} r={14} fill="#38bdf8" />
    <text x={90} y={94} textAnchor="middle" fill="#0f172a" fontSize="16" fontWeight="800" fontFamily="Outfit, sans-serif">
      3
    </text>
  </svg>
);

export const MakeTenAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Make Ten game icon">
    <rect x={0} y={0} width={120} height={120} fill="#ffedd5" />
    <circle cx={60} cy={34} r={20} fill="#ea580c" stroke="#9a3412" strokeWidth={2.5} />
    <text x={60} y={41} textAnchor="middle" fill="#ffffff" fontSize="20" fontWeight="800" fontFamily="Outfit, sans-serif">
      10
    </text>
    <line x1={48} y1={50} x2={34} y2={68} stroke="#ea580c" strokeWidth={3.5} strokeLinecap="round" />
    <line x1={72} y1={50} x2={86} y2={68} stroke="#ea580c" strokeWidth={3.5} strokeLinecap="round" />
    <circle cx={32} cy={84} r={17} fill="#ffffff" stroke="#f97316" strokeWidth={2.8} />
    <text x={32} y={91} textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="800" fontFamily="Outfit, sans-serif">
      7
    </text>
    <circle cx={88} cy={84} r={17} fill="#ffffff" stroke="#f97316" strokeWidth={2.8} />
    <text x={88} y={91} textAnchor="middle" fill="#ea580c" fontSize="18" fontWeight="800" fontFamily="Outfit, sans-serif">
      3
    </text>
  </svg>
);

export const BalloonRaceAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Balloon Race game icon">
    <rect x={0} y={0} width={120} height={120} fill="#bae6fd" />
    <ellipse cx={60} cy={22} rx={36} ry={12} fill="#ffffff" />
    {/* Blue Balloon */}
    <g transform="translate(36, 56)">
      <path d="M 0 18 L -6 28 L 6 28 Z" fill="#92400e" />
      <ellipse cx={0} cy={-2} rx={18} ry={21} fill="#2563eb" stroke="#1e3a8a" strokeWidth={2} />
      <path d="M -5 -22 Q 0 -2 0 18 M 5 -22 Q 0 -2 0 18" fill="none" stroke="#93c5fd" strokeWidth={2} />
      <rect x={-7} y={28} width={14} height={9} rx={2} fill="#d97706" stroke="#78350f" strokeWidth={1.5} />
    </g>
    {/* Orange Balloon */}
    <g transform="translate(82, 72)">
      <path d="M 0 18 L -6 28 L 6 28 Z" fill="#92400e" />
      <ellipse cx={0} cy={-2} rx={18} ry={21} fill="#ea580c" stroke="#9a3412" strokeWidth={2} />
      <path d="M -5 -22 Q 0 -2 0 18 M 5 -22 Q 0 -2 0 18" fill="none" stroke="#fde047" strokeWidth={2} />
      <rect x={-7} y={28} width={14} height={9} rx={2} fill="#d97706" stroke="#78350f" strokeWidth={1.5} />
    </g>
  </svg>
);

export const BoatRaceAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Pirate Ship Race game icon">
    <rect x={0} y={0} width={120} height={74} fill="#7dd3fc" />
    <rect x={0} y={74} width={120} height={46} fill="#0284c7" />
    <circle cx={98} cy={22} r={10} fill="#fde047" />
    {/* Blue Boat */}
    <g transform="translate(38, 66)">
      <path d="M -18 0 L 18 0 L 12 13 L -12 13 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth={1.6} />
      <line x1={0} y1={0} x2={0} y2={-28} stroke="#78350f" strokeWidth={2.5} />
      <path d="M 1 -26 L 18 -8 L 1 -5 Z" fill="#ffffff" stroke="#0f172a" strokeWidth={1.4} />
    </g>
    {/* Orange Boat */}
    <g transform="translate(80, 82)">
      <path d="M -18 0 L 18 0 L 12 13 L -12 13 Z" fill="#ea580c" stroke="#0f172a" strokeWidth={1.6} />
      <line x1={0} y1={0} x2={0} y2={-28} stroke="#78350f" strokeWidth={2.5} />
      <path d="M 1 -26 L 18 -8 L 1 -5 Z" fill="#fef08a" stroke="#0f172a" strokeWidth={1.4} />
    </g>
  </svg>
);

export const DinoDashAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Dino Dash game icon">
    <rect x={0} y={0} width={120} height={76} fill="#fef3c7" />
    <rect x={0} y={76} width={120} height={44} fill="#65a30d" />
    <polygon points="75,76 96,34 117,76" fill="#78716c" />
    <polygon points="88,49 96,34 104,49" fill="#ef4444" />
    {/* Cute Blue Dino */}
    <g transform="translate(36, 72)">
      <path d="M -18 6 Q -24 2 -22 -4 L -8 0 Z" fill="#2563eb" stroke="#0f172a" strokeWidth={1.5} />
      <ellipse cx={0} cy={0} rx={14} ry={11} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={10} cy={-14} r={9} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={13} cy={-16} r={2} fill="#0f172a" />
    </g>
    {/* Cute Orange Dino */}
    <g transform="translate(76, 84)">
      <ellipse cx={0} cy={0} rx={13} ry={10} fill="#ea580c" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={10} cy={-12} r={8} fill="#ea580c" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={13} cy={-14} r={2} fill="#0f172a" />
    </g>
  </svg>
);

export const CarRallyAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Turbo Car Rally game icon">
    <rect x={0} y={0} width={120} height={120} fill="#334155" />
    <line x1={8} y1={60} x2={112} y2={60} stroke="#f8fafc" strokeWidth={3} strokeDasharray="10 8" />
    {/* Blue Race Car */}
    <g transform="translate(46, 36)">
      <rect x={-22} y={-8} width={44} height={16} rx={6} fill="#2563eb" stroke="#ffffff" strokeWidth={1.5} />
      <rect x={-8} y={-15} width={18} height={9} rx={4} fill="#93c5fd" />
      <circle cx={-12} cy={10} r={5} fill="#0f172a" stroke="#e2e8f0" strokeWidth={1.5} />
      <circle cx={12} cy={10} r={5} fill="#0f172a" stroke="#e2e8f0" strokeWidth={1.5} />
    </g>
    {/* Orange Race Car */}
    <g transform="translate(64, 84)">
      <rect x={-22} y={-8} width={44} height={16} rx={6} fill="#ea580c" stroke="#ffffff" strokeWidth={1.5} />
      <rect x={-8} y={-15} width={18} height={9} rx={4} fill="#fed7aa" />
      <circle cx={-12} cy={10} r={5} fill="#0f172a" stroke="#e2e8f0" strokeWidth={1.5} />
      <circle cx={12} cy={10} r={5} fill="#0f172a" stroke="#e2e8f0" strokeWidth={1.5} />
    </g>
  </svg>
);

export const SkipCountAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Skip Counting game icon">
    <rect x={0} y={0} width={120} height={120} fill="#ccfbf1" />
    <circle cx={26} cy={72} r={16} fill="#14b8a6" stroke="#0f766e" strokeWidth={2.5} />
    <text x={26} y={78} textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800" fontFamily="Outfit, sans-serif">2</text>
    <circle cx={60} cy={52} r={16} fill="#0d9488" stroke="#115e59" strokeWidth={2.5} />
    <text x={60} y={58} textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="800" fontFamily="Outfit, sans-serif">4</text>
    <circle cx={94} cy={72} r={16} fill="#f59e0b" stroke="#b45309" strokeWidth={2.5} />
    <text x={94} y={78} textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="800" fontFamily="Outfit, sans-serif">?</text>
    <path d="M 32 52 Q 46 34 54 36" fill="none" stroke="#0f766e" strokeWidth={2.5} strokeDasharray="3 3" />
    <path d="M 68 38 Q 82 36 88 52" fill="none" stroke="#0f766e" strokeWidth={2.5} strokeDasharray="3 3" />
  </svg>
);

export const EvenOddAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Even or Odd game icon">
    <rect x={0} y={0} width={120} height={120} fill="#ede9fe" />
    <rect x={14} y={28} width={42} height={64} rx={12} fill="#3b82f6" stroke="#1d4ed8" strokeWidth={2.5} />
    <text x={35} y={67} textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">24</text>
    <rect x={64} y={28} width={42} height={64} rx={12} fill="#ec4899" stroke="#be185d" strokeWidth={2.5} />
    <text x={85} y={67} textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">17</text>
  </svg>
);

export const ShapeSidesAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Count Shape Sides game icon">
    <rect x={0} y={0} width={120} height={120} fill="#fae8ff" />
    <polygon
      points="60,18 98,46 84,92 36,92 22,46"
      fill="#c026d3"
      stroke="#701a75"
      strokeWidth={3.5}
      strokeLinejoin="round"
    />
    <text x={60} y={68} textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="800" fontFamily="Outfit, sans-serif">
      5
    </text>
  </svg>
);

export const DoubleItAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Double Machine game icon">
    <rect x={0} y={0} width={120} height={120} fill="#fee2e2" />
    <rect x={18} y={32} width={84} height={56} rx={16} fill="#ef4444" stroke="#991b1b" strokeWidth={3} />
    <text x={60} y={69} textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="800" fontFamily="Outfit, sans-serif">
      ×2
    </text>
  </svg>
);

export const ClockTimeAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Tell the Time game icon">
    <rect x={0} y={0} width={120} height={120} fill="#dbeafe" />
    <circle cx={60} cy={60} r={38} fill="#ffffff" stroke="#2563eb" strokeWidth={4.5} />
    <line x1={60} y1={60} x2={60} y2={35} stroke="#ef4444" strokeWidth={4.5} strokeLinecap="round" />
    <line x1={60} y1={60} x2={79} y2={60} stroke="#1d4ed8" strokeWidth={4.5} strokeLinecap="round" />
    <circle cx={60} cy={60} r={4.5} fill="#0f172a" />
  </svg>
);

export const PatternMatchAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Pattern Match 2-player game icon">
    <rect x={0} y={0} width={120} height={120} fill="#f3e8ff" />
    <rect x={10} y={14} width={100} height={42} rx={12} fill="#ffffff" stroke="#a855f7" strokeWidth={2.5} />
    <circle cx={27} cy={35} r={9} fill="#ef4444" />
    <polygon points="50,25 60,45 40,45" fill="#2563eb" />
    <circle cx={73} cy={35} r={9} fill="#ef4444" />
    <text x={96} y={43} textAnchor="middle" fill="#9333ea" fontSize="22" fontWeight="900" fontFamily="Outfit, sans-serif">
      ?
    </text>
    {/* Mini Blue & Orange Trains */}
    <rect x={14} y={70} width={38} height={22} rx={6} fill="#2563eb" stroke="#0f172a" strokeWidth={1.6} />
    <rect x={28} y={62} width={16} height={10} rx={3} fill="#60a5fa" stroke="#0f172a" strokeWidth={1.4} />
    <circle cx={23} cy={95} r={5} fill="#0f172a" />
    <circle cx={43} cy={95} r={5} fill="#0f172a" />

    <rect x={68} y={70} width={38} height={22} rx={6} fill="#ea580c" stroke="#0f172a" strokeWidth={1.6} />
    <rect x={82} y={62} width={16} height={10} rx={3} fill="#fdba74" stroke="#0f172a" strokeWidth={1.4} />
    <circle cx={77} cy={95} r={5} fill="#0f172a" />
    <circle cx={97} cy={95} r={5} fill="#0f172a" />
  </svg>
);

export const StepCountAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Step Counting 2-player game icon">
    <rect x={0} y={0} width={120} height={68} fill="#bae6fd" />
    <rect x={0} y={68} width={120} height={52} fill="#22c55e" />
    {/* Numbered stepping stones */}
    <ellipse cx={24} cy={94} rx={14} ry={8} fill="#fde047" stroke="#ca8a04" strokeWidth={2} />
    <ellipse cx={60} cy={88} rx={14} ry={8} fill="#fde047" stroke="#ca8a04" strokeWidth={2} />
    <ellipse cx={96} cy={94} rx={14} ry={8} fill="#fef08a" stroke="#ca8a04" strokeWidth={2} />
    <text x={24} y={98} textAnchor="middle" fill="#854d0e" fontSize="11" fontWeight="900" fontFamily="Outfit, sans-serif">5</text>
    <text x={60} y={92} textAnchor="middle" fill="#854d0e" fontSize="11" fontWeight="900" fontFamily="Outfit, sans-serif">10</text>
    <text x={96} y={98} textAnchor="middle" fill="#854d0e" fontSize="11" fontWeight="900" fontFamily="Outfit, sans-serif">15</text>
    {/* Blue & Orange Hopping Bunnies */}
    <g transform="translate(36, 56)">
      <ellipse cx={-4} cy={-16} rx={3.5} ry={9} fill="#2563eb" stroke="#0f172a" strokeWidth={1.4} />
      <ellipse cx={4} cy={-16} rx={3.5} ry={9} fill="#2563eb" stroke="#0f172a" strokeWidth={1.4} />
      <circle cx={0} cy={-3} r={10} fill="#3b82f6" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={4} cy={-4} r={1.8} fill="#0f172a" />
    </g>
    <g transform="translate(82, 56)">
      <ellipse cx={-4} cy={-16} rx={3.5} ry={9} fill="#ea580c" stroke="#0f172a" strokeWidth={1.4} />
      <ellipse cx={4} cy={-16} rx={3.5} ry={9} fill="#ea580c" stroke="#0f172a" strokeWidth={1.4} />
      <circle cx={0} cy={-3} r={10} fill="#f97316" stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={4} cy={-4} r={1.8} fill="#0f172a" />
    </g>
  </svg>
);

export const TimesTableAppIcon: React.FC = () => (
  <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Times Table Challenge 2-player game icon">
    <rect x={0} y={0} width={120} height={64} fill="#38bdf8" />
    <rect x={0} y={64} width={120} height={56} fill="#0284c7" />
    <rect x={14} y={12} width={92} height={36} rx={10} fill="#0f172a" stroke="#facc15" strokeWidth={2.5} />
    <text x={60} y={37} textAnchor="middle" fill="#fde047" fontSize="20" fontWeight="900" fontFamily="Outfit, sans-serif">
      6 × 7 = ?
    </text>
    {/* Blue & Orange Jet Skis */}
    <path d="M 16 82 L 46 82 L 54 74 L 22 74 Z" fill="#2563eb" stroke="#ffffff" strokeWidth={1.5} />
    <circle cx={34} cy={68} r={6} fill="#93c5fd" stroke="#0f172a" strokeWidth={1.4} />
    <path d="M 64 98 L 94 98 L 102 90 L 70 90 Z" fill="#ea580c" stroke="#ffffff" strokeWidth={1.5} />
    <circle cx={82} cy={84} r={6} fill="#fed7aa" stroke="#0f172a" strokeWidth={1.4} />
  </svg>
);

export interface GameMeta {
  id: GalleryGameId;
  title: string;
  subtitle: string;
  howToPlay: string;
  borderClass: string;
  accentGradient: string;
  icon: React.ReactNode;
}

export const GAME_CATALOG: Record<GalleryGameId, GameMeta> = {
  tug_of_war: {
    id: 'tug_of_war',
    title: 'Tug of War',
    subtitle: 'Pull the rope to win',
    howToPlay: 'Solve math faster to pull the rope across the center line!',
    borderClass: 'border-blue-300 hover:border-blue-500',
    accentGradient: 'from-blue-500 to-sky-400',
    icon: <TugOfWarAppIcon />,
  },
  rocket_race: {
    id: 'rocket_race',
    title: 'Rocket Race',
    subtitle: 'Blast to the Moon first',
    howToPlay: 'Answer questions right to boost your rocket to the Moon first!',
    borderClass: 'border-indigo-300 hover:border-indigo-500',
    accentGradient: 'from-indigo-600 to-violet-500',
    icon: <RocketRaceAppIcon />,
  },
  sack_race: {
    id: 'sack_race',
    title: 'Sack Race',
    subtitle: 'Hop to the finish tape',
    howToPlay: 'Solve each math problem to hop across the finish tape first!',
    borderClass: 'border-emerald-300 hover:border-emerald-500',
    accentGradient: 'from-emerald-500 to-green-500',
    icon: <SackRaceAppIcon />,
  },
  frog_hop: {
    id: 'frog_hop',
    title: 'Lily Pad Hop',
    subtitle: 'Leap across the pond',
    howToPlay: 'Answer right to hop from lily pad to the Golden Pad first!',
    borderClass: 'border-sky-300 hover:border-sky-500',
    accentGradient: 'from-sky-500 to-cyan-500',
    icon: <FrogHopAppIcon />,
  },
  balloon_race: {
    id: 'balloon_race',
    title: 'Balloon Race',
    subtitle: 'Float to the cloud arch',
    howToPlay: 'Solve math problems to lift your hot-air balloon into the clouds first!',
    borderClass: 'border-cyan-300 hover:border-cyan-500',
    accentGradient: 'from-sky-500 to-blue-500',
    icon: <BalloonRaceAppIcon />,
  },
  boat_race: {
    id: 'boat_race',
    title: 'Pirate Ship Race',
    subtitle: 'Sail to Treasure Island',
    howToPlay: 'Answer faster to sail your pirate ship to Treasure Island first!',
    borderClass: 'border-teal-300 hover:border-teal-500',
    accentGradient: 'from-cyan-600 to-teal-500',
    icon: <BoatRaceAppIcon />,
  },
  dino_dash: {
    id: 'dino_dash',
    title: 'Dino Dash',
    subtitle: 'Sprint through the jungle',
    howToPlay: 'Solve math fast to help your dinosaur dash to the Golden Nest!',
    borderClass: 'border-lime-300 hover:border-lime-500',
    accentGradient: 'from-lime-600 to-emerald-500',
    icon: <DinoDashAppIcon />,
  },
  car_rally: {
    id: 'car_rally',
    title: 'Turbo Car Rally',
    subtitle: 'Zoom past the flag',
    howToPlay: 'Answer right to turbo-boost your race car to the checkered flag!',
    borderClass: 'border-rose-300 hover:border-rose-500',
    accentGradient: 'from-rose-500 to-orange-500',
    icon: <CarRallyAppIcon />,
  },
  pattern_match: {
    id: 'pattern_match',
    title: 'Pattern Match',
    subtitle: 'Complete patterns to race',
    howToPlay: 'Spot the missing shape or number in the pattern to chug your train ahead!',
    borderClass: 'border-purple-300 hover:border-purple-500',
    accentGradient: 'from-purple-600 to-fuchsia-500',
    icon: <PatternMatchAppIcon />,
  },
  step_count: {
    id: 'step_count',
    title: 'Step Counting',
    subtitle: 'Skip-count bunny race',
    howToPlay: 'Find the missing skip-count number to hop your bunny to the trophy first!',
    borderClass: 'border-lime-300 hover:border-lime-500',
    accentGradient: 'from-emerald-500 to-lime-500',
    icon: <StepCountAppIcon />,
  },
  times_table: {
    id: 'times_table',
    title: 'Times Table Challenge',
    subtitle: 'Multiply fast on waves',
    howToPlay: 'Solve times table challenges faster to ride your jet ski to the trophy first!',
    borderClass: 'border-amber-300 hover:border-amber-500',
    accentGradient: 'from-sky-500 to-amber-500',
    icon: <TimesTableAppIcon />,
  },
  missing_number: {
    id: 'missing_number',
    title: 'Missing Number',
    subtitle: 'Find the hidden number',
    howToPlay: 'Pick the missing number that completes the math equation!',
    borderClass: 'border-amber-300 hover:border-amber-500',
    accentGradient: 'from-amber-500 to-orange-500',
    icon: <MissingNumberAppIcon />,
  },
  true_false: {
    id: 'true_false',
    title: 'True or False',
    subtitle: 'Quick equation check',
    howToPlay: 'Tap True if the equation is right, or False if it is wrong!',
    borderClass: 'border-emerald-300 hover:border-emerald-500',
    accentGradient: 'from-emerald-500 to-teal-500',
    icon: <TrueFalseAppIcon />,
  },
  math_sprint: {
    id: 'math_sprint',
    title: 'Math Sprint',
    subtitle: '60-second solo rush',
    howToPlay: 'Solve as many math problems as you can before the timer runs out!',
    borderClass: 'border-violet-300 hover:border-violet-500',
    accentGradient: 'from-violet-600 to-fuchsia-500',
    icon: <MathSprintAppIcon />,
  },
  compare_numbers: {
    id: 'compare_numbers',
    title: 'Greater or Less',
    subtitle: 'Compare two numbers',
    howToPlay: 'Pick Less (<), Equal (=), or Greater (>) to compare both numbers!',
    borderClass: 'border-sky-300 hover:border-sky-500',
    accentGradient: 'from-sky-500 to-blue-600',
    icon: <CompareNumbersAppIcon />,
  },
  number_order: {
    id: 'number_order',
    title: 'Number Order',
    subtitle: 'Smallest to largest',
    howToPlay: 'Tap the four numbers in order from smallest to largest!',
    borderClass: 'border-pink-300 hover:border-pink-500',
    accentGradient: 'from-pink-500 to-rose-500',
    icon: <NumberOrderAppIcon />,
  },
  count_stars: {
    id: 'count_stars',
    title: 'Count Stars',
    subtitle: 'Count and match',
    howToPlay: 'Count all the stars in the sky and tap the matching number!',
    borderClass: 'border-slate-300 hover:border-slate-500',
    accentGradient: 'from-indigo-600 to-purple-600',
    icon: <CountStarsAppIcon />,
  },
  make_ten: {
    id: 'make_ten',
    title: 'Make Ten',
    subtitle: 'Number bond pairs',
    howToPlay: 'Pick the partner number that adds up to make 10!',
    borderClass: 'border-orange-300 hover:border-orange-500',
    accentGradient: 'from-orange-500 to-amber-500',
    icon: <MakeTenAppIcon />,
  },
  skip_count: {
    id: 'skip_count',
    title: 'Skip Counting',
    subtitle: 'Spot the next number',
    howToPlay: 'Follow the skip-counting pattern and pick the missing next number!',
    borderClass: 'border-teal-300 hover:border-teal-500',
    accentGradient: 'from-teal-500 to-emerald-500',
    icon: <SkipCountAppIcon />,
  },
  even_odd: {
    id: 'even_odd',
    title: 'Even or Odd',
    subtitle: 'Sort numbers fast',
    howToPlay: 'Look at the number on the card and tap Even or Odd!',
    borderClass: 'border-purple-300 hover:border-purple-500',
    accentGradient: 'from-purple-500 to-pink-500',
    icon: <EvenOddAppIcon />,
  },
  shape_sides: {
    id: 'shape_sides',
    title: 'Shape Sides',
    subtitle: 'Count polygon edges',
    howToPlay: 'Count how many sides the colorful shape has and pick the answer!',
    borderClass: 'border-fuchsia-300 hover:border-fuchsia-500',
    accentGradient: 'from-fuchsia-500 to-purple-600',
    icon: <ShapeSidesAppIcon />,
  },
  double_it: {
    id: 'double_it',
    title: 'Double Machine',
    subtitle: 'Multiply by 2',
    howToPlay: 'Double the number going into the machine and pick what comes out!',
    borderClass: 'border-red-300 hover:border-red-500',
    accentGradient: 'from-red-500 to-rose-500',
    icon: <DoubleItAppIcon />,
  },
  clock_time: {
    id: 'clock_time',
    title: 'Tell the Time',
    subtitle: 'Read the clock hands',
    howToPlay: 'Look at the hour and minute hands to pick the right clock time!',
    borderClass: 'border-blue-300 hover:border-blue-500',
    accentGradient: 'from-blue-600 to-indigo-600',
    icon: <ClockTimeAppIcon />,
  },
};
