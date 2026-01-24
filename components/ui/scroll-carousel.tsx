"use client";

import { useRef, useState, useEffect, useCallback, Children } from "react";
import { motion, useMotionValue, animate } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScrollCarouselProps {
  children: React.ReactNode;
  className?: string;
  itemClassName?: string;
  showArrows?: boolean;
  showProgress?: boolean;
  gap?: number;
}

export default function ScrollCarousel({
  children,
  className,
  itemClassName,
  showArrows = true,
  showProgress = true,
  gap = 16,
}: ScrollCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [progress, setProgress] = useState(0);
  const x = useMotionValue(0);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    
    const scrollLeft = el.scrollLeft;
    const scrollWidth = el.scrollWidth;
    const clientWidth = el.clientWidth;
    
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    
    const maxScroll = scrollWidth - clientWidth;
    setProgress(maxScroll > 0 ? scrollLeft / maxScroll : 0);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;
    
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    
    const itemWidth = el.firstElementChild?.clientWidth || 300;
    const scrollAmount = itemWidth + gap;
    const targetScroll = el.scrollLeft + (direction === "left" ? -scrollAmount : scrollAmount);
    
    animate(x, targetScroll, {
      type: "spring",
      stiffness: 300,
      damping: 30,
      onUpdate: (v) => {
        el.scrollLeft = v;
      },
    });
    x.set(el.scrollLeft);
  };

  const childArray = Children.toArray(children);

  return (
    <div ref={containerRef} className={cn("relative group", className)}>
      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="flex overflow-x-auto scrollbar-hide scroll-smooth"
        style={{ gap, scrollSnapType: "x mandatory" }}
      >
        {childArray.map((child, i) => (
          <div
            key={i}
            className={cn("shrink-0 scroll-snap-start", itemClassName)}
            style={{ scrollSnapAlign: "start" }}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Navigation arrows */}
      {showArrows && (
        <>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: canScrollLeft ? 1 : 0 }}
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={cn(
              "absolute left-2 top-1/2 -translate-y-1/2 z-10",
              "w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm",
              "border border-border shadow-soft flex items-center justify-center",
              "transition-all hover:bg-background hover:shadow-md",
              "disabled:pointer-events-none disabled:opacity-0",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
          >
            <ChevronLeft className="w-5 h-5" />
          </motion.button>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: canScrollRight ? 1 : 0 }}
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 z-10",
              "w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm",
              "border border-border shadow-soft flex items-center justify-center",
              "transition-all hover:bg-background hover:shadow-md",
              "disabled:pointer-events-none disabled:opacity-0",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
          >
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </>
      )}

      {/* Progress indicator */}
      {showProgress && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <div className="h-1 w-24 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              style={{ width: `${(1 / childArray.length) * 100}%` }}
              animate={{ x: `${progress * (childArray.length - 1) * 100}%` }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Simpler horizontal scroll with gradient edges
export function HorizontalScroll({
  children,
  className,
  showGradients = true,
}: {
  children: React.ReactNode;
  className?: string;
  showGradients?: boolean;
}) {
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;
    
    el.addEventListener("scroll", checkScroll, { passive: true });
    return () => el.removeEventListener("scroll", checkScroll);
  }, [checkScroll]);

  return (
    <div className="relative">
      {showGradients && canScrollLeft && (
        <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
      )}
      
      <div
        ref={scrollRef}
        className={cn(
          "flex overflow-x-auto scrollbar-hide gap-2 scroll-smooth",
          className
        )}
      >
        {children}
      </div>
      
      {showGradients && canScrollRight && (
        <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
      )}
    </div>
  );
}

// Add utility style for hiding scrollbar
const scrollbarHideStyles = `
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
`;

// Inject styles
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = scrollbarHideStyles;
  document.head.appendChild(style);
}


