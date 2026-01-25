"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { 
  Building, 
  Timer, 
  Home,
  TreePine,
  Briefcase,
  Moon,
  Volume2,
  Compass,
  Fence,
  Droplets,
  Wind,
  Rabbit,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Breed } from "../shared/types";
import {
  AdaptabilityScore,
  EnvironmentPills,
  ClimateCard,
  ExpandableLivingGuide,
  CompactSection,
  RatingRow,
  type EnvironmentType,
  type EnvironmentStatus,
} from "./living";

// Environment order for directional animations
const ENVIRONMENT_ORDER: EnvironmentType[] = ["urban", "suburban", "rural"];
const AUTO_ROTATE_INTERVAL = 7000; // 7 seconds per environment

interface LivingPanelProps {
  breed: Breed;
  className?: string;
}

const ENVIRONMENT_CONFIG: Record<EnvironmentType, {
  image: string;
  idealTitle: string;
  suitableTitle: string;
  idealSubtitle: string;
  suitableSubtitle: string;
  accent: string;
}> = {
  urban: {
    image: "/images/urban.png",
    idealTitle: "Perfect for City Living",
    suitableTitle: "Adaptable to City Life",
    idealSubtitle: "Thrives in urban environments",
    suitableSubtitle: "Can adapt to apartment living with proper exercise",
    accent: "from-blue-500/20 to-blue-600/10",
  },
  suburban: {
    image: "/images/suburban.png",
    idealTitle: "Made for Suburban Life",
    suitableTitle: "Suitable for Suburban Living",
    idealSubtitle: "Ideal for homes with yards",
    suitableSubtitle: "Does well in suburban settings with outdoor access",
    accent: "from-emerald-500/20 to-emerald-600/10",
  },
  rural: {
    image: "/images/rural.png",
    idealTitle: "Born for Country Living",
    suitableTitle: "Can Thrive in the Country",
    idealSubtitle: "Needs space to roam",
    suitableSubtitle: "Adapts well to rural environments with room to explore",
    accent: "from-amber-500/20 to-amber-600/10",
  },
};

