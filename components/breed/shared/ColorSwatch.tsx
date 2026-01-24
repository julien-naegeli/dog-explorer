"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Common color name to CSS color mapping
const COLOR_MAP: Record<string, string> = {
  // Blacks & Grays
  black: "#1a1a1a",
  "black and tan": "linear-gradient(135deg, #1a1a1a 50%, #c4a664 50%)",
  "black and white": "linear-gradient(135deg, #1a1a1a 50%, #ffffff 50%)",
  gray: "#808080",
  grey: "#808080",
  silver: "#c0c0c0",
  blue: "#5c7a94",
  "blue merle": "radial-gradient(circle at 30% 30%, #5c7a94 20%, #1a1a1a 20%, #1a1a1a 40%, #a0a0a0 40%)",
  
  // Whites & Creams
  white: "#ffffff",
  cream: "#fffdd0",
  ivory: "#fffff0",
  
  // Browns & Tans
  brown: "#8b4513",
  chocolate: "#5c3317",
  liver: "#674c47",
  tan: "#d2b48c",
  fawn: "#e5aa70",
  beige: "#f5f5dc",
  buff: "#f0dc82",
  wheaten: "#f5deb3",
  
  // Reds & Oranges
  red: "#b22222",
  "red and white": "linear-gradient(135deg, #b22222 50%, #ffffff 50%)",
  mahogany: "#c04000",
  rust: "#b7410e",
  orange: "#ff8c00",
  apricot: "#fbceb1",
  
  // Golds & Yellows
  gold: "#ffd700",
  golden: "#daa520",
  yellow: "#f0e68c",
  lemon: "#fff44f",
  
  // Brindle & Patterns
  brindle: "repeating-linear-gradient(45deg, #8b4513, #8b4513 2px, #d2b48c 2px, #d2b48c 4px)",
  merle: "radial-gradient(circle at 30% 30%, #5c7a94 20%, #808080 20%, #808080 40%, #ffffff 40%)",
  sable: "linear-gradient(180deg, #1a1a1a 0%, #c4a664 50%, #8b4513 100%)",
  tricolor: "conic-gradient(#1a1a1a 0deg 120deg, #ffffff 120deg 240deg, #c4a664 240deg 360deg)",
  parti: "repeating-linear-gradient(90deg, #ffffff 0px 10px, #1a1a1a 10px 20px)",
  ticked: "radial-gradient(circle at 25% 25%, #1a1a1a 10%, transparent 10%), radial-gradient(circle at 75% 75%, #1a1a1a 10%, #ffffff 10%)",
  spotted: "radial-gradient(circle at 30% 40%, #1a1a1a 15%, transparent 15%), radial-gradient(circle at 70% 60%, #1a1a1a 15%, #ffffff 15%)",
  
  // Eye colors
  amber: "#ffbf00",
  hazel: "#8e7618",
  "dark brown": "#3d1c02",
  "light brown": "#9a6c42",
  green: "#228b22",
  
  // Nose colors
  pink: "#ffc0cb",
  "butterfly nose": "linear-gradient(135deg, #1a1a1a 25%, #ffc0cb 25%, #ffc0cb 50%, #1a1a1a 50%)",
  dudley: "#f5deb3",
};

interface ColorSwatchProps {
  color: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const SIZES = {
  sm: "w-6 h-6",
  md: "w-8 h-8",
  lg: "w-12 h-12",
};

export default function ColorSwatch({
  color,
  size = "md",
  showLabel = true,
  className,
}: ColorSwatchProps) {
  const normalizedColor = color.toLowerCase().trim();
  const cssColor = COLOR_MAP[normalizedColor];
  
  // If we have a mapped color, use it; otherwise try to use the raw value
  const background = cssColor || normalizedColor;
  const isGradient = background.includes("gradient");

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("flex items-center gap-2", className)}
    >
      <div
        className={cn(
          "rounded-full border-2 border-background shadow-sm ring-1 ring-border/50",
          SIZES[size]
        )}
        style={{
          background,
          ...(isGradient ? {} : { backgroundColor: background }),
        }}
        title={color}
      />
      {showLabel && (
        <span className="text-sm text-foreground capitalize">
          {color}
        </span>
      )}
    </motion.div>
  );
}

// Grid of color swatches
export function ColorSwatchGrid({
  colors,
  title,
  className,
}: {
  colors: string[] | null | undefined;
  title?: string;
  className?: string;
}) {
  if (!colors || colors.length === 0) return null;

  return (
    <div className={cn("space-y-3", className)}>
      {title && (
        <h4 className="text-sm font-medium text-muted-foreground">{title}</h4>
      )}
      <div className="flex flex-wrap gap-3">
        {colors.map((color, index) => (
          <ColorSwatch key={`${color}-${index}`} color={color} size="md" />
        ))}
      </div>
    </div>
  );
}

// Compact color dots without labels
export function ColorDots({
  colors,
  maxDisplay = 5,
  size = "sm",
  className,
}: {
  colors: string[] | null | undefined;
  maxDisplay?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  if (!colors || colors.length === 0) return null;

  const displayed = colors.slice(0, maxDisplay);
  const remaining = colors.length - maxDisplay;

  return (
    <div className={cn("flex items-center -space-x-1", className)}>
      {displayed.map((color, index) => {
        const normalizedColor = color.toLowerCase().trim();
        const cssColor = COLOR_MAP[normalizedColor] || normalizedColor;
        
        return (
          <div
            key={`${color}-${index}`}
            className={cn(
              "rounded-full border-2 border-background shadow-sm",
              size === "sm" ? "w-5 h-5" : "w-6 h-6"
            )}
            style={{ background: cssColor }}
            title={color}
          />
        );
      })}
      {remaining > 0 && (
        <div 
          className={cn(
            "rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground border-2 border-background",
            size === "sm" ? "w-5 h-5" : "w-6 h-6"
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}


