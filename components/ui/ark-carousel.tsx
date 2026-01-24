'use client';

import { useRef, useCallback, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CarouselImage {
  id: string | number;
  url: string;
  alt?: string;
}

interface ArkCarouselProps {
  images: CarouselImage[];
  className?: string;
  showThumbnails?: boolean;
  aspectRatio?: 'square' | 'video' | 'portrait';
  fallbackEmoji?: string;
}

export function ArkCarousel({
  images,
  className,
  showThumbnails = true,
  aspectRatio = 'square',
  fallbackEmoji = '🐕',
}: ArkCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const thumbnailRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const scrollToThumbnail = useCallback((index: number) => {
    const container = scrollContainerRef.current;
    const thumbnail = thumbnailRefs.current[index];
    
    if (!container || !thumbnail) return;

    const containerRect = container.getBoundingClientRect();
    const thumbnailRect = thumbnail.getBoundingClientRect();
    
    // Calculate where the thumbnail is relative to the container
    const thumbnailCenter = thumbnailRect.left + thumbnailRect.width / 2;
    const containerCenter = containerRect.left + containerRect.width / 2;
    
    // Calculate how much we need to scroll to center the thumbnail
    const scrollOffset = thumbnailCenter - containerCenter;
    
    container.scrollBy({
      left: scrollOffset,
      behavior: 'smooth',
    });
  }, []);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
    scrollToThumbnail(index);
  }, [scrollToThumbnail]);

  const goToPrevious = useCallback(() => {
    const newIndex = Math.max(0, currentIndex - 1);
    goToSlide(newIndex);
  }, [currentIndex, goToSlide]);

  const goToNext = useCallback(() => {
    const newIndex = Math.min(images.length - 1, currentIndex + 1);
    goToSlide(newIndex);
  }, [currentIndex, images.length, goToSlide]);

  const aspectClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
  };

  if (images.length === 0) {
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

  const hasMultipleImages = images.length > 1;

  return (
    <div className={cn('flex flex-col gap-4 w-full', className)}>
      {/* Main Image Container */}
      <div className={cn('relative w-full overflow-hidden rounded-xl bg-muted shadow-soft-lg', aspectClasses[aspectRatio])}>
        {/* Slides Container */}
        <div 
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {images.map((image, index) => (
            <div
              key={image.id}
              className="relative w-full h-full shrink-0"
            >
              <Image
                src={image.url}
                alt={image.alt || 'Image'}
                fill
                className="object-cover select-none pointer-events-none"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority={index === 0}
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Thumbnails with arrows on each side */}
      {showThumbnails && hasMultipleImages && (
        <div className="flex items-center gap-3">
          {/* Previous Arrow */}
          <button
            type="button"
            onClick={goToPrevious}
            disabled={currentIndex === 0}
            className={cn(
              'w-10 h-10 rounded-lg shrink-0',
              'bg-muted hover:bg-muted/80',
              'border border-border/50 shadow-soft flex items-center justify-center',
              'transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              'disabled:opacity-40 disabled:cursor-not-allowed'
            )}
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Scrollable Thumbnails with Fade Edges */}
          <div className="relative flex-1 overflow-hidden">
            {/* Left fade gradient */}
            <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
            
            {/* Scrollable container */}
            <div 
              ref={scrollContainerRef}
              className="flex gap-2 overflow-x-auto scrollbar-hide px-4"
            >
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  ref={(el) => { thumbnailRefs.current[index] = el; }}
                  onClick={() => goToSlide(index)}
                  className={cn(
                    'relative w-14 h-14 rounded-lg overflow-hidden shrink-0 cursor-pointer',
                    'border-2 transition-all',
                    'border-transparent opacity-60 hover:opacity-100 hover:border-border',
                    currentIndex === index && 'border-primary opacity-100'
                  )}
                  aria-label={`Go to slide ${index + 1}`}
                >
                  <Image
                    src={image.url}
                    alt={image.alt || `Thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </button>
              ))}
            </div>
            
            {/* Right fade gradient */}
            <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          </div>

          {/* Next Arrow */}
          <button
            type="button"
            onClick={goToNext}
            disabled={currentIndex === images.length - 1}
            className={cn(
              'w-10 h-10 rounded-lg shrink-0',
              'bg-muted hover:bg-muted/80',
              'border border-border/50 shadow-soft flex items-center justify-center',
              'transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              'disabled:opacity-40 disabled:cursor-not-allowed'
            )}
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
