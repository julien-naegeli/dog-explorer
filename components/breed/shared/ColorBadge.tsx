"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { parseColorName, getPrimaryDisplayColor, type ParsedColor } from "../coat/color-map";
import { ChevronUp } from "lucide-react";

// ============================================================================
// SIZE CONFIGURATION
// ============================================================================

const SIZES = {
  sm: { swatch: 10, ring: 1, fontSize: "text-xs" },
  md: { swatch: 12, ring: 1.5, fontSize: "text-sm" },
  lg: { swatch: 16, ring: 2, fontSize: "text-sm" },
} as const;

type ColorBadgeSize = keyof typeof SIZES;

// ============================================================================
// COLOR BADGE COMPONENT
// ============================================================================

export interface ColorBadgeProps {
  /** The color name to display (e.g., "Black and Tan", "Blue Merle") */
  color: string;
  /** Size of the color swatch */
  size?: ColorBadgeSize;
  /** Category affects how the color is parsed (eye/nose have special cases) */
  category?: "coat" | "eye" | "nose";
  /** Whether to show the color name label next to the swatch */
  showLabel?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Animation delay for staggered animations */
  delay?: number;
}

/**
 * ColorBadge - A color swatch component that accurately displays dog coat/eye/nose colors.
 * 
 * Features:
 * - Multi-color support: Shows split circles for "Black and Tan" style combinations
 * - Pattern support: Uses CSS gradients for merle, brindle, roan, etc.
 * - Larger swatches: 16px default vs the previous 8px
 * - Visible ring border for contrast on any background
 * - Tooltip showing full color name
 */
export function ColorBadge({
  color,
  size = "md",
  category = "coat",
  showLabel = false,
  className,
  delay = 0,
}: ColorBadgeProps) {
  const sizeConfig = SIZES[size];
  const parsed = parseColorName(color, category);
  const displayColor = getPrimaryDisplayColor(parsed);
  
  // Determine if we need to use background or gradient
  const isGradient = displayColor.includes("gradient");
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.2, type: "spring", stiffness: 500, damping: 30 }}
      className={cn(
        "inline-flex items-center gap-2 group",
        className
      )}
      title={parsed.displayName}
    >
      {/* Color Swatch */}
      <div
        className="relative shrink-0 rounded-full"
        style={{
          width: sizeConfig.swatch,
          height: sizeConfig.swatch,
          background: isGradient ? displayColor : undefined,
          backgroundColor: isGradient ? undefined : displayColor,
        }}
      >
        {/* Multi-color segments for combinations (only when we have distinct colors) */}
        {parsed.isMultiColor && parsed.colors.length > 1 && !parsed.isPattern && (
          <MultiColorSwatch 
            colors={parsed.colors} 
            size={sizeConfig.swatch} 
          />
        )}
      </div>
      
      {/* Label */}
      {showLabel && (
        <span className={cn(
          "text-white/80 capitalize leading-tight",
          sizeConfig.fontSize
        )}>
          {color}
        </span>
      )}
    </motion.div>
  );
}

// ============================================================================
// MULTI-COLOR SWATCH (for combinations like "Black and Tan")
// ============================================================================

interface MultiColorSwatchProps {
  colors: string[];
  size: number;
}

function MultiColorSwatch({ colors }: MultiColorSwatchProps) {
  if (colors.length === 2) {
    // Split diagonally
    return (
      <div className="absolute inset-0 rounded-full overflow-hidden">
        <div 
          className="absolute inset-0"
          style={{ 
            background: colors[0],
            clipPath: "polygon(0 0, 100% 0, 0 100%)"
          }}
        />
        <div 
          className="absolute inset-0"
          style={{ 
            background: colors[1],
            clipPath: "polygon(100% 0, 100% 100%, 0 100%)"
          }}
        />
      </div>
    );
  }
  
  if (colors.length === 3) {
    // Three segments
    return (
      <div 
        className="absolute inset-0 rounded-full overflow-hidden"
        style={{
          background: `conic-gradient(from 0deg, ${colors[0]} 0deg 120deg, ${colors[1]} 120deg 240deg, ${colors[2]} 240deg 360deg)`
        }}
      />
    );
  }
  
  // Four or more - use conic gradient
  const segments = colors.map((c, i) => {
    const startDeg = (360 / colors.length) * i;
    const endDeg = (360 / colors.length) * (i + 1);
    return `${c} ${startDeg}deg ${endDeg}deg`;
  }).join(", ");
  
  return (
    <div 
      className="absolute inset-0 rounded-full overflow-hidden"
      style={{
        background: `conic-gradient(from 0deg, ${segments})`
      }}
    />
  );
}

// ============================================================================
// COLOR BADGE LIST COMPONENT
// ============================================================================

