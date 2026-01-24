"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getSmartRatingColor, type RatingPolarity } from "@/components/breed/shared/types";

export interface AnimatedProgressBarProps {
  value: number; // 0-100 or 1-5 (will be normalized)
  max?: number;
  label?: string;
  showValue?: boolean;
  color?: string;
  className?: string;
  barClassName?: string;
  labelClassName?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "gradient" | "rating";
  polarity?: RatingPolarity;
}

const SPRING = {
  type: "spring" as const,
  damping: 20,
  stiffness: 100,
  mass: 0.5,
};

// Rating color scale (legacy, kept for backwards compat)
const ratingColors = {
  1: "var(--rating-1)",
  2: "var(--rating-2)",
  3: "var(--rating-3)",
  4: "var(--rating-4)",
  5: "var(--rating-5)",
};

const sizeStyles = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

export function AnimatedProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  color,
  className = "",
  barClassName = "",
  labelClassName = "",
  size = "md",
  variant = "default",
  polarity = "neutral",
}: AnimatedProgressBarProps) {
  // Normalize value to percentage
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));
  
  // For rating variant (1-5 scale), use smart rating colors with polarity
  const getRatingColor = () => {
    return getSmartRatingColor(value, polarity);
  };

  const barColor = variant === "rating" 
    ? getRatingColor() 
    : color || "var(--primary)";

  const gradientStyle = variant === "gradient" 
    ? { background: "linear-gradient(90deg, var(--rating-1), var(--rating-3), var(--rating-5))" }
    : { backgroundColor: barColor };

  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className={cn("mb-2 flex items-center justify-between", labelClassName)}>
          {label && (
            <span className="text-sm font-medium text-foreground">{label}</span>
          )}
          {showValue && (
            <span className="text-sm text-muted-foreground font-mono">
              {variant === "rating" ? `${value}/5` : `${Math.round(percentage)}%`}
            </span>
          )}
        </div>
      )}
      <div 
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-muted",
          sizeStyles[size]
        )}
      >
        <motion.div
          className={cn(
            "h-full rounded-full",
            barClassName
          )}
          style={gradientStyle}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={SPRING}
        />
      </div>
    </div>
  );
}

// Rating bar specifically for 1-5 scale with dots
export function RatingBar({
  value,
  label,
  icon,
  iconColor,
  showLabel = true,
  polarity = "neutral",
  className,
}: {
  value: number | null | undefined;
  label: string;
  icon?: React.ReactNode;
  iconColor?: string;
  showLabel?: boolean;
  polarity?: RatingPolarity;
  className?: string;
}) {
  const rating = value ?? 0;
  const percentage = (rating / 5) * 100;
  
  const labels = ["Very Low", "Low", "Moderate", "High", "Very High"];
  const ratingLabel = rating > 0 ? labels[Math.min(4, Math.max(0, Math.round(rating) - 1))] : "Unknown";
  
  // Use smart color based on polarity
  const ratingColor = rating > 0 
    ? getSmartRatingColor(rating, polarity)
    : "var(--muted)";

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {icon && (
            <span 
              className="shrink-0"
              style={{ color: iconColor || "var(--muted-foreground)" }}
            >
              {icon}
            </span>
          )}
          <span className="text-sm font-medium truncate">{label}</span>
        </div>
        {showLabel && (
          <span 
            className="text-xs font-medium shrink-0 px-2 py-0.5 rounded-full"
            style={{ 
              backgroundColor: `color-mix(in oklch, ${ratingColor} 15%, transparent)`,
              color: ratingColor 
            }}
          >
            {ratingLabel}
          </span>
        )}
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: ratingColor }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={SPRING}
        />
        {/* Dot markers */}
        <div className="absolute inset-0 flex items-center justify-between px-0.5">
          {[1, 2, 3, 4, 5].map((dot) => (
            <div
              key={dot}
              className={cn(
                "w-1 h-1 rounded-full transition-colors",
                dot <= rating ? "bg-background/50" : "bg-foreground/10"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default AnimatedProgressBar;

