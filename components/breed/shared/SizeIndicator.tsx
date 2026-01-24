"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { SizeCategory } from "@/data/schema";

interface SizeIndicatorProps {
  size: SizeCategory;
  className?: string;
  showLabel?: boolean;
  variant?: "default" | "compact";
}

const SIZE_SEGMENTS = [
  { key: "toy", label: "Toy", index: 0 },
  { key: "small", label: "Small", index: 1 },
  { key: "medium", label: "Medium", index: 2 },
  { key: "large", label: "Large", index: 3 },
  { key: "giant", label: "Giant", index: 4 },
] as const;

const SEGMENT_COLORS = {
  toy: "var(--rating-1)",      // Teal
  small: "var(--rating-2)",    // Sage
  medium: "var(--rating-3)",   // Amber
  large: "var(--rating-4)",    // Orange
  giant: "var(--rating-5)",    // Coral
};

export default function SizeIndicator({ 
  size, 
  className,
  showLabel = true,
  variant = "default"
}: SizeIndicatorProps) {
  const activeIndex = SIZE_SEGMENTS.findIndex(s => s.key === size);
  const activeSegment = SIZE_SEGMENTS[activeIndex] || SIZE_SEGMENTS[2]; // Default to medium
  const activeColor = size ? SEGMENT_COLORS[size] : "var(--muted)";

  const isCompact = variant === "compact";

  return (
    <div className={cn("flex flex-col", isCompact ? "gap-1.5" : "gap-2", className)}>
      {/* Segmented bar */}
      <div className={cn(
        "flex items-center",
        isCompact ? "gap-1" : "gap-1.5"
      )}>
        {SIZE_SEGMENTS.map((segment, index) => {
          const isActive = index <= activeIndex;
          const isCurrent = index === activeIndex;
          
          return (
            <motion.div
              key={segment.key}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ 
                opacity: 1, 
                scaleX: 1,
              }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 25,
                delay: index * 0.05,
              }}
              className={cn(
                "origin-left rounded-full transition-colors duration-200",
                isCompact ? "h-1.5" : "h-2",
                // Width increases with size category
                isCompact 
                  ? ["w-2", "w-2.5", "w-3", "w-3.5", "w-4"][index]
                  : ["w-3", "w-4", "w-5", "w-6", "w-7"][index],
              )}
              style={{
                backgroundColor: isActive ? activeColor : "var(--muted)",
                opacity: isActive ? 1 : 0.3,
                boxShadow: isCurrent ? `0 0 8px ${activeColor}` : undefined,
              }}
            />
          );
        })}
      </div>

      {/* Label */}
      {showLabel && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.2 }}
          className={cn(
            "font-medium capitalize",
            isCompact ? "text-xs" : "text-sm"
          )}
          style={{ color: activeColor }}
        >
          {activeSegment.label}
        </motion.p>
      )}
    </div>
  );
}

// Inline variant for tables/lists
export function InlineSizeIndicator({ size }: { size: SizeCategory }) {
  const activeIndex = SIZE_SEGMENTS.findIndex(s => s.key === size);
  const activeColor = size ? SEGMENT_COLORS[size] : "var(--muted)";

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {SIZE_SEGMENTS.map((segment, index) => (
          <div
            key={segment.key}
            className={cn(
              "h-1 rounded-full transition-colors",
              ["w-1", "w-1.5", "w-2", "w-2.5", "w-3"][index]
            )}
            style={{
              backgroundColor: index <= activeIndex ? activeColor : "var(--muted)",
              opacity: index <= activeIndex ? 1 : 0.3,
            }}
          />
        ))}
      </div>
      <span 
        className="text-xs font-medium capitalize"
        style={{ color: activeColor }}
      >
        {size || "Unknown"}
      </span>
    </div>
  );
}

