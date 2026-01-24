"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

// ============================================================================
// BLUEPRINT DIVIDER
// ============================================================================

interface BlueprintDividerProps {
  className?: string;
  delay?: number;
}

export function BlueprintDivider({ className, delay = 0 }: BlueprintDividerProps) {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className={cn("blueprint-divider origin-left my-6", className)}
    />
  );
}

// ============================================================================
// BLUEPRINT LABEL
// ============================================================================

interface BlueprintLabelProps {
  children: ReactNode;
  className?: string;
}

export function BlueprintLabel({ children, className }: BlueprintLabelProps) {
  return (
    <span className={cn("blueprint-label", className)}>
      {children}
    </span>
  );
}

// ============================================================================
// BLUEPRINT DATA ROW
// ============================================================================

interface BlueprintDataRowProps {
  label: string;
  value: ReactNode;
  unit?: string;
  iconSrc?: string;
  icon?: ReactNode;
  className?: string;
  delay?: number;
}

export function BlueprintDataRow({
  label,
  value,
  unit,
  iconSrc,
  icon,
  className,
  delay = 0,
}: BlueprintDataRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={cn("flex items-center gap-3", className)}
    >
      {/* Optional icon */}
      {iconSrc && (
        <div className="relative w-8 h-8 shrink-0">
          <Image src={iconSrc} alt="" fill className="object-contain" />
        </div>
      )}
      {icon && !iconSrc && (
        <div className="w-8 h-8 shrink-0 flex items-center justify-center text-white/60">
          {icon}
        </div>
      )}

      {/* Label */}
      <span className="blueprint-label min-w-[80px]">{label}</span>

      {/* Value */}
      <span className="blueprint-value text-xl">
        {value}
        {unit && <span className="blueprint-unit">{unit}</span>}
      </span>
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT STAT BLOCK
// ============================================================================

interface BlueprintStatBlockProps {
  label: string;
  value: ReactNode;
  unit?: string;
  iconSrc?: string;
  className?: string;
  delay?: number;
}

export function BlueprintStatBlock({
  label,
  value,
  unit,
  iconSrc,
  className,
  delay = 0,
}: BlueprintStatBlockProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("flex flex-col gap-1", className)}
    >
      {/* Icon */}
      {iconSrc && (
        <div className="relative w-10 h-10 mb-1">
          <Image src={iconSrc} alt="" fill className="object-contain drop-shadow-lg" />
        </div>
      )}

      {/* Value */}
      <div className="flex items-baseline">
        <span className="blueprint-value text-2xl">{value}</span>
        {unit && <span className="blueprint-unit text-sm">{unit}</span>}
      </div>

      {/* Label */}
      <span className="blueprint-label">{label}</span>
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT SPEC TABLE (for male/female breakdowns)
// ============================================================================

interface SpecRow {
  label: string;
  male?: string;
  female?: string;
}

interface BlueprintSpecTableProps {
  rows: SpecRow[];
  className?: string;
  delay?: number;
}

export function BlueprintSpecTable({ rows, className, delay = 0 }: BlueprintSpecTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("", className)}
    >
      {/* Header */}
      <div className="grid grid-cols-3 gap-4 mb-2 pb-2 border-b border-white/10">
        <div className="blueprint-label" />
        <div className="blueprint-label text-center text-blue-300">♂ Male</div>
        <div className="blueprint-label text-center text-pink-300">♀ Female</div>
      </div>

      {/* Rows */}
      {rows.map((row, index) => (
        <motion.div
          key={row.label}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: delay + 0.1 + index * 0.05 }}
          className="grid grid-cols-3 gap-4 py-2 border-b border-white/5 last:border-0"
        >
          <div className="blueprint-label self-center">{row.label}</div>
          <div className="text-center">
            <span className="blueprint-value text-lg">{row.male || "—"}</span>
          </div>
          <div className="text-center">
            <span className="blueprint-value text-lg">{row.female || "—"}</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT TAG ROW (for colors, traits, etc.)
// ============================================================================

interface BlueprintTagRowProps {
  label: string;
  tags: string[];
  className?: string;
  delay?: number;
  variant?: "default" | "color";
}

export function BlueprintTagRow({
  label,
  tags,
  className,
  delay = 0,
  variant = "default",
}: BlueprintTagRowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={cn("space-y-2", className)}
    >
      <span className="blueprint-label">{label}</span>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <motion.span
            key={tag}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.05 + index * 0.03 }}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium",
              "bg-white/10 text-white/90 border border-white/15",
              "hover:bg-white/15 transition-colors"
            )}
          >
            {variant === "color" && (
              <span 
                className="inline-block w-2 h-2 rounded-full mr-2"
                style={{ backgroundColor: getColorForName(tag) }}
              />
            )}
            {tag}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}

