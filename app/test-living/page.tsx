"use client";

import LivingPanel from "@/components/breed/panels/LivingPanel";
import type { Breed } from "@/components/breed/shared/types";

// ============================================================================
// Mock Breed Data for Each Environment
// ============================================================================

const BASE_BREED: Partial<Breed> = {
  rating_overall_adaptability: 4,
  rating_apartment_suitability: 3,
  rating_office_friendly: 4,
  rating_sleeping_needs: 3,
  rating_barking_level: 2,
  rating_wanderlust: 3,
  rating_territorial: 4,
  rating_tolerates_being_alone: 3,
  rating_drooling_level: 2,
  rating_stinkiness: 2,
  rating_cold_weather_tolerance: 4,
  rating_hot_weather_tolerance: 3,
  text_living_needs: "This breed adapts well to various living situations. They thrive with regular exercise and mental stimulation, making them suitable for active families.\n\nWhile they can adjust to apartment living with proper exercise, they truly flourish when given access to outdoor space. Early socialization helps them become well-rounded companions.",
};

// Urban Only - ideal for city, suitable for all
const URBAN_IDEAL_BREED: Breed = {
  ...BASE_BREED,
  id: 1,
  slug: "french-bulldog",
  canonical_name: "French Bulldog",
  // New boolean columns
  living_ideal_urban: true,
  living_ideal_suburban: false,
  living_ideal_rural: false,
  living_suitable_urban: true,
  living_suitable_suburban: true,
  living_suitable_rural: true,
  rating_apartment_suitability: 5,
  rating_overall_adaptability: 5,
  rating_energy_level: 2,
  size_category: "small",
  rating_barking_level: 2,
  rating_wanderlust: 1,
} as Breed;

// Suburban Only - ideal for suburban, suitable for suburban and rural
const SUBURBAN_IDEAL_BREED: Breed = {
  ...BASE_BREED,
  id: 2,
  slug: "golden-retriever",
  canonical_name: "Golden Retriever",
  // New boolean columns
  living_ideal_urban: false,
  living_ideal_suburban: true,
  living_ideal_rural: false,
  living_suitable_urban: false,
  living_suitable_suburban: true,
  living_suitable_rural: true,
  rating_apartment_suitability: 3,
  rating_overall_adaptability: 4,
  rating_energy_level: 4,
  size_category: "large",
  rating_barking_level: 3,
  rating_wanderlust: 3,
} as Breed;

// Rural Only - ideal for rural, suitable for suburban and rural only
const RURAL_IDEAL_BREED: Breed = {
  ...BASE_BREED,
  id: 3,
  slug: "border-collie",
  canonical_name: "Border Collie",
  // New boolean columns
  living_ideal_urban: false,
  living_ideal_suburban: false,
  living_ideal_rural: true,
  living_suitable_urban: false,
  living_suitable_suburban: true,
  living_suitable_rural: true,
  rating_apartment_suitability: 2,
  rating_overall_adaptability: 3,
  rating_energy_level: 5,
  size_category: "medium",
  rating_barking_level: 4,
  rating_wanderlust: 5,
  rating_territorial: 4,
  rating_cold_weather_tolerance: 5,
  rating_hot_weather_tolerance: 3,
} as Breed;

// Multiple Ideal - ideal for both suburban and rural
const DUAL_IDEAL_BREED: Breed = {
  ...BASE_BREED,
  id: 4,
  slug: "labrador-retriever",
  canonical_name: "Labrador Retriever",
  // New boolean columns
  living_ideal_urban: false,
  living_ideal_suburban: true,
  living_ideal_rural: true,
  living_suitable_urban: true,
  living_suitable_suburban: true,
  living_suitable_rural: true,
  rating_apartment_suitability: 4,
  rating_overall_adaptability: 5,
  rating_energy_level: 4,
  size_category: "large",
  rating_barking_level: 3,
  rating_wanderlust: 3,
} as Breed;

// All Ideal - ideal for all environments (highly adaptable)
const ALL_IDEAL_BREED: Breed = {
  ...BASE_BREED,
  id: 5,
  slug: "cavalier-king-charles-spaniel",
  canonical_name: "Cavalier King Charles Spaniel",
  // New boolean columns
  living_ideal_urban: true,
  living_ideal_suburban: true,
  living_ideal_rural: true,
  living_suitable_urban: true,
  living_suitable_suburban: true,
  living_suitable_rural: true,
  rating_apartment_suitability: 5,
  rating_overall_adaptability: 5,
  rating_energy_level: 3,
  size_category: "small",
  rating_barking_level: 2,
  rating_wanderlust: 2,
} as Breed;

// Rural Only - not suitable for urban at all
const RURAL_ONLY_BREED: Breed = {
  ...BASE_BREED,
  id: 6,
  slug: "great-pyrenees",
  canonical_name: "Great Pyrenees",
  // New boolean columns
  living_ideal_urban: false,
  living_ideal_suburban: false,
  living_ideal_rural: true,
  living_suitable_urban: false,
  living_suitable_suburban: false,
  living_suitable_rural: true,
  rating_apartment_suitability: 1,
  rating_overall_adaptability: 2,
  rating_energy_level: 3,
  size_category: "giant",
  rating_barking_level: 4,
  rating_wanderlust: 4,
  rating_territorial: 5,
} as Breed;

// ============================================================================
// Test Page
// ============================================================================

