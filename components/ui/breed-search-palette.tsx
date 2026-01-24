"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { parseCountryOrigin } from "@/lib/country-codes";
import { parseImages } from "@/components/breed/shared/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const { useState, useEffect, useRef, useCallback } = React;

// Types for breed search results
interface BreedSearchResult {
  id: number;
  slug: string;
  canonical_name: string;
  size_category: string | null;
  breed_type: string | null;
  country_of_origin: string | null;
  images: unknown;
}

interface BreedSearchPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Breed type display config
const BREED_TYPE_CONFIG: Record<string, { label: string; className: string }> = {
  purebred: { 
    label: "Purebred", 
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20" 
  },
  mixed: { 
    label: "Mixed", 
    className: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20" 
  },
  designer: { 
    label: "Designer", 
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" 
  },
};

export function BreedSearchPalette({ open, onOpenChange }: BreedSearchPaletteProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [results, setResults] = useState<BreedSearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Debounced search with faster endpoint
  useEffect(() => {
    if (!open) return;
    if (searchTerm.length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/breeds/search?q=${encodeURIComponent(searchTerm)}&limit=8`
        );
        const data = await response.json();
        setResults(data.results || []);
        setSelectedIndex(0);
      } catch (error) {
        console.error("Search failed:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 150); // Faster debounce

    return () => clearTimeout(timer);
  }, [searchTerm, open]);

  // Focus input when opening
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSearchTerm("");
      setResults([]);
      setSelectedIndex(0);
    }
  }, [open]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!open) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          if (results[selectedIndex]) {
            router.push(`/breeds/${results[selectedIndex].slug}`);
            onOpenChange(false);
          }
          break;
        case "Escape":
          e.preventDefault();
          onOpenChange(false);
          break;
      }
    },
    [open, results, selectedIndex, router, onOpenChange]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Scroll selected item into view
  useEffect(() => {
    if (open && selectedIndex >= 0 && itemsRef.current[selectedIndex]) {
      itemsRef.current[selectedIndex]?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [selectedIndex, open]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        open
      ) {
        onOpenChange(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onOpenChange]);

  // Helper to get first image URL using parseImages
  const getHeroImage = (breed: BreedSearchResult): string | null => {
    const images = parseImages(breed.images);
    if (images.length > 0 && images[0].url) {
      return images[0].url;
    }
    return null;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Palette */}
          <motion.div
            ref={containerRef}
            className="relative w-full max-w-xl mx-4 overflow-hidden rounded-2xl border bg-card shadow-soft-lg"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{
              type: "spring",
              damping: 25,
              stiffness: 300,
              duration: 0.2,
            }}
          >
            {/* Search Input */}
            <div className="flex items-center border-b px-4">
              <Search className="mr-3 h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                className="h-14 w-full bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search breeds..."
              />
              {loading && (
                <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
              )}
            </div>

            {/* Results */}
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {searchTerm.length < 2 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Type at least 2 characters to search...
                </div>
              ) : results.length === 0 && !loading ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No breeds found for &ldquo;{searchTerm}&rdquo;
                </div>
              ) : (
                <div className="space-y-1">
                  {results.map((breed, index) => {
                    const isSelected = selectedIndex === index;
                    const heroImage = getHeroImage(breed);
                    const countries = parseCountryOrigin(breed.country_of_origin);
                    const breedTypeConfig = breed.breed_type 
                      ? BREED_TYPE_CONFIG[breed.breed_type] 
                      : null;

                    return (
                      <div
                        key={breed.id}
                        ref={(el) => {
                          itemsRef.current[index] = el;
                        }}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer transition-colors",
                          isSelected
                            ? "bg-accent text-accent-foreground"
                            : "hover:bg-muted"
                        )}
                        onClick={() => {
                          router.push(`/breeds/${breed.slug}`);
                          onOpenChange(false);
                        }}
                        onMouseEnter={() => setSelectedIndex(index)}
                      >
                        {/* Hero Image */}
                        <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0 border">
                          {heroImage ? (
                            <Image
                              src={heroImage}
                              alt={breed.canonical_name}
                              fill
                              className="object-cover"
                              sizes="56px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xl">
                              🐕
                            </div>
                          )}
                        </div>

                        {/* Breed Info */}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">
                            {breed.canonical_name}
                          </div>
                          
                          {/* Pills Row */}
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                            {/* Country Flags & Name */}
                            {countries.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted/80 text-[11px] font-medium text-muted-foreground border border-border/50">
                                {countries.slice(0, 2).map((country, i) => (
                                  country.code && (
                                    <span
                                      key={`${country.code}-${i}`}
                                      className={cn("fi", `fi-${country.code}`, "rounded-sm")}
                                      style={{ fontSize: "11px" }}
                                      title={country.name}
                                    />
                                  )
                                ))}
                                <span className="truncate max-w-[100px]">
                                  {countries.slice(0, 2).map(c => c.name).join(", ")}
                                </span>
                              </span>
                            )}

                            {/* Breed Type Badge */}
                            {breedTypeConfig && (
                              <span 
                                className={cn(
                                  "inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border",
                                  breedTypeConfig.className
                                )}
                              >
                                {breedTypeConfig.label}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Enter hint for selected */}
                        {isSelected && (
                          <kbd className="hidden sm:inline-flex h-5 items-center justify-center rounded bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">
                            ↵
                          </kbd>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t px-4 py-2.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">↑</kbd>
                  <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">↓</kbd>
                  <span className="ml-1">Navigate</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">↵</kbd>
                  <span className="ml-1">Select</span>
                </span>
              </div>
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">esc</kbd>
                <span className="ml-1">Close</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default BreedSearchPalette;
