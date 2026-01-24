"use client";

import { motion } from "framer-motion";
import { Calendar, ShieldCheck, DollarSign, TrendingUp, AlertTriangle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { parseCountryOrigin } from "@/lib/country-codes";

interface AnimatedBadgeProps {
  children: React.ReactNode;
  variant?: "default" | "gradient" | "outline" | "glow" | "capability";
  color?: string;
  icon?: React.ReactNode;
  className?: string;
  animate?: boolean;
}

export default function AnimatedBadge({
  children,
  variant = "default",
  color,
  icon,
  className,
  animate = true,
}: AnimatedBadgeProps) {
  const baseStyles = cn(
    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium",
    "transition-all duration-200"
  );

  const variantStyles = {
    default: "bg-muted text-foreground",
    gradient: "bg-gradient-to-r from-primary/20 to-primary/10 text-primary border border-primary/20",
    outline: "border border-border bg-transparent text-foreground hover:bg-muted",
    glow: "bg-primary/10 text-primary shadow-glow-amber border border-primary/20",
    capability: "",
  };

  const capabilityStyle = variant === "capability" && color
    ? {
        backgroundColor: `color-mix(in oklch, ${color} 15%, transparent)`,
        color: color,
        borderColor: `color-mix(in oklch, ${color} 30%, transparent)`,
      }
    : {};

  return (
    <motion.span
      initial={animate ? { opacity: 0, scale: 0.9 } : false}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(
        baseStyles,
        variant !== "capability" && variantStyles[variant],
        variant === "capability" && "border",
        className
      )}
      style={capabilityStyle}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </motion.span>
  );
}

// Group badge - for displaying breed groups
export function GroupBadge({
  label,
  color,
  className,
}: {
  label: string;
  color?: string;
  className?: string;
}) {
  const groupColor = color || "var(--primary)";

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider",
        "border",
        className
      )}
      style={{
        backgroundColor: `color-mix(in oklch, ${groupColor} 10%, transparent)`,
        borderColor: `color-mix(in oklch, ${groupColor} 25%, transparent)`,
        color: groupColor,
      }}
    >
      <span 
        className="w-2 h-2 rounded-full" 
        style={{ backgroundColor: groupColor }}
      />
      {label}
    </motion.span>
  );
}

// Size indicator badge
export function SizeBadge({ size }: { size: string | null }) {
  if (!size) return null;

  const sizeConfig: Record<string, { label: string; icon: string; color: string }> = {
    toy: { label: "Toy", icon: "🐕", color: "var(--rating-1)" },
    small: { label: "Small", icon: "🐕", color: "var(--rating-2)" },
    "small-medium": { label: "Small-Medium", icon: "🐕‍🦺", color: "var(--rating-2)" },
    medium: { label: "Medium", icon: "🐕‍🦺", color: "var(--rating-3)" },
    "medium-large": { label: "Medium-Large", icon: "🦮", color: "var(--rating-3)" },
    large: { label: "Large", icon: "🦮", color: "var(--rating-4)" },
    "large-extra large": { label: "Extra Large", icon: "🐺", color: "var(--rating-5)" },
    "extra large": { label: "Extra Large", icon: "🐺", color: "var(--rating-5)" },
  };

  const config = sizeConfig[size.toLowerCase()] || sizeConfig.medium;

  return (
    <AnimatedBadge
      variant="capability"
      color={config.color}
      className="text-sm"
    >
      <span>{config.icon}</span>
      {config.label}
    </AnimatedBadge>
  );
}

// Hypoallergenic badge
export function HypoallergenicBadge({ isHypoallergenic }: { isHypoallergenic: boolean | null }) {
  if (!isHypoallergenic) return null;

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider",
        "bg-emerald-500/10 border border-emerald-500/20",
        "text-emerald-600 dark:text-emerald-400"
      )}
    >
      <ShieldCheck className="w-3.5 h-3.5" />
      <span>Hypoallergenic</span>
    </motion.span>
  );
}

// Mix breed badge
export function MixBreedBadge({ isMix, parentBreeds }: { isMix: boolean | null; parentBreeds?: string | null }) {
  if (!isMix) return null;

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium",
        "bg-gradient-to-r from-violet-500/10 to-purple-500/10",
        "text-violet-600 dark:text-violet-400",
        "border border-violet-500/20"
      )}
    >
      <span className="text-base">🧬</span>
      <span>Mix Breed</span>
      {parentBreeds && (
        <span className="text-xs opacity-70">• {parentBreeds}</span>
      )}
    </motion.span>
  );
}

