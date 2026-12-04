import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Bot, Flame } from 'lucide-react';
import type { MathQuestion } from '../utils/mathQuestions';

export interface PlayerFeedback {
  type: 'correct' | 'wrong';
  message: string;
  selectedValue: number | string;
}

interface PlayerPanelProps {
  side: 'left' | 'right';
  title: string;
  teamName: string;
  question: MathQuestion;
  solvedCount: number;
  streak: number;
  disabled: boolean;
  lockedWrong: boolean;
  feedback: PlayerFeedback | null;
  shortcutKeys: string[];
  isBot?: boolean;
  botProgress?: number; // 0 to 100
  onAnswer: (choice: number | string, slotIndex: number) => void;
}

const COLORFUL_OPTION_TILES = [
  'bg-sky-50/90 border-sky-300 border-b-sky-500 text-slate-900 hover:bg-sky-100',
  'bg-emerald-50/90 border-emerald-300 border-b-emerald-500 text-slate-900 hover:bg-emerald-100',
  'bg-amber-50/90 border-amber-300 border-b-amber-500 text-slate-900 hover:bg-amber-100',
  'bg-violet-50/90 border-violet-300 border-b-violet-500 text-slate-900 hover:bg-violet-100',
];

export const PlayerPanel: React.FC<PlayerPanelProps> = ({
  side,
  title,
  teamName,
  question,
  solvedCount,
  streak,
  disabled,
  lockedWrong,
  feedback,
  shortcutKeys,
  isBot = false,
  botProgress = 0,
  onAnswer,
}) => {
  const isBlue = side === 'left';

  const panelBg = isBlue
    ? 'bg-gradient-to-b from-blue-50 via-sky-50/70 to-indigo-50'
    : 'bg-gradient-to-b from-orange-50 via-amber-50/70 to-rose-50';

  const accentText = isBlue ? 'text-blue-700' : 'text-orange-700';

  const questionCardGradient = isBlue
    ? 'bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 border-blue-400 shadow-md shadow-blue-500/20'
    : 'bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 border-orange-400 shadow-md shadow-orange-500/20';

  return (
    <aside
      aria-label={`${title} math controls`}
      onDoubleClick={(e) => e.preventDefault()}
      className={`flex flex-col justify-between h-full w-full ${panelBg} p-3 lg:p-5 compact-landscape:p-2 overflow-hidden select-none`}
    >
      {/* Top Player Header & Unboxed Stats */}
      <div className="flex items-center justify-between lg:flex-col lg:items-stretch gap-1 border-b border-slate-200/70 pb-1.5 lg:pb-3 compact-landscape:pb-1 shrink-0">
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <div className="flex items-center gap-1 min-w-0">
            {isBot && <Bot className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-orange-600 shrink-0" />}
            <h2
              className={`font-display text-sm sm:text-base lg:text-xl font-extrabold truncate ${accentText}`}
            >
              {title}
            </h2>
          </div>
          <span className="hidden lg:inline text-xs font-bold text-slate-600 whitespace-nowrap">
            {teamName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] lg:text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap shrink-0">
          <span>
            {solvedCount} {solvedCount === 1 ? 'pt' : 'pts'}
          </span>
          <span className="hidden sm:inline compact-landscape:hidden lg:inline text-slate-300" aria-hidden="true">
            ·
          </span>
          <span
            className={`hidden sm:inline-flex compact-landscape:hidden lg:inline-flex items-center gap-0.5 ${
              streak >= 2 ? 'text-rose-600 font-bold' : ''
            }`}
          >
            {streak >= 2 && <Flame className="w-3.5 h-3.5 fill-amber-400 text-rose-500" />}
            {streak} streak
          </span>
        </div>
      </div>

      {/* Question + Answers Body */}
      <div className="flex-1 min-h-0 flex flex-col justify-center gap-2 lg:gap-4 compact-landscape:gap-1.5 my-1 compact-landscape:my-0.5">
        {/* Vibrant Question Card */}
        <motion.div
          key={question.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className={`relative rounded-xl lg:rounded-3xl border-2 ${questionCardGradient} text-white px-2 py-2.5 md:py-5 lg:px-4 lg:py-8 xl:py-10 compact-landscape:py-2 text-center shrink-0`}
        >
          <p className="hidden lg:block text-sm font-bold text-white/90 mb-1.5">
            {isBot ? 'Bot is solving' : question.promptLabel ?? 'Solve to go!'}
          </p>
          {question.displayText ? (
            <div
              className={`font-display font-extrabold tracking-tight text-white tabular-nums drop-shadow-xs leading-tight break-words ${
                question.displayText.length > 14
                  ? 'text-xs sm:text-sm md:text-lg lg:text-2xl xl:text-3xl compact-landscape:text-xs'
                  : 'text-base sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl compact-landscape:text-sm'
              }`}
            >
              {question.displayText}
            </div>
          ) : (
            <div className="font-display text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl compact-landscape:text-lg font-extrabold tracking-tight text-white tabular-nums whitespace-nowrap drop-shadow-xs">
              {question.a} {question.operator} {question.b} = ?
            </div>
          )}

          {/* Inline compact feedback on short/mobile screens */}
          {feedback && (
            <div
              className={`lg:hidden mt-1 inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-white/95 ${
                feedback.type === 'correct' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {feedback.type === 'correct' ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {isBot && (
            <div className="mt-2 px-2 lg:px-3">
              <div className="h-1.5 w-full rounded-full bg-white/30 overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100"
                  style={{ width: `${Math.min(100, Math.max(0, botProgress))}%` }}
                />
              </div>
            </div>
          )}
        </motion.div>

        {/* Reserved Feedback Slot on large screens */}
        <div className="hidden lg:flex h-6 items-center justify-center shrink-0">
          {feedback && (
            <motion.div
              key={`${question.id}-${feedback.type}-${feedback.selectedValue}`}
              initial={{ opacity: 0, y: 4, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${
                feedback.type === 'correct' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {feedback.type === 'correct' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </motion.div>
          )}
        </div>

        {/* 2x2 Tactile Colorful Answer Buttons */}
        <motion.div
          animate={lockedWrong ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-2 gap-1.5 sm:gap-2.5 lg:gap-3.5 md:flex-1 md:max-h-[340px] compact-landscape:flex-1 compact-landscape:max-h-none"
        >
          {question.options.map((option, idx) => {
            const isSelected = feedback?.selectedValue === option;
            const isCorrectPick = isSelected && feedback?.type === 'correct';
            const isWrongPick = isSelected && feedback?.type === 'wrong';

            let stateClasses = `${COLORFUL_OPTION_TILES[idx % COLORFUL_OPTION_TILES.length]} active:translate-y-0.5 active:border-b-2`;
            if (isCorrectPick) {
              stateClasses =
                'bg-emerald-500 border-emerald-600 border-b-emerald-700 text-white';
            } else if (isWrongPick) {
              stateClasses =
                'bg-rose-100 border-rose-400 border-b-rose-500 text-rose-800';
            }

            return (
              <button
                key={`${question.id}-${option}`}
                type="button"
                disabled={disabled || lockedWrong || isBot || feedback !== null}
                onDoubleClick={(e) => e.preventDefault()}
                onClick={() => onAnswer(option, idx)}
                className={`relative flex flex-col items-center justify-center min-h-[44px] sm:min-h-[56px] md:min-h-[80px] lg:min-h-[104px] compact-landscape:min-h-[42px] rounded-xl lg:rounded-2xl border-2 border-b-[5px] transition-all duration-100 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  isBlue ? 'focus-visible:outline-blue-600' : 'focus-visible:outline-orange-600'
                } ${stateClasses}`}
              >
                <span className="font-display text-lg sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl compact-landscape:text-lg font-extrabold tabular-nums">
                  {option}
                </span>
                {!isBot && shortcutKeys[idx] && (
                  <span
                    className={`hidden lg:inline absolute top-2 right-2.5 text-xs font-bold ${
                      isCorrectPick ? 'text-emerald-100' : 'text-slate-400'
                    }`}
                  >
                    {shortcutKeys[idx]}
                  </span>
                )}
              </button>
            );
          })}
        </motion.div>
      </div>

      {/* Bottom Keyboard Hint (desktop only) */}
      <div className="hidden lg:block pt-2 border-t border-slate-200/70 text-center text-[11px] font-medium text-slate-500 shrink-0">
        {isBot
          ? 'Automatic teammate'
          : `Tap or press ${shortcutKeys.join(' · ')}`}
      </div>
    </aside>
  );
};
