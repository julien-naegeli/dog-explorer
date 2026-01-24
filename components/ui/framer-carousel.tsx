'use client';
import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CarouselItem {
  id: string | number;
  url: string;
  alt?: string;
  title?: string;
}

interface FramerCarouselProps {
  items: CarouselItem[];
  className?: string;
  showThumbnails?: boolean;
  aspectRatio?: 'square' | 'video' | 'portrait';
  fallbackEmoji?: string;
}

export function FramerCarousel({
  items,
  className,
  showThumbnails = true,
  aspectRatio = 'square',
  fallbackEmoji = '🐕',
}: FramerCarouselProps) {
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);

  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
  };

  useEffect(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth || 1;
      const targetX = -index * containerWidth;

      animate(x, targetX, {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      });
    }
  }, [index, x]);

  if (items.length === 0) {
    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-xl bg-muted shadow-soft-lg',
          aspectClasses[aspectRatio],
          className
        )}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl">{fallbackEmoji}</span>
        </div>
      </div>
    );
  }

  const hasMultipleItems = items.length > 1;

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div
        className={cn(
          'relative overflow-hidden rounded-xl bg-muted shadow-soft-lg',
          aspectClasses[aspectRatio]
        )}
        ref={containerRef}
      >
        <motion.div className="flex h-full" style={{ x }}>
          {items.map((item) => (
            <div
              key={item.id}
              className={cn('relative shrink-0 w-full h-full', aspectClasses[aspectRatio])}
            >
              <Image
                src={item.url}
                alt={item.alt || item.title || 'Image'}
                fill
                className="object-cover select-none pointer-events-none"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority={index === 0}
                draggable={false}
              />
            </div>
          ))}
        </motion.div>

        {/* Navigation Buttons */}
        {hasMultipleItems && (
          <>
            <button
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className={cn(
                'absolute left-3 top-1/2 -translate-y-1/2 z-10',
                'w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm',
                'border border-border/50 shadow-soft flex items-center justify-center',
                'transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                index === 0
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-background hover:scale-105 hover:opacity-100 opacity-70'
              )}
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              disabled={index === items.length - 1}
              onClick={() => setIndex((i) => Math.min(items.length - 1, i + 1))}
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2 z-10',
                'w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm',
                'border border-border/50 shadow-soft flex items-center justify-center',
                'transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                index === items.length - 1
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-background hover:scale-105 hover:opacity-100 opacity-70'
              )}
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Progress Indicator */}
        {hasMultipleItems && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 p-2 bg-background/20 backdrop-blur-sm rounded-xl border border-white/20">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={cn(
                  'h-2 rounded-full transition-all',
                  i === index ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/70'
                )}
                aria-label={`Go to image ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {showThumbnails && hasMultipleItems && (
        <div className="flex gap-2 justify-center overflow-x-auto pb-2 scrollbar-hide">
          {items.slice(0, 6).map((item, i) => (
            <motion.button
              key={item.id}
              onClick={() => setIndex(i)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                'relative w-14 h-14 rounded-lg overflow-hidden shrink-0',
                'border-2 transition-all',
                i === index
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-transparent opacity-60 hover:opacity-100'
              )}
            >
              <Image
                src={item.url}
                alt={item.alt || `Thumbnail ${i + 1}`}
                fill
                className="object-cover"
                sizes="56px"
              />
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}


