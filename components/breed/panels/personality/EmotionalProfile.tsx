"use client";

import { motion } from "framer-motion";
import { Heart, Sparkles, HeartHandshake, Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EmotionalProfileProps {
  playfulnessRating?: number | null | undefined;
  affectionRating: number | null | undefined;
  sensitivityRating: number | null | undefined;
  friendlinessRating: number | null | undefined;
  className?: string;
}

interface EmotionalRowProps {
  icon: React.ReactNode;
  iconColor: string;
  label: string;
  rating: number;
  interpretation: string;
  delay?: number;
}

const getPlayfulnessInterpretation = (rating: number): string => {
  if (rating >= 5) return "Always ready for games, maintains puppy-like enthusiasm";
  if (rating >= 4) return "Loves regular play sessions and interactive activities";
  if (rating >= 3) return "Enjoys play in moderation, knows when to settle";
  if (rating >= 2) return "Prefers calm activities over active play";
  return "A mellow companion who values quiet time together";
};

const getAffectionInterpretation = (rating: number): string => {
  if (rating >= 5) return "Craves cuddles and follows you room to room";
  if (rating >= 4) return "Very affectionate, enjoys bonding time with family";
  if (rating >= 3) return "Shows love in their own way, appreciates companionship";
  if (rating >= 2) return "Independent but bonds with their chosen person";
  return "Self-sufficient, content with less physical affection";
};

const getSensitivityInterpretation = (rating: number): string => {
  if (rating >= 5) return "Highly attuned to emotions, needs gentle handling";
  if (rating >= 4) return "Sensitive to changes in routine and tone of voice";
  if (rating >= 3) return "Moderately adaptable to household changes";
  if (rating >= 2) return "Fairly resilient and easygoing about disruptions";
  return "Very laid-back, takes everything in stride";
};

const getFriendlinessInterpretation = (rating: number): string => {
  if (rating >= 5) return "Radiates warmth to everyone, a true social butterfly";
  if (rating >= 4) return "Generally warm and welcoming to people and animals";
  if (rating >= 3) return "Friendly once comfortable in a situation";
  if (rating >= 2) return "Selective about who they warm up to";
  return "Reserved nature, bonds deeply with chosen few";
};

function EmotionalRow({ icon, iconColor, label, rating, interpretation, delay = 0 }: EmotionalRowProps) {
  const percentage = (rating / 5) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
      className="space-y-2"
    >
      <div className="flex items-center gap-3">
        {/* Icon */}
        <div 
          className="p-2 rounded-xl shrink-0"
          style={{ 
            backgroundColor: `color-mix(in oklch, ${iconColor} 15%, transparent)`,
          }}
        >
          <span style={{ color: iconColor }}>{icon}</span>
        </div>
        
        {/* Label and bar */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium">{label}</span>
            <span 
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ 
                backgroundColor: `color-mix(in oklch, ${iconColor} 15%, transparent)`,
                color: iconColor
              }}
            >
              {rating}/5
            </span>
          </div>
          
          {/* Bar */}
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: iconColor }}
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ 
                delay: delay + 0.1,
                type: "spring",
                stiffness: 80,
                damping: 20
              }}
            />
          </div>
        </div>
      </div>
      
      {/* Interpretation */}
      <p className="text-xs text-muted-foreground pl-12">
        {interpretation}
      </p>
    </motion.div>
  );
}

/**
 * EmotionalProfile - Displays playfulness, affection, sensitivity, and friendliness.
 * Styled the same as SocialCompatibility with row-based layout.
 */
export default function EmotionalProfile({ 
  playfulnessRating,
  affectionRating, 
  sensitivityRating, 
  friendlinessRating,
  className 
}: EmotionalProfileProps) {
  const hasAnyRating = playfulnessRating || affectionRating || sensitivityRating || friendlinessRating;
  
  if (!hasAnyRating) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className={cn("border-0 shadow-soft bg-gradient-to-br from-card to-amber-500/5", className)}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <div className="p-1.5 rounded-lg bg-amber-500/10">
              <Heart className="w-4 h-4 text-amber-600" />
            </div>
            Emotional Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-5">
          {/* Playfulness - first row */}
          {playfulnessRating && (
            <EmotionalRow
              icon={<Gamepad2 className="w-4 h-4" />}
              iconColor="oklch(0.65 0.18 45)"
              label="Playfulness"
              rating={playfulnessRating}
              interpretation={getPlayfulnessInterpretation(playfulnessRating)}
              delay={0}
            />
          )}
          {affectionRating && (
            <EmotionalRow
              icon={<Heart className="w-4 h-4" />}
              iconColor="oklch(0.65 0.18 15)"
              label="Affection with Family"
              rating={affectionRating}
              interpretation={getAffectionInterpretation(affectionRating)}
              delay={0.05}
            />
          )}
          {sensitivityRating && (
            <EmotionalRow
              icon={<Sparkles className="w-4 h-4" />}
              iconColor="oklch(0.60 0.16 280)"
              label="Sensitivity Level"
              rating={sensitivityRating}
              interpretation={getSensitivityInterpretation(sensitivityRating)}
              delay={0.1}
            />
          )}
          {friendlinessRating && (
            <EmotionalRow
              icon={<HeartHandshake className="w-4 h-4" />}
              iconColor="oklch(0.62 0.16 160)"
              label="Overall Friendliness"
              rating={friendlinessRating}
              interpretation={getFriendlinessInterpretation(friendlinessRating)}
              delay={0.15}
            />
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
