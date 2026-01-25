"use client";

import { motion } from "framer-motion";

interface AdaptabilityScoreProps {
  value: number;
  prefersReducedMotion: boolean;
}

export function AdaptabilityScore({ value, prefersReducedMotion }: AdaptabilityScoreProps) {
  const percentage = (value / 5) * 100;
  const circumference = 2 * Math.PI * 42;
  const finalOffset = circumference * (1 - percentage / 100);
  
  return (
    <div className="relative w-16 h-16 md:w-20 md:h-20">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="8"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="url(#adaptGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: prefersReducedMotion ? finalOffset : circumference }}
          animate={{ strokeDashoffset: finalOffset }}
          transition={{ duration: prefersReducedMotion ? 0 : 1, ease: [0.16, 1, 0.3, 1], delay: prefersReducedMotion ? 0 : 0.3 }}
        />
        <defs>
          <linearGradient id="adaptGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-xl md:text-2xl font-bold text-white">{value}</span>
        <span className="text-white/50 text-[10px] md:text-xs">/5</span>
      </div>
    </div>
  );
}
