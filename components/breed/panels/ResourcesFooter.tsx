"use client";

import { motion } from "framer-motion";
import { 
  DollarSign, 
  TrendingUp, 
  Award, 
  AlertTriangle, 
  Heart, 
  Building2, 
  ShoppingBag,
  Star,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Breed } from "../shared/types";

interface ResourcesFooterProps {
  breed: Breed;
  className?: string;
}

export default function ResourcesFooter({ breed, className }: ResourcesFooterProps) {
  const hasPricing = breed.price_range_min || breed.price_range_max;
  const hasPopularity = breed.popularity_rank || breed.popularity_level;
  const hasRecognition = breed.kennel_club_recognition && breed.kennel_club_recognition.length > 0;
  const hasKennelClubGroups = breed.akc_group || breed.fci_group || breed.ukc_group;
  const hasResources = breed.rescue_groups || breed.breed_organizations;
  const hasBuyerInfo = breed.buyer_considerations;
  const hasVulnerable = breed.is_vulnerable_breed;
  const hasCommunityRating = breed.community_rating;

  // Check if we have any resources to show
  const hasAnyData = hasPricing || hasPopularity || hasRecognition || hasKennelClubGroups ||
    hasResources || hasBuyerInfo || hasVulnerable || hasCommunityRating;

  if (!hasAnyData) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("space-y-6", className)}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Price Range */}
        {hasPricing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-0 shadow-soft h-full bg-gradient-to-br from-card to-emerald-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-display">
                  <DollarSign className="w-5 h-5 text-emerald-500" />
                  Typical Price Range
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-display font-bold text-emerald-600 dark:text-emerald-400">
                  ${breed.price_range_min?.toLocaleString() || "?"} – ${breed.price_range_max?.toLocaleString() || "?"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  For a puppy from a reputable breeder
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Popularity */}
        {hasPopularity && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
          >
            <Card className="border-0 shadow-soft h-full bg-gradient-to-br from-card to-blue-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-display">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  Popularity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {breed.popularity_rank && (
                  <p className="text-2xl font-display font-bold text-blue-600 dark:text-blue-400">
                    #{breed.popularity_rank}
                  </p>
                )}
                {breed.popularity_level && !breed.popularity_rank && (
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star 
                        key={i} 
                        className={cn(
                          "w-5 h-5",
                          i <= (breed.popularity_level || 0) 
                            ? "text-blue-500 fill-blue-500" 
                            : "text-muted"
                        )} 
                      />
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  {breed.popularity_rank 
                    ? `Most popular breed ranking`
                    : `Popularity level: ${breed.popularity_level}/5`}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Community Rating */}
        {hasCommunityRating && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-0 shadow-soft h-full bg-gradient-to-br from-card to-amber-500/5">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-display">
                  <Users className="w-5 h-5 text-amber-500" />
                  Community Rating
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-display font-bold text-amber-600 dark:text-amber-400">
                    {breed.community_rating}/5
                  </p>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star 
                        key={i} 
                        className={cn(
                          "w-4 h-4",
                          i <= (breed.community_rating || 0) 
                            ? "text-amber-500 fill-amber-500" 
                            : "text-muted"
                        )} 
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Based on owner experiences
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Vulnerable Breed Warning */}
        {hasVulnerable && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="border-0 shadow-soft h-full bg-gradient-to-br from-card to-amber-500/10 border-amber-500/20">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-display text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-5 h-5" />
                  Vulnerable Breed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This breed is considered vulnerable with declining registration numbers. 
                  Consider supporting responsible breeders to help preserve this breed.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Kennel Club Recognition - Detailed Groups */}
      {hasKennelClubGroups && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-soft">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg font-display">
                <Award className="w-5 h-5 text-primary" />
                Kennel Club Recognition
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {breed.akc_group && (
                  <KennelClubBadge 
                    club="AKC" 
                    fullName="American Kennel Club"
                    group={breed.akc_group}
                    color="var(--rating-3)"
                  />
                )}
                {breed.fci_group && (
                  <KennelClubBadge 
                    club="FCI" 
                    fullName="Fédération Cynologique"
                    group={breed.fci_group}
                    color="var(--rating-2)"
                  />
                )}
                {breed.ukc_group && (
                  <KennelClubBadge 
                    club="UKC" 
                    fullName="United Kennel Club"
                    group={breed.ukc_group}
                    color="var(--rating-4)"
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Kennel Club Recognition - Simple List (fallback) */}
      {hasRecognition && !hasKennelClubGroups && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-soft">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg font-display">
                <Award className="w-5 h-5 text-primary" />
                Kennel Club Recognition
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {breed.kennel_club_recognition?.map((club, index) => (
                  <span
                    key={index}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-sm font-medium",
                      "bg-primary/10 text-primary border border-primary/20"
                    )}
                  >
                    {club}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Resources Grid */}
      {hasResources && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Rescue Groups */}
          {breed.rescue_groups && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Card className="border-0 shadow-soft h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base font-display">
                    <Heart className="w-5 h-5 text-pink-500" />
                    Rescue Organizations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-line">
                    {breed.rescue_groups}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Breed Organizations */}
          {breed.breed_organizations && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-0 shadow-soft h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base font-display">
                    <Building2 className="w-5 h-5 text-blue-500" />
                    Breed Clubs & Organizations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-line">
                    {breed.breed_organizations}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      )}

      {/* Buyer Considerations */}
      {hasBuyerInfo && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <Card className="border-0 shadow-soft bg-gradient-to-br from-card to-violet-500/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg font-display">
                <ShoppingBag className="w-5 h-5 text-violet-500" />
                Buyer Considerations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {breed.buyer_considerations}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}

// Kennel Club Badge Component
function KennelClubBadge({
  club,
  fullName,
  group,
  color,
}: {
  club: string;
  fullName: string;
  group: string;
  color: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="p-4 rounded-xl border-2 transition-all"
      style={{
        borderColor: color,
        backgroundColor: `color-mix(in oklch, ${color} 8%, transparent)`,
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span 
          className="px-2 py-0.5 rounded text-xs font-bold"
          style={{ backgroundColor: color, color: 'white' }}
        >
          {club}
        </span>
      </div>
      <p className="text-xs text-muted-foreground mb-1">{fullName}</p>
      <p className="font-semibold text-sm">{group}</p>
    </motion.div>
  );
}