export interface ColorBadgeListProps {
  /** Array of color names to display */
  colors: string[] | null | undefined;
  /** Category affects how colors are parsed */
  category: "coat" | "eye" | "nose";
  /** Optional label to show above the list */
  label?: string;
  /** Maximum number of badges to display before showing "+N more" */
  maxDisplay?: number;
  /** Size of the color swatches */
  size?: ColorBadgeSize;
  /** Show text labels next to each badge */
  showLabels?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Base animation delay */
  delay?: number;
}

/**
 * ColorBadgeList - Displays a horizontal list of ColorBadge components
 * with optional label, truncation, and consistent blueprint styling.
 * The "+N more" button expands to show all colors with animation.
 */
export function ColorBadgeList({
  colors,
  category,
  label,
  maxDisplay = 10,
  size = "md",
  showLabels = true,
  className,
  delay = 0,
}: ColorBadgeListProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  if (!colors || colors.length === 0) return null;
  
  const hasOverflow = colors.length > maxDisplay;
  const initialColors = colors.slice(0, maxDisplay);
  const overflowColors = colors.slice(maxDisplay);
  const remaining = overflowColors.length;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={cn("space-y-3", className)}
    >
      {/* Label */}
      {label && (
        <span className="blueprint-label">{label}</span>
      )}
      
      {/* Badges */}
      <div className="flex flex-wrap gap-2">
        {/* Always visible colors */}
        {initialColors.map((color, index) => (
          <motion.div
            key={`${color}-${index}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ 
              delay: delay + 0.05 + index * 0.03,
              duration: 0.2,
              type: "spring",
              stiffness: 500,
              damping: 30
            }}
            className={cn(
              "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer",
              "bg-white/10 border border-white/15 backdrop-blur-sm",
              "hover:bg-white/15 transition-colors"
            )}
          >
            <ColorBadge
              color={color}
              size={size}
              category={category}
              showLabel={false}
              delay={0}
            />
            {showLabels && (
              <span className="text-sm text-white/90 capitalize">
                {color}
              </span>
            )}
          </motion.div>
        ))}
        
        {/* Overflow colors - animated in/out */}
        <AnimatePresence>
          {isExpanded && overflowColors.map((color, index) => (
            <motion.div
              key={`overflow-${color}-${index}`}
              initial={{ opacity: 0, scale: 0.8, y: -5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -5 }}
              transition={{ 
                delay: 0.03 * index,
                duration: 0.15,
              }}
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer",
                "bg-white/10 border border-white/15 backdrop-blur-sm",
                "hover:bg-white/15 transition-colors"
              )}
            >
              <ColorBadge
                color={color}
                size={size}
                category={category}
                showLabel={false}
                delay={0}
              />
              {showLabels && (
                <span className="text-sm text-white/90 capitalize">
                  {color}
                </span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        
        {/* Expand/Collapse button */}
        {hasOverflow && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer",
              "bg-white/10 border border-white/15 backdrop-blur-sm",
              "hover:bg-white/15 transition-colors",
              "text-sm text-white/70"
            )}
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                Show less
              </>
            ) : (
              <>+{remaining} more</>
            )}
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ============================================================================
// COMPACT COLOR DOTS (for table views or smaller spaces)
// ============================================================================

export interface ColorDotsProps {
  /** Array of color names */
  colors: string[] | null | undefined;
  /** Category affects how colors are parsed */
  category?: "coat" | "eye" | "nose";
  /** Maximum dots to show */
  maxDisplay?: number;
  /** Size of dots */
  size?: "sm" | "md";
  /** Additional CSS classes */
  className?: string;
}

/**
 * ColorDots - Compact overlapping color dots for space-constrained views
 */
export function ColorDots({
  colors,
  category = "coat",
  maxDisplay = 5,
  size = "sm",
  className,
}: ColorDotsProps) {
  if (!colors || colors.length === 0) return null;
  
  const displayed = colors.slice(0, maxDisplay);
  const remaining = colors.length - maxDisplay;
  const dotSize = size === "sm" ? 14 : 18;
  const overlap = size === "sm" ? -4 : -5;
  
  return (
    <div 
      className={cn("flex items-center", className)}
      style={{ marginLeft: -overlap }}
    >
      {displayed.map((color, index) => {
        const parsed = parseColorName(color, category);
        const displayColor = getPrimaryDisplayColor(parsed);
        const isGradient = displayColor.includes("gradient");
        
        return (
          <div
            key={`${color}-${index}`}
            className="rounded-full shrink-0"
            style={{
              width: dotSize,
              height: dotSize,
              marginLeft: index === 0 ? 0 : overlap,
              zIndex: displayed.length - index,
              background: isGradient ? displayColor : undefined,
              backgroundColor: isGradient ? undefined : displayColor,
            }}
            title={color}
          />
        );
      })}
      
      {remaining > 0 && (
        <div
          className={cn(
            "rounded-full flex items-center justify-center shrink-0",
            "bg-white/20 text-white/60 text-xs font-medium"
          )}
          style={{
            width: dotSize,
            height: dotSize,
            marginLeft: overlap,
            zIndex: 0,
          }}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}

export default ColorBadge;

