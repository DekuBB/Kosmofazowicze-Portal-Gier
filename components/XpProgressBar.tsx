"use client";

import React from "react";
import { motion } from "motion/react";

interface XpProgressBarProps {
  xp: number;
  level: number;
}

export const XpProgressBar: React.FC<XpProgressBarProps> = ({ xp, level }) => {
  const xpNeeded = level * 1500;
  const progressPercent = Math.min((xp / xpNeeded) * 100, 100);

  return (
    <div id="xp-progress-bar-wrapper" className="w-full max-w-[200px] md:max-w-xs flex flex-col gap-1.5">
      <div className="flex justify-between items-center text-[10px] font-mono tracking-wide text-slate-400">
        <span>LVL {level}</span>
        <span>{xp} / {xpNeeded} XP</span>
      </div>
      
      {/* Outer track */}
      <div className="w-full h-2 bg-slate-950/80 rounded-full overflow-hidden border border-slate-800 relative shadow-inner">
        {/* Animated fluid filler */}
        <motion.div
          id="xp-progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-sky-400 via-sky-500 to-indigo-600 rounded-full"
        />
        
        {/* Pulse glow highlighting progress */}
        <div 
          className="absolute inset-0 bg-gradient-to-r from-transparent to-white/10 opacity-30 animate-pulse pointer-events-none" 
        />
      </div>
    </div>
  );
};
export default XpProgressBar;
