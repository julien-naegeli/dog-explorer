"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";
import { MiniToast, useMiniToast } from "@/components/ui/mini-toast";
import { useCallback, useRef } from "react";

interface CompactBreedHeaderProps {
  breedName: string;
  breedImage: string | null;
  className?: string;
}

export default function CompactBreedHeader({
  breedName,
  breedImage,
  className,
}: CompactBreedHeaderProps) {
  const { isVisible, showToast, hideToast } = useMiniToast();
  const lastInteractionRef = useRef<"mouse" | "touch" | null>(null);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      lastInteractionRef.current = e.pointerType === "touch" ? "touch" : "mouse";
    },
    []
  );

  const handleClick = useCallback(() => {
    // On touch devices, show toast then scroll
    if (lastInteractionRef.current === "touch") {
      showToast(breedName);
    }
    scrollToTop();
  }, [breedName, showToast, scrollToTop]);

  return (
    <>
      <Tooltip content={breedName} side="bottom" sideOffset={12} align="start">
        <button
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          className={cn(
            "relative flex items-center shrink-0 cursor-pointer group",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
            "rounded-xl",
            className
          )}
          aria-label={`${breedName} - Click to scroll to top`}
        >
          {/* Breed avatar with premium styling - layoutId for shared element */}
          <motion.div
            layoutId="breed-hero-image"
            className={cn(
              "relative w-11 h-11 rounded-xl overflow-hidden",
              "bg-muted border border-white/20",
              // Animated ring and shadow for hover feedback
              "ring-2 ring-white/30 dark:ring-white/15",
              "shadow-lg shadow-black/15 dark:shadow-black/30",
              "transition-[box-shadow,ring-color] duration-200",
              "group-hover:ring-white/50 group-hover:shadow-xl group-hover:shadow-black/25",
              "group-active:ring-white/40 group-active:shadow-md"
            )}
            transition={{
              type: "tween",
              duration: 0.5,
              ease: [0.32, 0.72, 0, 1],
            }}
          >
            {breedImage ? (
              <Image
                src={breedImage}
                alt={breedName}
                fill
                className="object-cover transition-[filter] duration-200 group-hover:brightness-110"
                sizes="44px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-base bg-gradient-to-br from-muted to-muted/80">
                🐕
              </div>
            )}
            
            {/* Subtle inner highlight for depth */}
            <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none transition-opacity duration-200 group-hover:ring-white/20" />
          </motion.div>
        </button>
      </Tooltip>

      {/* Mobile toast for breed name */}
      <MiniToast
        message={breedName}
        isVisible={isVisible}
        onDismiss={hideToast}
        duration={2000}
      />
    </>
  );
}
