"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Baby, Dog, Cat, Users } from "lucide-react";

interface ChildrenPetsCardProps {
  text: string;
  className?: string;
  delay?: number;
}

/**
 * ChildrenPetsCard - Dedicated card for family compatibility information.
 * Displays text_children_pets with warm, family-friendly styling.
 */
export default function ChildrenPetsCard({
  text,
  className,
  delay = 0,
}: ChildrenPetsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-gradient-to-br from-card via-card to-teal-500/10",
        "border border-border/50",
        "shadow-soft",
        className
      )}
    >
      {/* Decorative icons in background */}
      <div className="absolute top-4 right-4 flex gap-3 opacity-10">
        <Baby className="w-8 h-8" />
        <Dog className="w-8 h-8" />
        <Cat className="w-8 h-8" />
      </div>
      
      <div className="relative p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-teal-500/15 shrink-0">
            <Users className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          </div>
          <h4 className="text-lg font-display font-semibold text-foreground">
            With Children & Other Pets
          </h4>
        </div>
        
        {/* Content */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.15 }}
          className="text-muted-foreground leading-relaxed whitespace-pre-line"
        >
          {text}
        </motion.p>
      </div>
      
      {/* Bottom accent line */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-1"
        style={{
          background: "linear-gradient(90deg, transparent, oklch(0.70 0.15 160 / 0.4), transparent)"
        }}
      />
    </motion.div>
  );
}

