"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { MessageCircle, Sparkles, Baby, Dog, Cat, Users, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Breed } from "../shared/types";
import { getRatingLabel } from "../shared/types";

// Personality components - lazy loaded (recharts is heavy ~100KB)
const PersonalityRadar = dynamic(
  () => import("./personality/PersonalityRadar"),
  { 
    ssr: false,
    loading: () => (
      <div className="aspect-square animate-pulse bg-muted/30 rounded-xl" />
    )
  }
);

interface PersonalityPanelProps {
  breed: Breed;
  className?: string;
}

/**
 * Calculate sociability from strangers and other dogs ratings.
 */
function calculateSociability(breed: Breed): number | null {
  const ratings = [
    breed.rating_good_with_strangers,
    breed.rating_good_with_other_dogs
  ].filter((r): r is number => r !== null && r !== undefined);
  
  if (ratings.length === 0) return null;
  return Math.round(ratings.reduce((a, b) => a + b, 0) / ratings.length);
}

/**
 * Calculate companionship from inverted tolerates-being-alone and family dog rating.
 * High = wants to be with people, low = more independent
 */
function calculateCompanionship(breed: Breed): number | null {
  const toleratesAlone = breed.rating_tolerates_being_alone;
  const familyDog = breed.rating_family_dog;
  
  const ratings: number[] = [];
  
  // Invert tolerates alone (5 becomes 1, 1 becomes 5) - dogs that don't tolerate being alone want more companionship
  if (toleratesAlone !== null && toleratesAlone !== undefined) {
    ratings.push(6 - toleratesAlone);
  }
  
  if (familyDog !== null && familyDog !== undefined) {
    ratings.push(familyDog);
  }
  
  if (ratings.length === 0) return null;
  return Math.round(ratings.reduce((a, b) => a + b, 0) / ratings.length);
}

// Warm color palette based on value (1-5)
// Lower values = cooler/muted, higher values = warmer/vibrant
function getValueColor(rating: number | null | undefined): string {
  const value = rating ?? 3;
  const colors: Record<number, string> = {
    1: "oklch(0.55 0.08 30)",   // Muted brown
    2: "oklch(0.58 0.12 25)",   // Warm taupe
    3: "oklch(0.62 0.14 20)",   // Medium coral
    4: "oklch(0.65 0.17 15)",   // Vibrant coral
    5: "oklch(0.60 0.20 10)",   // Deep rose coral
  };
  return colors[value] || colors[3];
}

