"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface BlueprintZoneProps {
  children: ReactNode;
  className?: string;
}

/**
 * BlueprintZone provides a continuous gradient background that spans
 * across the Physical section. It breaks out of the container to go full-width.
 * 
 * The BACKGROUND extends upward with negative positioning to create a seamless
 * transition from the page background, but the CONTENT stays in normal flow.
 * 
 * The gradient starts at the exact page background color, transitions to blue,
 * then fades back to the page background at the bottom.
 */
export default function BlueprintZone({ children, className }: BlueprintZoneProps) {
  return (
    <div className={cn(
      "relative",
      // Extra spacing between sections - mt-32 for gap from overview
      // pt-20 and pb-28 for gradient development room above title and below content
      "mt-32 pt-20 pb-28",
      className
    )}>
      {/* Full-width background layer - extends UPWARD beyond the container */}
      {/* z-0 ensures it stays behind previous section content (which has z-20) */}
      <div 
        className="absolute w-screen overflow-hidden pointer-events-none z-0"
        style={{ 
          left: "50%", 
          marginLeft: "-50vw",
          // Extend background upward to blend with previous section
          top: "-120px",
          // Extend bottom equally to match top transition
          bottom: "-120px",
        }}
      >
        {/* Gradient background with entry and exit fades */}
        <div className="absolute inset-0 blueprint-zone-gradient" />
        
        {/* Grid overlay - only visible in the middle where it's blue */}
        <div 
          className="absolute inset-0 blueprint-grid"
          style={{
            // Mask the grid so it fades in/out with the blue
            maskImage: "linear-gradient(180deg, transparent 0%, black 15%, black 85%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 15%, black 85%, transparent 100%)",
          }}
        />
      </div>

      {/* Content layer - children render on top with proper z-index */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
