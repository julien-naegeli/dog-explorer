"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { parseImages, type BreedImage } from "../shared/types";

export interface ParentBreedData {
  slug: string;
  canonical_name: string;
  images: unknown;
}

interface ParentBreedCardProps {
  breed: ParentBreedData;
  className?: string;
}

export default function ParentBreedCard({ breed, className }: ParentBreedCardProps) {
  const images = parseImages(breed.images);
  const primaryImage = images[0]?.url;

  return (
    <Link href={`/breeds/${breed.slug}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className={cn(
          "inline-flex items-center gap-2 px-2 py-1.5 rounded-xl",
          "bg-muted/50 hover:bg-muted",
          "border border-border/50 hover:border-border",
          "transition-colors duration-200",
          "cursor-pointer group",
          className
        )}
      >
        {/* Breed Image */}
        <div className="relative w-7 h-7 rounded-md overflow-hidden bg-muted flex-shrink-0">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={breed.canonical_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="w-full h-full flex items-center justify-center text-sm">
              🐕
            </span>
          )}
        </div>

        {/* Breed Name */}
        <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
          {breed.canonical_name}
        </span>
      </motion.div>
    </Link>
  );
}

interface ParentBreedsDisplayProps {
  parentBreeds: ParentBreedData[];
  className?: string;
}

export function ParentBreedsDisplay({ parentBreeds, className }: ParentBreedsDisplayProps) {
  if (!parentBreeds || parentBreeds.length === 0) {
    return null;
  }

  return (
    <div className={cn("flex items-center gap-2 flex-wrap", className)}>
      {parentBreeds.map((breed, index) => (
        <div key={breed.slug} className="inline-flex items-center gap-2">
          <ParentBreedCard breed={breed} />
          {index < parentBreeds.length - 1 && (
            <span className="text-muted-foreground/60 text-sm font-medium">×</span>
          )}
        </div>
      ))}
    </div>
  );
}

