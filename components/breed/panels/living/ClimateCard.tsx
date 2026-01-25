"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ClimateCardProps {
  type: "cold" | "hot";
  value: number;
  prefersReducedMotion: boolean;
}

const CLIMATE_CONFIG = {
  cold: {
    image: "/images/cold_climate.png",
    label: "Cold Tolerance",
    gradient: "from-blue-500/20 to-blue-600/10",
  },
  hot: {
    image: "/images/warm_climate.png",
    label: "Heat Tolerance",
    gradient: "from-amber-500/20 to-orange-600/10",
  },
};

export function ClimateCard({ type, value, prefersReducedMotion }: ClimateCardProps) {
  const config = CLIMATE_CONFIG[type];

  return (
    <div className="relative rounded-2xl overflow-hidden aspect-square">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={config.image}
          alt={config.label}
          fill
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
        <div className={cn("absolute inset-0 bg-gradient-to-br opacity-40", config.gradient)} />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between p-4">
        {/* Title - Top Left, Bold like main environment */}
        <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
          {config.label}
        </h3>
        
        {/* Metric - Bottom: Progress bars + number on same row */}
        <div className="flex items-center gap-3">
          {/* Separated Progress Bars */}
          <div className="flex gap-1.5 flex-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <motion.div
                key={i}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  i <= value ? "bg-white" : "bg-white/25"
                )}
                initial={{ opacity: prefersReducedMotion ? 1 : 0, scaleX: prefersReducedMotion ? 1 : 0 }}
                whileInView={{ opacity: 1, scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ 
                  duration: 0.4, 
                  ease: [0.16, 1, 0.3, 1], 
                  delay: prefersReducedMotion ? 0 : 0.1 + i * 0.05 
                }}
              />
            ))}
          </div>
          <p className="text-white font-display font-bold text-lg flex-shrink-0">
            {value}<span className="text-white/50 text-sm">/5</span>
          </p>
        </div>
      </div>
    </div>
  );
}
