"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Breed } from "../shared/types";

interface GroomingPanelProps {
  breed: Breed;
  className?: string;
}

// ============================================================================
// Thiings Icon Component
// ============================================================================

function ThiingsIcon({
  name,
  size = 36,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const iconMap: Record<string, string> = {
    "barber-tools": "/icons/barber_tools.png",
    "pet-hair-remover": "/icons/pet_hair_remover.png",
    "calendar-plus": "/icons/calendar_plus.png",
    "barber-shop": "/icons/barber_shop.png",
    "bath": "/icons/bath.png",
  };

  const src = iconMap[name];
  if (!src) return null;

  return (
    <Image
      src={src}
      alt={name}
      width={size}
      height={size}
      className={cn("shrink-0", className)}
    />
  );
}

// ============================================================================
// SegmentMeter - 5 rounded pill segments for ratings (pink accent)
// ============================================================================

function SegmentMeter({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: max }).map((_, i) => {
        const isFilled = i < value;
        return (
          <motion.div
            key={i}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.1 + i * 0.05, duration: 0.3 }}
            className={cn(
              "h-2 flex-1 rounded-full transition-colors",
              isFilled
                ? "bg-gradient-to-r from-rose-400 to-pink-500"
                : "bg-stone-200 dark:bg-stone-700"
            )}
          />
        );
      })}
    </div>
  );
}

// ============================================================================
// MetricCard - Card with icon + title/subtitle header, value, and optional meter
// ============================================================================

function MetricCard({
  iconName,
  label,
  subtitle,
  value,
  meter,
  className,
}: {
  iconName: string;
  label: string;
  subtitle?: string;
  value: string | number;
  meter?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "relative p-5 rounded-2xl",
        "bg-gradient-to-br from-card to-rose-500/5",
        "border-0 shadow-soft",
        "transition-shadow hover:shadow-md",
        className
      )}
    >
      {/* Header: Icon + Title/Subtitle */}
      <div className="flex items-center gap-3 mb-4">
        <ThiingsIcon name={iconName} size={36} className="opacity-90" />
        <div>
          <p className="font-semibold text-sm text-foreground leading-tight">
            {label}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground leading-tight">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Primary Value */}
      <p className="font-display font-semibold text-xl text-foreground mb-2">
        {value}
      </p>

      {/* Meter (optional) */}
      {meter}
    </motion.div>
  );
}

// ============================================================================
// ProfessionalGroomingCard - Same size as MetricCard
// ============================================================================

function ProfessionalGroomingCard({
  needsProfessional,
  className,
}: {
  needsProfessional: boolean | null;
  className?: string;
}) {
  if (needsProfessional === null) return null;

  const isYes = needsProfessional;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "relative p-5 rounded-2xl",
        "bg-gradient-to-br from-card to-rose-500/5",
        "border-0 shadow-soft",
        "transition-shadow hover:shadow-md",
        className
      )}
    >
      {/* Header: Icon + Title/Subtitle */}
      <div className="flex items-center gap-3 mb-4">
        {isYes ? (
          <ThiingsIcon name="barber-shop" size={36} className="opacity-90" />
        ) : (
          <Home className="w-9 h-9 text-emerald-600 dark:text-emerald-400" />
        )}
        <div>
          <p className="font-semibold text-sm text-foreground leading-tight">
            Professional Grooming
          </p>
          <p className="text-xs text-muted-foreground leading-tight">
            {isYes ? "Salon visits recommended" : "Can be done at home"}
          </p>
        </div>
      </div>

      {/* Primary Value */}
      <p
        className={cn(
          "font-display font-semibold text-xl",
          isYes
            ? "text-rose-600 dark:text-rose-400"
            : "text-emerald-700 dark:text-emerald-400"
        )}
      >
        {isYes ? "Recommended" : "Not Required"}
      </p>
    </motion.div>
  );
}

// ============================================================================
// GroomingGuideCard - Reading card with full text (pink accent)
// ============================================================================

