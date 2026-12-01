import React, { useEffect, useRef, useState } from 'react';
import { Users } from 'lucide-react';

function calculateOnlinePlayers(msOffset = 0): number {
  const ms = BigInt(Date.now() + msOffset);
  return 99 + Number((ms * 7919n) % 9901n);
}

export const OnlinePlayersBanner: React.FC = () => {
  const usedNumbersRef = useRef<Set<number>>(new Set());

  const [playerCount, setPlayerCount] = useState<number>(() => {
    const initial = calculateOnlinePlayers();
    usedNumbersRef.current.add(initial);
    return initial;
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (usedNumbersRef.current.size >= 9900) {
        usedNumbersRef.current.clear();
      }

      let offset = 0;
      let candidate = calculateOnlinePlayers(offset);
      let guard = 0;

      while (usedNumbersRef.current.has(candidate) && guard < 200) {
        guard += 1;
        offset += guard * 173 + 37;
        candidate = calculateOnlinePlayers(offset);
      }

      usedNumbersRef.current.add(candidate);
      setPlayerCount(candidate);
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full shrink-0 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 text-white border-b border-emerald-800/25 px-3 py-0.5 flex items-center justify-center gap-1.5 text-[11px] sm:text-xs leading-tight font-display font-bold"
    >
      <Users className="w-3.5 h-3.5 text-lime-200 shrink-0" />
      <span className="tabular-nums tracking-tight">
        {playerCount} Players Online Now
      </span>
    </div>
  );
};
