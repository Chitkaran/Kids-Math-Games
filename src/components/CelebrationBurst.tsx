import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Zap, Star } from 'lucide-react';

export interface CheerPopup {
  id: number;
  side: 'p1' | 'p2';
  text: string;
  streak: number;
  isStreakBlast: boolean;
}

const CONFETTI_PIECES = Array.from({ length: 48 }).map((_, i) => ({
  id: i,
  leftPct: (i * 2.1 + ((i * 7) % 13)) % 98,
  delay: (i % 10) * 0.14,
  duration: 2.0 + (i % 5) * 0.35,
  color: [
    '#2563eb',
    '#f97316',
    '#facc15',
    '#10b981',
    '#ec4899',
    '#8b5cf6',
    '#06b6d4',
  ][i % 7],
  size: 8 + (i % 4) * 3,
  isCircle: i % 4 === 0,
}));

export const ConfettiShower: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-25 overflow-hidden"
    >
      {CONFETTI_PIECES.map((piece) => (
        <motion.div
          key={piece.id}
          initial={{ y: -24, opacity: 1, rotate: 0, scale: 0.9 }}
          animate={{
            y: ['0%', '115%'],
            x: [0, piece.id % 2 === 0 ? 28 : -28, 0],
            rotate: [0, piece.id % 2 === 0 ? 360 : -360],
            opacity: [1, 1, 0.85, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: piece.duration,
            delay: piece.delay,
            ease: 'linear',
          }}
          style={{
            position: 'absolute',
            top: '-10%',
            left: `${piece.leftPct}%`,
            width: piece.size,
            height: piece.isCircle ? piece.size : piece.size * 0.55,
            backgroundColor: piece.color,
            borderRadius: piece.isCircle ? '9999px' : '2px',
          }}
        />
      ))}
    </div>
  );
};

export const CelebrationBurstOverlay: React.FC<{
  popup: CheerPopup | null;
}> = ({ popup }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-25 overflow-hidden"
    >
      <AnimatePresence>
        {popup && (
          <motion.div
            key={popup.id}
            initial={{ opacity: 0, scale: 0.45, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: -12 }}
            exit={{ opacity: 0, scale: 1.15, y: -36 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute top-[16%] ${
              popup.side === 'p1' ? 'left-[8%] sm:left-[12%]' : 'right-[8%] sm:right-[12%]'
            } flex flex-col items-center`}
          >
            {/* Expanding Blast Ring for Streak >= 2 */}
            {popup.isStreakBlast && (
              <motion.div
                initial={{ scale: 0.4, opacity: 0.95 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={`absolute -inset-4 rounded-full border-4 ${
                  popup.side === 'p1'
                    ? 'border-cyan-400 bg-blue-400/20'
                    : 'border-amber-400 bg-orange-400/20'
                }`}
              />
            )}

            {/* Main Colorful Popup Banner */}
            <div
              className={`relative flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl border-2 shadow-lg font-display font-extrabold text-sm sm:text-lg whitespace-nowrap ${
                popup.isStreakBlast
                  ? 'bg-gradient-to-r from-amber-400 via-pink-500 to-violet-600 border-white text-white'
                  : popup.side === 'p1'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 border-white text-white'
                  : 'bg-gradient-to-r from-orange-500 to-amber-500 border-white text-white'
              }`}
            >
              {popup.isStreakBlast ? (
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-yellow-200 text-yellow-100 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-200 shrink-0" />
              )}
              <span>{popup.text}</span>
            </div>

            {/* Flying Star Sparks */}
            {popup.isStreakBlast && (
              <div className="relative w-full h-0">
                {[-38, -14, 16, 40].map((offsetX, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                    animate={{
                      x: offsetX,
                      y: idx % 2 === 0 ? -28 : 24,
                      opacity: 0,
                      scale: 1.2,
                      rotate: 180,
                    }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="absolute left-1/2 top-0"
                  >
                    <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
