"use client";

import { useState, useRef, useEffect, forwardRef } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EnvironmentType, EnvironmentStatus } from "./types";

export interface EnvironmentPillData {
  type: EnvironmentType;
  icon: React.ReactNode;
  label: string;
  status: EnvironmentStatus;
}

interface EnvironmentPillsProps {
  environments: EnvironmentPillData[];
  selectedEnv: EnvironmentType;
  onHover: (env: EnvironmentType | null) => void;
  timerProgress: number;
  showTimer: boolean;
  prefersReducedMotion: boolean;
}

export function EnvironmentPills({
  environments,
  selectedEnv,
  onHover,
  timerProgress,
  showTimer,
  prefersReducedMotion,
}: EnvironmentPillsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Map<EnvironmentType, HTMLButtonElement>>(new Map());
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number } | null>(null);

  // Update indicator position when selected environment changes
  useEffect(() => {
    const selectedPill = pillRefs.current.get(selectedEnv);
    const container = containerRef.current;
    
    if (selectedPill && container) {
      const containerRect = container.getBoundingClientRect();
      const pillRect = selectedPill.getBoundingClientRect();
      
      setIndicatorStyle({
        left: pillRect.left - containerRect.left,
        width: pillRect.width,
      });
    }
  }, [selectedEnv]);

  // Handle hover - update indicator position
  const handleMouseEnter = (env: EnvironmentType, status: EnvironmentStatus) => {
    if (status === "not-suitable") return;
    
    const pill = pillRefs.current.get(env);
    const container = containerRef.current;
    
    if (pill && container) {
      const containerRect = container.getBoundingClientRect();
      const pillRect = pill.getBoundingClientRect();
      
      setIndicatorStyle({
        left: pillRect.left - containerRect.left,
        width: pillRect.width,
      });
    }
    
    onHover(env);
  };

  const handleMouseLeave = () => {
    // Return to selected pill position
    const selectedPill = pillRefs.current.get(selectedEnv);
    const container = containerRef.current;
    
    if (selectedPill && container) {
      const containerRect = container.getBoundingClientRect();
      const pillRect = selectedPill.getBoundingClientRect();
      
      setIndicatorStyle({
        left: pillRect.left - containerRect.left,
        width: pillRect.width,
      });
    }
    
    onHover(null);
  };

  return (
    <div 
      ref={containerRef}
      className="relative inline-flex gap-2 md:gap-3"
      onMouseLeave={handleMouseLeave}
    >
      {/* Sliding background indicator with timer */}
      {indicatorStyle && (
        <motion.div
          className="absolute inset-y-0 rounded-full bg-white/25 border border-white/40 backdrop-blur-sm overflow-hidden"
          initial={false}
          animate={{
            left: indicatorStyle.left,
            width: indicatorStyle.width,
          }}
          transition={prefersReducedMotion ? { duration: 0 } : {
            type: "spring",
            stiffness: 400,
            damping: 30,
          }}
        >
          {/* Timer progress bar */}
          {showTimer && (
            <div 
              className="absolute bottom-0 left-0 h-0.5 bg-white/60 transition-none"
              style={{ width: `${timerProgress}%` }}
            />
          )}
        </motion.div>
      )}
      
      {environments.map((env) => (
        <EnvironmentPill
          key={env.type}
          ref={(el) => {
            if (el) pillRefs.current.set(env.type, el);
          }}
          {...env}
          onMouseEnter={() => handleMouseEnter(env.type, env.status)}
        />
      ))}
    </div>
  );
}

// Individual pill with four visual states
const EnvironmentPill = forwardRef<HTMLButtonElement, EnvironmentPillData & { onMouseEnter: () => void }>(
  function EnvironmentPill({ icon, label, status, onMouseEnter }, ref) {
    const isInteractive = status !== "not-suitable";
    const showCheck = status === "selected" || status === "ideal" || status === "suitable";
    
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          "relative z-10 flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-colors",
          isInteractive ? "cursor-pointer" : "cursor-default",
          // Text and icon colors based on status (background handled by sliding indicator)
          status === "selected" && "text-white",
          status === "ideal" && "text-white/90",
          status === "suitable" && "text-white/70",
          status === "not-suitable" && "text-white/30"
        )}
        onMouseEnter={onMouseEnter}
        tabIndex={isInteractive ? 0 : -1}
      >
        {icon}
        <span>{label}</span>
        {showCheck && (
          <Check className={cn(
            "ml-0.5",
            status === "selected" ? "w-4 h-4" : "w-3.5 h-3.5",
            status === "suitable" && "opacity-60"
          )} />
        )}
      </button>
    );
  }
);
