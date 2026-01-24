"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type CoatTextureValue =
  | "straight"
  | "smooth"
  | "wiry"
  | "wavy"
  | "curly"
  | "silky"
  | "corded"
  | "feathered"
  | "dense";

interface CoatTextureSwatchesProps {
  textures: CoatTextureValue[] | null;
  className?: string;
  delay?: number;
}

const TEXTURE_LABELS: Record<CoatTextureValue, string> = {
  straight: "Straight",
  smooth: "Smooth",
  wiry: "Wiry",
  wavy: "Wavy",
  curly: "Curly",
  silky: "Silky",
  corded: "Corded",
  feathered: "Feathered",
  dense: "Dense",
};

/**
 * SVG pattern component for each texture type
 */
function TexturePattern({ texture }: { texture: CoatTextureValue }) {
  const patternId = `pattern-${texture}`;
  const strokeColor = "rgba(34, 211, 238, 0.7)"; // cyan-400
  const strokeColorLight = "rgba(34, 211, 238, 0.4)";

  switch (texture) {
    case "straight":
      // Parallel vertical lines
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <pattern id={patternId} patternUnits="userSpaceOnUse" width="8" height="40">
              <line x1="4" y1="0" x2="4" y2="40" stroke={strokeColor} strokeWidth="1.5" />
            </pattern>
          </defs>
          <rect width="40" height="40" fill={`url(#${patternId})`} />
        </svg>
      );

    case "smooth":
      // Solid fill with subtle gradient sheen
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <linearGradient id={`${patternId}-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(34, 211, 238, 0.15)" />
              <stop offset="50%" stopColor="rgba(34, 211, 238, 0.35)" />
              <stop offset="100%" stopColor="rgba(34, 211, 238, 0.15)" />
            </linearGradient>
          </defs>
          <rect width="40" height="40" fill={`url(#${patternId}-grad)`} />
          {/* Subtle shine line */}
          <line x1="5" y1="35" x2="35" y2="5" stroke="rgba(255,255,255,0.2)" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );

    case "wiry":
      // Zigzag/jagged lines
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <pattern id={patternId} patternUnits="userSpaceOnUse" width="12" height="8">
              <polyline
                points="0,6 3,2 6,6 9,2 12,6"
                fill="none"
                stroke={strokeColor}
                strokeWidth="1.5"
                strokeLinejoin="miter"
              />
            </pattern>
          </defs>
          <rect width="40" height="40" fill={`url(#${patternId})`} />
        </svg>
      );

    case "wavy":
      // Sine wave pattern
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <pattern id={patternId} patternUnits="userSpaceOnUse" width="20" height="10">
              <path
                d="M0,5 Q5,0 10,5 Q15,10 20,5"
                fill="none"
                stroke={strokeColor}
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="40" height="40" fill={`url(#${patternId})`} />
        </svg>
      );

    case "curly":
      // Spiral/coil pattern
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <pattern id={patternId} patternUnits="userSpaceOnUse" width="14" height="14">
              <circle cx="7" cy="7" r="4" fill="none" stroke={strokeColor} strokeWidth="1.5" />
              <path
                d="M7,3 Q11,3 11,7 Q11,11 7,11"
                fill="none"
                stroke={strokeColorLight}
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="40" height="40" fill={`url(#${patternId})`} />
        </svg>
      );

    case "silky":
      // Flowing gradient lines
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <linearGradient id={`${patternId}-grad`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(34, 211, 238, 0.2)" />
              <stop offset="50%" stopColor="rgba(34, 211, 238, 0.6)" />
              <stop offset="100%" stopColor="rgba(34, 211, 238, 0.2)" />
            </linearGradient>
          </defs>
          {[0, 8, 16, 24, 32].map((y) => (
            <path
              key={y}
              d={`M0,${y} Q10,${y - 2} 20,${y} Q30,${y + 2} 40,${y}`}
              fill="none"
              stroke={`url(#${patternId}-grad)`}
              strokeWidth="1.5"
            />
          ))}
        </svg>
      );

    case "corded":
      // Twisted rope pattern
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <pattern id={patternId} patternUnits="userSpaceOnUse" width="10" height="16">
              <path
                d="M2,0 Q8,4 2,8 Q8,12 2,16"
                fill="none"
                stroke={strokeColor}
                strokeWidth="2"
              />
              <path
                d="M8,0 Q2,4 8,8 Q2,12 8,16"
                fill="none"
                stroke={strokeColorLight}
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="40" height="40" fill={`url(#${patternId})`} />
        </svg>
      );

    case "feathered":
      // Wispy feather strokes
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <pattern id={patternId} patternUnits="userSpaceOnUse" width="20" height="20">
              {/* Central stem */}
              <line x1="10" y1="0" x2="10" y2="20" stroke={strokeColor} strokeWidth="1" />
              {/* Barbs */}
              <line x1="10" y1="4" x2="4" y2="2" stroke={strokeColorLight} strokeWidth="1" />
              <line x1="10" y1="4" x2="16" y2="2" stroke={strokeColorLight} strokeWidth="1" />
              <line x1="10" y1="10" x2="3" y2="8" stroke={strokeColorLight} strokeWidth="1" />
              <line x1="10" y1="10" x2="17" y2="8" stroke={strokeColorLight} strokeWidth="1" />
              <line x1="10" y1="16" x2="4" y2="14" stroke={strokeColorLight} strokeWidth="1" />
              <line x1="10" y1="16" x2="16" y2="14" stroke={strokeColorLight} strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="40" height="40" fill={`url(#${patternId})`} />
        </svg>
      );

    case "dense":
      // Tight crosshatch
      return (
        <svg className="w-full h-full" viewBox="0 0 40 40">
          <defs>
            <pattern id={patternId} patternUnits="userSpaceOnUse" width="6" height="6">
              <line x1="0" y1="3" x2="6" y2="3" stroke={strokeColor} strokeWidth="1" />
              <line x1="3" y1="0" x2="3" y2="6" stroke={strokeColor} strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="40" height="40" fill={`url(#${patternId})`} />
        </svg>
      );
  }
}

/**
 * Blueprint-style texture swatches with SVG patterns
 * Shows only the active textures for this breed
 */
export function CoatTextureSwatches({ textures, className, delay = 0 }: CoatTextureSwatchesProps) {
  const activeTextures = textures || [];

  if (activeTextures.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("space-y-3", className)}
    >
      {/* Label */}
      <span className="blueprint-label">Coat Texture</span>

      {/* Swatches row */}
      <div className="flex flex-wrap gap-4">
        {activeTextures.map((texture, index) => (
          <motion.div
            key={texture}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.1 + index * 0.08, duration: 0.3, type: "spring" }}
            className="flex flex-col items-center gap-2"
          >
            {/* Swatch */}
            <div
              className={cn(
                "w-12 h-12 rounded-lg overflow-hidden",
                "border border-cyan-400/40",
                "bg-slate-900/50",
                "shadow-[0_0_15px_rgba(34,211,238,0.15)]"
              )}
            >
              <TexturePattern texture={texture} />
            </div>

            {/* Label */}
            <span className="text-xs font-medium text-cyan-400/80">
              {TEXTURE_LABELS[texture]}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default CoatTextureSwatches;

