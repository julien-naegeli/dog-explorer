"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type CoatLength = "hairless" | "short" | "medium" | "long" | null;

interface CoatLengthRulerProps {
  length: CoatLength;
  className?: string;
  delay?: number;
}

const LENGTHS: CoatLength[] = ["hairless", "short", "medium", "long"];

const LENGTH_LABELS: Record<string, string> = {
  hairless: "Hairless",
  short: "Short",
  medium: "Medium",
  long: "Long",
};

/**
 * Blueprint-style ruler showing coat length on a scale
 * with tick marks and the current value highlighted
 */
export function CoatLengthRuler({ length, className, delay = 0 }: CoatLengthRulerProps) {
  const activeIndex = length ? LENGTHS.indexOf(length) : -1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("space-y-3", className)}
    >
      {/* Label */}
      <span className="blueprint-label">Coat Length</span>

      {/* Ruler Container */}
      <div className="relative pt-2 pb-8">
        {/* Main ruler line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: delay + 0.1, duration: 0.5, ease: "easeOut" }}
          className="absolute top-6 left-0 right-0 h-[2px] bg-white/20 origin-left"
        />

        {/* Graduated fill to current position */}
        {activeIndex >= 0 && (
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: delay + 0.3, duration: 0.6, ease: "easeOut" }}
            className="absolute top-6 left-0 h-[2px] bg-gradient-to-r from-cyan-400/60 to-cyan-400 origin-left"
            style={{ width: `${(activeIndex / (LENGTHS.length - 1)) * 100}%` }}
          />
        )}

        {/* Tick marks and labels */}
        <div className="relative flex justify-between">
          {LENGTHS.map((l, index) => {
            const isActive = l === length;
            const isPassed = activeIndex >= 0 && index <= activeIndex;

            return (
              <div key={l} className="flex flex-col items-center">
                {/* Tick mark */}
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: delay + 0.2 + index * 0.05, duration: 0.3 }}
                  className={cn(
                    "w-[2px] h-4 origin-top transition-colors duration-300",
                    isActive ? "bg-cyan-400" : isPassed ? "bg-cyan-400/50" : "bg-white/30"
                  )}
                />

                {/* Node circle */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: delay + 0.3 + index * 0.05, duration: 0.3, type: "spring" }}
                  className={cn(
                    "w-3 h-3 rounded-full border-2 transition-all duration-300",
                    isActive 
                      ? "bg-cyan-400 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]" 
                      : isPassed 
                        ? "bg-cyan-400/30 border-cyan-400/50" 
                        : "bg-slate-900/50 border-white/30"
                  )}
                />

                {/* Label */}
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: delay + 0.4 + index * 0.05 }}
                  className={cn(
                    "mt-3 text-xs font-medium transition-colors duration-300",
                    isActive ? "text-cyan-400" : "text-white/50"
                  )}
                >
                  {LENGTH_LABELS[l!]}
                </motion.span>

                {/* Active indicator arrow */}
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: delay + 0.5, duration: 0.3 }}
                    className="absolute -bottom-1 text-cyan-400 text-xs"
                    style={{ left: `${(index / (LENGTHS.length - 1)) * 100}%`, transform: 'translateX(-50%)' }}
                  >
                    ▲
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export default CoatLengthRuler;

