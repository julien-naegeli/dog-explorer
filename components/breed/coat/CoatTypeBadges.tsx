"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type CoatTypeValue = "single" | "double" | "hairless" | "waterproof";

interface CoatTypeBadgesProps {
  types: CoatTypeValue[] | null;
  className?: string;
  delay?: number;
}

const TYPE_CONFIG: Record<CoatTypeValue, { label: string; description: string }> = {
  single: {
    label: "Single",
    description: "One layer coat",
  },
  double: {
    label: "Double",
    description: "Undercoat + topcoat",
  },
  hairless: {
    label: "Hairless",
    description: "Little to no hair",
  },
  waterproof: {
    label: "Waterproof",
    description: "Water-resistant",
  },
};

const ALL_TYPES: CoatTypeValue[] = ["single", "double", "hairless", "waterproof"];

/**
 * Icon component for each coat type
 */
function CoatTypeIcon({ type, isActive }: { type: CoatTypeValue; isActive: boolean }) {
  const strokeColor = isActive ? "stroke-cyan-400" : "stroke-white/30";
  const fillColor = isActive ? "fill-cyan-400/20" : "fill-transparent";

  switch (type) {
    case "single":
      // Single horizontal line
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8">
          <line
            x1="4"
            y1="16"
            x2="28"
            y2="16"
            className={cn(strokeColor, "transition-colors duration-300")}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case "double":
      // Two stacked horizontal lines (layers)
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8">
          <line
            x1="4"
            y1="11"
            x2="28"
            y2="11"
            className={cn(strokeColor, "transition-colors duration-300")}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="4"
            y1="21"
            x2="28"
            y2="21"
            className={cn(strokeColor, "transition-colors duration-300")}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case "hairless":
      // Dotted/dashed outline circle
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8">
          <circle
            cx="16"
            cy="16"
            r="10"
            className={cn(strokeColor, "transition-colors duration-300")}
            strokeWidth="2"
            strokeDasharray="4 3"
            fill="none"
          />
        </svg>
      );

    case "waterproof":
      // Water droplet with horizontal line
      return (
        <svg viewBox="0 0 32 32" className="w-8 h-8">
          {/* Droplet shape */}
          <path
            d="M16 4 C16 4, 8 14, 8 20 C8 24.4 11.6 28 16 28 C20.4 28 24 24.4 24 20 C24 14 16 4 16 4 Z"
            className={cn(strokeColor, fillColor, "transition-colors duration-300")}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Wave lines inside */}
          <path
            d="M11 19 Q13 17, 16 19 Q19 21, 21 19"
            className={cn(strokeColor, "transition-colors duration-300")}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

/**
 * Blueprint-style icon badges for coat structural properties
 * Shows all possible types with active ones highlighted
 */
export function CoatTypeBadges({ types, className, delay = 0 }: CoatTypeBadgesProps) {
  const activeTypes = types || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("space-y-3", className)}
    >
      {/* Label */}
      <span className="blueprint-label">Coat Type</span>

      {/* Badges row */}
      <div className="flex flex-wrap gap-3">
        {ALL_TYPES.map((type, index) => {
          const isActive = activeTypes.includes(type);
          const config = TYPE_CONFIG[type];

          return (
            <motion.div
              key={type}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: delay + 0.1 + index * 0.05, duration: 0.3, type: "spring" }}
              className={cn(
                "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-300",
                isActive
                  ? "bg-cyan-400/10 border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.15)]"
                  : "bg-white/5 border-white/10 opacity-40"
              )}
            >
              {/* Icon */}
              <CoatTypeIcon type={type} isActive={isActive} />

              {/* Label */}
              <span
                className={cn(
                  "text-xs font-medium transition-colors duration-300",
                  isActive ? "text-cyan-400" : "text-white/40"
                )}
              >
                {config.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default CoatTypeBadges;

