"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle } from "lucide-react";

interface TemperamentHeroProps {
  text: string;
  className?: string;
}

/**
 * TemperamentHero - Temperament description display for the personality section.
 * Clean card design with subtle accent, no oversized text.
 */
export default function TemperamentHero({ text, className }: TemperamentHeroProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={cn("h-full", className)}
    >
      <Card className="border-0 shadow-soft h-full bg-gradient-to-br from-card to-rose-500/5">
        <CardContent className="pt-5 pb-5">
          {/* Header */}
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-1.5 rounded-lg bg-rose-500/10 shrink-0">
              <MessageCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            </div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Temperament
            </h4>
          </div>
          
          {/* Content - normal readable size */}
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {text}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

