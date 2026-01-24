"use client";

import { motion } from "framer-motion";
import { Scale, Ruler, Timer, Dumbbell, Scissors, Sparkles, Wind, Brain, UserCheck, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Breed } from "../shared/types";
import { 
  formatRange, 
  getSmartRatingColor, 
  getFieldIconColor, 
  getFieldPolarity,
  getRatingLabel,
  type RatingPolarity 
} from "../shared/types";

interface QuickReportCardProps {
  breed: Breed;
  className?: string;
}


// Physical stat item with label above value
function PhysicalStat({ 
  icon, 
  label,
  value,
  color,
  delay = 0,
}: { 
  icon: React.ReactNode; 
  label: string;
  value: string; 
  color: string;
  delay?: number;
}) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.3 }}
        className="flex items-center gap-2 flex-1 min-w-0"
      >
        <div 
          className="p-2 rounded-lg shrink-0"
          style={{ 
            backgroundColor: `color-mix(in oklch, ${color} 15%, transparent)` 
          }}
        >
          <span style={{ color }}>{icon}</span>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {label}
          </p>
          <p className="text-sm font-semibold font-mono text-foreground leading-tight truncate">
            {value}
          </p>
        </div>
      </motion.div>
    </>
  );
}

// Compact rating bar with inline label
function CompactRatingBar({
  label,
  icon,
  rating,
  polarity = "neutral",
  delay = 0,
}: {
  label: string;
  icon: React.ReactNode;
  rating: number | null | undefined;
  polarity?: RatingPolarity;
  delay?: number;
}) {
  const value = rating ?? 0;
  const percentage = (value / 5) * 100;
  // Use smart color based on polarity
  const barColor = getSmartRatingColor(rating, polarity);
  const ratingLabel = getRatingLabel(rating);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-center gap-3"
    >
      {/* Icon - simple black without container */}
      <div className="w-5 h-5 flex items-center justify-center shrink-0 text-muted-foreground">
        {icon}
      </div>
      
      {/* Label and bar */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-foreground truncate">{label}</span>
          <span 
            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
            style={{ 
              backgroundColor: `color-mix(in oklch, ${barColor} 12%, transparent)`,
              color: barColor 
            }}
          >
            {ratingLabel}
          </span>
        </div>
        
        {/* Progress bar */}
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted/80">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: barColor }}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ 
              delay: delay + 0.1, 
              duration: 0.5,
              type: "spring",
              damping: 20,
              stiffness: 100,
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function QuickReportCard({ breed, className }: QuickReportCardProps) {
  // Format physical stats
  const weightRange = formatRange(breed.weight_min_lbs, breed.weight_max_lbs, " lbs");
  const heightRange = formatRange(breed.height_min_inches, breed.height_max_inches, '"');
  const lifespanRange = formatRange(breed.lifespan_min_years, breed.lifespan_max_years, " yrs");
  const dailyExercise = breed.exercise_minutes_per_day ? `${breed.exercise_minutes_per_day} min` : null;

  // Build physical stats array (only those with values)
  const physicalStats = [
    weightRange !== "—" && { 
      icon: <Scale className="w-4 h-4" />, 
      label: "Weight", 
      value: weightRange, 
      color: getFieldIconColor("weight") 
    },
    heightRange !== "—" && { 
      icon: <Ruler className="w-4 h-4" />, 
      label: "Height", 
      value: heightRange, 
      color: getFieldIconColor("height") 
    },
    lifespanRange !== "—" && { 
      icon: <Timer className="w-4 h-4" />, 
      label: "Lifespan", 
      value: lifespanRange, 
      color: getFieldIconColor("lifespan") 
    },
    dailyExercise && { 
      icon: <Clock className="w-4 h-4" />, 
      label: "Daily Exercise", 
      value: dailyExercise, 
      color: getFieldIconColor("daily_exercise") 
    },
  ].filter(Boolean) as Array<{ icon: React.ReactNode; label: string; value: string; color: string }>;

  // Rating data - 6 items for 2x3 grid
  const ratings = [
    { 
      label: "Exercise Needs", 
      icon: <Dumbbell className="w-3.5 h-3.5" />, 
      rating: breed.rating_exercise_needs,
      polarity: getFieldPolarity("rating_exercise_needs"),
    },
    { 
      label: "Grooming Needs", 
      icon: <Scissors className="w-3.5 h-3.5" />, 
      rating: breed.rating_grooming_needs,
      polarity: getFieldPolarity("rating_grooming_needs"),
    },
    { 
      label: "Trainability", 
      icon: <Sparkles className="w-3.5 h-3.5" />, 
      rating: breed.rating_trainability,
      polarity: getFieldPolarity("rating_trainability"),
    },
    { 
      label: "Shedding Level", 
      icon: <Wind className="w-3.5 h-3.5" />, 
      rating: breed.rating_shedding_level,
      polarity: getFieldPolarity("rating_shedding_level"),
    },
    { 
      label: "Intelligence", 
      icon: <Brain className="w-3.5 h-3.5" />, 
      rating: breed.rating_intelligence,
      polarity: getFieldPolarity("rating_intelligence"),
    },
    { 
      label: "First-Time Owners", 
      icon: <UserCheck className="w-3.5 h-3.5" />, 
      rating: breed.rating_good_for_novice_owners,
      polarity: getFieldPolarity("rating_good_for_novice_owners"),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className={cn("space-y-4", className)}
    >
      {/* Physical Stats Row */}
      <div className="flex items-center justify-between gap-2">
        {physicalStats.map((stat, index) => (
          <PhysicalStat
            key={stat.label}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            color={stat.color}
            delay={0.4 + index * 0.05}
          />
        ))}
      </div>

      {/* Divider */}
      <div className="h-px bg-border/50" />

      {/* Rating Bars - 2 columns, 3 rows */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        {ratings.map((item, index) => (
          <CompactRatingBar
            key={item.label}
            label={item.label}
            icon={item.icon}
            rating={item.rating}
            polarity={item.polarity}
            delay={0.5 + index * 0.06}
          />
        ))}
      </div>
    </motion.div>
  );
}

