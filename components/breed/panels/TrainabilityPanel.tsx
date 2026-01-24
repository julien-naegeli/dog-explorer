"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import type { Breed } from "../shared/types";

interface TrainabilityPanelProps {
  breed: Breed;
  className?: string;
}

/**
 * Block-based rating visualization - wide pills
 */
function BlockRating({ 
  label, 
  value, 
  maxValue = 5 
}: { 
  label: string; 
  value: number; 
  maxValue?: number;
}) {
  const filledBlocks = Math.round(value);
  
  return (
    <div className="py-2">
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
  );
}

export default function TrainabilityPanel({ breed, className }: TrainabilityPanelProps) {
  const hasMetrics = breed.rating_trainability || breed.rating_intelligence || breed.rating_mental_stimulation_needs;
  const hasTrainingText = breed.text_training;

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
            {/* Two-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
              
              {/* Left Column: Cognitive Profile */}
              {hasMetrics && (
                <div>
                  {/* Section label */}
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-4 pb-2 border-b border-border/50">
                    Cognitive Profile
                  </div>
                  
                  {/* Ratings */}
                  <div className="space-y-0">
                    {breed.rating_trainability && (
                      <BlockRating 
                        label="Trainability" 
                        value={breed.rating_trainability} 
                      />
                    )}
                    {breed.rating_intelligence && (
                      <BlockRating 
                        label="Intelligence" 
                        value={breed.rating_intelligence} 
                      />
                    )}
                    {breed.rating_mental_stimulation_needs && (
                      <BlockRating 
                        label="Mental Stimulation Needs" 
                        value={breed.rating_mental_stimulation_needs} 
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
                    {trainingParts.rest.split('\n\n').slice(1).map((paragraph, i) => (
                      paragraph.trim() && (
                        <p key={i} className="text-[15px] leading-[1.8] text-muted-foreground mt-4">
                          {paragraph}
                        </p>
                      )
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
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
