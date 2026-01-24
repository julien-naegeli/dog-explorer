"use client";

import { motion } from "framer-motion";
import DogSilhouette from "../shared/DogSilhouette";
import {
  BlueprintLabel,
  BlueprintGrowthChart,
  BlueprintMaleFemaleComparison,
} from "../shared/BlueprintStatCard";
import { ColorBadgeList } from "../shared/ColorBadge";
import { CoatPropertiesRow } from "../coat";
import type { Breed } from "../shared/types";
import { cn } from "@/lib/utils";

interface PhysicalTraitsPanelProps {
  breed: Breed;
  className?: string;
}

/**
 * Physical Traits Panel - renders on transparent background.
 * The parent BlueprintZone provides the gradient and grid.
 */
export default function PhysicalTraitsPanel({ breed, className }: PhysicalTraitsPanelProps) {
  // Check for male/female detailed measurements
  const hasDetailedMeasurements = 
    (breed.weight_male_min_lbs || breed.weight_female_min_lbs) ||
    (breed.height_male_min_inches || breed.height_female_min_inches);

  const hasCoatLength = !!breed.coat_length;
  const hasCoatType = breed.coat_type && breed.coat_type.length > 0;
  const hasCoatTexture = breed.coat_texture && breed.coat_texture.length > 0;
  const hasCoatData = hasCoatLength || hasCoatType || hasCoatTexture;
  
  const hasColorData = breed.coat_colors && breed.coat_colors.length > 0;
  const hasEyeColors = breed.eye_colors && breed.eye_colors.length > 0;
  const hasNoseColors = breed.nose_colors && breed.nose_colors.length > 0;

  // Check for growth chart data
  const hasGrowthChart = breed.growth_chart && Array.isArray(breed.growth_chart) && breed.growth_chart.length > 0;

  return (
    <div className={cn("py-8", className)}>
      {/* Main Layout: Silhouette Left, Data Right */}
      {/* Using items-start to guarantee top alignment of both columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
        
        {/* LEFT COLUMN: Dog Silhouette + Growth Chart/Comparison */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Dog Silhouette with measurements, size indicator and lifespan chart */}
          <DogSilhouette 
            size={breed.size_category}
            lifespanMin={breed.lifespan_min_years}
            lifespanMax={breed.lifespan_max_years}
            heightMin={breed.height_min_inches}
            heightMax={breed.height_max_inches}
            weightMin={breed.weight_min_lbs}
            weightMax={breed.weight_max_lbs}
          />

          {/* GROWTH CHART: If growth data exists, show animated line charts */}
          {hasGrowthChart && (
            <BlueprintSection delay={0.3}>
              <BlueprintGrowthChart
                data={breed.growth_chart as Array<{ age: string; male?: { height?: string; weight?: string }; female?: { height?: string; weight?: string } }>}
                delay={0.35}
              />
            </BlueprintSection>
          )}

          {/* MALE/FEMALE COMPARISON: If no growth chart but has measurements, show bar comparison */}
          {!hasGrowthChart && hasDetailedMeasurements && (
            <BlueprintSection delay={0.3}>
              <BlueprintMaleFemaleComparison
                maleHeight={{ min: breed.height_male_min_inches, max: breed.height_male_max_inches }}
                femaleHeight={{ min: breed.height_female_min_inches, max: breed.height_female_max_inches }}
                maleWeight={{ min: breed.weight_male_min_lbs, max: breed.weight_male_max_lbs }}
                femaleWeight={{ min: breed.weight_female_min_lbs, max: breed.weight_female_max_lbs }}
                delay={0.35}
              />
            </BlueprintSection>
          )}
        </div>

        {/* RIGHT COLUMN: Appearance, Coat & Colors */}
        {/* Using flex-col to control spacing, items align at top */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          
          {/* APPEARANCE TEXT - label at top, no extra padding to align with Size/Height */}
          {breed.text_appearance && (
            <BlueprintSection delay={0.2} className="w-full -mt-1">
              <BlueprintLabel>Appearance</BlueprintLabel>
              <p className="text-white/80 text-sm leading-relaxed whitespace-pre-line mt-3">
                {breed.text_appearance}
              </p>
            </BlueprintSection>
          )}

          {/* COAT PROPERTIES - Bar gauge style matching size container */}
          {hasCoatData && (
            <CoatPropertiesRow 
              length={breed.coat_length as "hairless" | "short" | "medium" | "long" | null}
              types={breed.coat_type as ("single" | "double" | "hairless" | "waterproof")[] | null}
              textures={breed.coat_texture as ("straight" | "smooth" | "wiry" | "wavy" | "curly" | "silky" | "corded" | "feathered" | "dense")[] | null}
              delay={0.4}
            />
          )}

          {/* COLORS - Enhanced color pills with multi-color and pattern support */}
          {(hasColorData || hasEyeColors || hasNoseColors) && (
            <BlueprintSection delay={0.7}>
              <div className="space-y-5">
                {/* Coat Colors */}
                {hasColorData && (
                  <ColorBadgeList 
                    label="Coat Colors" 
                    colors={breed.coat_colors} 
                    category="coat"
                    size="md"
                    delay={0.75}
                  />
                )}

                {/* Eye Colors & Nose Colors - same row */}
                {(hasEyeColors || hasNoseColors) && (
                  <div className="flex items-start gap-8 flex-wrap">
                    {hasEyeColors && (
                      <ColorBadgeList 
                        label="Eye Colors" 
                        colors={breed.eye_colors} 
                        category="eye"
                        size="md"
                        delay={0.8}
                      />
                    )}

                    {hasNoseColors && (
                      <ColorBadgeList 
                        label="Nose Colors" 
                        colors={breed.nose_colors}
                        category="nose"
                        size="md"
                        delay={0.85}
                      />
                    )}
                  </div>
                )}
              </div>
            </BlueprintSection>
          )}
        </div>
      </div>
    </div>
  );
}

// Blueprint section animation wrapper
function BlueprintSection({ 
  children, 
  delay = 0,
  className 
}: { 
  children: React.ReactNode; 
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
