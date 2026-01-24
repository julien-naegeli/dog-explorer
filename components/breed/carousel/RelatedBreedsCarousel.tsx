"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import ScrollCarousel from "@/components/ui/scroll-carousel";
import AnimatedCard from "@/components/ui/animated-card";
import { parseImages } from "../shared/types";

interface SimilarBreed {
  id?: number;
  slug: string;
  canonical_name: string;
  size_category: string | null;
  breed_group?: string | null;
  rating_exercise_needs?: number | null;
  rating_energy_level?: number | null;
  images?: unknown;
  similarityScore?: number;
}

interface RelatedBreedsCarouselProps {
  breeds: SimilarBreed[];
  title?: string;
  subtitle?: string;
  className?: string;
}

export default function RelatedBreedsCarousel({
  breeds,
  title = "Similar Breeds",
  subtitle = "You might also like these breeds",
  className,
}: RelatedBreedsCarouselProps) {
  if (!breeds || breeds.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("py-8", className)}
    >
      <div className="mb-6">
        <h2 className="text-2xl font-display font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" />
          {title}
        </h2>
        {subtitle && (
          <p className="text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>

      <ScrollCarousel
        showArrows={breeds.length > 3}
        showProgress={breeds.length > 3}
        gap={20}
        itemClassName="w-[280px] md:w-[320px]"
      >
        {breeds.map((breed, index) => (
          <RelatedBreedCard 
            key={breed.slug} 
            breed={breed} 
            index={index} 
          />
        ))}
      </ScrollCarousel>
    </motion.section>
  );
}

function RelatedBreedCard({ 
  breed, 
  index 
}: { 
  breed: SimilarBreed; 
  index: number;
}) {
  const images = parseImages(breed.images);
  const firstImage = images[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.05 }}
    >
      <Link href={`/breeds/${breed.slug}`}>
        <AnimatedCard
          className="bg-card border border-border/50 rounded-2xl overflow-hidden h-full"
          enableTilt={true}
          enableGlow={true}
          glowColor="var(--brand-amber)"
        >
          {/* Image */}
          <div className="relative aspect-[4/3] bg-muted">
            {firstImage ? (
              <Image
                src={firstImage.url}
                alt={breed.canonical_name}
                fill
                className="object-cover"
                sizes="320px"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl">🐕</span>
              </div>
            )}
            
            {/* Similarity score badge */}
            {breed.similarityScore && (
              <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-background/80 backdrop-blur-sm text-xs font-mono">
                {Math.round(breed.similarityScore)}% match
              </div>
            )}
            
            {/* Gradient overlay */}
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-card to-transparent" />
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display font-semibold text-lg truncate">
                  {breed.canonical_name}
                </h3>
                {breed.breed_group && (
                  <p className="text-sm text-muted-foreground truncate">
                    {breed.breed_group}
                  </p>
                )}
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0 mt-1 group-hover:text-primary transition-colors" />
            </div>

            {/* Quick stats */}
            <div className="flex items-center gap-3 mt-3">
              {breed.size_category && (
                <span className="px-2 py-1 rounded-md bg-muted text-xs font-medium capitalize">
                  {breed.size_category}
                </span>
              )}
              {breed.rating_exercise_needs && (
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">Energy:</span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          i <= (breed.rating_exercise_needs || 0)
                            ? "bg-primary"
                            : "bg-muted"
                        )}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </AnimatedCard>
      </Link>
    </motion.div>
  );
}

// Compact grid variant for sidebar
export function RelatedBreedsGrid({
  breeds,
  title = "Similar Breeds",
  maxDisplay = 4,
  className,
}: {
  breeds: SimilarBreed[];
  title?: string;
  maxDisplay?: number;
  className?: string;
}) {
  if (!breeds || breeds.length === 0) return null;

  const displayBreeds = breeds.slice(0, maxDisplay);

  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="font-display font-semibold">{title}</h3>
      <div className="grid grid-cols-2 gap-3">
        {displayBreeds.map((breed, index) => {
          const images = parseImages(breed.images);
          const firstImage = images[0];

          return (
            <Link 
              key={breed.slug}
              href={`/breeds/${breed.slug}`}
              className="group"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "relative rounded-xl overflow-hidden border border-border/50",
                  "transition-all hover:border-primary/30 hover:shadow-soft"
                )}
              >
                <div className="aspect-square bg-muted">
                  {firstImage ? (
                    <Image
                      src={firstImage.url}
                      alt={breed.canonical_name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                      sizes="150px"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl">🐕</span>
                    </div>
                  )}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-background/90 to-transparent">
                  <p className="text-xs font-medium truncate">
                    {breed.canonical_name}
                  </p>
                </div>
              </motion.div>
            </Link>
          );
        })}
      </div>
      {breeds.length > maxDisplay && (
        <p className="text-xs text-muted-foreground text-center">
          +{breeds.length - maxDisplay} more
        </p>
      )}
    </div>
  );
}