// Compact rating bar component with value-based warm colors
function CompactRating({
  label,
  icon,
  rating,
  delay = 0,
}: {
  label: string;
  icon: React.ReactNode;
  rating: number | null | undefined;
  delay?: number;
}) {
  const value = rating ?? 0;
  const percentage = (value / 5) * 100;
  const ratingLabel = getRatingLabel(rating);
  const barColor = getValueColor(rating);

  if (rating === null || rating === undefined) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-center gap-3"
    >
      <div 
        className="w-4 h-4 flex items-center justify-center shrink-0"
        style={{ color: barColor }}
      >
        {icon}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-foreground truncate">{label}</span>
          <span 
            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
            style={{ 
              backgroundColor: `color-mix(in oklch, ${barColor} 15%, transparent)`,
              color: barColor 
            }}
          >
            {ratingLabel}
          </span>
        </div>
        
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted/50">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: barColor }}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ delay: delay + 0.1, duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function PersonalityPanel({ breed, className }: PersonalityPanelProps) {
  // Build radar data with the 5 specified personality traits
  const sociability = calculateSociability(breed);
  const companionship = calculateCompanionship(breed);
  
  const radarData = [
    { 
      label: "Affection", 
      value: breed.rating_affectionate_with_family,
      description: "How emotionally bonded and loving this breed is with their family members.",
    },
    { 
      label: "Sociability", 
      value: sociability,
      description: "How socially open and friendly this breed is with new people and other dogs.",
      derivedFrom: "Calculated from: Good with Strangers + Good with Other Dogs",
    },
    { 
      label: "Playfulness", 
      value: breed.rating_playfulness,
      description: "How goofy, fun-loving, and game-oriented this breed tends to be.",
    },
    { 
      label: "Companionship", 
      value: companionship,
      description: "How much this breed craves human company and family time. Higher = wants to be with you always, lower = more independent.",
      derivedFrom: "Calculated from: inverse of Tolerates Being Alone + Family Dog rating",
    },
    { 
      label: "Sensitivity", 
      value: breed.rating_sensitivity_level,
      description: "How emotionally reactive this breed is to changes in environment, routine, or owner mood.",
    },
  ].filter(d => d.value !== null && d.value !== undefined);

  // Check what data is available
  const hasRadarData = radarData.length >= 3;
  const hasPersonalityTraits = breed.personality_traits && breed.personality_traits.length > 0;
  const hasSocialData = breed.rating_good_with_children || breed.rating_good_with_other_dogs || 
    breed.rating_good_with_cats || breed.rating_good_with_strangers;
  const hasTemperament = breed.text_temperament;

  // Sort personality traits by importance (priority order)
  const priorityTraits = ["Gentle", "Loyal", "Patient", "Sweet-Tempered", "Social", "Calm", "Friendly", "Intelligent", "Affectionate"];
  const sortedTraits = hasPersonalityTraits 
    ? [...breed.personality_traits!].sort((a, b) => {
        const aIndex = priorityTraits.findIndex(p => a.toLowerCase().includes(p.toLowerCase()));
        const bIndex = priorityTraits.findIndex(p => b.toLowerCase().includes(p.toLowerCase()));
        if (aIndex === -1 && bIndex === -1) return 0;
        if (aIndex === -1) return 1;
        if (bIndex === -1) return -1;
        return aIndex - bIndex;
      }).slice(0, 8)
    : [];

  // Social compatibility ratings
  const socialRatings = [
    { label: "With Children", icon: <Baby className="w-3.5 h-3.5" />, rating: breed.rating_good_with_children },
    { label: "With Other Dogs", icon: <Dog className="w-3.5 h-3.5" />, rating: breed.rating_good_with_other_dogs },
    { label: "With Cats", icon: <Cat className="w-3.5 h-3.5" />, rating: breed.rating_good_with_cats },
    { label: "With Strangers", icon: <Users className="w-3.5 h-3.5" />, rating: breed.rating_good_with_strangers },
  ].filter(r => r.rating !== null && r.rating !== undefined);

  return (
    <div className={cn("space-y-8", className)}>
      {/* ================================================================
          MAIN PERSONALITY CARD
          ================================================================ */}
      {(hasRadarData || hasTemperament || hasPersonalityTraits || hasSocialData) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card 
            className="relative border-[0.5px] border-foreground/[0.04] shadow-xl shadow-black/[0.03] rounded-3xl overflow-hidden"
            style={{
              background: "linear-gradient(135deg, oklch(0.97 0.01 30) 0%, oklch(0.96 0.015 45) 50%, oklch(0.97 0.01 30) 100%)",
            }}
          >
            {/* Subtle noise texture overlay */}
            <div 
              className="absolute inset-0 opacity-[0.015] pointer-events-none mix-blend-overlay"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
              }}
            />

            {/* ============ SECTION TITLE ============ */}
            <CardHeader className="relative px-10 pt-5 pb-0">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-3"
              >
                <div 
                  className="p-2.5 rounded-xl border"
                  style={{ 
                    background: "oklch(0.72 0.15 15 / 0.15)",
                    borderColor: "oklch(0.72 0.15 15 / 0.25)",
                  }}
                >
                  <Heart 
                    className="w-5 h-5" 
                    style={{ color: "oklch(0.55 0.18 15)" }}
                  />
                </div>
                <h2 
                  className="text-2xl md:text-3xl font-display font-bold tracking-tight"
                  style={{ color: "oklch(0.35 0.05 30)" }}
                >
                  Personality
                </h2>
              </motion.div>
            </CardHeader>

            <CardContent className="relative px-10 pt-3 pb-10">
              {/* ============ MAIN CONTENT ============ */}
              <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-10">
                {/* LEFT COLUMN: Radar Chart + Personality Traits */}
                <div className="w-full lg:w-[38%] shrink-0 order-2 lg:order-1">
                  {hasRadarData && (
                    <motion.div 
                      className="-mt-4 -mb-8"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                    >
                      <PersonalityRadar data={radarData} />
                    </motion.div>
                  )}

                  {/* Personality Traits - under radar */}
                  {hasPersonalityTraits && sortedTraits.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.4 }}
                    >
                      <div className="flex items-center gap-2.5 mb-3">
                        <div 
                          className="p-2 rounded-xl"
                          style={{ background: "oklch(0.72 0.15 15 / 0.12)" }}
                        >
                          <Sparkles 
                            className="w-4 h-4" 
                            style={{ color: "oklch(0.55 0.15 15)" }}
                          />
                        </div>
                        <h3 
                          className="text-xs font-semibold uppercase tracking-widest"
                          style={{ color: "oklch(0.50 0.08 30)" }}
                        >
                          Traits
                        </h3>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {sortedTraits.map((trait, index) => (
                          <motion.span
                            key={trait}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.55 + index * 0.05 }}
                            className="px-3 py-1.5 rounded-full text-xs font-medium border"
                            style={{
                              background: "oklch(0.98 0.01 30)",
                              borderColor: "oklch(0.72 0.12 15 / 0.2)",
                              color: "oklch(0.45 0.10 15)",
                            }}
                          >
                            {trait}
                          </motion.span>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* RIGHT COLUMN: Temperament + Social + Emotional */}
                <motion.div 
                  className="flex-1 order-1 lg:order-2 space-y-6"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                >
                  {/* Temperament Header + Text */}
                  {hasTemperament && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <div 
                          className="p-2 rounded-xl"
                          style={{ background: "oklch(0.72 0.15 15 / 0.12)" }}
                        >
                          <MessageCircle 
                            className="w-4 h-4" 
                            style={{ color: "oklch(0.55 0.15 15)" }}
                          />
                        </div>
                        <h3 
                          className="text-xs font-semibold uppercase tracking-widest"
                          style={{ color: "oklch(0.50 0.08 30)" }}
                        >
                          Temperament
                        </h3>
                      </div>

                      <p 
                        className="text-[15px] leading-[1.8] font-normal"
                        style={{ color: "oklch(0.35 0.02 30)" }}
                      >
                        {breed.text_temperament}
                      </p>
                    </div>
                  )}

                  {/* Social Compatibility */}
                  {hasSocialData && socialRatings.length > 0 && (
                    <div className="pt-2 space-y-4">
                      {/* Social Compatibility Header */}
                      <div className="flex items-center gap-2.5">
                        <div 
                          className="p-2 rounded-xl"
                          style={{ background: "oklch(0.72 0.15 15 / 0.12)" }}
                        >
                          <Users 
                            className="w-4 h-4" 
                            style={{ color: "oklch(0.55 0.15 15)" }}
                          />
                        </div>
                        <h3 
                          className="text-xs font-semibold uppercase tracking-widest"
                          style={{ color: "oklch(0.50 0.08 30)" }}
                        >
                          Social Compatibility
                        </h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                        {socialRatings.map((item, index) => (
                          <CompactRating
                            key={item.label}
                            label={item.label}
                            icon={item.icon}
                            rating={item.rating}
                            delay={0.5 + index * 0.05}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
