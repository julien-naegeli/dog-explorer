"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { 
  GroupBadge, 
  HypoallergenicBadge, 
  OriginBadge, 
  DateOfOriginBadge,
  BreedTypeBadge,
  PopularityBadge,
  PriceRangeBadge,
  VulnerableBreedBadge
} from "@/components/ui/animated-badge";
import { ArkCarousel, type CarouselImage } from "@/components/ui/ark-carousel";
import type { Breed } from "../shared/types";
import { parseImages, getGroupColor } from "../shared/types";
import QuickReportCard from "./QuickReportCard";
import { ParentBreedsDisplay, type ParentBreedData } from "./ParentBreedCard";

interface HeroSectionProps {
  breed: Breed;
  className?: string;
  parentBreedData?: ParentBreedData[];
}

export default function HeroSection({ breed, className, parentBreedData }: HeroSectionProps) {
  const images = parseImages(breed.images);
  
  // Convert images to carousel format
  const carouselImages: CarouselImage[] = images.map((img, index) => ({
    id: index,
    url: img.url,
    alt: img.alt || breed.canonical_name,
  }));

  return (
    <section className={cn("relative", className)}>
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(350px,_448px)_1fr] gap-8 lg:gap-16 items-center">
          {/* Image Gallery */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="w-full mx-auto lg:mx-0"
          >
            <ArkCarousel
              images={carouselImages}
              showThumbnails={true}
              aspectRatio="square"
              fallbackEmoji="🐕"
            />
          </motion.div>

          {/* Title & Info */}
          <div className="space-y-6 min-w-0">
            {/* Badges */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-wrap gap-2"
            >
              {breed.breed_group && (
                <GroupBadge 
                  label={breed.breed_group} 
                  color={getGroupColor(breed.breed_group)} 
                />
              )}
              <BreedTypeBadge breedType={breed.breed_type} />
              <OriginBadge origin={breed.country_of_origin} />
              <DateOfOriginBadge date={breed.date_of_origin} />
              <HypoallergenicBadge isHypoallergenic={breed.hypoallergenic} />
              <PopularityBadge rank={breed.popularity_rank} level={breed.popularity_level} />
              <PriceRangeBadge min={breed.price_range_min} max={breed.price_range_max} />
              <VulnerableBreedBadge isVulnerable={breed.is_vulnerable_breed} />
            </motion.div>

            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="-mt-3"
            >
              <motion.h1 
                layoutId="breed-hero-name"
                className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground tracking-tight"
                transition={{
                  type: "tween",
                  duration: 0.5,
                  ease: [0.32, 0.72, 0, 1],
                }}
              >
                {breed.canonical_name}
              </motion.h1>
              {/* For mix breeds with parent data, show parent breed cards */}
              {breed.is_mix_breed && parentBreedData && parentBreedData.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-2"
                >
                  <ParentBreedsDisplay parentBreeds={parentBreedData} />
                </motion.div>
              ) : (
                /* For non-mix breeds, show alternate names */
                breed.alternate_names && breed.alternate_names.length > 0 && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    Also known as: {breed.alternate_names.slice(0, 3).join(", ")}
                  </p>
                )
              )}
            </motion.div>

            {/* Short description */}
            {breed.description_short && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg text-muted-foreground leading-relaxed"
              >
                {breed.description_short}
              </motion.p>
            )}

            {/* Quick Report Card */}
            <QuickReportCard breed={breed} />

            {/* Personality traits - Horizontal scrollable carousel */}
            {breed.personality_traits && breed.personality_traits.length > 0 && (
              <PersonalityTraitsCarousel traits={breed.personality_traits} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// Personality Traits Carousel - Shows all traits with horizontal scroll
// ============================================================================

function PersonalityTraitsCarousel({ traits }: { traits: string[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);

  // Check scroll state
  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    // Use a threshold to prevent triggering on sub-pixel scroll values
    setCanScrollLeft(scrollLeft > 5);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
  };

  useEffect(() => {
    // Reset scroll position to 0 on mount to prevent any offset issues
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
    }
    // Use requestAnimationFrame to ensure layout is complete before checking
    const raf = requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollLeft = 0;
      }
      checkScroll();
    });
    
    window.addEventListener("resize", checkScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", checkScroll);
    };
  }, [traits]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="relative pt-3 overflow-hidden"
    >
      {/* Scroll container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className={cn(
          "flex gap-2 overflow-x-auto scrollbar-hide",
          "scroll-smooth pb-1"
        )}
        style={{
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {traits.map((trait) => (
          <span
            key={trait}
            className={cn(
              "shrink-0",
              "px-3 py-1.5 rounded-full bg-muted text-sm font-medium text-foreground",
              "hover:bg-muted/80 transition-colors cursor-default"
            )}
          >
            {trait}
          </span>
        ))}
      </div>

      {/* Right fade overlay when can scroll right */}
      {canScrollRight && (
        <div 
          className="absolute right-0 top-3 bottom-1 w-12 pointer-events-none"
          style={{
            background: "linear-gradient(to left, var(--background) 0%, transparent 100%)"
          }}
        />
      )}

      {/* Left fade overlay when scrolled */}
      {canScrollLeft && (
        <div 
          className="absolute left-0 top-3 bottom-1 w-8 pointer-events-none"
          style={{
            background: "linear-gradient(to right, var(--background) 0%, transparent 100%)"
          }}
        />
      )}
    </motion.div>
  );
}
