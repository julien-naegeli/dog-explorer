"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { 
  Info, 
  Ruler, 
  Heart, 
  GraduationCap,
  Dumbbell,
  Scissors, 
  Home, 
  Stethoscope, 
  BookOpen
} from "lucide-react";
import type { ReactNode } from "react";

// Section configuration with full titles and icons
export const SECTION_CONFIG: Record<string, { title: string; icon: React.ReactNode }> = {
  overview: { 
    title: "Overview", 
    icon: <Info className="w-5 h-5" />
  },
  physical: { 
    title: "Physical Traits", 
    icon: <Ruler className="w-5 h-5" />
  },
  personality: { 
    title: "Personality & Temperament", 
    icon: <Heart className="w-5 h-5" />
  },
  trainability: { 
    title: "Trainability & Intelligence", 
    icon: <GraduationCap className="w-5 h-5" />
  },
  exercise: { 
    title: "Exercise & Activity", 
    icon: <Dumbbell className="w-5 h-5" />
  },
  health: { 
    title: "Health & Lifespan", 
    icon: <Stethoscope className="w-5 h-5" />
  },
  grooming: { 
    title: "Grooming & Maintenance", 
    icon: <Scissors className="w-5 h-5" />
  },
  living: { 
    title: "Lifestyle", 
    icon: <Home className="w-5 h-5" />
  },
  resources: { 
    title: "Resources & Information", 
    icon: <BookOpen className="w-5 h-5" />
  },
};

interface SectionHeaderProps {
  sectionKey: string;
  className?: string;
  /** Use "blueprint" for BlueprintZone, "warm" for WarmSpectrumZone */
  variant?: "default" | "blueprint" | "warm";
  /** Optional action element to display on the right side */
  action?: ReactNode;
}

export default function SectionHeader({ 
  sectionKey, 
  className,
  variant = "default",
  action
}: SectionHeaderProps) {
  const config = SECTION_CONFIG[sectionKey];
  
  if (!config) return null;

  const isSpecialZone = variant === "blueprint" || variant === "warm";

  // Style variants for icon container
  const iconStyles = {
    default: "bg-background shadow-soft border-border/50 text-foreground",
    blueprint: "bg-white/10 border-white/20 text-white shadow-lg shadow-black/10",
    warm: "bg-white/10 border-white/15 text-white shadow-lg shadow-orange-900/10",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.3 }}
      className={cn("flex items-center gap-3 mb-8", className)}
    >
      <div className={cn(
        "p-2.5 rounded-xl border",
        iconStyles[variant]
      )}>
        {config.icon}
      </div>
      <h2 className={cn(
        "text-2xl md:text-3xl font-display font-bold tracking-tight",
        isSpecialZone ? "text-white" : "text-foreground"
      )}>
        {config.title}
      </h2>
      {action && (
        <div className="ml-auto">
          {action}
        </div>
      )}
    </motion.div>
  );
}