// Helper to get approximate color for coat/eye color names
function getColorForName(name: string): string {
  const colorMap: Record<string, string> = {
    black: "#1a1a1a",
    white: "#f5f5f5",
    brown: "#8B4513",
    fawn: "#E5AA70",
    brindle: "#8B7355",
    red: "#CD5C5C",
    cream: "#FFFDD0",
    blue: "#6B8E9F",
    gray: "#808080",
    grey: "#808080",
    golden: "#DAA520",
    tan: "#D2B48C",
    sable: "#8B7355",
    amber: "#FFBF00",
    hazel: "#8E7618",
    liver: "#674C47",
    chocolate: "#7B3F00",
    yellow: "#FFD700",
    orange: "#FFA500",
    merle: "#7B8B9A",
  };

  const lowerName = name.toLowerCase();
  for (const [key, value] of Object.entries(colorMap)) {
    if (lowerName.includes(key)) return value;
  }
  return "#888888";
}

// ============================================================================
// BLUEPRINT SIZE INDICATOR
// ============================================================================

interface BlueprintSizeIndicatorProps {
  size: string | null;
  className?: string;
}

export function BlueprintSizeIndicator({ size, className }: BlueprintSizeIndicatorProps) {
  const sizes = ["toy", "small", "medium", "large", "giant"];
  const activeIndex = sizes.indexOf(size || "medium");

  const sizeLabels: Record<string, string> = {
    toy: "Toy",
    small: "Small",
    medium: "Medium",
    large: "Large",
    giant: "Giant",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={cn("flex flex-col gap-3", className)}
    >
      {/* Label */}
      <span className="blueprint-label">Size Category</span>

      {/* Segmented indicator */}
      <div className="flex items-center gap-2">
        {sizes.map((s, index) => {
          const isActive = index <= activeIndex;
          const isCurrent = index === activeIndex;
          
          return (
            <motion.div
              key={s}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 25,
                delay: 0.15 + index * 0.05,
              }}
              className={cn(
                "h-3 rounded-full origin-left transition-all duration-200",
                // Width increases with size
                ["w-4", "w-6", "w-8", "w-10", "w-12"][index],
                isActive ? "bg-white" : "bg-white/20",
              )}
              style={{
                boxShadow: isCurrent ? "0 0 16px rgba(255,255,255,0.5)" : undefined,
              }}
            />
          );
        })}
      </div>

      {/* Size label */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="blueprint-value text-2xl capitalize"
      >
        {sizeLabels[size || "medium"] || "Medium"}
      </motion.span>
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT STATS GRID
// ============================================================================

interface BlueprintStatsGridProps {
  children: ReactNode;
  className?: string;
}

export function BlueprintStatsGrid({ children, className }: BlueprintStatsGridProps) {
  return (
    <div className={cn("grid grid-cols-2 lg:grid-cols-4 gap-6", className)}>
      {children}
    </div>
  );
}

// ============================================================================
// BLUEPRINT INFO PILL
// ============================================================================

interface BlueprintInfoPillProps {
  label: string;
  value: string;
  className?: string;
  delay?: number;
}

export function BlueprintInfoPill({ label, value, className, delay = 0 }: BlueprintInfoPillProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={cn(
        "inline-flex items-center gap-2 px-4 py-2 rounded-full",
        "bg-white/5 border border-white/10",
        className
      )}
    >
      <span className="blueprint-label">{label}:</span>
      <span className="text-white/90 font-medium">{value}</span>
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT COMPACT TABLE (for transposed male/female breakdown)
// ============================================================================

interface CompactTableRow {
  label: string;
  icon?: string;
  height?: string;
  weight?: string;
}

interface BlueprintCompactTableProps {
  rows: CompactTableRow[];
  className?: string;
  delay?: number;
}

export function BlueprintCompactTable({ rows, className, delay = 0 }: BlueprintCompactTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("", className)}
    >
      {/* Header row */}
      <div className="grid grid-cols-3 gap-4 mb-3">
        <div /> {/* Empty cell for row labels */}
        <div className="blueprint-label text-center">Height</div>
        <div className="blueprint-label text-center">Weight</div>
      </div>

      {/* Data rows */}
      {rows.map((row, index) => (
        <motion.div
          key={row.label}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: delay + 0.1 + index * 0.08 }}
          className="grid grid-cols-3 gap-4 py-2"
        >
          <div className={cn(
            "flex items-center gap-2",
            row.label === "Male" ? "text-blue-300" : "text-pink-300"
          )}>
            <span className="text-sm font-medium">
              {row.label === "Male" ? "♂" : "♀"} {row.label}
            </span>
          </div>
          <div className="text-center">
            <span className="blueprint-value text-base">{row.height || "—"}</span>
          </div>
          <div className="text-center">
            <span className="blueprint-value text-base">{row.weight || "—"}</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT BREEDING LIST
// ============================================================================

interface BlueprintBreedingListProps {
  litterSizeMin?: number | null;
  litterSizeMax?: number | null;
  pregnancyDays?: number | null;
  weightGainTendency?: number | null; // 1-5 rating
  className?: string;
  delay?: number;
}

export function BlueprintBreedingList({
  litterSizeMin,
  litterSizeMax,
  pregnancyDays,
  weightGainTendency,
  className,
  delay = 0,
}: BlueprintBreedingListProps) {
  const hasLitterSize = litterSizeMin || litterSizeMax;
  const hasPregnancy = pregnancyDays;
  const hasWeightGain = weightGainTendency;

  if (!hasLitterSize && !hasPregnancy && !hasWeightGain) return null;

  const formatLitterSize = () => {
    if (litterSizeMin && litterSizeMax) {
      return litterSizeMin === litterSizeMax 
        ? `${litterSizeMin}` 
        : `${litterSizeMin}–${litterSizeMax}`;
    }
    return litterSizeMin || litterSizeMax || "—";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("space-y-4", className)}
    >
      <span className="blueprint-label">Breeding & Growth</span>
      
      <div className="space-y-3">
        {/* Litter Size */}
        {hasLitterSize && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay + 0.1 }}
            className="flex items-center justify-between"
          >
            <span className="text-white/60 text-sm">Litter Size</span>
            <span className="blueprint-value text-base">
              {formatLitterSize()} <span className="text-white/50 text-sm">pups</span>
            </span>
          </motion.div>
        )}

        {/* Pregnancy Duration */}
        {hasPregnancy && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay + 0.15 }}
            className="flex items-center justify-between"
          >
            <span className="text-white/60 text-sm">Pregnancy</span>
            <span className="blueprint-value text-base">
              {pregnancyDays} <span className="text-white/50 text-sm">days</span>
            </span>
          </motion.div>
        )}

        {/* Weight Gain Tendency - 5 bar indicator */}
        {hasWeightGain && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay + 0.2 }}
            className="flex items-center justify-between"
          >
            <span className="text-white/60 text-sm">Weight Gain</span>
            <div className="flex items-center gap-2">
              <div className="flex items-end gap-0.5">
                {[1, 2, 3, 4, 5].map((level) => {
                  const isActive = level <= (weightGainTendency || 0);
                  return (
                    <motion.div
                      key={level}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 25,
                        delay: delay + 0.25 + level * 0.03,
                      }}
                      className={cn(
                        "w-1.5 origin-bottom rounded-t-sm transition-all duration-200",
                        isActive 
                          ? "bg-white shadow-[0_0_6px_rgba(255,255,255,0.4)]" 
                          : "bg-white/10"
                      )}
                      style={{
                        height: `${8 + level * 3}px`,
                      }}
                    />
                  );
                })}
              </div>
              <span className="text-white/50 text-xs">{weightGainTendency}/5</span>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT BITE STRENGTH
