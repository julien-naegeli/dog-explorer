"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { SizeCategory } from "@/data/schema";

interface DogSilhouetteProps {
  size: SizeCategory;
  lifespanMin?: number | null;
  lifespanMax?: number | null;
  heightMin?: number | null;
  heightMax?: number | null;
  weightMin?: number | null;
  weightMax?: number | null;
  className?: string;
}

// Map size categories to their corresponding silhouette images
const SILHOUETTE_IMAGES: Record<string, string> = {
  toy: "/images/toy_size.png",
  small: "/images/small_size.png",
  medium: "/images/medium_size.png",
  large: "/images/large_size.png",
  giant: "/images/giant_size.png",
};

// Height scaling based on size category (in pixels)
const SIZE_HEIGHTS: Record<string, number> = {
  toy: 80,
  small: 95,
  medium: 110,
  large: 125,
  giant: 140,
};

const SIZE_LABELS: Record<string, string> = {
  toy: "Toy",
  small: "Small",
  medium: "Medium",
  large: "Large",
  giant: "Giant",
};

const SIZES = ["toy", "small", "medium", "large", "giant"];

// Standardized 5 ranges for all gauges
// Each array defines the upper bound of each bar's range
const HEIGHT_RANGES = [
  { max: 10 },   // 0-10"
  { max: 16 },   // 10-16"
  { max: 22 },   // 16-22"
  { max: 28 },   // 22-28"
  { max: 40 },   // 28-40"
];
const WEIGHT_RANGES = [
  { max: 25 },   // 0-25 lbs
  { max: 50 },   // 25-50 lbs
  { max: 80 },   // 50-80 lbs
  { max: 120 },  // 80-120 lbs
  { max: 200 },  // 120-200+ lbs
];
const LIFESPAN_RANGES = [
  { max: 8 },    // 0-8 years
  { max: 11 },   // 8-11 years
  { max: 14 },   // 11-14 years
  { max: 17 },   // 14-17 years
  { max: 22 },   // 17-22+ years
];

/**
 * Displays a dog silhouette with:
 * - "Size" label in top-left corner
 * - Size indicator at bottom center
 * - Height, Weight, Lifespan as column on the right
 */
