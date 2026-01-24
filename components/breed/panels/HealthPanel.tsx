"use client";

import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import {
  ShieldCheck,
  ExternalLink,
  CircleDot,
  Heart,
  ChevronDown,
} from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { Breed } from "../shared/types";
import { getRatingLabel } from "../shared/types";

interface HealthPanelProps {
  breed: Breed;
  className?: string;
}

// ============================================================================
// Thiings Icon Placeholders
// ============================================================================

function ThiingsIcon({ 
  name, 
  className,
  size = 20,
  fallback: Fallback 
}: { 
  name: string; 
  className?: string;
  size?: number;
  fallback?: React.ComponentType<{ className?: string }>;
}) {
  const iconMap: Record<string, string> = {
    "weight-scale": "/icons/weight_scale.png",
    "real-heart": "/icons/real_heart.png",
    "hourglass": "/icons/hourglass.png",
    "heart-monitor": "/icons/heart_monitor.png",
    "health-report": "/icons/health_report.png",
    "patient": "/icons/patient.png",
    "first-aid-kit": "/icons/first_aid_kit.png",
    "therapy-dog": "/icons/therapy_dog.png",
  };

  if (iconMap[name]) {
    return (
      <Image 
        src={iconMap[name]} 
        alt={name} 
        width={size} 
        height={size} 
        className={cn("opacity-90", className)}
      />
    );
  }

  if (Fallback) {
    return <Fallback className={className} />;
  }

  return null;
}

// ============================================================================
// Health Rating Label Helper
// ============================================================================

function getHealthRatingInfo(value: number): { label: string; color: string; bgColor: string } {
  if (value >= 4.5) return { label: "Excellent", color: "rgb(16 185 129)", bgColor: "rgb(16 185 129 / 0.12)" }; // emerald-500
  if (value >= 3.5) return { label: "Very Healthy", color: "rgb(20 184 166)", bgColor: "rgb(20 184 166 / 0.12)" }; // teal-500
  if (value >= 2.5) return { label: "Healthy", color: "rgb(14 165 233)", bgColor: "rgb(14 165 233 / 0.12)" }; // sky-500
  if (value >= 1.5) return { label: "Moderate", color: "rgb(245 158 11)", bgColor: "rgb(245 158 11 / 0.12)" }; // amber-500
  return { label: "Needs Care", color: "rgb(239 68 68)", bgColor: "rgb(239 68 68 / 0.12)" }; // red-500
}

// ============================================================================
// Semi-Circle Gauge Component
// ============================================================================

function SemiCircleGauge({
  value,
  label,
  delay = 0,
  prefersReducedMotion = false,
}: {
  value: number | null | undefined;
  label: string;
  delay?: number;
  prefersReducedMotion?: boolean;
}) {
  const normalizedValue = value ?? 0;
  const percentage = (normalizedValue / 5) * 100;
  const healthInfo = getHealthRatingInfo(normalizedValue);
  // Gauge color is always teal, only pill is color-coded
  const gaugeColor = "rgb(20 184 166)"; // teal-500

  const radius = 45;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const [displayValue, setDisplayValue] = useState(prefersReducedMotion ? normalizedValue : 0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion || hasAnimated.current || !value) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 800;
          const steps = 25;
          const increment = normalizedValue / steps;
          let current = 0;
          const interval = setInterval(() => {
            current += increment;
            if (current >= normalizedValue) {
              setDisplayValue(normalizedValue);
              clearInterval(interval);
            } else {
              setDisplayValue(Math.round(current * 10) / 10);
            }
          }, duration / steps);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [normalizedValue, prefersReducedMotion, value]);

  if (!value) return null;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: prefersReducedMotion ? 0 : delay, duration: 0.4 }}
      className="flex flex-col items-center w-full"
    >
      {/* Much wider gauge - full width of container */}
      <div className="relative w-full h-24">
        <svg viewBox="0 0 100 55" className="w-full h-full" preserveAspectRatio="xMidYMax meet">
          <path
            d="M 5 50 A 45 45 0 0 1 95 50"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            className="text-foreground/[0.08]"
          />
          <motion.path
            d="M 5 50 A 45 45 0 0 1 95 50"
            fill="none"
            stroke={gaugeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{
              duration: prefersReducedMotion ? 0 : 1,
              delay: prefersReducedMotion ? 0 : delay + 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        </svg>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          {/* Number display */}
          <div className="flex items-baseline justify-center gap-0.5">
            <span className="font-display text-3xl font-bold tabular-nums leading-none text-teal-500">
              {displayValue}
            </span>
            <span className="text-sm text-muted-foreground font-medium">/5</span>
          </div>
          
          {/* Health rating pill - rounded rectangle */}
          <span 
            className="mt-1 px-2.5 py-0.5 text-[10px] font-semibold rounded-md"
            style={{ 
              color: healthInfo.color,
              backgroundColor: healthInfo.bgColor
            }}
          >
            {healthInfo.label}
          </span>
        </div>
      </div>

      {label && (
        <div className="mt-1 text-center">
          <span className="text-xs font-medium text-foreground/80 block">{label}</span>
        </div>
      )}
    </motion.div>
  );
}

