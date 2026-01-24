"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getSmartRatingColor, type RatingPolarity } from "@/components/breed/shared/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TraitSpectrumProps {
  value: number | null | undefined;
  label: string;
  icon?: React.ReactNode;
  polarity?: RatingPolarity;
  delay?: number;
  className?: string;
}

const LABELS = ["Very Low", "Low", "Moderate", "High", "Very High"] as const;

/**
 * TraitSpectrum - A clean rating visualization for personality traits.
 * Works on light backgrounds with proper contrast.
 */
export default function TraitSpectrum({
  value,
  label,
  icon,
  polarity = "neutral",
  delay = 0,
  className,
}: TraitSpectrumProps) {
  const rating = value ?? 0;
  const percentage = (rating / 5) * 100;
  const ratingLabel = rating > 0 ? LABELS[Math.min(4, Math.max(0, Math.round(rating) - 1))] : "Unknown";
  
  // Get color based on rating and polarity
  const ratingColor = rating > 0 
    ? getSmartRatingColor(rating, polarity)
    : "var(--muted)";

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ 
        delay,
        duration: 0.35,
        ease: "easeOut"
      }}
      className={cn("space-y-1.5", className)}
    >
      {/* Label row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {icon && (
            <span 
              className="shrink-0"
              style={{ color: ratingColor }}
            >
              {icon}
            </span>
          )}
          <span className="text-sm font-medium text-foreground truncate">
            {label}
          </span>
        </div>
        
        {/* Rating badge */}
        <span 
          className="text-xs font-medium shrink-0 px-2 py-0.5 rounded-full"
          style={{ 
            backgroundColor: `color-mix(in oklch, ${ratingColor} 15%, transparent)`,
            color: ratingColor
          }}
        >
          {ratingLabel}
        </span>
      </div>
      
      {/* Bar container */}
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        {/* Animated fill */}
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: ratingColor }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ 
            delay: delay + 0.05,
            type: "spring",
            stiffness: 100,
            damping: 20
          }}
        />
        
        {/* Segment markers */}
        <div className="absolute inset-0 flex items-center justify-between px-0.5">
          {[1, 2, 3, 4, 5].map((dot) => (
            <div
              key={dot}
              className={cn(
                "w-1 h-1 rounded-full",
                dot <= rating 
                  ? "bg-background/50" 
                  : "bg-foreground/10"
              )}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * TraitSpectrumGroup - A card containing grouped traits
 */
interface TraitSpectrumGroupProps {
  title: string;
  icon?: React.ReactNode;
  iconColor?: string;
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function TraitSpectrumGroup({
  title,
  icon,
  iconColor,
  children,
  delay = 0,
  className,
}: TraitSpectrumGroupProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card className={cn("border-0 shadow-soft h-full", className)}>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            {icon && (
              <span style={{ color: iconColor || "var(--muted-foreground)" }}>
                {icon}
              </span>
            )}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-3">
          {children}
        </CardContent>
      </Card>
    </motion.div>
  );
}

