"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  unit?: string;
  icon?: ReactNode;
  iconColor?: string;
  className?: string;
  delay?: number;
  variant?: "default" | "compact" | "hero";
}

export default function StatCard({
  label,
  value,
  unit,
  icon,
  iconColor = "var(--muted-foreground)",
  className,
  delay = 0,
  variant = "default",
}: StatCardProps) {
  const isHero = variant === "hero";
  const isCompact = variant === "compact";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 25,
        delay,
      }}
      whileHover={isHero ? { y: -2, transition: { duration: 0.2 } } : undefined}
      className={cn(
        "flex flex-col",
        isHero && "p-4 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-border transition-colors",
        isCompact && "p-2",
        !isHero && !isCompact && "p-3",
        className
      )}
    >
      {/* Icon (optional) */}
      {icon && (
        <div 
          className={cn(
            "shrink-0 mb-2",
            isCompact ? "w-4 h-4" : "w-5 h-5"
          )}
          style={{ color: iconColor }}
        >
          {icon}
        </div>
      )}

      {/* Value */}
      <div className="flex items-baseline gap-1">
        <span 
          className={cn(
            "font-display font-bold tabular-nums tracking-tight",
            isHero ? "text-2xl" : isCompact ? "text-lg" : "text-xl"
          )}
        >
          {value}
        </span>
        {unit && (
          <span 
            className={cn(
              "text-muted-foreground font-normal",
              isHero ? "text-sm" : "text-xs"
            )}
          >
            {unit}
          </span>
        )}
      </div>

      {/* Label */}
      <p 
        className={cn(
          "text-muted-foreground mt-0.5",
          isHero ? "text-xs" : "text-[10px]",
          "uppercase tracking-wider font-medium"
        )}
      >
        {label}
      </p>
    </motion.div>
  );
}

// Hero stats row wrapper with proper spacing
interface HeroStatsRowProps {
  children: ReactNode;
  className?: string;
}

export function HeroStatsRow({ children, className }: HeroStatsRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

// Specialized stat display for ranges (e.g., weight, height, lifespan)
interface RangeStatCardProps {
  label: string;
  min: number | null | undefined;
  max: number | null | undefined;
  unit: string;
  icon?: ReactNode;
  iconColor?: string;
  delay?: number;
  className?: string;
}

export function RangeStatCard({
  label,
  min,
  max,
  unit,
  icon,
  iconColor,
  delay = 0,
  className,
}: RangeStatCardProps) {
  const formatValue = () => {
    if (min === null && max === null) return "—";
    if (min === null || min === undefined) return `${max}`;
    if (max === null || max === undefined) return `${min}+`;
    if (min === max) return `${min}`;
    return `${min}–${max}`;
  };

  return (
    <StatCard
      label={label}
      value={formatValue()}
      unit={unit}
      icon={icon}
      iconColor={iconColor}
      delay={delay}
      variant="hero"
      className={className}
    />
  );
}

