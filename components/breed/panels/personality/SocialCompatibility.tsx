"use client";

import { motion } from "framer-motion";
import { Baby, Dog, Cat, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SocialCompatibilityProps {
  childrenRating: number | null | undefined;
  dogsRating: number | null | undefined;
  catsRating: number | null | undefined;
  strangersRating: number | null | undefined;
  className?: string;
}

interface CompatibilityRowProps {
  icon: React.ReactNode;
  iconColor: string;
  label: string;
  rating: number;
  interpretation: string;
  delay?: number;
}

const getChildrenInterpretation = (rating: number): string => {
  if (rating >= 5) return "Naturally gentle and patient with kids of all ages";
  if (rating >= 4) return "Great with children, especially when raised together";
  if (rating >= 3) return "Good with older, respectful children";
  if (rating >= 2) return "Better suited for homes with teenagers or adults";
  return "Best suited for homes without young children";
};

const getDogsInterpretation = (rating: number): string => {
  if (rating >= 5) return "Loves the company of other dogs, very social";
  if (rating >= 4) return "Generally friendly with other dogs";
  if (rating >= 3) return "Selective with dog friends, needs proper introductions";
  if (rating >= 2) return "May prefer being the only dog";
  return "Does best as the sole canine in the household";
};

const getCatsInterpretation = (rating: number): string => {
  if (rating >= 5) return "Peaceful coexistence with cats is typical";
  if (rating >= 4) return "Can live with cats, especially if raised together";
  if (rating >= 3) return "May tolerate cats with proper introduction";
  if (rating >= 2) return "High chase instinct, careful supervision needed";
  return "Not recommended for homes with cats";
};

const getStrangersInterpretation = (rating: number): string => {
  if (rating >= 5) return "Welcomes everyone with open paws";
  if (rating >= 4) return "Friendly and approachable with new people";
  if (rating >= 3) return "Warms up after a proper introduction";
  if (rating >= 2) return "Reserved and watchful around strangers";
  return "Cautious and protective, needs time to trust";
};

function CompatibilityRow({ icon, iconColor, label, rating, interpretation, delay = 0 }: CompatibilityRowProps) {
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
 * SocialCompatibility - Shows how well the breed gets along with children, dogs, cats, and strangers.
 * Warm, friendly design with icon-based rows and interpretive text.
 */
export default function SocialCompatibility({ 
  childrenRating, 
  dogsRating, 
  catsRating, 
  strangersRating,
  className 
}: SocialCompatibilityProps) {
  const hasAnyRating = childrenRating || dogsRating || catsRating || strangersRating;
  
  if (!hasAnyRating) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className={cn("border-0 shadow-soft bg-gradient-to-br from-card to-rose-500/5", className)}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <div className="p-1.5 rounded-lg bg-rose-500/10">
              <Users className="w-4 h-4 text-rose-500" />
            </div>
            Social Compatibility
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-5">
          {childrenRating && (
            <CompatibilityRow
              icon={<Baby className="w-4 h-4" />}
              iconColor="oklch(0.65 0.18 25)"
              label="With Children"
              rating={childrenRating}
              interpretation={getChildrenInterpretation(childrenRating)}
              delay={0}
            />
          )}
          {dogsRating && (
            <CompatibilityRow
              icon={<Dog className="w-4 h-4" />}
              iconColor="oklch(0.60 0.15 45)"
              label="With Other Dogs"
              rating={dogsRating}
              interpretation={getDogsInterpretation(dogsRating)}
              delay={0.05}
            />
          )}
          {catsRating && (
            <CompatibilityRow
              icon={<Cat className="w-4 h-4" />}
              iconColor="oklch(0.62 0.16 320)"
              label="With Cats"
              rating={catsRating}
              interpretation={getCatsInterpretation(catsRating)}
              delay={0.1}
            />
          )}
          {strangersRating && (
            <CompatibilityRow
              icon={<Users className="w-4 h-4" />}
              iconColor="oklch(0.58 0.14 260)"
              label="With Strangers"
              rating={strangersRating}
              interpretation={getStrangersInterpretation(strangersRating)}
              delay={0.15}
            />
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