export default function DogSilhouette({
  size,
  lifespanMin,
  lifespanMax,
  heightMin,
  heightMax,
  weightMin,
  weightMax,
  className,
}: DogSilhouetteProps) {
  const sizeKey = size || "medium";
  const imageSrc = SILHOUETTE_IMAGES[sizeKey] || SILHOUETTE_IMAGES.medium;
  const imgHeight = SIZE_HEIGHTS[sizeKey] || SIZE_HEIGHTS.medium;
  const activeIndex = SIZES.indexOf(sizeKey);

  const hasHeight = heightMin || heightMax;
  const hasWeight = weightMin || weightMax;
  const hasLifespan = lifespanMin || lifespanMax;
  const hasStats = hasHeight || hasWeight || hasLifespan;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 120,
        damping: 20,
        delay: 0.1,
      }}
      className={cn("relative w-full", className)}
    >
      {/* Horizontal layout: Container (left, wider) + Stats column (right, narrow) */}
      {/* Using items-start to align the tops of all columns */}
      <div className="flex gap-8 items-start">
        {/* Left section: Size label + bordered container */}
        <div className="flex-1 flex flex-col">
          {/* Size label - at the very top, will align with Height and Appearance */}
          <span className="text-[10px] uppercase tracking-wider text-white/50 mb-2">
            Size
          </span>
          
          {/* Bordered silhouette container */}
          <div className="relative p-4">
            {/* Corner borders */}
            <CornerBorder position="top-left" />
            <CornerBorder position="top-right" />
            <CornerBorder position="bottom-left" />
            <CornerBorder position="bottom-right" />

            {/* Center: Silhouette */}
            <div className="flex items-center justify-center py-4">
              <Image
                src={imageSrc}
                alt={`${sizeKey} size dog silhouette`}
                width={Math.round(imgHeight * 1.4)}
                height={imgHeight}
                className="object-contain opacity-90"
                priority
              />
            </div>

            {/* Size indicator - bottom center */}
            <div className="flex justify-center">
              <SizeIndicator activeIndex={activeIndex} sizeKey={sizeKey} />
            </div>
          </div>
        </div>

        {/* Stats column on the right - labels align with Size label */}
        {hasStats && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="flex flex-col justify-start gap-6 min-w-[70px]"
          >
            {hasHeight && (
              <AscendingGauge 
                label="Height"
                ranges={HEIGHT_RANGES}
                min={heightMin}
                max={heightMax}
                unit=" in"
                delay={0.35}
              />
            )}
            
            {hasWeight && (
              <AscendingGauge 
                label="Weight"
                ranges={WEIGHT_RANGES}
                min={weightMin}
                max={weightMax}
                unit=" lbs"
                delay={0.4}
              />
            )}
            
            {hasLifespan && (
              <AscendingGauge 
                label="Lifespan"
                ranges={LIFESPAN_RANGES}
                min={lifespanMin}
                max={lifespanMax}
                unit=" yrs"
                delay={0.45}
              />
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

/**
 * Standardized ascending bar gauge - used for height, weight, and lifespan
 * Uses ranges to determine which bars are active based on overlap with breed's range
 */
function AscendingGauge({ 
  label,
  ranges,
  min, 
  max,
  unit,
  delay 
}: { 
  label: string;
  ranges: { max: number }[];
  min?: number | null; 
  max?: number | null;
  unit: string;
  delay: number;
}) {
  const breedMin = min || 0;
  const breedMax = max || ranges[ranges.length - 1].max;

  // Determine which bars overlap with the breed's range
  const getBarStatus = (index: number) => {
    const barMin = index === 0 ? 0 : ranges[index - 1].max;
    const barMax = ranges[index].max;
    
    // Check if breed range overlaps with this bar's range
    const overlaps = breedMin <= barMax && breedMax >= barMin;
    const isPast = barMax < breedMin;
    
    return { overlaps, isPast };
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="flex flex-col gap-1"
    >
      <span className="text-[10px] uppercase tracking-wider text-white/50">
        {label}
      </span>
      
      {/* 5 ascending bars */}
      <div className="flex items-end gap-1">
        {ranges.map((_, index) => {
          const { overlaps, isPast } = getBarStatus(index);
          
          return (
            <motion.div
              key={index}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 25,
                delay: delay + 0.05 + index * 0.03,
              }}
              className={cn(
                "w-2 origin-bottom rounded-t-sm transition-all duration-200",
                // Heights: 6px, 10px, 14px, 18px, 22px
                ["h-1.5", "h-2.5", "h-3.5", "h-[18px]", "h-[22px]"][index],
                overlaps 
                  ? "bg-white shadow-[0_0_6px_rgba(255,255,255,0.5)]" 
                  : isPast 
                    ? "bg-white/25"
                    : "bg-white/10"
              )}
            />
          );
        })}
      </div>
      
      <span className="text-xs font-medium text-white tabular-nums">
        {breedMin}–{breedMax}{unit}
      </span>
    </motion.div>
  );
}

/**
 * Size category indicator with ascending bars (bottom center)
 */
function SizeIndicator({ activeIndex, sizeKey }: { activeIndex: number; sizeKey: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-end gap-1">
        {SIZES.map((s, index) => {
          const isActive = index === activeIndex;
          const isPast = index < activeIndex;
          
          return (
            <motion.div
              key={s}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 25,
                delay: 0.25 + index * 0.04,
              }}
              className={cn(
                "w-2 origin-bottom transition-all duration-200 rounded-t-sm",
                ["h-1.5", "h-2.5", "h-3.5", "h-[18px]", "h-[22px]"][index],
                isActive 
                  ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]" 
                  : isPast 
                    ? "bg-white/25"
                    : "bg-white/10"
              )}
            />
          );
        })}
      </div>
      <span className="text-xs font-medium text-white capitalize">
        {SIZE_LABELS[sizeKey]}
      </span>
    </div>
  );
}

/**
 * Sharp 90-degree corner border
 */
function CornerBorder({ position }: { position: "top-left" | "top-right" | "bottom-left" | "bottom-right" }) {
  const positionClasses = {
    "top-left": "top-0 left-0",
    "top-right": "top-0 right-0",
    "bottom-left": "bottom-0 left-0",
    "bottom-right": "bottom-0 right-0",
  };

  const borderClasses = {
    "top-left": "border-l-2 border-t-2",
    "top-right": "border-r-2 border-t-2",
    "bottom-left": "border-l-2 border-b-2",
    "bottom-right": "border-r-2 border-b-2",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2, duration: 0.3 }}
      className={cn(
        "absolute w-5 h-5 border-white/40",
        positionClasses[position],
        borderClasses[position]
      )}
    />
  );
}