function GroomingGuideCard({ text }: { text: string }) {
  // Split text to bold the first sentence
  const firstSentenceEnd = text.search(/[.!?]\s/) + 1;
  const firstSentence = firstSentenceEnd > 0 ? text.slice(0, firstSentenceEnd) : "";
  const restOfText = firstSentenceEnd > 0 ? text.slice(firstSentenceEnd) : text;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      className={cn(
        "relative rounded-2xl overflow-hidden h-full",
        "bg-gradient-to-br from-card to-rose-500/5",
        "border-0 shadow-soft"
      )}
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <ThiingsIcon name="bath" size={44} className="opacity-90" />
          <div>
            <h3 className="font-semibold text-base text-foreground leading-tight">
              Grooming Guide
            </h3>
            <p className="text-sm text-muted-foreground leading-tight">
              Detailed care instructions for this breed
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 py-4">
        <div className="text-[15px] leading-[1.8] text-muted-foreground whitespace-pre-line">
          {firstSentence && (
            <span className="font-semibold text-foreground">{firstSentence}</span>
          )}
          {restOfText}
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// Helper to format rating as text
// ============================================================================

function getRatingLabel(value: number): string {
  const labels = ["Very Low", "Low", "Moderate", "High", "Very High"];
  return labels[Math.min(4, Math.max(0, Math.round(value) - 1))] || "Unknown";
}

// ============================================================================
// Main Component
// ============================================================================

export default function GroomingPanel({ breed, className }: GroomingPanelProps) {
  const hasGroomingNeeds = breed.rating_grooming_needs != null;
  const hasSheddingLevel = breed.rating_shedding_level != null;
  const hasBrushingFrequency = !!breed.brushing_frequency;
  const hasProfessionalGrooming = breed.needs_professional_grooming !== null;
  const hasGroomingText = !!breed.text_grooming;

  const hasColumn1 = hasGroomingNeeds || hasBrushingFrequency;
  const hasColumn2 = hasSheddingLevel || hasProfessionalGrooming;
  const hasColumn3 = hasGroomingText;

  if (!hasColumn1 && !hasColumn2 && !hasColumn3) {
    return null;
  }

  return (
    <div className={cn(
      "grid gap-4",
      // 3-column layout - first two columns narrower, third is largest
      "grid-cols-1 md:grid-cols-[minmax(200px,0.8fr)_minmax(200px,0.8fr)_1.5fr]",
      "md:items-stretch",
      className
    )}>
      {/* Column 1: Grooming Needs + Brushing Frequency */}
      {hasColumn1 && (
        <div className="flex flex-col gap-4">
          {/* Grooming Needs Card */}
          {hasGroomingNeeds && (
            <MetricCard
              iconName="barber-tools"
              label="Grooming Needs"
              subtitle="Overall maintenance level"
              value={getRatingLabel(breed.rating_grooming_needs!)}
              meter={<SegmentMeter value={breed.rating_grooming_needs!} />}
              className="flex-1"
            />
          )}

          {/* Brushing Frequency Card */}
          {hasBrushingFrequency && (
            <MetricCard
              iconName="calendar-plus"
              label="Brushing Frequency"
              subtitle="Recommended schedule"
              value={breed.brushing_frequency!}
              className="flex-1"
            />
          )}
        </div>
      )}

      {/* Column 2: Shedding Level + Professional Grooming */}
      {hasColumn2 && (
        <div className="flex flex-col gap-4">
          {/* Shedding Level Card */}
          {hasSheddingLevel && (
            <MetricCard
              iconName="pet-hair-remover"
              label="Shedding Level"
              subtitle="Hair loss frequency"
              value={getRatingLabel(breed.rating_shedding_level!)}
              meter={<SegmentMeter value={breed.rating_shedding_level!} />}
              className="flex-1"
            />
          )}

          {/* Professional Grooming Card */}
          {hasProfessionalGrooming && (
            <ProfessionalGroomingCard
              needsProfessional={breed.needs_professional_grooming}
              className="flex-1"
            />
          )}
        </div>
      )}

      {/* Column 3: Grooming Guide (largest) */}
      {hasColumn3 && (
        <GroomingGuideCard text={breed.text_grooming!} />
      )}
    </div>
  );
}
