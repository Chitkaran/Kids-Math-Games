import React from 'react';
import { motion } from 'motion/react';
import { Music, User, Users, Volume2, VolumeX } from 'lucide-react';
import {
  GAME_CATALOG,
  type GalleryGameId,
  type GameMeta,
  type TwoPlayerGameId,
} from './GameCatalog';
import { OnlinePlayersBanner } from './OnlinePlayersBanner';

export type { GalleryGameId, TwoPlayerGameId };

interface AppGalleryProps {
  onSelectGame: (gameId: GalleryGameId) => void;
  tugWinsTotal: number;
  muted: boolean;
  onToggleMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
}

const TWO_PLAYER_IDS: TwoPlayerGameId[] = [
  'tug_of_war',
  'rocket_race',
  'sack_race',
  'frog_hop',
  'balloon_race',
  'boat_race',
  'dino_dash',
  'car_rally',
  'pattern_match',
  'step_count',
  'times_table',
];

const SOLO_IDS: Exclude<GalleryGameId, TwoPlayerGameId>[] = [
  'missing_number',
  'true_false',
  'math_sprint',
  'compare_numbers',
  'number_order',
  'count_stars',
  'make_ten',
  'skip_count',
  'even_odd',
  'shape_sides',
  'double_it',
  'clock_time',
];

export const AppGallery: React.FC<AppGalleryProps> = ({
  onSelectGame,
  tugWinsTotal,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
}) => {
  const twoPlayerApps: GameMeta[] = TWO_PLAYER_IDS.map((id) => {
    const meta = GAME_CATALOG[id];
    if (id === 'tug_of_war' && tugWinsTotal > 0) {
      return { ...meta, subtitle: `${tugWinsTotal} matches played` };
    }
    return meta;
  });

  const soloApps: GameMeta[] = SOLO_IDS.map((id) => GAME_CATALOG[id]);

  const renderGrid = (items: GameMeta[]) => (
    <div className="grid grid-cols-2 sm:grid-cols-4 compact-landscape:grid-cols-4 gap-4 sm:gap-6 compact-landscape:gap-3">
      {items.map((app) => (
        <motion.button
          key={app.id}
          type="button"
          onClick={() => onSelectGame(app.id)}
          whileHover={{ y: -3, scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-3xl"
        >
          <div
            className={`w-full aspect-square max-w-[144px] sm:max-w-[168px] md:max-w-[192px] lg:max-w-[216px] compact-landscape:max-w-[96px] rounded-[24px] sm:rounded-[30px] md:rounded-[34px] compact-landscape:rounded-[20px] border-2 ${app.borderClass} overflow-hidden shadow-md group-hover:shadow-xl transition-all bg-white`}
          >
            {app.icon}
          </div>
          <span className="mt-2 md:mt-2.5 compact-landscape:mt-1 font-display text-sm sm:text-base md:text-lg lg:text-xl compact-landscape:text-xs font-bold text-slate-900 leading-tight">
            {app.title}
          </span>
          <span className="mt-0.5 text-[11px] sm:text-xs md:text-sm compact-landscape:hidden text-slate-500 font-medium">
            {app.subtitle}
          </span>
        </motion.button>
      ))}
    </div>
  );

  return (
    <div className="h-full w-full overflow-y-auto bg-[linear-gradient(135deg,#dbeafe_0%,#fef9c3_45%,#dcfce7_100%)]">
      <OnlinePlayersBanner />
      <div className="px-4 py-5 sm:px-8 sm:py-8 lg:px-10 compact-landscape:py-3">
        <div className="w-full max-w-4xl md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto flex flex-col gap-6 sm:gap-8 lg:gap-10 compact-landscape:gap-4 pb-8">
          <header className="relative text-center">
          <div className="absolute right-0 top-0 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicEnabled ? 'Turn off background music' : 'Turn on background music'}
              title={musicEnabled ? 'Music On' : 'Music Off'}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border shadow-xs cursor-pointer transition-colors ${
                musicEnabled && !muted
                  ? 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100'
                  : 'border-slate-200 bg-white/90 text-slate-400 hover:bg-white hover:text-slate-600'
              }`}
            >
              <Music className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white/90 text-slate-700 hover:bg-white shadow-xs cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl compact-landscape:text-2xl font-extrabold tracking-tight text-slate-900">
            Math Game Gallery
          </h1>
          <p className="mt-1 compact-landscape:mt-0.5 text-xs sm:text-base lg:text-lg text-slate-700">
            Tap any game icon below to start playing.
          </p>
        </header>

        <section aria-labelledby="two-player-heading" className="flex flex-col gap-4 lg:gap-5">
          <div className="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 border-2 border-white/80 shadow-md px-4 py-2.5 sm:px-5 sm:py-3.5 lg:px-6 lg:py-4 compact-landscape:py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-yellow-200 shrink-0" />
              <h2
                id="two-player-heading"
                className="font-display text-base sm:text-xl md:text-2xl compact-landscape:text-base font-extrabold text-white tracking-tight truncate"
              >
                2-Player Battle Games
              </h2>
            </div>
            <span className="text-[11px] sm:text-sm md:text-base font-bold text-white/90 whitespace-nowrap shrink-0">
              <span className="hidden sm:inline">Play side by side or vs Bot · </span>
              {twoPlayerApps.length} Games
            </span>
          </div>
          {renderGrid(twoPlayerApps)}
        </section>

        <section aria-labelledby="solo-games-heading" className="flex flex-col gap-4 lg:gap-5">
          <div className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500 border-2 border-white/80 shadow-md px-4 py-2.5 sm:px-5 sm:py-3.5 lg:px-6 lg:py-4 compact-landscape:py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <User className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-yellow-100 shrink-0" />
              <h2
                id="solo-games-heading"
                className="font-display text-base sm:text-xl md:text-2xl compact-landscape:text-base font-extrabold text-white tracking-tight truncate"
              >
                Solo Games
              </h2>
            </div>
            <span className="text-[11px] sm:text-sm md:text-base font-bold text-white/90 whitespace-nowrap shrink-0">
              <span className="hidden sm:inline">Practice at your own pace · </span>
              {soloApps.length} Games
            </span>
          </div>
          {renderGrid(soloApps)}
        </section>
        </div>
      </div>
    </div>
  );
};