export default function TestLivingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black tracking-tight mb-2">
            Living Panel Tester
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Test all environment variants of the Lifestyle section.
            Hover over the environment pills to see the sliding indicator and
            background changes.
          </p>
        </div>

        {/* Interactive Demo Note */}
        <div className="mb-8 p-4 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5">
          <h3 className="font-semibold text-primary mb-2">Interactive Demo</h3>
          <p className="text-sm text-muted-foreground">
            Hover over the environment pills (Urban, Suburban, Rural) to see:
          </p>
          <ul className="text-sm text-muted-foreground mt-2 space-y-1">
            <li>- <strong>Sliding indicator</strong> animates between pills</li>
            <li>- <strong>Background image</strong> fades to match hovered environment</li>
            <li>- <strong>Title changes</strong> between &quot;ideal&quot; and &quot;suitable&quot; messaging</li>
            <li>- <strong>Pill states:</strong> Selected (active), Ideal (checkmark), Suitable (faded checkmark), Not Suitable (dimmed, no hover)</li>
          </ul>
        </div>

        {/* Environment Variants */}
        <div className="space-y-12">
          {/* Urban Ideal */}
          <section>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">Urban Ideal</h2>
              <p className="text-muted-foreground text-sm">
                <code className="bg-muted px-2 py-0.5 rounded">living_ideal_urban: true</code>
                {" | "}
                <code className="bg-muted px-2 py-0.5 rounded">living_suitable_*: all true</code>
              </p>
              <p className="text-muted-foreground mt-1">
                French Bulldog — Urban is ideal, but can live anywhere. Hovering on other pills shows &quot;suitable&quot; titles.
              </p>
            </div>
            <LivingPanel breed={URBAN_IDEAL_BREED} />
          </section>

          {/* Suburban Ideal */}
          <section>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">Suburban Ideal</h2>
              <p className="text-muted-foreground text-sm">
                <code className="bg-muted px-2 py-0.5 rounded">living_ideal_suburban: true</code>
                {" | "}
                <code className="bg-muted px-2 py-0.5 rounded">living_suitable_urban: false</code>
              </p>
              <p className="text-muted-foreground mt-1">
                Golden Retriever — Suburban is ideal. Urban is NOT suitable (dimmed, non-interactive).
              </p>
            </div>
            <LivingPanel breed={SUBURBAN_IDEAL_BREED} />
          </section>

          {/* Rural Ideal */}
          <section>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">Rural Ideal</h2>
              <p className="text-muted-foreground text-sm">
                <code className="bg-muted px-2 py-0.5 rounded">living_ideal_rural: true</code>
                {" | "}
                <code className="bg-muted px-2 py-0.5 rounded">living_suitable_urban: false</code>
              </p>
              <p className="text-muted-foreground mt-1">
                Border Collie — Rural is ideal. Urban is NOT suitable. Suburban is suitable.
              </p>
            </div>
            <LivingPanel breed={RURAL_IDEAL_BREED} />
          </section>

          {/* Dual Ideal (Suburban + Rural) */}
          <section>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">Dual Ideal (Suburban + Rural)</h2>
              <p className="text-muted-foreground text-sm">
                <code className="bg-muted px-2 py-0.5 rounded">living_ideal_suburban: true</code>
                {" + "}
                <code className="bg-muted px-2 py-0.5 rounded">living_ideal_rural: true</code>
              </p>
              <p className="text-muted-foreground mt-1">
                Labrador Retriever — Both suburban and rural are ideal. Urban is suitable.
                Hovering between suburban/rural both show &quot;ideal&quot; titles.
              </p>
            </div>
            <LivingPanel breed={DUAL_IDEAL_BREED} />
          </section>

          {/* All Ideal */}
          <section>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">All Environments Ideal</h2>
              <p className="text-muted-foreground text-sm">
                <code className="bg-muted px-2 py-0.5 rounded">living_ideal_*: all true</code>
              </p>
              <p className="text-muted-foreground mt-1">
                Cavalier King Charles Spaniel — Highly adaptable, ideal for any environment.
                All pills show &quot;ideal&quot; titles when hovered.
              </p>
            </div>
            <LivingPanel breed={ALL_IDEAL_BREED} />
          </section>

          {/* Rural Only (most restrictive) */}
          <section>
            <div className="mb-4">
              <h2 className="text-2xl font-bold">Rural Only (Restrictive)</h2>
              <p className="text-muted-foreground text-sm">
                <code className="bg-muted px-2 py-0.5 rounded">living_suitable_rural: true only</code>
              </p>
              <p className="text-muted-foreground mt-1">
                Great Pyrenees — Only suitable for rural. Urban and Suburban pills are dimmed and non-interactive.
              </p>
            </div>
            <LivingPanel breed={RURAL_ONLY_BREED} />
          </section>
        </div>

        {/* Notes */}
        <div className="mt-12 p-6 rounded-xl border bg-card shadow-soft">
          <h2 className="font-bold text-lg mb-4">Implementation Notes</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>
              <strong>New Data Model:</strong> Uses boolean columns 
              <code className="bg-muted px-1 rounded mx-1">living_ideal_*</code> and 
              <code className="bg-muted px-1 rounded mx-1">living_suitable_*</code>
            </li>
            <li>
              <strong>Pill States:</strong>
              <ul className="ml-4 mt-1 space-y-1">
                <li>- <strong>Selected:</strong> Currently displayed environment (sliding indicator behind)</li>
                <li>- <strong>Ideal:</strong> Best fit for breed (checkmark, bright text)</li>
                <li>- <strong>Suitable:</strong> Can live there (faded checkmark)</li>
                <li>- <strong>Not Suitable:</strong> Cannot live there (dimmed, no interaction)</li>
              </ul>
            </li>
            <li>
              <strong>Sliding Animation:</strong> Uses Framer Motion spring animation (stiffness: 400, damping: 30)
            </li>
            <li>
              <strong>Title Variants:</strong> &quot;Perfect for City Living&quot; vs &quot;Adaptable to City Life&quot; based on ideal vs suitable
            </li>
            <li>
              <strong>Background Crossfade:</strong> Images fade between environments using AnimatePresence
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
