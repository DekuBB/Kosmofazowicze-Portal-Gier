'use client';

import React from "react";
import { motion } from "motion/react";

interface XpProgressBarProps {
  currentXp: number;
  level: number;
}

export const XpProgressBar: React.FC<XpProgressBarProps> = ({ currentXp, level }) => {
  const xpNeeded = level * 100;
  const progressPercent = Math.min(100, Math.max(0, (currentXp / xpNeeded) * 100));

  return (
    <div className="flex flex-col text-left w-full min-w-[70px]">
      <div className="flex justify-between items-baseline gap-1 select-none">
        <span className="text-[9px] text-gray-400 uppercase font-mono leading-none">lvl {level}</span>
        <span className="text-[8px] text-cyan-400 font-mono leading-none">
          {currentXp}/{xpNeeded} <span className="text-[7px] text-gray-500">XP</span>
        </span>
      </div>
      {/* Dynamic Animated Bar with Framer Motion */}
      <div className="w-full h-2 bg-[#050505] rounded-full overflow-hidden mt-1 border border-white/5 relative shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.4)]"
        />
      </div>
    </div>
  );
};
