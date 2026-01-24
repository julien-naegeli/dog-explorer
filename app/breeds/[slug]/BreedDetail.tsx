"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { LayoutGroup } from "framer-motion";
import { ScrollText } from "lucide-react";
import type { Breed } from "@/data/schema";
import { parseImages } from "@/components/breed/shared/types";

// Hero components
import HeroSection from "@/components/breed/hero/HeroSection";

// Navigation
import BreedTabNav from "@/components/breed/navigation/BreedTabNav";
import SectionHeader from "@/components/breed/navigation/SectionHeader";
import { BREED_TABS } from "@/components/breed/navigation/BreedTabNav";

// Panels
import OverviewPanel from "@/components/breed/panels/OverviewPanel";
import PhysicalTraitsPanel from "@/components/breed/panels/PhysicalTraitsPanel";
import PersonalityPanel from "@/components/breed/panels/PersonalityPanel";
import TrainabilityPanel from "@/components/breed/panels/TrainabilityPanel";
import ExercisePanel from "@/components/breed/panels/ExercisePanel";
import HealthPanel from "@/components/breed/panels/HealthPanel";
import GroomingPanel from "@/components/breed/panels/GroomingPanel";
import LivingPanel from "@/components/breed/panels/LivingPanel";
import CapabilitiesPanel from "@/components/breed/panels/CapabilitiesPanel";
import ResourcesFooter from "@/components/breed/panels/ResourcesFooter";

// Zone components for unified gradients
import BlueprintZone from "@/components/breed/shared/BlueprintZone";
import BlueprintModal from "@/components/breed/shared/BlueprintModal";

// Related breeds - lazy loaded (below the fold, uses framer-motion carousel)
const RelatedBreedsCarousel = dynamic(
  () => import("@/components/breed/carousel/RelatedBreedsCarousel"),
  { 
    loading: () => (
      <div className="h-64 animate-pulse bg-muted/30 rounded-2xl" />
    )
  }
);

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

interface ParentBreedInfo {
  slug: string;
  canonical_name: string;
  images: unknown;
}

interface BreedDetailProps {
  breed: Breed;
  similarBreeds?: SimilarBreed[];
  parentBreedData?: ParentBreedInfo[];
}

// Sticky header height in pixels
const STICKY_HEADER_HEIGHT = 60;
// Offset for scrolling to sections (accounts for sticky nav)
const SCROLL_OFFSET = 80;

