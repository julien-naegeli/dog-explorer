"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { Breed } from "../shared/types";

interface TrainabilityPanelProps {
  breed: Breed;
  className?: string;
}

// Capability configuration with icons and descriptions
const CAPABILITIES: Array<{
  key: keyof Breed;
  label: string;
  icon: string;
  description: string;
}> = [
  { key: "capability_service_dog", label: "Service Dog", icon: "/images/medal.png", description: "Trained to assist people with disabilities" },
  { key: "capability_therapy_dog", label: "Therapy Dog", icon: "/icons/therapy_dog.png", description: "Provides emotional support and comfort" },
  { key: "capability_search_rescue", label: "Search & Rescue", icon: "/images/rescue_sled.png", description: "Locates missing people in emergencies" },
  { key: "capability_scent_detection", label: "Scent Detection", icon: "/images/bloodhound.png", description: "Detects specific scents like drugs or explosives" },
  { key: "capability_guard_dog", label: "Guard Dog", icon: "/images/blue_shield.png", description: "Protects property and family members" },
  { key: "capability_herding", label: "Herding", icon: "/images/sheep.png", description: "Manages and moves livestock" },
  { key: "capability_hunting", label: "Hunting", icon: "/images/axe_target.png", description: "Assists in hunting and retrieving game" },
  { key: "capability_draft_work", label: "Draft Work", icon: "/images/dog_sled.png", description: "Pulls carts and hauls heavy loads" },
  { key: "capability_maritime_work", label: "Maritime Work", icon: "/images/sailboat.png", description: "Assists in water rescue and maritime tasks" },
  { key: "capability_military_history", label: "Military Heritage", icon: "/images/dog_tags.png", description: "Historically used in military operations" },
];

/**
 * Block-based rating visualization with icon
 */