// Origin country badge with flag
export function OriginBadge({ origin }: { origin: string | null }) {
  if (!origin) return null;

  const countries = parseCountryOrigin(origin);
  if (countries.length === 0) return null;

  // Check if we have any valid flags
  const countriesWithFlags = countries.filter((c) => c.code !== null);
  const hasFlags = countriesWithFlags.length > 0;

  // Build display text
  const displayText = countries.map((c) => c.name).join(", ");

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider",
        "bg-muted/50 border border-border/50",
        "text-muted-foreground"
      )}
    >
      {hasFlags && (
        <span className="inline-flex items-center gap-1">
          {countriesWithFlags.map((country, index) => (
            <span
              key={`${country.code}-${index}`}
              className={cn(
                "fi",
                `fi-${country.code}`,
                "rounded-sm shadow-sm"
              )}
              style={{ fontSize: "1em", lineHeight: 1 }}
              title={country.name}
            />
          ))}
        </span>
      )}
      <span className="truncate max-w-[200px]">{displayText}</span>
    </motion.span>
  );
}

// Date of origin badge
export function DateOfOriginBadge({ date }: { date: string | null }) {
  if (!date) return null;

  // Format the date: keep lowercase 's' for decades (1800s), uppercase for text (MIDDLE AGES)
  const formatDate = (text: string) => {
    // Split into tokens, process each
    return text.split(/(\d+s\b)/gi).map((part) => {
      // If it's a decade pattern like "1800s", keep the 's' lowercase
      if (/^\d+s$/i.test(part)) {
        return part.replace(/s$/i, 's');
      }
      // Otherwise uppercase everything
      return part.toUpperCase();
    }).join('');
  };

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold tracking-wider",
        "bg-muted/50 border border-border/50",
        "text-muted-foreground"
      )}
    >
      <Calendar className="w-3.5 h-3.5" />
      <span>{formatDate(date)}</span>
    </motion.span>
  );
}

// Breed type badge (Designer, Purebred, Mixed)
export function BreedTypeBadge({ breedType }: { breedType: string | null }) {
  if (!breedType) return null;

  const config: Record<string, { label: string; icon: string; color: string }> = {
    designer: { label: "Designer", icon: "✨", color: "var(--rating-3)" },
    purebred: { label: "Purebred", icon: "🏆", color: "var(--rating-5)" },
    mixed: { label: "Mixed", icon: "🧬", color: "var(--rating-2)" },
  };

  const typeConfig = config[breedType.toLowerCase()] || config.mixed;

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider",
        "border"
      )}
      style={{
        backgroundColor: `color-mix(in oklch, ${typeConfig.color} 10%, transparent)`,
        borderColor: `color-mix(in oklch, ${typeConfig.color} 25%, transparent)`,
        color: typeConfig.color,
      }}
    >
      <span>{typeConfig.icon}</span>
      <span>{typeConfig.label}</span>
    </motion.span>
  );
}

// Popularity badge
export function PopularityBadge({ 
  rank, 
  level 
}: { 
  rank: number | null; 
  level: number | null;
}) {
  if (!rank && !level) return null;

  // Determine color based on popularity level or rank
  const getColor = () => {
    if (level) {
      if (level >= 4) return "var(--rating-5)"; // Very popular - blue
      if (level >= 3) return "var(--rating-3)"; // Popular - yellow
      return "var(--muted-foreground)"; // Less popular
    }
    if (rank) {
      if (rank <= 50) return "var(--rating-5)";
      if (rank <= 100) return "var(--rating-3)";
      return "var(--muted-foreground)";
    }
    return "var(--muted-foreground)";
  };

  const color = getColor();

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold tracking-wider",
        "border"
      )}
      style={{
        backgroundColor: `color-mix(in oklch, ${color} 10%, transparent)`,
        borderColor: `color-mix(in oklch, ${color} 25%, transparent)`,
        color: color,
      }}
    >
      <TrendingUp className="w-3.5 h-3.5" />
      {rank ? (
        <span>#{rank} POPULAR</span>
      ) : level ? (
        <span>{level >= 4 ? "VERY POPULAR" : level >= 3 ? "POPULAR" : "UNCOMMON"}</span>
      ) : null}
    </motion.span>
  );
}

// Price range badge
export function PriceRangeBadge({ 
  min, 
  max 
}: { 
  min: number | null; 
  max: number | null;
}) {
  if (!min && !max) return null;

  const formatPrice = (price: number) => {
    if (price >= 1000) {
      return `$${(price / 1000).toFixed(price % 1000 === 0 ? 0 : 1)}k`;
    }
    return `$${price}`;
  };

  const priceText = min && max 
    ? `${formatPrice(min)}–${formatPrice(max)}`
    : min 
      ? `${formatPrice(min)}+`
      : max 
        ? `Up to ${formatPrice(max)}`
        : "";

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold tracking-wider",
        "bg-emerald-500/10 border border-emerald-500/20",
        "text-emerald-600 dark:text-emerald-400"
      )}
    >
      <DollarSign className="w-3.5 h-3.5" />
      <span>{priceText}</span>
    </motion.span>
  );
}

// Vulnerable breed badge
export function VulnerableBreedBadge({ isVulnerable }: { isVulnerable: boolean | null }) {
  if (!isVulnerable) return null;

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider",
        "bg-amber-500/10 border border-amber-500/20",
        "text-amber-600 dark:text-amber-400"
      )}
    >
      <AlertTriangle className="w-3.5 h-3.5" />
      <span>Vulnerable Breed</span>
    </motion.span>
  );
}