// ============================================================================

interface BlueprintBiteStrengthProps {
  psi: number;
  riskText?: string | null;
  className?: string;
  delay?: number;
}

export function BlueprintBiteStrength({
  psi,
  riskText,
  className,
  delay = 0,
}: BlueprintBiteStrengthProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("space-y-3", className)}
    >
      <span className="blueprint-label">Bite Strength</span>
      
      {/* PSI Value - large and prominent */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: delay + 0.1, type: "spring", stiffness: 200 }}
        className="flex items-baseline gap-2"
      >
        <span className="text-3xl font-bold text-white tabular-nums">{psi}</span>
        <span className="text-white/50 text-sm uppercase tracking-wider">PSI</span>
      </motion.div>

      {/* Risk Assessment Text */}
      {riskText && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.2 }}
          className="text-white/60 text-sm leading-relaxed"
        >
          {riskText}
        </motion.p>
      )}
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT GROWTH CHART (animated line charts for height/weight over time)
// ============================================================================

interface GrowthDataPoint {
  age: string;
  male?: { height?: string; weight?: string };
  female?: { height?: string; weight?: string };
}

interface BlueprintGrowthChartProps {
  data: GrowthDataPoint[];
  className?: string;
  delay?: number;
}

// Parse value like "21.0 inches" or "30.0 lbs" to number
function parseValue(str?: string): number | null {
  if (!str) return null;
  const match = str.match(/[\d.]+/);
  return match ? parseFloat(match[0]) : null;
}

