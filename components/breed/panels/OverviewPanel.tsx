"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Lightbulb, 
  Target, 
  Globe, 
  BookOpen,
  ExternalLink,
  GitBranch,
  Crosshair,
  History,
  MapPin,
  ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { OriginBadge, DateOfOriginBadge } from "@/components/ui/animated-badge";
import type { Breed } from "../shared/types";

// ============================================================================
// Highlight Parsing Utility
// ============================================================================

interface ParsedHighlight {
  title?: string;
  description: string;
  isFormatted: boolean;
}

function parseHighlight(text: string): ParsedHighlight {
  // Match pattern: "Title (3-40 chars): Description"
  // Excludes common sentence patterns like "e.g.:" or "i.e.:"
  const match = text.match(/^([A-Z][^:]{2,39}):\s+(.+)$/);
  if (match) {
    return { title: match[1], description: match[2], isFormatted: true };
  }
  return { description: text, isFormatted: false };
}

interface OverviewPanelProps {
  breed: Breed;
  className?: string;
}

export default function OverviewPanel({ breed, className }: OverviewPanelProps) {
  const staggerDelay = 0.1;
  const aboutCardRef = useRef<HTMLDivElement>(null);
  const [aboutCardHeight, setAboutCardHeight] = useState<number | null>(null);

  const hasOriginInfo = breed.country_of_origin || breed.origin_regions || breed.date_of_origin;
  const hasPurposeInfo = breed.original_purpose || breed.bred_for || breed.ancestry;
  const hasOriginsAndPurpose = hasOriginInfo || hasPurposeInfo;

  // Measure About card height for Highlights card height matching
  useEffect(() => {
    if (!aboutCardRef.current) return;
    
    const measureHeight = () => {
      if (aboutCardRef.current) {
        setAboutCardHeight(aboutCardRef.current.offsetHeight);
      }
    };
    
    // Initial measurement
    measureHeight();
    
    // Set up ResizeObserver for dynamic updates
    const resizeObserver = new ResizeObserver(measureHeight);
    resizeObserver.observe(aboutCardRef.current);
    
    return () => resizeObserver.disconnect();
  }, [breed.description_full]);

  return (
    // Match hero section width with same grid structure
    <div className={cn("space-y-8", className)}>
      {/* Row 1: About the Breed (60%) + Key Highlights (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6 items-start">
        {/* About the Breed - Full description */}
        {breed.description_full && (
          <motion.div
            ref={aboutCardRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: staggerDelay }}
          >
            <AboutCard 
              breedName={breed.canonical_name} 
              description={breed.description_full} 
            />
          </motion.div>
        )}

        {/* Key Highlights - Right side */}
        {breed.highlights && breed.highlights.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: staggerDelay + 0.1 }}
          >
            <HighlightsCard 
              highlights={breed.highlights} 
              targetHeight={aboutCardHeight}
            />
          </motion.div>
        )}
      </div>

      {/* Row 2: Origins & Purpose (40%) + Complete History (60%) */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6">
        {/* Origins & Purpose - Combined card */}
        {hasOriginsAndPurpose && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: staggerDelay + 0.2 }}
          >
            <OriginsAndPurposeCard
              country={breed.country_of_origin}
              regions={breed.origin_regions}
              dateOfOrigin={breed.date_of_origin}
              originalPurpose={breed.original_purpose}
              bredFor={breed.bred_for}
              ancestry={breed.ancestry}
            />
          </motion.div>
        )}

        {/* Complete History */}
        {breed.text_history && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: staggerDelay + 0.3 }}
          >
            <HistoryCard content={breed.text_history} />
          </motion.div>
        )}
      </div>

      {/* Sources Footer */}
      {breed.sources && breed.sources.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: staggerDelay + 0.5 }}
          className="pt-6 mt-6 border-t border-border/30"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-xs text-muted-foreground/60 uppercase tracking-wider">
              Sources
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {breed.sources.map((source, i) => (
                source.url && (
                  <a
                    key={i}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "inline-flex items-center gap-1 text-xs",
                      "text-muted-foreground/50 hover:text-muted-foreground",
                      "transition-colors"
                    )}
                  >
                    {source.table?.replace(/_/g, ' ')}
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ============================================================================
// About Card - Main description (no watermark)
// ============================================================================

function AboutCard({ 
  breedName, 
  description 
}: { 
  breedName: string; 
  description: string;
}) {
  return (
    <Card className="border-0 shadow-soft overflow-hidden bg-gradient-to-br from-card via-card to-amber-500/5 h-full">
      <CardContent className="pt-6 pb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-amber-500/10 shrink-0">
            <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <h3 className="text-lg font-display font-semibold text-foreground">
            About the {breedName}
          </h3>
        </div>
        
        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Highlights Card - Redesigned with smart parsing and expandable container
// ============================================================================

interface HighlightsCardProps {
  highlights: string[];
  targetHeight?: number | null;
}

function HighlightsCard({ highlights, targetHeight }: HighlightsCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  
  // Parse all highlights
  const parsedHighlights = highlights.map(parseHighlight);
  
  // Header height (~56px: icon container + gap + text)
  // Padding: pt-6 (24px) + pb-6 (24px) = 48px
  // Button area when overflowing: mt-4 (16px) + button height (~36px) = 52px
  const HEADER_HEIGHT = 56;
  const PADDING = 48;
  const BUTTON_AREA = 52;
  
  // Check if content overflows the target height
  useEffect(() => {
    if (contentRef.current && targetHeight) {
      const contentHeight = contentRef.current.scrollHeight;
      const availableHeight = targetHeight - HEADER_HEIGHT - PADDING - BUTTON_AREA;
      setIsOverflowing(contentHeight > availableHeight);
    }
  }, [targetHeight, highlights]);
  
  // Calculate max height for the content area when collapsed
  const contentMaxHeight = !isExpanded && targetHeight && isOverflowing
    ? targetHeight - HEADER_HEIGHT - PADDING - BUTTON_AREA
    : undefined;

  return (
    <Card 
      className="border-0 shadow-soft bg-gradient-to-br from-card to-teal-500/5"
      style={{ 
        height: !isExpanded && targetHeight ? targetHeight : 'auto',
        minHeight: targetHeight || undefined
      }}
    >
      <CardContent className="pt-6 pb-6 flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-teal-500/10 shrink-0">
            <Lightbulb className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <h4 className="font-display font-semibold">Key Highlights</h4>
        </div>
        
        {/* Content with optional overflow */}
        <div className="relative flex-1">
          <motion.div
            ref={contentRef}
            className="space-y-1.5 overflow-hidden"
            style={{ 
              maxHeight: contentMaxHeight,
            }}
            animate={{ 
              maxHeight: isExpanded ? contentRef.current?.scrollHeight : contentMaxHeight 
            }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            {parsedHighlights.map((highlight, index) => (
              <HighlightItem
                key={index}
                highlight={highlight}
                index={index}
              />
            ))}
          </motion.div>
          
          {/* Fade overlay when overflowing and not expanded */}
          <AnimatePresence>
            {isOverflowing && !isExpanded && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
                style={{
                  background: "linear-gradient(to top, var(--card) 0%, var(--card) 20%, transparent 100%)"
                }}
              />
            )}
          </AnimatePresence>
        </div>
        
        {/* Show More / Show Less button */}
        {isOverflowing && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn(
              "mt-4 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg",
              "text-sm font-medium text-teal-600 dark:text-teal-400",
              "bg-teal-500/5 hover:bg-teal-500/10",
              "transition-colors duration-200"
            )}
          >
            {isExpanded ? "Show Less" : "Show More"}
            <motion.span
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-4 h-4" />
            </motion.span>
          </motion.button>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Individual Highlight Item - Animated container with visual hierarchy
// ============================================================================

interface HighlightItemProps {
  highlight: ParsedHighlight;
  index: number;
}

function HighlightItem({ highlight, index }: HighlightItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        delay: 0.1 + index * 0.03,
        type: "spring",
        stiffness: 300,
        damping: 25
      }}
      className={cn(
        "relative pl-3 py-1.5 rounded-md",
        "transition-colors duration-200",
        "hover:bg-teal-500/5"
      )}
    >
      {/* Left accent bar */}
      <div 
        className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full"
        style={{
          background: highlight.isFormatted 
            ? "linear-gradient(to bottom, var(--teal-500, #14b8a6), var(--teal-400, #2dd4bf))"
            : "var(--teal-500, #14b8a6)"
        }}
      />
      
      {highlight.isFormatted ? (
        // Formatted highlight with title + description
        <div className="space-y-0.5">
          <h5 className="text-sm font-semibold text-teal-700 dark:text-teal-300">
            {highlight.title}
          </h5>
          <p className="text-sm text-muted-foreground leading-snug">
            {highlight.description}
          </p>
        </div>
      ) : (
        // Plain highlight - just the description (no dot, only left accent bar)
        <p className="text-sm text-muted-foreground leading-snug">
          {highlight.description}
        </p>
      )}
    </motion.div>
  );
}

// ============================================================================
// Origins & Purpose Card - Combined origins and heritage info
// Order: Original Purpose → Bred For → Ancestry → Origin Badges (bottom)
// ============================================================================

function OriginsAndPurposeCard({ 
  country,
  regions,
  dateOfOrigin,
  originalPurpose, 
  bredFor, 
  ancestry 
}: { 
  country?: string | null;
  regions?: string[] | null;
  dateOfOrigin?: string | null;
  originalPurpose?: string | null;
  bredFor?: string[] | null;
  ancestry?: string | null;
}) {
  const hasOriginInfo = country || regions || dateOfOrigin;
  
  return (
    <Card className="border-0 shadow-soft h-full bg-gradient-to-br from-card to-primary/5">
      <CardContent className="pt-6 pb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Globe className="w-3 h-3 text-primary" />
          </div>
          <h4 className="font-display font-semibold">Origins & Purpose</h4>
        </div>
        
        <div className="space-y-4">
          {/* 1. Original Purpose */}
          {originalPurpose && (
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Target className="w-3 h-3 text-muted-foreground shrink-0" />
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  Original Purpose
                </p>
              </div>
              <p className="text-sm font-medium text-foreground">{originalPurpose}</p>
            </div>
          )}
          
          {/* 2. Bred For */}
          {bredFor && bredFor.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Crosshair className="w-3 h-3 text-muted-foreground shrink-0" />
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  Bred For
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {bredFor.map((purpose, i) => (
                  <span 
                    key={i} 
                    className="text-xs px-2 py-1 rounded-md bg-primary/10 text-primary"
                  >
                    {purpose}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* 3. Ancestry */}
          {ancestry && (
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <GitBranch className="w-3 h-3 text-muted-foreground shrink-0" />
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  Ancestry
                </p>
              </div>
              <p className="text-sm text-muted-foreground italic">{ancestry}</p>
            </div>
          )}
          
          {/* 4. Origin Info (bottom) - labels above values */}
          {hasOriginInfo && (() => {
            // Don't show region if it's the same as country
            const regionValue = regions?.join(", ");
            const showRegion = regions && regions.length > 0 && regionValue !== country;
            
            return (
              <>
                <div className="border-t border-border/40 mt-1 mb-4" />
                <div className="flex flex-col gap-4 items-start">
                {country && (
                  <div className="flex flex-col gap-1 items-start">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Country
                    </p>
                    <OriginBadge origin={country} />
                  </div>
                )}
                {showRegion && (
                  <div className="flex flex-col gap-1 items-start">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Region
                    </p>
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider",
                      "bg-muted/50 border border-border/50 text-muted-foreground"
                    )}>
                      <MapPin className="w-3.5 h-3.5" />
                      {regionValue}
                    </span>
                  </div>
                )}
                {dateOfOrigin && (
                  <div className="flex flex-col gap-1 items-start">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Origin Date
                    </p>
                    <DateOfOriginBadge date={dateOfOrigin} />
                  </div>
                )}
              </div>
              </>
            );
          })()}
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// History Card - Complete history with drop cap
// ============================================================================

function HistoryCard({ content }: { content: string }) {
  // Split first letter for drop cap effect
  const firstLetter = content.charAt(0);
  const restOfContent = content.slice(1);

  return (
    <Card className="border-0 shadow-soft h-full overflow-hidden bg-gradient-to-br from-card to-orange-500/5">
      <CardContent className="pt-6 pb-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <History className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-display font-semibold">
            Complete History
          </h3>
        </div>
        
        {/* Content with left accent bar */}
        <div className="relative pl-4">
          {/* Gradient accent bar */}
          <div 
            className="absolute left-0 top-0 bottom-0 w-0.5 rounded-full"
            style={{
              background: 'linear-gradient(to bottom, var(--primary), var(--primary) 40%, transparent 100%)'
            }}
          />
          
          {/* Text with drop cap */}
          <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line max-h-[400px] overflow-y-auto pr-2">
            <span 
              className="float-left text-5xl font-display font-bold text-primary mr-1.5 mt-0.5"
              style={{ lineHeight: '0.75' }}
            >
              {firstLetter}
            </span>
            {restOfContent}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
