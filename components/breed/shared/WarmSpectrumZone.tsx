"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface WarmSpectrumZoneProps {
  children: ReactNode;
  className?: string;
}

/**
 * WarmSpectrumZone provides a continuous warm gradient background for the Personality section.
 * It's the counterpart to BlueprintZone - warm, organic tones instead of cold technical blue.
 * 
 * The gradient flows: page background → peach → coral → rose → coral → peach → page background
 * Creating a symmetrical warm embrace around the personality content.
 */
export default function WarmSpectrumZone({ children, className }: WarmSpectrumZoneProps) {
  return (
    <div className={cn(
      "relative",
      // Match BlueprintZone spacing
      "mt-32 pt-20 pb-28",
      className
    )}>
      {/* Full-width background layer - extends beyond container */}
      <div 
        className="absolute w-screen overflow-hidden pointer-events-none z-0"
        style={{ 
          left: "50%", 
          marginLeft: "-50vw",
          top: "-120px",
          bottom: "-120px",
        }}
      >
        {/* Warm gradient background */}
        <div className="absolute inset-0 warm-spectrum-zone-gradient" />
        
        {/* Organic pattern overlay - soft ellipses instead of grid */}
        <div 
          className="absolute inset-0 warm-spectrum-organic"
          style={{
            maskImage: "linear-gradient(180deg, transparent 0%, black 15%, black 85%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 15%, black 85%, transparent 100%)",
          }}
        />
      </div>

      {/* Content layer */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

