"use client";

import { ACTIVITY_ICONS, ActivityIcon } from "@/components/breed/icons";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// Group activities by category for easier viewing
const ACTIVITY_CATEGORIES: Record<string, string[]> = {
  "Sports & Competition": [
    "agility", "obedience", "rally", "flyball", "conformation", "freestyle",
    "treibball", "schutzhund", "french-ring-sport", "terrier-trials", "dalmatian-road-trials",
  ],
  "Fetch & Ball Games": [
    "fetch", "frisbee", "retrieving", "ball-games", "tug", "roughhousing",
  ],
  "Walking & Running": [
    "walking", "jogging", "running", "hiking", "backpacking", "camping",
  ],
  "Water Activities": [
    "swimming", "dock-diving", "water-retrieving", "water-sports", "kayaking", "maritime-work",
  ],
  "Herding & Livestock": [
    "herding", "livestock-guarding",
  ],
  "Scent Work & Tracking": [
    "nosework", "tracking", "scent-detection", "blood-trailing",
  ],
  "Hunting & Field Work": [
    "hunting", "bird-hunting", "pointing", "field-trials", "treeing", "ratting", "truffle-hunting",
  ],
  "Earth & Barn Activities": [
    "barn-hunt", "earthdog",
  ],
  "Coursing & Racing": [
    "lure-coursing", "fastcat", "racing",
  ],
  "Tricks & Training": [
    "tricks", "training",
  ],
  "Pulling & Draft Work": [
    "sled-pulling", "weight-pulling", "carting",
  ],
  "Biking & Skiing Sports": [
    "bikejoring", "skijoring", "canicross", "biking",
  ],
  "Protection & Guard Work": [
    "guard-duty", "patrolling", "protection-work",
  ],
  "Service & Professional Work": [
    "search-and-rescue", "therapy-work", "police-work", "military-work", "farm-work",
  ],
  "Cuddling & Relaxing": [
    "cuddling", "lounging",
  ],
  "Family & Social": [
    "family-time", "family-activities", "family-outings", "companionship",
  ],
  "Dog Park & Socializing": [
    "dog-park", "socializing",
  ],
  "General Play": [
    "playing", "indoor-play", "outdoor-play", "yard-play",
  ],
  "Chasing": [
    "chasing", "chasing-wildlife", "chasing-toys",
  ],
  "Mental Stimulation": [
    "puzzle-toys", "mental-stimulation", "hide-and-seek",
  ],
  "Interactive Games": [
    "interactive-games", "interactive-toys",
  ],
  "Physical Activities": [
    "chewing", "digging", "climbing", "jumping", "exploring",
  ],
  "Adventure Activities": [
    "obstacle-courses", "parkour", "skateboarding", "beach-trips", "snow-play",
  ],
  "Playing With": [
    "playing-with-children", "playing-with-toys", "being-center-of-attention",
  ],
  "Generic Categories": [
    "canine-sports", "performance-trials",
  ],
};