// ============================================================================
// Icon Stat Row with Block Rating - matches Exercise section's highway icon style
// Icon in top left, no background, with title and progress bars below
// ============================================================================

function IconStatRowWithBlocks({
  iconName,
  label,
  value,
  maxValue = 5,
  subtitle,
}: {
  iconName: string;
  label: string;
  value: number;
  maxValue?: number;
  subtitle?: string;
}) {
  const filledBlocks = Math.round(value);

  return (
    <div>
      {/* Icon + Title + Subtitle row - like Life Expectancy */}
      <div className="flex items-center gap-3 mb-3">
        <ThiingsIcon name={iconName} size={36} className="opacity-90 shrink-0" />
        <div>
          <span className="font-semibold text-sm text-foreground block leading-tight">{label}</span>
          {subtitle && (
            <span className="text-xs text-muted-foreground leading-tight">{subtitle}</span>
          )}
        </div>
      </div>
      
      {/* Block rating row */}
      <div className="flex items-center justify-between gap-4">
        {/* Wide blocks/pills - same teal color as life expectancy */}
        <div className="flex gap-1.5 flex-1">
          {Array.from({ length: maxValue }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex-1 h-3 rounded-sm",
                i < filledBlocks 
                  ? "bg-teal-500"
                  : "bg-foreground/[0.08]"
              )}
            />
          ))}
        </div>
        
        {/* Score */}
        <span className="font-display font-semibold text-foreground shrink-0 ml-3">
          {value}<span className="text-muted-foreground font-normal">/{maxValue}</span>
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// Lifespan Range Bar Component
// ============================================================================