// Parse age like "6 Months" to number
function parseAge(str: string): number {
  const match = str.match(/(\d+)/);
  return match ? parseInt(match[1]) : 0;
}

// Single chart component for reuse
function GrowthLineChart({
  title,
  chartData,
  malePath,
  femalePath,
  maleValues,
  femaleValues,
  yMin,
  yMax,
  unit,
  delay,
  xScale,
  yScale,
}: {
  title: string;
  chartData: Array<{ age: number; ageLabel: string }>;
  malePath: string;
  femalePath: string;
  maleValues: (number | null)[];
  femaleValues: (number | null)[];
  yMin: number;
  yMax: number;
  unit: string;
  delay: number;
  xScale: (index: number) => number;
  yScale: (val: number) => number;
}) {
  const [hoveredPoint, setHoveredPoint] = useState<{
    index: number;
    gender: 'male' | 'female';
    x: number;
    y: number;
    value: number;
    age: number;
  } | null>(null);

  const chartHeight = 160;
  const viewBoxHeight = 160;
  const padding = { top: 15, right: 10, bottom: 35, left: 45 };
  const innerHeight = viewBoxHeight - padding.top - padding.bottom;

  return (
    <div className="flex-1 min-w-0">
      <span className="blueprint-label">{title}</span>
      <div className="relative mt-3">
        <svg width="100%" height={chartHeight} viewBox="0 0 220 160" preserveAspectRatio="xMinYMid meet" className="overflow-visible">
          {/* Y-axis */}
          <line
            x1={padding.left}
            y1={padding.top}
            x2={padding.left}
            y2={viewBoxHeight - padding.bottom}
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={1}
          />
          
          {/* X-axis */}
          <line
            x1={padding.left}
            y1={viewBoxHeight - padding.bottom}
            x2={220 - padding.right}
            y2={viewBoxHeight - padding.bottom}
            stroke="rgba(255,255,255,0.2)"
            strokeWidth={1}
          />

          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
            <line
              key={i}
              x1={padding.left}
              y1={padding.top + t * innerHeight}
              x2={220 - padding.right}
              y2={padding.top + t * innerHeight}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3,3"
            />
          ))}
          
          {/* Male line (blue) */}
          <motion.path
            d={malePath}
            fill="none"
            stroke="#60a5fa"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: delay + 0.2, duration: 0.8, ease: "easeOut" }}
          />
          
          {/* Female line (pink) */}
          <motion.path
            d={femalePath}
            fill="none"
            stroke="#f472b6"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: delay + 0.3, duration: 0.8, ease: "easeOut" }}
          />

          {/* Data points - Male (subtle, no stroke) */}
          {maleValues.map((val, i) => val !== null && (
            <motion.circle
              key={`male-${i}`}
              cx={xScale(i)}
              cy={yScale(val)}
              r={hoveredPoint?.index === i && hoveredPoint?.gender === 'male' ? 4 : 2.5}
              fill="#60a5fa"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: hoveredPoint?.index === i && hoveredPoint?.gender === 'male' ? 1 : 0.7 }}
              transition={{ delay: delay + 0.4 + i * 0.05 }}
              onMouseEnter={() => setHoveredPoint({ index: i, gender: 'male', x: xScale(i), y: yScale(val), value: val, age: chartData[i].age })}
              onMouseLeave={() => setHoveredPoint(null)}
              className="cursor-pointer"
            />
          ))}

          {/* Data points - Female (subtle, no stroke) */}
          {femaleValues.map((val, i) => val !== null && (
            <motion.circle
              key={`female-${i}`}
              cx={xScale(i)}
              cy={yScale(val)}
              r={hoveredPoint?.index === i && hoveredPoint?.gender === 'female' ? 4 : 2.5}
              fill="#f472b6"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: hoveredPoint?.index === i && hoveredPoint?.gender === 'female' ? 1 : 0.7 }}
              transition={{ delay: delay + 0.5 + i * 0.05 }}
              onMouseEnter={() => setHoveredPoint({ index: i, gender: 'female', x: xScale(i), y: yScale(val), value: val, age: chartData[i].age })}
              onMouseLeave={() => setHoveredPoint(null)}
              className="cursor-pointer"
            />
          ))}
          
          {/* X-axis labels */}
          {chartData.map((d, i) => (
            <text
              key={i}
              x={xScale(i)}
              y={viewBoxHeight - 10}
              textAnchor="middle"
              className="fill-white/60 text-[11px]"
            >
              {d.age} mo
            </text>
          ))}
          
          {/* Y-axis labels */}
          <text x={padding.left - 6} y={padding.top + 5} textAnchor="end" className="fill-white/60 text-[11px]">
            {Math.round(yMax)} {unit}
          </text>
          <text x={padding.left - 6} y={viewBoxHeight - padding.bottom - 2} textAnchor="end" className="fill-white/60 text-[11px]">
            {Math.round(yMin)} {unit}
          </text>
        </svg>

        {/* Hover tooltip - compact 2-line design */}
        {hoveredPoint && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute z-10 px-2.5 py-1.5 rounded-md pointer-events-none whitespace-nowrap",
              "bg-black/90 backdrop-blur-sm border shadow-lg",
              hoveredPoint.gender === 'male' ? "border-blue-500/40" : "border-pink-500/40"
            )}
            style={{
              left: `${(hoveredPoint.x / 220) * 100}%`,
              top: `${(hoveredPoint.y / 160) * 100 - 8}%`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <p className={cn(
              "text-xs font-medium tabular-nums",
              hoveredPoint.gender === 'male' ? "text-blue-300" : "text-pink-300"
            )}>
              {hoveredPoint.value} {unit}
            </p>
            <p className="text-white/50 text-[10px]">{hoveredPoint.age} months</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export function BlueprintGrowthChart({
  data,
  className,
  delay = 0,
}: BlueprintGrowthChartProps) {
  // Parse and organize data
  const chartData = data
    .map(point => ({
      age: parseAge(point.age),
      ageLabel: point.age,
      maleHeight: parseValue(point.male?.height),
      maleWeight: parseValue(point.male?.weight),
      femaleHeight: parseValue(point.female?.height),
      femaleWeight: parseValue(point.female?.weight),
    }))
    .sort((a, b) => a.age - b.age);

  if (chartData.length === 0) return null;

  // Calculate ranges for scaling
  const heights = chartData.flatMap(d => [d.maleHeight, d.femaleHeight].filter(Boolean) as number[]);
  const weights = chartData.flatMap(d => [d.maleWeight, d.femaleWeight].filter(Boolean) as number[]);
  
  const heightMin = Math.min(...heights) * 0.85;
  const heightMax = Math.max(...heights) * 1.1;
  const weightMin = Math.min(...weights) * 0.85;
  const weightMax = Math.max(...weights) * 1.1;

  const viewBoxWidth = 220;
  const viewBoxHeight = 160;
  const padding = { top: 15, right: 10, bottom: 35, left: 45 };
  const innerWidth = viewBoxWidth - padding.left - padding.right;
  const innerHeight = viewBoxHeight - padding.top - padding.bottom;

  // Scale functions
  const xScale = (index: number) => padding.left + (index / Math.max(chartData.length - 1, 1)) * innerWidth;
  const yScaleHeight = (val: number) => padding.top + innerHeight - ((val - heightMin) / (heightMax - heightMin)) * innerHeight;
  const yScaleWeight = (val: number) => padding.top + innerHeight - ((val - weightMin) / (weightMax - weightMin)) * innerHeight;

  // Generate path data
  const createPath = (points: (number | null)[], yScale: (v: number) => number) => {
    const validPoints = points.map((p, i) => p !== null ? { x: xScale(i), y: yScale(p) } : null).filter(Boolean) as { x: number; y: number }[];
    if (validPoints.length < 2) return "";
    return validPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  };

  const maleHeightPath = createPath(chartData.map(d => d.maleHeight), yScaleHeight);
  const femaleHeightPath = createPath(chartData.map(d => d.femaleHeight), yScaleHeight);
  const maleWeightPath = createPath(chartData.map(d => d.maleWeight), yScaleWeight);
  const femaleWeightPath = createPath(chartData.map(d => d.femaleWeight), yScaleWeight);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("space-y-6", className)}
    >
      <div className="flex gap-4">
        {/* Height Chart */}
        <GrowthLineChart
          title="Height Over Time"
          chartData={chartData}
          malePath={maleHeightPath}
          femalePath={femaleHeightPath}
          maleValues={chartData.map(d => d.maleHeight)}
          femaleValues={chartData.map(d => d.femaleHeight)}
          yMin={heightMin}
          yMax={heightMax}
          unit="in"
          delay={delay}
          xScale={xScale}
          yScale={yScaleHeight}
        />

        {/* Weight Chart */}
        <GrowthLineChart
          title="Weight Over Time"
          chartData={chartData}
          malePath={maleWeightPath}
          femalePath={femaleWeightPath}
          maleValues={chartData.map(d => d.maleWeight)}
          femaleValues={chartData.map(d => d.femaleWeight)}
          yMin={weightMin}
          yMax={weightMax}
          unit="lbs"
          delay={delay}
          xScale={xScale}
          yScale={yScaleWeight}
        />
      </div>

      {/* Legend */}
      <div className="flex gap-5 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-blue-400 rounded-full" />
          <span className="text-blue-300/80">Male</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-pink-400 rounded-full" />
          <span className="text-pink-300/80">Female</span>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// BLUEPRINT MALE/FEMALE COMPARISON (animated bar visualization)
// ============================================================================

interface BlueprintMaleFemaleComparisonProps {
  maleHeight?: { min?: number | null; max?: number | null };
  femaleHeight?: { min?: number | null; max?: number | null };
  maleWeight?: { min?: number | null; max?: number | null };
  femaleWeight?: { min?: number | null; max?: number | null };
  className?: string;
  delay?: number;
}

export function BlueprintMaleFemaleComparison({
  maleHeight,
  femaleHeight,
  maleWeight,
  femaleWeight,
  className,
  delay = 0,
}: BlueprintMaleFemaleComparisonProps) {
  // Calculate averages for comparison
  const maleHeightAvg = maleHeight?.min && maleHeight?.max ? (maleHeight.min + maleHeight.max) / 2 : maleHeight?.min || maleHeight?.max || 0;
  const femaleHeightAvg = femaleHeight?.min && femaleHeight?.max ? (femaleHeight.min + femaleHeight.max) / 2 : femaleHeight?.min || femaleHeight?.max || 0;
  const maleWeightAvg = maleWeight?.min && maleWeight?.max ? (maleWeight.min + maleWeight.max) / 2 : maleWeight?.min || maleWeight?.max || 0;
  const femaleWeightAvg = femaleWeight?.min && femaleWeight?.max ? (femaleWeight.min + femaleWeight.max) / 2 : femaleWeight?.min || femaleWeight?.max || 0;

  const hasHeight = maleHeightAvg > 0 || femaleHeightAvg > 0;
  const hasWeight = maleWeightAvg > 0 || femaleWeightAvg > 0;

  if (!hasHeight && !hasWeight) return null;

  const maxHeight = Math.max(maleHeightAvg, femaleHeightAvg);
  const maxWeight = Math.max(maleWeightAvg, femaleWeightAvg);

  const formatHeight = (min?: number | null, max?: number | null) => {
    if (!min && !max) return "—";
    if (min === max || !max) return `${min} in`;
    if (!min) return `${max} in`;
    return `${min}–${max} in`;
  };

  const formatWeight = (min?: number | null, max?: number | null) => {
    if (!min && !max) return "—";
    if (min === max || !max) return `${min} lbs`;
    if (!min) return `${max} lbs`;
    return `${min}–${max} lbs`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("space-y-5", className)}
    >
      {/* Height comparison */}
      {hasHeight && (
        <div>
          <span className="blueprint-label">Height by Gender</span>
          <div className="space-y-2.5 mt-4">
            {/* Male */}
            <div className="flex items-center gap-3">
              <Image src="/icons/male.png" alt="Male" width={22} height={22} className="opacity-70" />
              <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-sky-300 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(maleHeightAvg / maxHeight) * 100}%` }}
                  transition={{ delay: delay + 0.2, duration: 0.6, ease: "easeOut" }}
                />
              </div>
              <span className="text-white/70 text-xs w-20 text-right tabular-nums">
                {formatHeight(maleHeight?.min, maleHeight?.max)}
              </span>
            </div>
            {/* Female */}
            <div className="flex items-center gap-3">
              <Image src="/icons/female.png" alt="Female" width={22} height={22} className="opacity-70" />
              <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-pink-300 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(femaleHeightAvg / maxHeight) * 100}%` }}
                  transition={{ delay: delay + 0.3, duration: 0.6, ease: "easeOut" }}
                />
              </div>
              <span className="text-white/70 text-xs w-20 text-right tabular-nums">
                {formatHeight(femaleHeight?.min, femaleHeight?.max)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Weight comparison */}
      {hasWeight && (
        <div>
          <span className="blueprint-label">Weight by Gender</span>
          <div className="space-y-2.5 mt-4">
            {/* Male */}
            <div className="flex items-center gap-3">
              <Image src="/icons/male.png" alt="Male" width={22} height={22} className="opacity-70" />
              <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-sky-300 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(maleWeightAvg / maxWeight) * 100}%` }}
                  transition={{ delay: delay + 0.4, duration: 0.6, ease: "easeOut" }}
                />
              </div>
              <span className="text-white/70 text-xs w-20 text-right tabular-nums">
                {formatWeight(maleWeight?.min, maleWeight?.max)}
              </span>
            </div>
            {/* Female */}
            <div className="flex items-center gap-3">
              <Image src="/icons/female.png" alt="Female" width={22} height={22} className="opacity-70" />
              <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-pink-300 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(femaleWeightAvg / maxWeight) * 100}%` }}
                  transition={{ delay: delay + 0.5, duration: 0.6, ease: "easeOut" }}
                />
              </div>
              <span className="text-white/70 text-xs w-20 text-right tabular-nums">
                {formatWeight(femaleWeight?.min, femaleWeight?.max)}
              </span>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
