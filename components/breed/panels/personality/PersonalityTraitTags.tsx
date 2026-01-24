"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

interface PersonalityTraitTagsProps {
  traits: string[];
  className?: string;
  delay?: number;
}

// Color palette for trait tags - works on light backgrounds
const TAG_COLORS = [
  "var(--rating-1)", // teal
  "var(--rating-2)", // sage
  "var(--rating-3)", // amber
  "var(--rating-4)", // orange
  "var(--rating-5)", // coral
];

/**
 * PersonalityTraitTags - Animated badges for personality trait keywords.
 */
export default function PersonalityTraitTags({
  traits,
  className,
  delay = 0,
}: PersonalityTraitTagsProps) {
  if (!traits || traits.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay }}
      className={cn("space-y-2", className)}
    >
      {/* Section label */}
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
          Personality Traits
        </span>
      </div>
      
      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {traits.map((trait, index) => {
          const color = TAG_COLORS[index % TAG_COLORS.length];
          
          return (
            <motion.span
              key={trait}
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                delay: delay + 0.03 + index * 0.03,
                type: "spring",
                stiffness: 350,
                damping: 25,
              }}
              className={cn(
                "inline-flex items-center px-3 py-1 rounded-full",
                "text-sm font-medium",
                "cursor-default"
              )}
              style={{
                backgroundColor: `color-mix(in oklch, ${color} 15%, transparent)`,
                color: color,
              }}
            >
              {trait}
            </motion.span>
          );
        })}
      </div>
    </motion.div>
  );
}