export default function BreedDetail({ breed, similarBreeds = [], parentBreedData = [] }: BreedDetailProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [isTabNavSticky, setIsTabNavSticky] = useState(false);
  const [isBreedStandardModalOpen, setIsBreedStandardModalOpen] = useState(false);

  // Check if breed has physical standard data
  const hasBreedStandard = breed.physical_standard && 
    Object.values(breed.physical_standard).some(v => v);
  
  // Refs
  const tabNavRef = useRef<HTMLDivElement>(null);
  const tabNavPlaceholderRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());
  const isScrollingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  
  // Get first breed image for compact header
  const images = parseImages(breed.images);
  const primaryImage = images[0]?.url || null;
  
  // Register section refs
  const registerSectionRef = useCallback((key: string) => (el: HTMLElement | null) => {
    if (el) {
      sectionRefs.current.set(key, el);
    } else {
      sectionRefs.current.delete(key);
    }
  }, []);

  // Scroll to section when tab is clicked
  const scrollToSection = useCallback((sectionId: string) => {
    const element = sectionRefs.current.get(sectionId);
    if (element) {
      isScrollingRef.current = true;
      const elementTop = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementTop - SCROLL_OFFSET,
        behavior: "smooth"
      });
      
      // Reset scrolling flag after animation completes
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 800);
    }
    setActiveTab(sectionId);
  }, []);

  // Monitor scroll position for sticky state and active section
  useEffect(() => {
    const updateScrollState = () => {
      // Check if tab nav is sticky (has scrolled past its natural position)
      if (tabNavPlaceholderRef.current) {
        const placeholderRect = tabNavPlaceholderRef.current.getBoundingClientRect();
        setIsTabNavSticky(placeholderRect.top <= 0);
      }
      
      // Don't update active tab while programmatically scrolling
      if (isScrollingRef.current) return;
      
      // Find which section is currently in view
      let currentSection = "overview";
      const viewportMiddle = window.innerHeight / 3;
      
      for (const [key] of BREED_TABS.map(t => [t.key])) {
        const element = sectionRefs.current.get(key as string);
        if (element) {
          const rect = element.getBoundingClientRect();
          // Section is "active" when its top is above viewport middle
          if (rect.top <= viewportMiddle + SCROLL_OFFSET) {
            currentSection = key as string;
          }
        }
      }
      
      setActiveTab(currentSection);
    };

    const handleScroll = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(updateScrollState);
    };

    // Initial check
    updateScrollState();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Scroll to top when page first loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <LayoutGroup>
      <div className="min-h-screen bg-background">
        {/* Hero Section - Always visible at top */}
        <HeroSection 
          breed={breed} 
          parentBreedData={parentBreedData}
        />

        {/* Tab Navigation Placeholder - maintains layout when nav becomes sticky */}
        <div ref={tabNavPlaceholderRef} className="h-[60px]" />
        
        {/* Tab Navigation - Sticky below hero */}
        <div 
          ref={tabNavRef}
          className="sticky top-0 z-30 bg-background/80 backdrop-blur-md"
          style={{ marginTop: "-60px" }}
        >
          <div className="container mx-auto px-6 py-3">
            <BreedTabNav 
              activeTab={activeTab} 
              onTabChange={scrollToSection}
              showCompactHeader={isTabNavSticky}
              breedName={breed.canonical_name}
              breedImage={primaryImage}
            />
          </div>
        </div>

        {/* All Content Sections */}
        <main className="container mx-auto px-6 py-8">
          {/* Overview Section - z-20 to stay above BlueprintZone background */}
          <section 
            id="overview" 
            ref={registerSectionRef("overview")}
            className="scroll-mt-24 relative z-20"
          >
            <SectionHeader sectionKey="overview" />
            <OverviewPanel breed={breed} />
          </section>

          {/* Physical Traits Section - wrapped in BlueprintZone for unified gradient */}
          {/* Zone extends upward with negative margin for seamless transition */}
          <BlueprintZone>
            <section 
              id="physical" 
              ref={registerSectionRef("physical")}
              className="scroll-mt-24"
            >
              <SectionHeader 
                sectionKey="physical" 
                variant="blueprint"
                action={hasBreedStandard ? (
                  <button
                    onClick={() => setIsBreedStandardModalOpen(true)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer bg-white/10 border border-white/15 backdrop-blur-sm hover:bg-white/15 transition-colors"
                  >
                    <ScrollText className="w-4 h-4 text-white/90" />
                    <span className="text-sm text-white/90">Breed Standard</span>
                  </button>
                ) : undefined}
              />
              <PhysicalTraitsPanel breed={breed} />
            </section>
          </BlueprintZone>

          {/* Breed Standard Modal */}
          {hasBreedStandard && (
            <BlueprintModal
              isOpen={isBreedStandardModalOpen}
              onClose={() => setIsBreedStandardModalOpen(false)}
              title="Breed Standard"
            >
              <div className="space-y-6">
                {Object.entries(breed.physical_standard!).map(([key, value]) => 
                  value ? (
                    <div key={key}>
                      <p className="text-white/50 text-xs uppercase tracking-wider mb-2">
                        {key.replace(/_/g, ' ')}
                      </p>
                      <p className="text-white/90 text-sm leading-relaxed">{value}</p>
                    </div>
                  ) : null
                )}
              </div>
            </BlueprintModal>
          )}

          {/* Personality Section */}
          <section
            id="personality"
            ref={registerSectionRef("personality")}
            className="scroll-mt-24 mt-32 pt-8 border-t border-border/30"
          >
            {/* Section header is inside PersonalityPanel for theming */}
            <PersonalityPanel breed={breed} />
          </section>

          {/* Trainability Section */}
          <section 
            id="trainability" 
            ref={registerSectionRef("trainability")}
            className="scroll-mt-24 mt-16 pt-8 border-t border-border/30"
          >
            <SectionHeader sectionKey="trainability" />
            <TrainabilityPanel breed={breed} />
          </section>

          {/* Exercise Section */}
          <section 
            id="exercise" 
            ref={registerSectionRef("exercise")}
            className="scroll-mt-24 mt-16 pt-8 border-t border-border/30"
          >
            <SectionHeader sectionKey="exercise" />
            <ExercisePanel breed={breed} />
          </section>

          {/* Health Section */}
          <section 
            id="health" 
            ref={registerSectionRef("health")}
            className="scroll-mt-24 mt-16 pt-8 border-t border-border/30"
          >
            <SectionHeader sectionKey="health" />
            <HealthPanel breed={breed} />
          </section>

          {/* Grooming Section */}
          <section 
            id="grooming" 
            ref={registerSectionRef("grooming")}
            className="scroll-mt-24 mt-16 pt-8 border-t border-border/30"
          >
            <SectionHeader sectionKey="grooming" />
            <GroomingPanel breed={breed} />
          </section>

          {/* Living Section */}
          <section 
            id="living" 
            ref={registerSectionRef("living")}
            className="scroll-mt-24 mt-16 pt-8 border-t border-border/30"
          >
            <SectionHeader sectionKey="living" />
            <LivingPanel breed={breed} />
          </section>

          {/* Skills & Capabilities Section */}
          <section 
            id="skills" 
            ref={registerSectionRef("skills")}
            className="scroll-mt-24 mt-16 pt-8 border-t border-border/30"
          >
            <SectionHeader sectionKey="skills" />
            <CapabilitiesPanel breed={breed} />
          </section>

          {/* Resources Footer */}
          <section className="mt-16 pt-8 border-t border-border/30">
            <ResourcesFooter breed={breed} />
          </section>
        </main>

        {/* Related Breeds */}
        {similarBreeds.length > 0 && (
          <div className="border-t border-border/50 bg-muted/20">
            <div className="container mx-auto px-6">
              <RelatedBreedsCarousel 
                breeds={similarBreeds}
                title="Similar Breeds"
                subtitle="Based on size, temperament, and care requirements"
              />
            </div>
          </div>
        )}

        {/* Footer space */}
        <div className="h-16" />
      </div>
    </LayoutGroup>
  );
}
