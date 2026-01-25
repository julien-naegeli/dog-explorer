"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExpandableLivingGuideProps {
  text: string;
  hasWeatherRatings: boolean;
  prefersReducedMotion?: boolean;
}

export function ExpandableLivingGuide({ 
  text, 
  hasWeatherRatings,
  prefersReducedMotion = false,
}: ExpandableLivingGuideProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Title height approximation (title + margin)
  const TITLE_HEIGHT = 40; // ~28px title + 12px margin
  const PADDING = 40; // p-5 = 20px * 2

  // Measure the grid row height (set by sibling climate cards with aspect-square)
  useEffect(() => {
    const measureHeight = () => {
      if (containerRef.current) {
        // Get the parent grid row height
        const parent = containerRef.current.parentElement;
        if (parent) {
          // Find sibling climate cards (they have aspect-square)
          const siblings = parent.querySelectorAll(':scope > div');
          for (const sibling of siblings) {
            if (sibling !== containerRef.current && sibling.classList.contains('aspect-square')) {
              const height = sibling.getBoundingClientRect().height;
              if (height > 0) {
                setCollapsedHeight(height);
                return;
              }
            }
          }
        }
        // Fallback: use container's natural height from grid
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.height > 0 && !isExpanded) {
          setCollapsedHeight(rect.height);
        }
      }
    };

    measureHeight();
    window.addEventListener('resize', measureHeight);
    return () => window.removeEventListener('resize', measureHeight);
  }, [isExpanded]);

  // Check if content overflows the collapsed height
  useEffect(() => {
    if (contentRef.current && collapsedHeight) {
      const contentHeight = contentRef.current.scrollHeight;
      const availableHeight = collapsedHeight - TITLE_HEIGHT - PADDING;
      setHasOverflow(contentHeight > availableHeight);
    }
  }, [text, collapsedHeight]);

  // Calculate content height for expanded state
  const contentHeight = contentRef.current?.scrollHeight ?? 0;
  
  // Height for the content area when collapsed
  const collapsedContentHeight = collapsedHeight 
    ? Math.max(0, collapsedHeight - TITLE_HEIGHT - PADDING) 
    : 100;

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative backdrop-blur-sm bg-card border border-border/50 rounded-2xl p-5 overflow-hidden",
        "shadow-soft",
        !hasWeatherRatings && "sm:col-span-2 lg:col-span-3"
      )}
    >
      {/* Title */}
      <h3 className="font-display text-lg sm:text-xl font-bold text-foreground leading-tight mb-3">
        Living Guide
      </h3>
      
      {/* Animated content container */}
      <motion.div
        initial={false}
        animate={{ 
          height: isExpanded ? contentHeight : collapsedContentHeight
        }}
        transition={prefersReducedMotion ? { duration: 0 } : {
          duration: 0.3,
          ease: [0.32, 0.72, 0, 1]
        }}
        className="overflow-hidden"
      >
        <div ref={contentRef}>
          <LivingGuideText text={text} />
        </div>
      </motion.div>

      {/* Fade gradient overlay - only when collapsed and has overflow */}
      {!isExpanded && hasOverflow && (
        <div 
          className="absolute bottom-0 left-0 right-0 h-18 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, var(--card) 0%, var(--card) 40%, transparent 100%)'
          }}
        />
      )}

      {/* Chevron button - only show when there's overflow */}
      {hasOverflow && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="absolute bottom-3 right-4 z-10 p-1.5 rounded-full bg-muted/80 hover:bg-muted transition-colors"
          aria-label={isExpanded ? "Collapse" : "Expand"}
          aria-expanded={isExpanded}
        >
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </motion.div>
        </button>
      )}
    </div>
  );
}

// Living Guide Text Component
function LivingGuideText({ text }: { text: string }) {
  const paragraphs = text.split("\n\n").filter((p) => p.trim());

  const formatFirstSentence = (paragraph: string) => {
    const firstPeriod = paragraph.indexOf(". ");
    if (firstPeriod === -1) return { first: paragraph, rest: "" };
    return {
      first: paragraph.slice(0, firstPeriod + 1),
      rest: paragraph.slice(firstPeriod + 2),
    };
  };

  const firstParagraphParts = paragraphs.length > 0 
    ? formatFirstSentence(paragraphs[0]) 
    : null;

  return (
    <div className="space-y-3">
      {firstParagraphParts && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">
            {firstParagraphParts.first}
          </span>
          {firstParagraphParts.rest && ` ${firstParagraphParts.rest}`}
        </p>
      )}
      {paragraphs.slice(1).map((paragraph, i) => (
        <p key={i} className="text-sm leading-relaxed text-muted-foreground">
          {paragraph.trim()}
        </p>
      ))}
    </div>
  );
}
