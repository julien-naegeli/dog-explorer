"use client";

import { motion } from "framer-motion";
import { 
  Ruler, 
  Scale, 
  Timer, 
  Dumbbell, 
  Sparkles, 
  Heart,
  Scissors
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SlidingNumber } from "@/components/ui/sliding-number";
import type { Breed } from "../shared/types";
import { formatRange, getRatingColorVar } from "../shared/types";

interface QuickStatsRibbonProps {
  breed: Breed;
  className?: string;
}

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  sublabel?: string;
  color?: string;
  delay?: number;
}

function StatItem({ icon, label, value, sublabel, color, delay = 0 }: StatItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: "spring", stiffness: 200, damping: 20 }}
      className="flex items-center gap-3 px-5 py-4"
    >
      <div 
        className="p-2.5 rounded-xl"
        style={{ 
          backgroundColor: color 
            ? `color-mix(in oklch, ${color} 15%, transparent)` 
            : 'var(--muted)' 
        }}
      >
        <span style={{ color: color || 'var(--foreground)' }}>{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
          {label}
        </p>
        <p className="text-lg font-display font-semibold text-foreground leading-tight">
          {value}
        </p>
        {sublabel && (
          <p className="text-xs text-muted-foreground">{sublabel}</p>
        )}
      </div>
    </motion.div>
  );
}

export default function QuickStatsRibbon({ breed, className }: QuickStatsRibbonProps) {
  // Calculate average weight and height for display
  const avgWeight = breed.weight_min_lbs && breed.weight_max_lbs
    ? Math.round((breed.weight_min_lbs + breed.weight_max_lbs) / 2)
    : breed.weight_min_lbs || breed.weight_max_lbs;
  
  const avgHeight = breed.height_min_inches && breed.height_max_inches
    ? Math.round((breed.height_min_inches + breed.height_max_inches) / 2)
    : breed.height_min_inches || breed.height_max_inches;

  const avgLifespan = breed.lifespan_min_years && breed.lifespan_max_years
    ? Math.round((breed.lifespan_min_years + breed.lifespan_max_years) / 2)
    : breed.lifespan_min_years || breed.lifespan_max_years;

  const stats: StatItemProps[] = [
    {
      icon: <Scale className="w-5 h-5" />,
      label: "Weight",
      value: avgWeight ? (
        <span className="flex items-baseline gap-1">
          <SlidingNumber value={avgWeight} />
          <span className="text-sm font-normal text-muted-foreground">lbs</span>
        </span>
      ) : "—",
      sublabel: formatRange(breed.weight_min_lbs, breed.weight_max_lbs, " lbs"),
      color: "var(--rating-3)",
    },
    {
      icon: <Ruler className="w-5 h-5" />,
      label: "Height",
      value: avgHeight ? (
        <span className="flex items-baseline gap-1">
          <SlidingNumber value={avgHeight} />
          <span className="text-sm font-normal text-muted-foreground">in</span>
        </span>
      ) : "—",
      sublabel: formatRange(breed.height_min_inches, breed.height_max_inches, '"'),
      color: "var(--rating-2)",
    },
    {
      icon: <Timer className="w-5 h-5" />,
      label: "Lifespan",
      value: avgLifespan ? (
        <span className="flex items-baseline gap-1">
          <SlidingNumber value={avgLifespan} />
          <span className="text-sm font-normal text-muted-foreground">yrs</span>
        </span>
      ) : "—",
      sublabel: formatRange(breed.lifespan_min_years, breed.lifespan_max_years, " years"),
      color: "var(--rating-1)",
    },
    {
      icon: <Dumbbell className="w-5 h-5" />,
      label: "Exercise",
      value: breed.rating_exercise_needs ? (
        <span className="flex items-baseline gap-1">
          <SlidingNumber value={breed.rating_exercise_needs} />
          <span className="text-sm font-normal text-muted-foreground">/5</span>
        </span>
      ) : "—",
      color: getRatingColorVar(breed.rating_exercise_needs),
    },
    {
      icon: <Scissors className="w-5 h-5" />,
      label: "Grooming",
      value: breed.rating_grooming_needs ? (
        <span className="flex items-baseline gap-1">
          <SlidingNumber value={breed.rating_grooming_needs} />
          <span className="text-sm font-normal text-muted-foreground">/5</span>
        </span>
      ) : "—",
      color: getRatingColorVar(breed.rating_grooming_needs),
    },
    {
      icon: <Heart className="w-5 h-5" />,
      label: "Friendliness",
      value: breed.rating_overall_friendliness || breed.rating_affectionate_with_family ? (
        <span className="flex items-baseline gap-1">
          <SlidingNumber value={breed.rating_overall_friendliness || breed.rating_affectionate_with_family || 0} />
          <span className="text-sm font-normal text-muted-foreground">/5</span>
        </span>
      ) : "—",
      color: getRatingColorVar(breed.rating_overall_friendliness || breed.rating_affectionate_with_family),
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      label: "Trainability",
      value: breed.rating_trainability ? (
        <span className="flex items-baseline gap-1">
          <SlidingNumber value={breed.rating_trainability} />
          <span className="text-sm font-normal text-muted-foreground">/5</span>
        </span>
      ) : "—",
      color: getRatingColorVar(breed.rating_trainability),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className={cn(
        "bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl",
        "shadow-soft overflow-hidden",
        className
      )}
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 divide-x divide-y md:divide-y-0 divide-border/50">
        {stats.map((stat, index) => (
          <StatItem key={stat.label} {...stat} delay={0.45 + index * 0.05} />
        ))}
      </div>
    </motion.div>
  );
}

// Compact version for smaller displays
export function QuickStatsCompact({ breed, className }: QuickStatsRibbonProps) {
  return (
    <div className={cn("flex flex-wrap gap-4 justify-center", className)}>
      {breed.weight_min_lbs && (
        <StatPill 
          label="Weight" 
          value={formatRange(breed.weight_min_lbs, breed.weight_max_lbs, " lbs")} 
        />
      )}
      {breed.height_min_inches && (
        <StatPill 
          label="Height" 
          value={formatRange(breed.height_min_inches, breed.height_max_inches, '"')} 
        />
      )}
      {breed.lifespan_min_years && (
        <StatPill 
          label="Lifespan" 
          value={formatRange(breed.lifespan_min_years, breed.lifespan_max_years, " yrs")} 
        />
      )}
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}


