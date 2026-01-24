"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { 
  Layers, 
  Minus, 
  Circle, 
  Droplets,
  AlignJustify,
  Sparkles,
  Zap,
  Waves,
  Squircle,
  Wind,
  Link2,
  Feather,
  Grid3X3,
  LineSquiggle
} from "lucide-react";

type CoatLength = "hairless" | "short" | "medium" | "long" | null;
type CoatTypeValue = "single" | "double" | "hairless" | "waterproof";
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

interface CoatPropertiesRowProps {
  length: CoatLength;
  types: CoatTypeValue[] | null;
  textures: CoatTextureValue[] | null;
  className?: string;
  delay?: number;
}

const LENGTHS: CoatLength[] = ["hairless", "short", "medium", "long"];
const LENGTH_LABELS: Record<string, string> = {
  hairless: "Hairless",
  short: "Short",
  medium: "Medium",
  long: "Long",
};

const TYPE_CONFIG: Record<CoatTypeValue, { label: string; Icon: typeof Layers }> = {
  single: { label: "Single", Icon: Minus },
  double: { label: "Double", Icon: Layers },
  hairless: { label: "Hairless", Icon: Circle },
  waterproof: { label: "Waterproof", Icon: Droplets },
};

const TEXTURE_CONFIG: Record<CoatTextureValue, { label: string; Icon: typeof Waves }> = {
  straight: { label: "Straight", Icon: AlignJustify },
  smooth: { label: "Smooth", Icon: Sparkles },
  wiry: { label: "Wiry", Icon: Zap },
  wavy: { label: "Wavy", Icon: Waves },
  curly: { label: "Curly", Icon: LineSquiggle },
  silky: { label: "Silky", Icon: Wind },
  corded: { label: "Corded", Icon: Link2 },
  feathered: { label: "Feathered", Icon: Feather },
  dense: { label: "Dense", Icon: Grid3X3 },
};

/**
 * Combined Coat Properties - displays length (bar gauge), type (pills), and texture (pills)
 * All on the same horizontal row with vertically aligned labels
 */
export function CoatPropertiesRow({ 
  length, 
  types, 
  textures, 
  className, 
  delay = 0 
}: CoatPropertiesRowProps) {
  const hasLength = !!length;
  const hasTypes = types && types.length > 0;
  const hasTextures = textures && textures.length > 0;

  if (!hasLength && !hasTypes && !hasTextures) return null;

  const activeIndex = length ? LENGTHS.indexOf(length) : -1;
  const activeTypes = types || [];
  const activeTextures = textures || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn("flex items-start gap-8", className)}
    >
      {/* Coat Length - bar gauge */}
      {hasLength && (
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-wider text-white/50">
            Coat Length
          </span>
          
          <div className="flex flex-col gap-1">
            {/* 4 ascending bars */}
            <div className="flex items-end gap-1">
              {LENGTHS.map((l, index) => {
                const isActive = index === activeIndex;
                const isPast = index < activeIndex;
                
                return (
                  <motion.div
                    key={l}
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
                      ["h-1.5", "h-3", "h-[18px]", "h-6"][index],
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
              {length ? LENGTH_LABELS[length] : "—"}
            </span>
          </div>
        </div>
      )}
      
      {/* Coat Type - pills with icons */}
      {hasTypes && (
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-wider text-white/50">
            Coat Type
          </span>
          
          <div className="flex flex-wrap gap-2">
            {activeTypes.map((type, index) => {
              const { label, Icon } = TYPE_CONFIG[type];
              return (
                <motion.span
                  key={type}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: delay + 0.1 + index * 0.03 }}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer",
                    "bg-white/10 text-white/90 border border-white/15 backdrop-blur-sm",
                    "hover:bg-white/15 transition-colors",
                    "inline-flex items-center gap-2"
                  )}
                >
                  <Icon className="w-3.5 h-3.5 text-white/70" />
                  {label}
                </motion.span>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Coat Texture - pills with icons */}
      {hasTextures && (
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase tracking-wider text-white/50">
            Coat Texture
          </span>
          
          <div className="flex flex-wrap gap-2">
            {activeTextures.map((texture, index) => {
              const { label, Icon } = TEXTURE_CONFIG[texture];
              return (
                <motion.span
                  key={texture}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: delay + 0.2 + index * 0.03 }}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer",
                    "bg-white/10 text-white/90 border border-white/15 backdrop-blur-sm",
                    "hover:bg-white/15 transition-colors",
                    "inline-flex items-center gap-2"
                  )}
                >
                  <Icon className="w-3.5 h-3.5 text-white/70" />
                  {label}
                </motion.span>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default CoatPropertiesRow;

