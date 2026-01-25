"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import SlidingTabs from "@/components/ui/sliding-tabs";
import CompactBreedHeader from "./CompactBreedHeader";
import { cn } from "@/lib/utils";
import { 
  Info, 
  Ruler, 
  Heart, 
  GraduationCap,
  Dumbbell,
  Stethoscope, 
  Scissors, 
  Home, 
  BookOpen
} from "lucide-react";

export interface TabConfig {
  key: string;
  label: string;
  icon: React.ReactNode;
}

export const BREED_TABS: TabConfig[] = [
  { key: "overview", label: "Overview", icon: <Info className="w-4 h-4" /> },
  { key: "physical", label: "Physical", icon: <Ruler className="w-4 h-4" /> },
  { key: "personality", label: "Personality", icon: <Heart className="w-4 h-4" /> },
  { key: "trainability", label: "Trainability", icon: <GraduationCap className="w-4 h-4" /> },
  { key: "exercise", label: "Exercise", icon: <Dumbbell className="w-4 h-4" /> },
  { key: "health", label: "Health", icon: <Stethoscope className="w-4 h-4" /> },
  { key: "grooming", label: "Grooming", icon: <Scissors className="w-4 h-4" /> },
  { key: "living", label: "Lifestyle", icon: <Home className="w-4 h-4" /> },
  { key: "resources", label: "Resources", icon: <BookOpen className="w-4 h-4" /> },
];

interface BreedTabNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  showCompactHeader?: boolean;
  breedName?: string;
  breedImage?: string | null;
  className?: string;
}

export default function BreedTabNav({
  activeTab,
  onTabChange,
  showCompactHeader = false,
  breedName = "",
  breedImage = null,
  className,
}: BreedTabNavProps) {
  const activeIndex = BREED_TABS.findIndex((tab) => tab.key === activeTab);

  const items = BREED_TABS.map((tab) => ({
    key: tab.key,
    label: tab.label,
    icon: tab.icon,
  }));

  return (
    <motion.nav 
      layout
      className={cn(
        "flex items-center gap-3 flex-wrap justify-start",
        className
      )}
      transition={{
        layout: { type: "tween", duration: 0.5, ease: [0.32, 0.72, 0, 1] }
      }}
      aria-label="Breed information sections"
    >
      {/* Compact breed header - shows when scrolled past hero or on non-overview tabs */}
      {/* No AnimatePresence - layoutId handles the shared element animation */}
      {showCompactHeader && breedName && (
        <CompactBreedHeader
          breedName={breedName}
          breedImage={breedImage}
        />
      )}

      {/* Tabs - left-aligned next to the image */}
      <motion.div
        layout
        className="min-w-0"
        transition={{
          layout: { type: "tween", duration: 0.5, ease: [0.32, 0.72, 0, 1] }
        }}
      >
        <SlidingTabs
          items={items}
          activeIndex={activeIndex >= 0 ? activeIndex : 0}
          onChange={(index) => onTabChange(BREED_TABS[index].key)}
          showPanels={false}
          tabsClassName="flex-wrap justify-start"
        />
      </motion.div>
    </motion.nav>
  );
}

// Hook for managing tab state with URL sync
export function useBreedTabs(defaultTab: string = "overview") {
  const [activeTab, setActiveTab] = useState(defaultTab);
  return { activeTab, setActiveTab };
}