export default function LivingPanel({ breed, className }: LivingPanelProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [hoveredEnvironment, setHoveredEnvironment] = useState<EnvironmentType | null>(null);
  const [autoRotateIndex, setAutoRotateIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timerProgress, setTimerProgress] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const prevEnvIndexRef = useRef<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressRef = useRef<NodeJS.Timeout | null>(null);

  // Memoized: Determine ideal environments (can have multiple)
  const idealEnvironments = useMemo(() => {
    const ideal = new Set<EnvironmentType>();
    
    // Use new boolean columns if available
    if (breed.living_ideal_urban !== null || breed.living_ideal_suburban !== null || breed.living_ideal_rural !== null) {
      if (breed.living_ideal_urban) ideal.add("urban");
      if (breed.living_ideal_suburban) ideal.add("suburban");
      if (breed.living_ideal_rural) ideal.add("rural");
      return ideal;
    }
    
    // Fallback to old logic for backwards compatibility
    if (breed.living_environment) {
      if (breed.living_environment === "town") ideal.add("urban");
      else if (breed.living_environment === "country") ideal.add("rural");
      else ideal.add("suburban"); // "either" defaults to suburban
    } else {
      // Last resort: infer from ratings
      const apartmentRating = breed.rating_apartment_suitability || 0;
      const isHighEnergy = (breed.rating_energy_level || 0) >= 4;
      const isLargeBreed = breed.size_category === "large" || breed.size_category === "giant";
      
      if (isHighEnergy || isLargeBreed || apartmentRating <= 2) ideal.add("rural");
      else if (apartmentRating >= 3 && apartmentRating < 4) ideal.add("suburban");
      else if (apartmentRating >= 4 && !isHighEnergy && !isLargeBreed) ideal.add("urban");
      else ideal.add("suburban");
    }
    
    return ideal;
  }, [
    breed.living_ideal_urban,
    breed.living_ideal_suburban,
    breed.living_ideal_rural,
    breed.living_environment,
    breed.rating_apartment_suitability,
    breed.rating_energy_level,
    breed.size_category,
  ]);

  // Memoized: Determine suitable environments
  const suitableEnvironments = useMemo(() => {
    const suitable = new Set<EnvironmentType>();
    
    // Use new boolean columns if available
    if (breed.living_suitable_urban !== null || breed.living_suitable_suburban !== null || breed.living_suitable_rural !== null) {
      if (breed.living_suitable_urban) suitable.add("urban");
      if (breed.living_suitable_suburban) suitable.add("suburban");
      if (breed.living_suitable_rural) suitable.add("rural");
      return suitable;
    }
    
    // Fallback to old logic for backwards compatibility
    if (breed.living_environment === "either") {
      suitable.add("urban");
      suitable.add("suburban");
      suitable.add("rural");
    } else if (breed.living_environment === "country") {
      suitable.add("rural");
      const apartmentRating = breed.rating_apartment_suitability || 0;
      if (apartmentRating >= 3) suitable.add("suburban");
      if (apartmentRating >= 4) suitable.add("urban");
    } else if (breed.living_environment === "town") {
      suitable.add("urban");
      suitable.add("suburban");
      suitable.add("rural");
    } else {
      suitable.add("suburban");
      suitable.add("rural");
      const apartmentRating = breed.rating_apartment_suitability || 0;
      if (apartmentRating >= 4) suitable.add("urban");
    }
    
    return suitable;
  }, [
    breed.living_suitable_urban,
    breed.living_suitable_suburban,
    breed.living_suitable_rural,
    breed.living_environment,
    breed.rating_apartment_suitability,
  ]);
  
  // Primary environment for initial display (first ideal in order)
  const primaryEnvironment: EnvironmentType = useMemo(() => {
    if (idealEnvironments.has("urban")) return "urban";
    if (idealEnvironments.has("suburban")) return "suburban";
    if (idealEnvironments.has("rural")) return "rural";
    return "suburban";
  }, [idealEnvironments]);
  
  // Get list of suitable environments for auto-rotation, starting with ideal environments
  const suitableEnvList = useMemo(() => {
    const suitable = ENVIRONMENT_ORDER.filter(env => suitableEnvironments.has(env));
    // Reorder to start with primary/ideal environment
    const primaryIndex = suitable.indexOf(primaryEnvironment);
    if (primaryIndex > 0) {
      // Rotate array to start with primary environment
      return [...suitable.slice(primaryIndex), ...suitable.slice(0, primaryIndex)];
    }
    return suitable;
  }, [suitableEnvironments, primaryEnvironment]);
  
  // Auto-rotate environment (when not hovered)
  const autoRotateEnv = suitableEnvList[autoRotateIndex % suitableEnvList.length] ?? primaryEnvironment;
  
  // Current display environment (hovered takes priority, then auto-rotate)
  const displayEnvironment = hoveredEnvironment ?? autoRotateEnv;
  const displayConfig = ENVIRONMENT_CONFIG[displayEnvironment];
  
  // Compute slide direction based on environment index change
  const currentEnvIndex = ENVIRONMENT_ORDER.indexOf(displayEnvironment);
  const slideDirection = currentEnvIndex > prevEnvIndexRef.current ? 1 : -1;
  
  // Update ref after computing direction (will be used on next render)
  useEffect(() => {
    prevEnvIndexRef.current = currentEnvIndex;
  }, [currentEnvIndex]);
  
  // Intersection Observer for visibility
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.3 }
    );
    
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  
  // Auto-rotation timer
  useEffect(() => {
    if (!isVisible || isPaused || hoveredEnvironment || suitableEnvList.length <= 1 || prefersReducedMotion) {
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
      return;
    }
    
    setTimerProgress(0);
    
    progressRef.current = setInterval(() => {
      setTimerProgress(prev => {
        const next = prev + (50 / AUTO_ROTATE_INTERVAL) * 100;
        return next >= 100 ? 100 : next;
      });
    }, 50);
    
    timerRef.current = setInterval(() => {
      setAutoRotateIndex(prev => prev + 1);
      setTimerProgress(0);
    }, AUTO_ROTATE_INTERVAL);
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, [isVisible, isPaused, hoveredEnvironment, suitableEnvList.length, prefersReducedMotion]);
  
  // Handle hover - pause rotation
  const handleHover = useCallback((env: EnvironmentType | null) => {
    setHoveredEnvironment(env);
    if (env) {
      setTimerProgress(0);
    }
  }, []);
  
  // Memoized: Get status for each environment
  const getEnvironmentStatus = useCallback((env: EnvironmentType): EnvironmentStatus => {
    if (env === displayEnvironment) return "selected";
    if (idealEnvironments.has(env)) return "ideal";
    if (suitableEnvironments.has(env)) return "suitable";
    return "not-suitable";
  }, [displayEnvironment, idealEnvironments, suitableEnvironments]);
  
  // Check if the displayed environment is ideal or just suitable
  const isDisplayIdeal = idealEnvironments.has(displayEnvironment);
  
  // Get title and subtitle based on whether displayed environment is ideal
  const displayTitle = isDisplayIdeal ? displayConfig.idealTitle : displayConfig.suitableTitle;
  const displaySubtitle = isDisplayIdeal ? displayConfig.idealSubtitle : displayConfig.suitableSubtitle;

  // Data availability checks
  const hasLivingConditions = breed.rating_apartment_suitability || 
    breed.rating_office_friendly || breed.rating_sleeping_needs;
  
  const hasWeatherRatings = breed.rating_cold_weather_tolerance || 
    breed.rating_hot_weather_tolerance;

  const hasHouseholdFactors = breed.rating_drooling_level || 
    breed.rating_stinkiness || breed.rating_tolerates_being_alone;

  // Instincts & Behavior includes both behavioral traits and natural instincts
  const hasInstinctsAndBehavior = breed.rating_barking_level != null || 
    breed.rating_wanderlust != null || breed.rating_territorial != null ||
    breed.rating_prey_drive != null || breed.rating_watchdog_instinct != null;

  const hasBottomSection = hasLivingConditions || hasInstinctsAndBehavior || hasHouseholdFactors;
  const hasSecondaryRow = hasWeatherRatings || breed.text_living_needs;

  const hasContent = hasBottomSection || hasSecondaryRow;

  if (!hasContent) return null;

  return (
    <div ref={sectionRef} className={cn("space-y-4", className)}>
      {/* Main Environment Card */}
      <div 
        className="relative rounded-2xl overflow-hidden min-h-[400px]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Background Images - directional slide animation */}
        <div className="absolute inset-0">
          {/* Preload all environment images to prevent loading delay on switch */}
          <div className="hidden">
            {ENVIRONMENT_ORDER.map((env) => (
              <Image
                key={env}
                src={ENVIRONMENT_CONFIG[env].image}
                alt=""
                fill
                priority
              />
            ))}
          </div>
          
          <AnimatePresence initial={false} mode="popLayout" custom={slideDirection}>
            <motion.div
              key={displayEnvironment}
              custom={slideDirection}
              className="absolute inset-0"
              initial="enter"
              animate="center"
              exit="exit"
              variants={{
                enter: (dir: number) => ({
                  opacity: prefersReducedMotion ? 1 : 0,
                  x: prefersReducedMotion ? 0 : `${dir * 10}%`,
                }),
                center: {
                  opacity: 1,
                  x: 0,
                },
                exit: (dir: number) => ({
                  opacity: 0,
                  x: prefersReducedMotion ? 0 : `${dir * -10}%`,
                }),
              }}
              transition={{ 
                duration: prefersReducedMotion ? 0 : 0.5, 
                ease: [0.32, 0.72, 0, 1]
              }}
            >
              <Image
                src={displayConfig.image}
                alt={displayConfig.idealTitle}
                fill
                className="object-cover object-center"
                priority
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
          <div className={cn("absolute inset-0 bg-gradient-to-br opacity-40 transition-all duration-300", displayConfig.accent)} />
        </div>

        {/* Content - Two Column Layout */}
        <div className="relative z-10 p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:gap-8">
            {/* Left Column - Hero & Badges */}
            <div className="flex-1 min-w-0">
              {/* Hero Header */}
              <motion.div
                initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="mb-4"
              >
                <AnimatePresence mode="wait">
                  <motion.h2
                    key={displayTitle}
                    className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight"
                    initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                  >
                    {displayTitle}
                  </motion.h2>
                </AnimatePresence>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={displaySubtitle}
                    className="text-white/70 mt-1 md:mt-2 text-base md:text-lg"
                    initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.15 }}
                  >
                    {displaySubtitle}
                  </motion.p>
                </AnimatePresence>
              </motion.div>

              {/* Environment Pills */}
              <motion.div
                initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mb-6 lg:mb-0"
              >
                <EnvironmentPills
                  environments={[
                    { type: "urban", icon: <Building className="w-4 h-4" />, label: "Urban", status: getEnvironmentStatus("urban") },
                    { type: "suburban", icon: <Home className="w-4 h-4" />, label: "Suburban", status: getEnvironmentStatus("suburban") },
                    { type: "rural", icon: <TreePine className="w-4 h-4" />, label: "Rural", status: getEnvironmentStatus("rural") },
                  ]}
                  selectedEnv={displayEnvironment}
                  onHover={handleHover}
                  timerProgress={timerProgress}
                  showTimer={suitableEnvList.length > 1 && !hoveredEnvironment && isVisible && !prefersReducedMotion}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </motion.div>
            </div>

            {/* Right Column - Adaptability & Sections */}
            {(breed.rating_overall_adaptability || hasBottomSection) && (
              <motion.div
                initial={{ opacity: prefersReducedMotion ? 1 : 0, x: prefersReducedMotion ? 0 : 15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="lg:w-72 xl:w-80 flex-shrink-0"
              >
                <div className="backdrop-blur-xl bg-white/[0.08] border border-white/[0.12] rounded-2xl p-4">
                  {/* Adaptability Score */}
                  {breed.rating_overall_adaptability && (
                    <div className="flex items-center justify-between gap-4 mb-4 pb-4 border-b border-white/[0.1]">
                      <div>
                        <p className="text-white/60 text-xs uppercase tracking-wider">Overall</p>
                        <p className="text-white font-medium">Adaptability</p>
                      </div>
                      <AdaptabilityScore value={breed.rating_overall_adaptability} prefersReducedMotion={prefersReducedMotion} />
                    </div>
                  )}

                  {/* Stacked Sections */}
                  {hasBottomSection && (
                    <div className="space-y-4">
                      {/* Living Conditions */}
                      {hasLivingConditions && (
                        <CompactSection title="Living Conditions">
                          {breed.rating_apartment_suitability && (
                            <RatingRow
                              icon={<Building className="w-4 h-4" />}
                              label="Apartment Friendly"
                              value={breed.rating_apartment_suitability}
                              variant="fixed"
                              color="blue"
                            />
                          )}
                          {breed.rating_office_friendly && (
                            <RatingRow
                              icon={<Briefcase className="w-4 h-4" />}
                              label="Office Friendly"
                              value={breed.rating_office_friendly}
                              variant="fixed"
                              color="emerald"
                            />
                          )}
                          {breed.rating_sleeping_needs && (
                            <RatingRow
                              icon={<Moon className="w-4 h-4" />}
                              label="Sleep Requirements"
                              value={breed.rating_sleeping_needs}
                              variant="fixed"
                              color="indigo"
                            />
                          )}
                        </CompactSection>
                      )}

                      {/* Instincts & Behavior */}
                      {hasInstinctsAndBehavior && (
                        <CompactSection title="Instincts & Behavior">
                          {breed.rating_prey_drive != null && (
                            <RatingRow
                              icon={<Rabbit className="w-4 h-4" />}
                              label="Prey Drive"
                              value={breed.rating_prey_drive}
                              variant="dynamic"
                              invert
                            />
                          )}
                          {breed.rating_watchdog_instinct != null && (
                            <RatingRow
                              icon={<Shield className="w-4 h-4" />}
                              label="Watchdog Instinct"
                              value={breed.rating_watchdog_instinct}
                              variant="dynamic"
                            />
                          )}
                          {breed.rating_barking_level != null && (
                            <RatingRow
                              icon={<Volume2 className="w-4 h-4" />}
                              label="Barking Level"
                              value={breed.rating_barking_level}
                              variant="dynamic"
                              invert
                            />
                          )}
                          {breed.rating_wanderlust != null && (
                            <RatingRow
                              icon={<Compass className="w-4 h-4" />}
                              label="Wanderlust"
                              value={breed.rating_wanderlust}
                              variant="dynamic"
                              invert
                            />
                          )}
                          {breed.rating_territorial != null && (
                            <RatingRow
                              icon={<Fence className="w-4 h-4" />}
                              label="Territorial"
                              value={breed.rating_territorial}
                              variant="dynamic"
                            />
                          )}
                        </CompactSection>
                      )}

                      {/* Household Factors */}
                      {hasHouseholdFactors && (
                        <CompactSection title="Household Factors">
                          {breed.rating_tolerates_being_alone != null && (
                            <RatingRow
                              icon={<Timer className="w-4 h-4" />}
                              label="Handles Alone Time"
                              value={breed.rating_tolerates_being_alone}
                              variant="fixed"
                              color="purple"
                            />
                          )}
                          {breed.rating_drooling_level != null && (
                            <RatingRow
                              icon={<Droplets className="w-4 h-4" />}
                              label="Drooling"
                              value={breed.rating_drooling_level}
                              variant="dynamic"
                              invert
                            />
                          )}
                          {breed.rating_stinkiness != null && (
                            <RatingRow
                              icon={<Wind className="w-4 h-4" />}
                              label="Odor Level"
                              value={breed.rating_stinkiness}
                              variant="dynamic"
                              invert
                            />
                          )}
                        </CompactSection>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Climate + Living Guide Row */}
      {hasSecondaryRow && (
        <motion.div
          initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(160px,1fr)_minmax(160px,1fr)_3fr] gap-4"
        >
          {/* Cold Climate Card */}
          {breed.rating_cold_weather_tolerance != null && (
            <ClimateCard
              type="cold"
              value={breed.rating_cold_weather_tolerance}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}

          {/* Hot Climate Card */}
          {breed.rating_hot_weather_tolerance != null && (
            <ClimateCard
              type="hot"
              value={breed.rating_hot_weather_tolerance}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}

          {/* Living Guide Card */}
          {breed.text_living_needs && (
            <ExpandableLivingGuide 
              text={breed.text_living_needs}
              hasWeatherRatings={!!hasWeatherRatings}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}
        </motion.div>
      )}

    </div>
  );
}
