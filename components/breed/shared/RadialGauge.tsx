"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getRatingColorVar, getRatingLabel, getSmartRatingColor, type RatingPolarity } from "./types";

interface RadialGaugeProps {
  value: number | null | undefined;
  max?: number;
  size?: "sm" | "md" | "lg" | "xl";
  label?: string;
  showValue?: boolean;
  showLabel?: boolean;
  className?: string;
  variant?: "default" | "rating";
  polarity?: RatingPolarity;
}

const SIZES = {
  sm: { container: "w-16 h-16", stroke: 4, fontSize: "text-sm" },
  md: { container: "w-24 h-24", stroke: 6, fontSize: "text-lg" },
  lg: { container: "w-32 h-32", stroke: 8, fontSize: "text-2xl" },
  xl: { container: "w-40 h-40", stroke: 10, fontSize: "text-3xl" },
};

export default function RadialGauge({
  value,
  max = 5,
  size = "md",
  label,
  showValue = true,
  showLabel = true,
  className,
  variant = "rating",
  polarity = "neutral",
}: RadialGaugeProps) {
  const normalizedValue = value ?? 0;
  const percentage = Math.min(100, (normalizedValue / max) * 100);
  
  const { container, stroke, fontSize } = SIZES[size];
  
  // SVG calculations
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  const color = variant === "rating" 
    ? getSmartRatingColor(normalizedValue, polarity) 
    : "var(--primary)";
  
  const ratingLabel = variant === "rating" 
    ? getRatingLabel(normalizedValue) 
    : `${Math.round(percentage)}%`;

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <div className={cn("relative", container)}>
        <svg
          viewBox="0 0 100 100"
          className="transform -rotate-90 w-full h-full"
        >
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-muted"
          />
          
          {/* Animated progress circle */}
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ 
              type: "spring", 
              stiffness: 100, 
              damping: 20,
              delay: 0.2 
            }}
          />
        </svg>
        
        {/* Center content */}
        {showValue && (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className={cn("font-display font-bold", fontSize)}
              style={{ color }}
            >
              {value ?? "—"}
            </motion.span>
          </div>
        )}
      </div>
      
      {/* Labels */}
      <div className="text-center">
        {label && (
          <p className="text-sm font-medium text-foreground">{label}</p>
        )}
        {showLabel && variant === "rating" && (
          <p 
            className="text-xs font-medium"
            style={{ color }}
          >
            {ratingLabel}
          </p>
        )}
      </div>
    </div>
  );
}

// Compact inline gauge for tables/lists
export function InlineGauge({
  value,
  max = 5,
  className,
  polarity = "neutral",
}: {
  value: number | null | undefined;
  max?: number;
  className?: string;
  polarity?: RatingPolarity;
}) {
  const normalizedValue = value ?? 0;
  const percentage = Math.min(100, (normalizedValue / max) * 100);
  const color = getSmartRatingColor(normalizedValue, polarity);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative w-8 h-8">
        <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-muted"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={251.33}
            initial={{ strokeDashoffset: 251.33 }}
            animate={{ strokeDashoffset: 251.33 - (percentage / 100) * 251.33 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          />
        </svg>
        <span 
          className="absolute inset-0 flex items-center justify-center text-xs font-bold"
          style={{ color }}
        >
          {value ?? "—"}
        </span>
      </div>
    </div>
  );
}