function formatActivityName(activity: string): string {
  return activity
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function ActivityPill({ 
  activity, 
  showSource = false 
}: { 
  activity: string; 
  showSource?: boolean;
}) {
  const mapping = ACTIVITY_ICONS[activity];
  const source = mapping?.source || "unknown";
  
  const colorClasses = {
    lucide: "bg-slate-100 text-slate-800 border border-slate-300",
    phosphor: "bg-amber-100 text-amber-800 border border-amber-300",
    hugeicons: "bg-emerald-100 text-emerald-800 border border-emerald-300",
    unknown: "bg-red-100 text-red-800 border border-red-300",
  };
  
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
        transition-all hover:scale-105
        ${colorClasses[source as keyof typeof colorClasses] || colorClasses.unknown}
      `}
    >
      <ActivityIcon activity={activity} className="w-4 h-4" size={16} />
      <span>{formatActivityName(activity)}</span>
      {showSource && (
        <span className="text-xs opacity-60">({source})</span>
      )}
    </span>
  );
}

export default function AdminIconsPage() {
  const totalActivities = Object.keys(ACTIVITY_ICONS).length;
  const lucideCount = Object.values(ACTIVITY_ICONS).filter(m => m.source === "lucide").length;
  const phosphorCount = Object.values(ACTIVITY_ICONS).filter(m => m.source === "phosphor").length;
  const hugeiconsCount = Object.values(ACTIVITY_ICONS).filter(m => m.source === "hugeicons").length;

  return (
    <main className="container mx-auto px-6 py-10">
      {/* Back Link */}
      <Link 
        href="/admin" 
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Admin
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          Activity Icons
        </h1>
        <p className="text-muted-foreground mt-1">
          All {totalActivities} canonical activities with their icons
        </p>
        
        {/* Stats */}
        <div className="flex gap-4 text-sm mt-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-slate-300"></span>
            <span>Lucide: {lucideCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-300"></span>
            <span>Phosphor: {phosphorCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-300"></span>
            <span>HugeIcons: {hugeiconsCount}</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mb-8 p-4 rounded-xl border bg-background">
        <h2 className="text-sm font-semibold mb-3">Legend</h2>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-300 text-sm">
              Lucide Icon
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-sm">
              Phosphor Icon
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-sm">
              HugeIcons Icon
            </span>
          </div>
        </div>
      </div>

      {/* All Activities Grid - By Category */}
      <div className="space-y-6">
        {Object.entries(ACTIVITY_CATEGORIES).map(([category, activities]) => (
          <div
            key={category}
            className="rounded-xl border bg-background p-6"
          >
            <h2 className="text-lg font-semibold mb-4">
              {category}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({activities.length})
              </span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {activities.map((activity) => (
                <ActivityPill 
                  key={activity} 
                  activity={activity} 
                  showSource={false}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Full Flat List */}
      <div className="mt-12 rounded-xl border bg-background p-6">
        <h2 className="text-lg font-semibold mb-4">
          All Activities (Flat List)
        </h2>
        <div className="flex flex-wrap gap-2">
          {Object.keys(ACTIVITY_ICONS).sort().map((activity) => (
            <ActivityPill 
              key={activity} 
              activity={activity}
              showSource={true}
            />
          ))}
        </div>
      </div>

      {/* Icon Size Comparison */}
      <div className="mt-12 rounded-xl border bg-background p-6">
        <h2 className="text-lg font-semibold mb-4">
          Icon Size Comparison
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          Comparing Lucide vs Phosphor vs HugeIcons stroke weight at different sizes
        </p>
        
        <div className="grid grid-cols-3 gap-8">
          {/* Lucide Sample */}
          <div>
            <h3 className="text-sm font-medium mb-3">Lucide (2px stroke)</h3>
            <div className="flex items-end gap-4">
              <div className="text-center">
                <ActivityIcon activity="hiking" size={16} className="w-4 h-4" />
                <span className="text-xs text-muted-foreground block mt-1">16px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="hiking" size={20} className="w-5 h-5" />
                <span className="text-xs text-muted-foreground block mt-1">20px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="hiking" size={24} className="w-6 h-6" />
                <span className="text-xs text-muted-foreground block mt-1">24px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="hiking" size={32} className="w-8 h-8" />
                <span className="text-xs text-muted-foreground block mt-1">32px</span>
              </div>
            </div>
          </div>
          
          {/* Phosphor Sample */}
          <div>
            <h3 className="text-sm font-medium mb-3">Phosphor Bold</h3>
            <div className="flex items-end gap-4">
              <div className="text-center">
                <ActivityIcon activity="chewing" size={16} className="w-4 h-4" />
                <span className="text-xs text-muted-foreground block mt-1">16px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="chewing" size={20} className="w-5 h-5" />
                <span className="text-xs text-muted-foreground block mt-1">20px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="chewing" size={24} className="w-6 h-6" />
                <span className="text-xs text-muted-foreground block mt-1">24px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="chewing" size={32} className="w-8 h-8" />
                <span className="text-xs text-muted-foreground block mt-1">32px</span>
              </div>
            </div>
          </div>
          
          {/* HugeIcons Sample */}
          <div>
            <h3 className="text-sm font-medium mb-3">HugeIcons</h3>
            <div className="flex items-end gap-4">
              <div className="text-center">
                <ActivityIcon activity="frisbee" size={16} className="w-4 h-4" />
                <span className="text-xs text-muted-foreground block mt-1">16px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="frisbee" size={20} className="w-5 h-5" />
                <span className="text-xs text-muted-foreground block mt-1">20px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="frisbee" size={24} className="w-6 h-6" />
                <span className="text-xs text-muted-foreground block mt-1">24px</span>
              </div>
              <div className="text-center">
                <ActivityIcon activity="frisbee" size={32} className="w-8 h-8" />
                <span className="text-xs text-muted-foreground block mt-1">32px</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
