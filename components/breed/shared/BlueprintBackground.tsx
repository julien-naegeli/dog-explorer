"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface BlueprintContainerProps {
  children: ReactNode;
  className?: string;
  /** Padding on y-axis */
  paddingY?: "sm" | "md" | "lg" | "xl";
}

const PADDING_Y = {
  sm: "py-8",
  md: "py-12",
  lg: "py-16",
  xl: "py-20",
};

/**
 * Full-width blueprint-style container with gradient and grid overlay.
 * Inspired by Flighty's aircraft stats screen.
 * 
 * Uses negative margins to break out of container and span full viewport width.
 * ALL physical traits content should live inside this container.
 */
export default function BlueprintContainer({
  children,
  className,
  paddingY = "lg",
}: BlueprintContainerProps) {
  return (
    <div
      className={cn(
        "relative w-screen -ml-[50vw] left-1/2 overflow-hidden",
        PADDING_Y[paddingY],
        className
      )}
    >
      {/* Gradient Background */}
      <div className="absolute inset-0 blueprint-gradient" />

      {/* Grid Overlay - more visible */}
      <div className="absolute inset-0 blueprint-grid pointer-events-none" />

      {/* Technical corner markers */}
      <CornerMarker position="top-left" />
      <CornerMarker position="top-right" />
      <CornerMarker position="bottom-left" />
      <CornerMarker position="bottom-right" />

      {/* Reference crosshairs at center (subtle) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="w-8 h-[1px] bg-white/10" />
        <div className="w-[1px] h-8 bg-white/10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* Content Container - recentered */}
      <div className="relative container mx-auto px-6">
        {children}
      </div>
    </div>
  );
}

/**
 * Technical corner marker for blueprint aesthetic
 */
function CornerMarker({ position }: { position: "top-left" | "top-right" | "bottom-left" | "bottom-right" }) {
  const positionClasses = {
    "top-left": "top-4 left-4",
    "top-right": "top-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "bottom-right": "bottom-4 right-4",
  };

  const borderClasses = {
    "top-left": "border-l-2 border-t-2 rounded-tl-sm",
    "top-right": "border-r-2 border-t-2 rounded-tr-sm",
    "bottom-left": "border-l-2 border-b-2 rounded-bl-sm",
    "bottom-right": "border-r-2 border-b-2 rounded-br-sm",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, duration: 0.3 }}
      className={cn(
        "absolute w-6 h-6 border-white/20",
        positionClasses[position],
        borderClasses[position]
      )}
    />
  );
}

/**
 * Section wrapper within the blueprint container
 */
export function BlueprintSection({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={cn("relative", className)}
    >
      {children}
    </motion.div>
  );
}

// Re-export for backwards compatibility
export { BlueprintContainer as BlueprintBackground };
