"use client";

import { motion } from "framer-motion";
import { 
  Building, 
  Timer, 
  Snowflake, 
  Sun, 
  Star,
  Home,
  TreePine,
  Briefcase,
  Moon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RatingBar } from "@/components/ui/animated-progress-bar";
import RadialGauge from "../shared/RadialGauge";
import type { Breed } from "../shared/types";
import { getFieldPolarity } from "../shared/types";

interface AdaptabilityPanelProps {
  breed: Breed;
  className?: string;
}

export default function AdaptabilityPanel({ breed, className }: AdaptabilityPanelProps) {
  const hasAdaptabilityRatings = breed.rating_apartment_suitability || 
    breed.rating_tolerates_being_alone || breed.rating_good_for_novice_owners;
  
  const hasWeatherRatings = breed.rating_cold_weather_tolerance || 
    breed.rating_hot_weather_tolerance;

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
                {breed.rating_good_for_novice_owners && (
                  <RatingBar
                    value={breed.rating_good_for_novice_owners}
                    label="Good for First-Time Owners"
                    icon={<Star className="w-4 h-4" />}
                    iconColor="var(--rating-2)"
                    polarity={getFieldPolarity("rating_good_for_novice_owners")}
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
      </div>

      {/* Environment Recommendation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="border-0 shadow-soft bg-gradient-to-br from-card to-muted/20">
          <CardContent className="pt-6">
            <h4 className="font-display font-semibold mb-4">Best Living Environment</h4>
            <div className="grid grid-cols-3 gap-4">
              <EnvironmentOption
                icon={<Building className="w-6 h-6" />}
                label="Apartment"
                suitable={(breed.rating_apartment_suitability || 0) >= 3}
              />
              <EnvironmentOption
                icon={<Home className="w-6 h-6" />}
                label="House"
                suitable={true}
              />
              <EnvironmentOption
                icon={<TreePine className="w-6 h-6" />}
                label="Rural"
                suitable={(breed.rating_energy_level || 3) >= 3 || (breed.size_category === "large" || breed.size_category === "giant")}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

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

function EnvironmentOption({ 
  icon, 
  label, 
  suitable 
}: { 
  icon: React.ReactNode; 
  label: string; 
  suitable: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center p-4 rounded-xl transition-all",
        suitable 
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
          : "bg-muted/50 text-muted-foreground"
      )}
    >
      {icon}
      <p className="text-sm font-medium mt-2">{label}</p>
      <p className="text-xs mt-1">
        {suitable ? "✓ Suitable" : "May need adjustment"}
      </p>
    </div>
  );
}