function LifespanRangeBar({
  minYears,
  maxYears,
  delay = 0,
  prefersReducedMotion = false,
}: {
  minYears: number | null;
  maxYears: number | null;
  delay?: number;
  prefersReducedMotion?: boolean;
}) {
  if (!minYears && !maxYears) return null;

  const min = minYears ?? maxYears ?? 0;
  const max = maxYears ?? minYears ?? 0;

  // Year range segments
  const segments = [
    { label: "0-4", start: 0, end: 4 },
    { label: "5-7", start: 5, end: 7 },
    { label: "8-10", start: 8, end: 10 },
    { label: "11-13", start: 11, end: 13 },
    { label: "14-16", start: 14, end: 16 },
    { label: "17+", start: 17, end: 22 },
  ];

  // Check if segment overlaps with breed's lifespan
  const isInRange = (segment: { start: number; end: number }) => {
    return min <= segment.end && max >= segment.start;
  };

  const lifespanText = min === max ? `${min}` : `${min}–${max}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: prefersReducedMotion ? 0 : delay, duration: 0.4 }}
    >
      <Card className="border-0 shadow-soft rounded-2xl bg-gradient-to-br from-card to-teal-500/[0.04]">
        <CardContent className="px-5 py-2">
          {/* Header - matches exercise section icon style */}
          <div className="flex items-center gap-3 mb-3">
            <ThiingsIcon name="therapy-dog" size={36} className="opacity-90 shrink-0" />
            <div>
              <span className="font-semibold text-sm text-foreground block leading-tight">Life Expectancy</span>
              <span className="text-xs text-muted-foreground leading-tight">{lifespanText} years</span>
            </div>
          </div>

          {/* Range bars */}
          <div className="flex items-end gap-1.5 h-14 mb-2">
            {segments.map((segment, index) => {
              const inRange = isInRange(segment);
              // Bars get progressively taller
              const heights = [28, 36, 44, 52, 44, 32];
              const height = heights[index];

              return (
                <motion.div
                  key={segment.label}
                  className="flex-1 flex flex-col items-center justify-end h-full"
                >
                  <motion.div
                    className={cn(
                      "w-full rounded-full transition-all duration-300",
                      inRange 
                        ? "bg-teal-500" 
                        : "bg-foreground/10"
                    )}
                    style={{ height: `${height}px` }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      delay: prefersReducedMotion ? 0 : delay + 0.1 + index * 0.05,
                      duration: 0.4,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Labels */}
          <div className="flex gap-1.5">
            {segments.map((segment) => (
              <div key={segment.label} className="flex-1 text-center">
                <span className="text-[9px] text-muted-foreground/60">
                  {segment.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ============================================================================
// Health Report Text
// ============================================================================

function HealthReportText({ text }: { text: string }) {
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
    <div className="space-y-3">
      {firstParagraphParts && (
        <p className="text-[15px] leading-[1.8] text-muted-foreground">
          <span className="font-medium text-foreground">
            {firstParagraphParts.first}
          </span>
          {firstParagraphParts.rest && ` ${firstParagraphParts.rest}`}
        </p>
      )}

      {paragraphs.slice(1).map((paragraph, i) => (
        <p key={i} className="text-[15px] leading-[1.8] text-muted-foreground">
          {paragraph.trim()}
        </p>
      ))}
    </div>
  );
}

// ============================================================================
// Expandable Screenings List - shows limited items with Show More
// ============================================================================

function ExpandableScreeningsList({
  tests,
  maxVisible = 4,
  prefersReducedMotion,
}: {
  tests: string[];
  maxVisible?: number;
  prefersReducedMotion: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasMore = tests.length > maxVisible;
  const visibleTests = isExpanded ? tests : tests.slice(0, maxVisible);

  return (
    <div className="min-w-0">
      <div className="relative">
        <div className="space-y-2 min-w-0">
          <AnimatePresence mode="popLayout">
            {visibleTests.map((test, index) => (
              <motion.div
                key={test}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{
                  delay: prefersReducedMotion ? 0 : 0.02 * index,
                  duration: 0.2,
                }}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-teal-500/[0.04] border border-teal-500/10 hover:bg-teal-500/[0.08] transition-colors min-w-0"
                title={test}
              >
                <ShieldCheck className="w-4 h-4 text-teal-500 shrink-0" />
                <span className="text-sm text-foreground/90 truncate min-w-0">{test}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Fade overlay when collapsed and has more */}
        <AnimatePresence>
          {hasMore && !isExpanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none"
              style={{
                background: "linear-gradient(to top, var(--card) 0%, transparent 100%)"
              }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Show More / Show Less button - same size as rows */}
      {hasMore && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            "mt-2 flex items-center justify-center gap-1.5 w-full p-2.5 rounded-xl",
            "text-sm font-medium text-teal-600 dark:text-teal-400",
            "bg-teal-500/[0.04] border border-teal-500/10 hover:bg-teal-500/[0.08]",
            "transition-colors duration-200"
          )}
        >
          {isExpanded ? "Show Less" : `Show ${tests.length - maxVisible} More`}
          <motion.span
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </motion.button>
      )}
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function HealthPanel({ breed, className }: HealthPanelProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  // Data availability
  const hasGeneralHealth = breed.rating_general_health != null;
  const weightGainRisk = breed.rating_obesity_tendency ?? breed.rating_weight_gain_tendency;
  const hasWeightRisk = weightGainRisk != null;
  const hasLifespan = breed.lifespan_min_years != null || breed.lifespan_max_years != null;
  const hasHealthIssues = breed.common_health_issues && breed.common_health_issues.length > 0;
  const hasRecommendedTests = breed.recommended_tests && breed.recommended_tests.length > 0;
  const hasHealthText = breed.text_health && breed.text_health.trim().length > 0;

  const hasLeftColumn = hasGeneralHealth || hasWeightRisk || hasLifespan;

  const weightRiskLabel = weightGainRisk 
    ? getRatingLabel(weightGainRisk)
    : null;

  const generalHealthInfo = breed.rating_general_health 
    ? getHealthRatingInfo(breed.rating_general_health)
    : null;

  return (
    <div className={cn("space-y-6", className)}>
      {/* ================================================================
          MAIN CONTENT: Left column (metrics) + Right column (text + cards)
          ================================================================ */}
      {(hasLeftColumn || hasHealthText) && (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
          {/* LEFT COLUMN: Metric Cards */}
          {hasLeftColumn && (
            <div className="flex flex-col gap-4">
              {/* General Health Card - Icon + Semi-circle gauge */}
              {hasGeneralHealth && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.1, duration: 0.4 }}
                >
                  <Card className="border-0 shadow-soft rounded-2xl bg-gradient-to-br from-card to-teal-500/[0.04]">
                    <CardContent className="px-5 py-2">
                      {/* Icon + Title + Subtitle row - like Life Expectancy */}
                      <div className="flex items-center gap-3 mb-3">
                        <ThiingsIcon name="heart-monitor" size={36} className="opacity-90 shrink-0" />
                        <div>
                          <span className="font-semibold text-sm text-foreground block leading-tight">Overall Health</span>
                          {generalHealthInfo && (
                            <span className="text-xs text-muted-foreground leading-tight">{generalHealthInfo.label}</span>
                          )}
                        </div>
                      </div>
                      
                      {/* Semi-circle gauge - full width */}
                      <SemiCircleGauge
                        value={breed.rating_general_health}
                        label=""
                        delay={0.15}
                        prefersReducedMotion={prefersReducedMotion}
                      />
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Weight Risk Card */}
              {hasWeightRisk && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.2, duration: 0.4 }}
                >
                  <Card className="border-0 shadow-soft rounded-2xl bg-gradient-to-br from-card to-teal-500/[0.04]">
                    <CardContent className="px-5 py-2">
                      <IconStatRowWithBlocks
                        iconName="weight-scale"
                        label="Weight Gain Risk"
                        value={weightGainRisk!}
                        subtitle={weightRiskLabel ?? undefined}
                      />
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Lifespan Range Card */}
              {hasLifespan && (
                <LifespanRangeBar
                  minYears={breed.lifespan_min_years}
                  maxYears={breed.lifespan_max_years}
                  delay={0.25}
                  prefersReducedMotion={prefersReducedMotion}
                />
              )}
            </div>
          )}

          {/* RIGHT COLUMN: Health Report Text + Health Conditions + Screenings */}
          <div className="flex flex-col gap-6">
            {/* Health Overview Card */}
            {hasHealthText && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: prefersReducedMotion ? 0 : 0.3, duration: 0.4 }}
              >
                <Card className="border-0 shadow-soft rounded-2xl bg-gradient-to-br from-card to-teal-500/[0.04]">
                  <CardContent className="px-5 py-2">
                    {/* Header - matches exercise section icon style */}
                    <div className="flex items-center gap-3 mb-3">
                      <ThiingsIcon
                        name="real-heart"
                        size={36}
                        className="opacity-90 shrink-0"
                        fallback={() => <Heart className="w-9 h-9 text-teal-600" />}
                      />
                      <div>
                        <span className="font-semibold text-sm text-foreground block leading-tight">Health Overview</span>
                        <span className="text-xs text-muted-foreground leading-tight">Breed-specific health information</span>
                      </div>
                    </div>

                    <HealthReportText text={breed.text_health!} />
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Health Conditions + Recommended Screenings Grid - conditions wider */}
            {(hasHealthIssues || hasRecommendedTests) && (
              <div className={cn(
                "grid grid-cols-1 gap-4",
                hasHealthIssues && hasRecommendedTests && "md:grid-cols-[1.6fr_1fr]"
              )}>
                {/* Health Conditions Card */}
                {hasHealthIssues && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: prefersReducedMotion ? 0 : 0.4, duration: 0.5 }}
                  >
                    <Card className="border-0 shadow-soft rounded-2xl bg-gradient-to-br from-card to-amber-500/[0.06] h-full">
                      <CardContent className="px-5 py-2">
                        {/* Header - matches exercise section icon style */}
                        <div className="flex items-center gap-3 mb-3">
                          <ThiingsIcon name="first-aid-kit" size={36} className="opacity-90 shrink-0" />
                          <div>
                            <span className="font-semibold text-sm text-foreground block leading-tight">
                              Health Conditions
                            </span>
                            <span className="text-xs text-muted-foreground leading-tight">
                              Common issues to monitor
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {breed.common_health_issues!.map((issue, index) => (
                            <motion.span
                              key={index}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{
                                delay: prefersReducedMotion ? 0 : 0.45 + index * 0.03,
                                duration: 0.3,
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/8 border border-amber-500/15 text-sm text-foreground/90 hover:bg-amber-500/12 transition-colors"
                            >
                              <CircleDot className="w-2.5 h-2.5 text-amber-500" />
                              {issue}
                            </motion.span>
                          ))}
                        </div>

                        {/* Health Statement Link */}
                        {breed.health_statement_url && (
                          <a
                            href={breed.health_statement_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 transition-colors text-amber-600 dark:text-amber-400 text-sm font-medium"
                          >
                            <ExternalLink className="w-4 h-4" />
                            View Official Health Statement
                          </a>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {/* Recommended Screenings Card */}
                {hasRecommendedTests && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: prefersReducedMotion ? 0 : 0.5, duration: 0.5 }}
                    className="min-w-0"
                  >
                    <Card className="border-0 shadow-soft rounded-2xl bg-gradient-to-br from-card to-teal-500/[0.06] h-full overflow-hidden">
                      <CardContent className="px-5 py-2 min-w-0">
                        {/* Header - matches exercise section icon style */}
                        <div className="flex items-center gap-3 mb-3">
                          <ThiingsIcon name="health-report" size={36} className="opacity-90 shrink-0" />
                          <div>
                            <span className="font-semibold text-sm text-foreground block leading-tight">
                              Recommended Screenings
                            </span>
                            <span className="text-xs text-muted-foreground leading-tight">
                              Health tests for breeders
                            </span>
                          </div>
                        </div>

                        <ExpandableScreeningsList
                          tests={breed.recommended_tests!}
                          maxVisible={4}
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
