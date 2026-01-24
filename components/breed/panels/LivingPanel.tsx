"use client";

import { motion } from "framer-motion";
import { 
  Building, 
  Timer, 
  Snowflake, 
  Sun, 
  Home,
  TreePine,
  Briefcase,
  Moon,
  MapPin,
  Volume2,
  Compass,
  Users,
  Fence,
  Heart,
  Droplets,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RatingBar } from "@/components/ui/animated-progress-bar";
import RadialGauge from "../shared/RadialGauge";
import type { Breed } from "../shared/types";
import { getFieldPolarity } from "../shared/types";

interface LivingPanelProps {
  breed: Breed;
  className?: string;
}

export default function LivingPanel({ breed, className }: LivingPanelProps) {
  const hasAdaptabilityRatings = breed.rating_apartment_suitability || 
    breed.rating_tolerates_being_alone || breed.rating_office_friendly;
  
  const hasHouseholdRatings = breed.rating_drooling_level || 
    breed.rating_stinkiness || breed.hypoallergenic !== null;
  
  const hasWeatherRatings = breed.rating_cold_weather_tolerance || 
    breed.rating_hot_weather_tolerance;

  const hasBehavioralRatings = breed.rating_barking_level || breed.rating_wanderlust ||
    breed.rating_territorial || breed.rating_family_dog;

  // Determine living environment from data or infer from other fields
  const getLivingEnvironment = () => {
    if (breed.living_environment) {
      return breed.living_environment;
    }
    // Infer from other data
    const isApartmentFriendly = (breed.rating_apartment_suitability || 0) >= 3;
    const isHighEnergy = (breed.rating_energy_level || 0) >= 4;
    const isLargeBreed = breed.size_category === "large" || breed.size_category === "giant";
    
    if (isApartmentFriendly && !isHighEnergy && !isLargeBreed) {
      return "town";
    } else if (isHighEnergy || isLargeBreed) {
      return "country";
    }
    return "either";
  };

  const livingEnv = getLivingEnvironment();

  return (
    <div className={cn("space-y-6", className)}>
      {/* Overall Adaptability */}
      {breed.rating_overall_adaptability && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center py-6"
        >
          <RadialGauge
            value={breed.rating_overall_adaptability}
            size="xl"
            label="Overall Adaptability"
            variant="rating"
          />
        </motion.div>
      )}

      {/* Living Environment Indicator */}
      {livingEnv && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="border-0 shadow-soft bg-gradient-to-br from-card to-emerald-500/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-emerald-500/10">
                  <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-display font-semibold">Ideal Living Environment</h4>
                  <p className="text-xs text-muted-foreground">Based on breed characteristics</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <EnvironmentCard
                  icon={<Building className="w-6 h-6" />}
                  label="Urban / Apartment"
                  selected={livingEnv === "town"}
                  suitable={livingEnv === "town" || livingEnv === "either"}
                />
                <EnvironmentCard
                  icon={<Home className="w-6 h-6" />}
                  label="Suburban / House"
                  selected={livingEnv === "either"}
                  suitable={true}
                />
                <EnvironmentCard
                  icon={<TreePine className="w-6 h-6" />}
                  label="Rural / Country"
                  selected={livingEnv === "country"}
                  suitable={livingEnv === "country" || livingEnv === "either"}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Living Conditions */}
        {hasAdaptabilityRatings && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="border-0 shadow-soft h-full">
              <CardHeader className="pb-2 bg-gradient-to-r from-blue-500/10 to-transparent">
                <CardTitle className="flex items-center gap-2 text-lg font-display">
                  <Building className="w-5 h-5 text-blue-500" />
                  Living Conditions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {breed.rating_apartment_suitability && (
                  <RatingBar
                    value={breed.rating_apartment_suitability}
                    label="Apartment Friendly"
                    icon={<Building className="w-4 h-4" />}
                    iconColor="var(--rating-5)"
                    polarity={getFieldPolarity("rating_apartment_suitability")}
                  />
                )}
                {breed.rating_tolerates_being_alone && (
                  <RatingBar
                    value={breed.rating_tolerates_being_alone}
                    label="Tolerates Being Alone"
                    icon={<Timer className="w-4 h-4" />}
                    iconColor="var(--rating-4)"
                    polarity={getFieldPolarity("rating_tolerates_being_alone")}
                  />
                )}
                {breed.rating_office_friendly && (
                  <RatingBar
                    value={breed.rating_office_friendly}
                    label="Office Friendly"
                    icon={<Briefcase className="w-4 h-4" />}
                    iconColor="var(--rating-5)"
                    polarity={getFieldPolarity("rating_office_friendly")}
                  />
                )}
                {breed.rating_sleeping_needs && (
                  <RatingBar
                    value={breed.rating_sleeping_needs}
                    label="Sleeping Needs"
                    icon={<Moon className="w-4 h-4" />}
                    iconColor="var(--rating-1)"
                    polarity={getFieldPolarity("rating_sleeping_needs")}
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Weather Tolerance */}
        {hasWeatherRatings && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-0 shadow-soft h-full">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg font-display">
                  <Sun className="w-5 h-5 text-amber-500" />
                  Weather Tolerance
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {/* Visual weather indicators */}
                <div className="grid grid-cols-2 gap-4">
                  {breed.rating_cold_weather_tolerance && (
                    <div className="flex flex-col items-center p-4 rounded-xl bg-gradient-to-b from-blue-500/10 to-transparent">
                      <Snowflake className="w-8 h-8 text-blue-400 mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">Cold Weather</p>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className={cn(
                              "w-2 h-2 rounded-full",
                              i <= (breed.rating_cold_weather_tolerance || 0)
                                ? "bg-blue-500"
                                : "bg-muted"
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {breed.rating_hot_weather_tolerance && (
                    <div className="flex flex-col items-center p-4 rounded-xl bg-gradient-to-b from-orange-500/10 to-transparent">
                      <Sun className="w-8 h-8 text-orange-400 mb-2" />
                      <p className="text-xs text-muted-foreground mb-1">Hot Weather</p>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className={cn(
                              "w-2 h-2 rounded-full",
                              i <= (breed.rating_hot_weather_tolerance || 0)
                                ? "bg-orange-500"
                                : "bg-muted"
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Rating bars */}
                <div className="space-y-4 pt-4 border-t border-border/50">
                  {breed.rating_cold_weather_tolerance && (
                    <RatingBar
                      value={breed.rating_cold_weather_tolerance}
                      label="Cold Tolerance"
                      icon={<Snowflake className="w-4 h-4" />}
                      iconColor="var(--rating-5)"
                      polarity={getFieldPolarity("rating_cold_weather_tolerance")}
                    />
                  )}
                  {breed.rating_hot_weather_tolerance && (
                    <RatingBar
                      value={breed.rating_hot_weather_tolerance}
                      label="Heat Tolerance"
                      icon={<Sun className="w-4 h-4" />}
                      iconColor="var(--rating-4)"
                      polarity={getFieldPolarity("rating_hot_weather_tolerance")}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Household Factors */}
        {hasHouseholdRatings && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <Card className="border-0 shadow-soft h-full">
              <CardHeader className="pb-2 bg-gradient-to-r from-purple-500/10 to-transparent">
                <CardTitle className="flex items-center gap-2 text-lg font-display">
                  <Home className="w-5 h-5 text-purple-500" />
                  Household Factors
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {breed.rating_drooling_level && (
                  <RatingBar
                    value={breed.rating_drooling_level}
                    label="Drooling Level"
                    icon={<Droplets className="w-4 h-4" />}
                    iconColor="var(--rating-2)"
                    polarity={getFieldPolarity("rating_drooling_level")}
                  />
                )}
                {breed.rating_stinkiness && (
                  <RatingBar
                    value={breed.rating_stinkiness}
                    label="Smell Level"
                    icon={<Sparkles className="w-4 h-4" />}
                    iconColor="var(--rating-3)"
                    polarity={getFieldPolarity("rating_stinkiness")}
                  />
                )}
                {breed.hypoallergenic !== null && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-purple-500" />
                      <span className="text-sm font-medium">Hypoallergenic</span>
                    </div>
                    <span className={cn(
                      "text-sm font-semibold px-2 py-0.5 rounded-full",
                      breed.hypoallergenic 
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-muted text-muted-foreground"
                    )}>
                      {breed.hypoallergenic ? "Yes" : "No"}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Behavioral Traits for Living */}
      {hasBehavioralRatings && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-soft">
            <CardHeader className="pb-2 bg-gradient-to-r from-amber-500/10 to-transparent">
              <CardTitle className="flex items-center gap-2 text-lg font-display">
                <Users className="w-5 h-5 text-amber-500" />
                Behavioral Considerations
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {breed.rating_barking_level && (
                  <RatingBar
                    value={breed.rating_barking_level}
                    label="Barking Level"
                    icon={<Volume2 className="w-4 h-4" />}
                    iconColor="var(--rating-3)"
                    polarity={getFieldPolarity("rating_barking_level")}
                  />
                )}
                {breed.rating_wanderlust && (
                  <RatingBar
                    value={breed.rating_wanderlust}
                    label="Wanderlust Potential"
                    icon={<Compass className="w-4 h-4" />}
                    iconColor="var(--rating-3)"
                    polarity={getFieldPolarity("rating_wanderlust")}
                  />
                )}
                {breed.rating_territorial && (
                  <RatingBar
                    value={breed.rating_territorial}
                    label="Territorial"
                    icon={<Fence className="w-4 h-4" />}
                    iconColor="var(--rating-3)"
                    polarity={getFieldPolarity("rating_territorial")}
                  />
                )}
                {breed.rating_family_dog && (
                  <RatingBar
                    value={breed.rating_family_dog}
                    label="Family Dog Rating"
                    icon={<Heart className="w-4 h-4" />}
                    iconColor="var(--rating-5)"
                    polarity={getFieldPolarity("rating_family_dog")}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Living needs text */}
      {breed.text_living_needs && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 shadow-soft">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-display">Living Needs Details</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {breed.text_living_needs}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

function EnvironmentCard({ 
  icon, 
  label, 
  selected,
  suitable 
}: { 
  icon: React.ReactNode; 
  label: string; 
  selected: boolean;
  suitable: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center p-4 rounded-xl transition-all border-2",
        selected 
          ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-600 dark:text-emerald-400" 
          : suitable
            ? "bg-muted/30 border-transparent text-muted-foreground"
            : "bg-muted/20 border-transparent text-muted-foreground/50"
      )}
    >
      {icon}
      <p className="text-xs font-medium mt-2 text-center">{label}</p>
      {selected && (
        <span className="text-[10px] mt-1 px-2 py-0.5 rounded-full bg-emerald-500/20">
          Ideal
        </span>
      )}
    </div>
  );
}
