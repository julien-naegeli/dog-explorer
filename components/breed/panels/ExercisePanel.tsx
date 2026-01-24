"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { Breed } from "../shared/types";
import { ROUTE_DESCRIPTIONS } from "@/data/exercise-routes";
import { ActivityIcon } from "@/components/breed/icons";
import Image from "next/image";

// Lazy load the map component (maplibre-gl is ~200KB)
const RouteMapVisualization = dynamic(
  () => import("./RouteMapVisualization"),
  { 
    ssr: false,
    loading: () => (
      <div className="relative rounded-xl overflow-hidden h-full min-h-44 bg-muted/30 animate-pulse" />
    )
  }
);

// Icon mapping for each exercise level
const EXERCISE_ICONS: Record<number, string> = {
  1: "/icons/hollywood.png",
  2: "/icons/beach.png",
  3: "/icons/white_house.png",
  4: "/icons/park.png",
  5: "/icons/highway.png",
};

interface ExercisePanelProps {
  breed: Breed;
  className?: string;
}

// ============================================================================
// Nike Run Club Style Stat Card
// ============================================================================

type CardTheme = "orange" | "dark";

function StatCard({
  value,
  title,
  unit,
  theme,
  prefersReducedMotion,
}: {
  value: number;
  title: string;
  unit: string;
  theme: CardTheme;
  prefersReducedMotion: boolean;
}) {
  const [displayValue, setDisplayValue] = useState(prefersReducedMotion ? value : 0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || hasAnimated) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 800;
          const steps = 30;
          const increment = value / steps;
          let current = 0;
          const interval = setInterval(() => {
            current += increment;
            if (current >= value) {
              setDisplayValue(value);
              clearInterval(interval);
            } else {
              setDisplayValue(Math.round(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, prefersReducedMotion, hasAnimated]);

  const isOrange = theme === "orange";
  const bgClass = isOrange
    ? "bg-gradient-to-br from-orange-400 to-orange-500"
    : "bg-gradient-to-br from-neutral-800 to-neutral-900";
  const textClass = isOrange ? "text-black" : "text-white";

  return (
    <div
      ref={ref}
      className={cn(
        "flex-1 rounded-2xl p-5 relative overflow-hidden shadow-soft",
        bgClass
      )}
    >
      {/* Title - same style as Favorite Activities */}
      <h4 className={cn(
        "text-xs font-semibold uppercase tracking-wider mb-3",
        isOrange ? "text-black/60" : "text-white/60"
      )}>
        {title}
      </h4>

      {/* Large Number + Unit */}
      <div className="flex items-baseline gap-2">
        <span className={cn("font-display text-5xl font-black tabular-nums leading-none tracking-tight", textClass)}>
          {displayValue.toLocaleString()}
        </span>
        <span className={cn("text-lg font-semibold", isOrange ? "text-black/60" : "text-white/60")}>
          {unit}
        </span>
      </div>
    </div>
  );
}


// ============================================================================
// Guide Text Content (without header - for use when header is external)
function GuideTextContent({
  text,
  prefersReducedMotion,
}: {
  text: string;
  prefersReducedMotion: boolean;
}) {
  const paragraphs = text.split("\n\n").filter((p) => p.trim());

  const formatFirstParagraph = (paragraph: string) => {
    const firstPeriod = paragraph.indexOf(". ");
    if (firstPeriod === -1) return { first: paragraph, rest: "" };
    return {
      first: paragraph.slice(0, firstPeriod + 1),
      rest: paragraph.slice(firstPeriod + 2),
    };
  };

  const firstParagraphParts =
    paragraphs.length > 0 ? formatFirstParagraph(paragraphs[0]) : null;

  return (
    <motion.div
      initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="space-y-3">
        {firstParagraphParts && (
          <p className="text-[14px] leading-[1.7] text-muted-foreground">
            <span className="font-medium text-foreground">
              {firstParagraphParts.first}
            </span>
            {firstParagraphParts.rest && ` ${firstParagraphParts.rest}`}
          </p>
        )}

        {paragraphs.slice(1).map((paragraph, i) => (
          <p
            key={i}
            className="text-[14px] leading-[1.7] text-muted-foreground"
          >
            {paragraph.trim()}
          </p>
        ))}
      </div>
    </motion.div>
  );
}

// ============================================================================
// Activity Pills
// ============================================================================

function formatActivityName(activity: string): string {
  return activity
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function ActivityPills({
  activities,
  prefersReducedMotion,
}: {
  activities: string[];
  prefersReducedMotion: boolean;
}) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
        Favorite Activities
      </h4>
      <div className="flex flex-wrap gap-2">
        {activities.map((activity, i) => (
          <motion.span
            key={activity}
            initial={{
              opacity: prefersReducedMotion ? 1 : 0,
              y: prefersReducedMotion ? 0 : 6,
            }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              delay: prefersReducedMotion ? 0 : 0.05 + i * 0.04,
              duration: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-br from-muted/60 to-muted/30 text-foreground/80 border border-border/40 text-sm font-medium hover:border-orange-400/40 hover:bg-orange-500/5 transition-colors duration-200"
          >
            <ActivityIcon activity={activity} className="w-4 h-4 opacity-70" size={16} />
            <span>{formatActivityName(activity)}</span>
          </motion.span>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function ExercisePanel({ breed, className }: ExercisePanelProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  // Data availability checks
  const hasDailyMinutes = breed.exercise_minutes_per_day != null;
  const hasWeeklyDistance = breed.exercise_miles_per_week != null;
  const hasExerciseText = breed.text_exercise != null && breed.text_exercise.trim().length > 0;
  const hasActivities = breed.favorite_activities && breed.favorite_activities.length > 0;
  const hasExerciseNeeds = breed.rating_exercise_needs != null;
  const hasStats = hasDailyMinutes || hasWeeklyDistance;

  // If no data at all, render nothing
  if (!hasStats && !hasExerciseNeeds && !hasExerciseText && !hasActivities) {
    return null;
  }

  return (
    <div className={cn("", className)}>
      {/* 2-column grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(280px,1fr)_1.5fr] gap-4 md:items-stretch">
        
        {/* ============================================================
            LEFT COLUMN - Stats + Map Card
            ============================================================ */}
        <div className="flex flex-col gap-4">
          {/* Stats Row - Side by Side */}
          {hasStats && (
            <div className="flex gap-4">
              {hasDailyMinutes && (
                <StatCard
                  value={breed.exercise_minutes_per_day!}
                  title="Daily Exercise"
                  unit="minutes"
                  theme="orange"
                  prefersReducedMotion={prefersReducedMotion}
                />
              )}
              {hasWeeklyDistance && (
                <StatCard
                  value={breed.exercise_miles_per_week!}
                  title="Weekly Distance"
                  unit="miles"
                  theme="dark"
                  prefersReducedMotion={prefersReducedMotion}
                />
              )}
            </div>
          )}

          {/* Map + Exercise Rating Card - Subtle orange tint like history card */}
          {hasExerciseNeeds && (() => {
            const rating = breed.rating_exercise_needs!;
            const desc = ROUTE_DESCRIPTIONS[rating];
            const iconPath = EXERCISE_ICONS[rating];
            
            return (
              <Card className="border-0 shadow-soft rounded-xl overflow-hidden bg-gradient-to-br from-card to-orange-500/5 flex-1 flex flex-col">
                <CardContent className="px-4 -mt-2 flex-1 flex flex-col">
                  {/* Title - same style as Favorite Activities */}
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    Walk Expectations
                  </h4>
                  
                  {/* Map */}
                  <div className="flex-1 min-h-44">
                    <RouteMapVisualization
                      exerciseRating={rating}
                    />
                  </div>
                  
                  {/* Route description with big icon */}
                  {desc && (
                    <div className="pt-4 mt-auto">
                      {/* Icon + Title/Subtitle row */}
                      <div className="flex items-center gap-3 mb-2">
                        {/* Big icon */}
                        {iconPath && (
                          <Image 
                            src={iconPath} 
                            alt="" 
                            width={40} 
                            height={40} 
                            className="opacity-90"
                          />
                        )}
                        {/* Title and subtitle */}
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-sm text-foreground block">{desc.title}</span>
                          <p className="text-xs italic text-muted-foreground">{desc.subtitle}</p>
                        </div>
                      </div>
                      {/* Description below, full width */}
                      <p className="text-xs text-muted-foreground leading-relaxed">{desc.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })()}
        </div>

        {/* ============================================================
            RIGHT COLUMN - Guide + Activities Cards
            ============================================================ */}
        <div className="flex flex-col gap-4">
          {/* Exercise Guide Card - Orange tint */}
          <Card className="border-0 shadow-soft rounded-xl bg-gradient-to-br from-card to-orange-500/5 flex-1">
            <CardContent className="p-5">
              {/* Exercise Needs Section */}
              {hasExerciseNeeds && (
                <div className="mb-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    Exercise Needs
                  </h4>
                  
                  {/* Compact rating row */}
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <motion.div
                          key={i}
                          className={cn(
                            "w-15 h-3 rounded-sm",
                            i < Math.round(breed.rating_exercise_needs!) 
                              ? "bg-orange-500/70" 
                              : "bg-foreground/[0.08]"
                          )}
                          initial={{
                            opacity: prefersReducedMotion ? 1 : 0,
                            scaleX: prefersReducedMotion ? 1 : 0,
                          }}
                          whileInView={{ opacity: 1, scaleX: 1 }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 0.25,
                            delay: prefersReducedMotion ? 0 : i * 0.06,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          style={{ transformOrigin: "left" }}
                        />
                      ))}
                    </div>
                    <span className="font-display font-semibold text-foreground shrink-0">
                      {breed.rating_exercise_needs}<span className="text-muted-foreground font-normal">/5</span>
                    </span>
                  </div>
                </div>
              )}
              
              {/* Exercise Guide Section */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                  Exercise Guide
                </h4>
                
                {/* Guide Text */}
                {hasExerciseText ? (
                  <GuideTextContent
                    text={breed.text_exercise!}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground/50 italic">
                    No exercise guide available for this breed.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Favorite Activities Card - Orange tint */}
          {hasActivities && (
            <Card className="border-0 shadow-soft rounded-xl bg-gradient-to-br from-card to-orange-500/5">
              <CardContent className="p-5">
                <ActivityPills
                  activities={breed.favorite_activities!}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