function BlockRating({ 
  label, 
  value, 
  icon,
  maxValue = 5 
}: { 
  label: string; 
  value: number; 
  icon: string;
  maxValue?: number;
}) {
  const filledBlocks = Math.round(value);
  
  return (
    <div className="flex items-center gap-3 py-2">
      {/* Icon */}
      <div className="w-14 h-14 flex-shrink-0">
        <Image
          src={icon}
          alt={label}
          width={56}
          height={56}
          className="object-contain"
          unoptimized
        />
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Label */}
        <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
          {label}
        </div>
        
        {/* Rating row */}
        <div className="flex items-center justify-between gap-4">
          {/* Wide blocks/pills */}
          <div className="flex gap-1.5 flex-1">
            {Array.from({ length: maxValue }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "flex-1 h-3 rounded-sm",
                  i < filledBlocks 
                    ? "bg-violet-500/70" 
                    : "bg-foreground/[0.08]"
                )}
              />
            ))}
          </div>
          
          {/* Score */}
          <span className="font-display font-semibold text-foreground shrink-0 ml-3">
            {value}<span className="text-muted-foreground font-normal">/{maxValue}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function TrainabilityPanel({ breed, className }: TrainabilityPanelProps) {
  const hasMetrics = breed.rating_trainability || breed.rating_intelligence || breed.rating_mental_stimulation_needs;
  const hasTrainingText = breed.text_training;

  // Get active capabilities
  const activeCapabilities = CAPABILITIES.filter(cap => breed[cap.key] === true);
  const hasCapabilities = activeCapabilities.length > 0;

  // Split training text for optional first sentence emphasis
  const formatTrainingText = (text: string) => {
    const firstPeriod = text.indexOf('. ');
    if (firstPeriod === -1) return { first: text, rest: '' };
    return {
      first: text.slice(0, firstPeriod + 1),
      rest: text.slice(firstPeriod + 2)
    };
  };

  const trainingParts = hasTrainingText ? formatTrainingText(breed.text_training!) : null;

  return (
    <div className={cn("space-y-6", className)}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="border-0 shadow-soft rounded-2xl bg-gradient-to-br from-card to-violet-500/5 relative">
          {/* Purple Bookmark - custom shape with rounded corners */}
          <svg 
            className="absolute top-0 right-5 z-10 w-7 h-12 drop-shadow-md"
            viewBox="0 0 24 40"
            preserveAspectRatio="none"
            fill="none"
          >          
            <path 
              d="M2 0C0.895 0 0 0.895 0 2V36C0 36.8 0.9 37.3 1.6 36.8L12 30L22.4 36.8C23.1 37.3 24 36.8 24 36V2C24 0.895 23.105 0 22 0H2Z" 
              className="fill-violet-500"
            />
          </svg>
          <CardContent className="pt-6 pb-8">
            {/* Two-column layout for Cognitive Profile & Training Notes */}
            <div className="grid grid-cols-1 lg:grid-cols-[370px_1fr] gap-8">
              
              {/* Left Column: Cognitive Profile */}
              {hasMetrics && (
                <div>
                  {/* Section label */}
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-4 pb-2 border-b border-border/50">
                    Cognitive Profile
                  </div>
                  
                  {/* Ratings */}
                  <div className="space-y-1">
                    {breed.rating_trainability && (
                      <BlockRating 
                        label="Trainability" 
                        value={breed.rating_trainability}
                        icon="/icons/dog_trainer.png"
                      />
                    )}
                    {breed.rating_intelligence && (
                      <BlockRating 
                        label="Intelligence" 
                        value={breed.rating_intelligence}
                        icon="/icons/brain_legs.png"
                      />
                    )}
                    {breed.rating_mental_stimulation_needs && (
                      <BlockRating 
                        label="Mental Stimulation Needs" 
                        value={breed.rating_mental_stimulation_needs}
                        icon="/icons/dog_agility_hoop.png"
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Right Column: Training Notes */}
              {hasTrainingText && trainingParts && (
                <div className={cn(
                  "lg:border-l lg:border-border/30 lg:pl-8",
                  !hasMetrics && "lg:border-l-0 lg:pl-0"
                )}>
                  {/* Section label */}
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-4 pb-2 border-b border-border/50">
                    Training Notes
                  </div>
                  
                  {/* Training text - same size as temperament */}
                  <div className="max-w-prose">
                    <p className="text-[15px] leading-[1.8] text-muted-foreground">
                      <span className="font-medium text-foreground">{trainingParts.first}</span>
                      {trainingParts.rest && ` ${trainingParts.rest.split('\n\n')[0]}`}
                    </p>
                    
                    {/* Additional paragraphs */}
                    {trainingParts.rest.split('\n\n').slice(1)
                      .filter(paragraph => paragraph.trim())
                      .map((paragraph, i) => (
                        <p key={i} className="text-[15px] leading-[1.8] text-muted-foreground mt-4">
                          {paragraph}
                        </p>
                      ))}
                  </div>
                </div>
              )}

              {/* Fallback if no training text */}
              {!hasTrainingText && hasMetrics && (
                <div className="lg:border-l lg:border-border/30 lg:pl-8">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-4 pb-2 border-b border-border/50">
                    Training Notes
                  </div>
                  <p className="text-[15px] text-muted-foreground/60 italic">
                    No training guide available for this breed.
                  </p>
                </div>
              )}
            </div>

            {/* Working Capabilities Section */}
            {hasCapabilities && (
              <div className="mt-8">
                {/* Section label */}
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-5 pb-2 border-b border-border/50">
                  Working Capabilities
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activeCapabilities.map((cap, index) => (
                    <CapabilityCredential
                      key={cap.key}
                      label={cap.label}
                      icon={cap.icon}
                      description={cap.description}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

/**
 * Compact academic credential card - horizontal layout
 */
function CapabilityCredential({
  label,
  icon,
  description,
  index,
}: {
  label: string;
  icon: string;
  description: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className={cn(
        "group flex items-center gap-3 p-3 rounded-xl",
        "bg-violet-500/[0.04] hover:bg-violet-500/[0.08]",
        "border border-violet-500/10",
        "transition-all duration-200"
      )}
    >
      {/* Icon */}
      <div className="w-12 h-12 flex-shrink-0 transition-transform duration-200 group-hover:scale-105">
        <Image
          src={icon}
          alt={label}
          width={48}
          height={48}
          className="object-contain"
          unoptimized
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Title */}
        <h4 className="font-medium text-[13px] text-foreground leading-tight mb-0.5">
          {label}
        </h4>
        
        {/* Description */}
        <p className="text-[11px] text-muted-foreground leading-snug">
          {description}
        </p>
      </div>
    </motion.div>
  );
}
