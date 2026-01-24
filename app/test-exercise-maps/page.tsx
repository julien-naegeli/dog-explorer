"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Map, { Source, Layer, Marker } from "react-map-gl/maplibre";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { EXERCISE_ROUTES, ROUTE_DESCRIPTIONS, type ExerciseRoute } from "@/data/exercise-routes";

// ============================================================================
// Map Style Presets (just the map tile style)
// ============================================================================

interface MapStyle {
  name: string;
  description: string;
  url: string;
  isDark: boolean;
}

const MAP_STYLES: Record<string, MapStyle> = {
  // ===== CARTO - Light =====
  positron: {
    name: "Positron",
    description: "Light gray minimal",
    url: "https://basemaps.cartocdn.com/gl/positron-nolabels-gl-style/style.json",
    isDark: false,
  },
  positronLabels: {
    name: "Positron + Labels",
    description: "Light gray with labels",
    url: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
    isDark: false,
  },
  voyager: {
    name: "Voyager",
    description: "Light colorful streets",
    url: "https://basemaps.cartocdn.com/gl/voyager-nolabels-gl-style/style.json",
    isDark: false,
  },
  voyagerLabels: {
    name: "Voyager + Labels",
    description: "Light colorful with labels",
    url: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
    isDark: false,
  },
  
  // ===== CARTO - Dark =====
  darkMatter: {
    name: "Dark Matter",
    description: "Dark minimal",
    url: "https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json",
    isDark: true,
  },
  darkMatterLabels: {
    name: "Dark Matter + Labels",
    description: "Dark with labels",
    url: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
    isDark: true,
  },
  
  // ===== STADIA - Light =====
  alidadeSmooth: {
    name: "Alidade Smooth",
    description: "Light, smooth style",
    url: "https://tiles.stadiamaps.com/styles/alidade_smooth.json",
    isDark: false,
  },
  osmBright: {
    name: "OSM Bright",
    description: "Classic OpenStreetMap",
    url: "https://tiles.stadiamaps.com/styles/osm_bright.json",
    isDark: false,
  },
  outdoors: {
    name: "Outdoors",
    description: "Terrain + trails + nature",
    url: "https://tiles.stadiamaps.com/styles/outdoors.json",
    isDark: false,
  },
  
  // ===== STADIA - Dark =====
  alidadeDark: {
    name: "Alidade Dark",
    description: "Dark + blue water + green parks",
    url: "https://tiles.stadiamaps.com/styles/alidade_smooth_dark.json",
    isDark: true,
  },
  
  // ===== STADIA - Artistic =====
  stamenToner: {
    name: "Stamen Toner",
    description: "High contrast B&W",
    url: "https://tiles.stadiamaps.com/styles/stamen_toner.json",
    isDark: false,
  },
  stamenTerrain: {
    name: "Stamen Terrain",
    description: "Artistic terrain",
    url: "https://tiles.stadiamaps.com/styles/stamen_terrain.json",
    isDark: false,
  },
  stamenWatercolor: {
    name: "Stamen Watercolor",
    description: "Watercolor artistic",
    url: "https://tiles.stadiamaps.com/styles/stamen_watercolor.json",
    isDark: false,
  },
  
  // ===== STADIA - Satellite =====
  satellite: {
    name: "Satellite",
    description: "Satellite imagery",
    url: "https://tiles.stadiamaps.com/styles/alidade_satellite.json",
    isDark: true,
  },
};

// ============================================================================
// Route Color Presets
// ============================================================================

interface RouteStyle {
  name: string;
  color: string;
  width: number;
  markerBorder: string;
}

const ROUTE_STYLES: Record<string, RouteStyle> = {
  // Standard orange from design system
  orange: { name: "Orange", color: "#fb923c", width: 4, markerBorder: "#ffffff" },
  // Strava coral/orange
  strava: { name: "Strava", color: "#fc5200", width: 5, markerBorder: "#ffffff" },
  // Nike volt green
  nikeVolt: { name: "Nike Volt", color: "#ceff00", width: 5, markerBorder: "#000000" },
  // Brighter orange like Nike
  nikeOrange: { name: "Nike Orange", color: "#ff6b00", width: 5, markerBorder: "#ffffff" },
  // Electric blue
  electric: { name: "Electric", color: "#00d4ff", width: 4, markerBorder: "#000000" },
  // Hot pink/magenta
  hotPink: { name: "Hot Pink", color: "#ff1493", width: 4, markerBorder: "#ffffff" },
};

// ============================================================================
// Card Style Presets - Matching existing design system patterns
// Uses same patterns as: OverviewPanel, GroomingPanel, PersonalityPanel
// ============================================================================

interface CardStyle {
  name: string;
  description: string;
  cardBg: string;
  textColor: string;
  mutedText: string;
  borderColor: string;
  isDark: boolean;
}

const CARD_STYLES: Record<string, CardStyle> = {
  // ===== LIGHT MODE OPTIONS =====
  
  // Default - matches existing exercise card style
  default: {
    name: "Default",
    description: "Current style",
    cardBg: "bg-gradient-to-br from-card to-orange-500/[0.02]",
    textColor: "text-foreground",
    mutedText: "text-muted-foreground",
    borderColor: "border-border/50",
    isDark: false,
  },
  
  // Orange hint - like HistoryCard
  orangeHint: {
    name: "Orange Hint",
    description: "Like history card",
    cardBg: "bg-gradient-to-br from-card to-orange-500/5",
    textColor: "text-foreground",
    mutedText: "text-muted-foreground",
    borderColor: "border-border/50",
    isDark: false,
  },
  
  // Teal hint - like HighlightsCard
  tealHint: {
    name: "Teal Hint",
    description: "Like highlights card",
    cardBg: "bg-gradient-to-br from-card via-card to-teal-500/10",
    textColor: "text-foreground",
    mutedText: "text-muted-foreground",
    borderColor: "border-border/50",
    isDark: false,
  },
  
  // Amber hint - like AboutCard
  amberHint: {
    name: "Amber Hint",
    description: "Like about card",
    cardBg: "bg-gradient-to-br from-card via-card to-amber-500/5",
    textColor: "text-foreground",
    mutedText: "text-muted-foreground",
    borderColor: "border-border/50",
    isDark: false,
  },
  
  // ===== DARK MODE OPTIONS (Strava/Nike style) =====
  
  // StatCard dark - exact match
  statDark: {
    name: "Stat Dark",
    description: "Like mileage card",
    cardBg: "bg-gradient-to-br from-neutral-800 to-neutral-900",
    textColor: "text-white",
    mutedText: "text-white/60",
    borderColor: "border-white/10",
    isDark: true,
  },
  
  // StatCard orange - exact match
  statOrange: {
    name: "Stat Orange",
    description: "Like minutes card",
    cardBg: "bg-gradient-to-br from-orange-400 to-orange-500",
    textColor: "text-black",
    mutedText: "text-black/60",
    borderColor: "border-orange-600/20",
    isDark: false,
  },
  
  // Pure black
  black: {
    name: "Black",
    description: "Pure black",
    cardBg: "bg-black",
    textColor: "text-white",
    mutedText: "text-white/50",
    borderColor: "border-white/5",
    isDark: true,
  },
  
  // Charcoal
  charcoal: {
    name: "Charcoal",
    description: "Dark gray",
    cardBg: "bg-neutral-900",
    textColor: "text-white",
    mutedText: "text-neutral-400",
    borderColor: "border-neutral-800",
    isDark: true,
  },
};

// ============================================================================
// Route Map Card - Uses same styling as ExercisePanel
// ============================================================================

function RouteMapCard({
  route,
  level,
  isSelected,
  onSelect,
  mapStyle,
  routeStyle,
  cardStyle,
}: {
  route: ExerciseRoute;
  level: number;
  isSelected: boolean;
  onSelect: () => void;
  mapStyle: MapStyle;
  routeStyle: RouteStyle;
  cardStyle: CardStyle;
}) {
  const desc = ROUTE_DESCRIPTIONS[level];
  
  // Calculate center from route coordinates
  const coords = route.coordinates;
  let minLng = coords[0][0], maxLng = coords[0][0];
  let minLat = coords[0][1], maxLat = coords[0][1];
  
  for (const [lng, lat] of coords) {
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }
  
  // Center of the route
  const centerLng = (minLng + maxLng) / 2;
  const centerLat = (minLat + maxLat) / 2;
  
  // Use route's stored zoom
  const zoom = route.zoom ?? 14;

  const routeGeoJSON = {
    type: "Feature" as const,
    properties: {},
    geometry: {
      type: "LineString" as const,
      coordinates: route.coordinates,
    },
  };

  const isDark = cardStyle.isDark;
  const labelBg = mapStyle.isDark ? "bg-white/20 backdrop-blur-sm" : "bg-black/50 backdrop-blur-sm";
  const labelText = "text-white font-medium";

  return (
    <Card 
      className={cn(
        "border-0 shadow-soft rounded-xl overflow-hidden transition-all duration-200",
        cardStyle.cardBg,
        isSelected && "ring-2 ring-offset-2",
        isSelected && (isDark ? "ring-white/50" : "ring-orange-500")
      )}
    >
      <CardContent className={cn("px-4 -mt-2 flex flex-col", cardStyle.textColor)}>
        {/* Title */}
        <h4 className={cn(
          "text-xs font-semibold uppercase tracking-wider flex items-center gap-2 mb-2",
          cardStyle.mutedText
        )}>
          <span>Level {level}</span>
          <span className="text-base">{desc.emoji}</span>
        </h4>
        
        {/* Map */}
        <div className="relative rounded-xl overflow-hidden h-48 min-h-44" onClick={onSelect}>
          <Map
            key={`map-${level}-${zoom}`}
            mapLib={maplibregl}
            initialViewState={{
              longitude: centerLng,
              latitude: centerLat,
              zoom: zoom,
            }}
            style={{ width: "100%", height: "100%" }}
            mapStyle={mapStyle.url}
            interactive={false}
            attributionControl={false}
          >
            {/* Route line */}
            <Source id={`route-${level}`} type="geojson" data={routeGeoJSON}>
              <Layer
                id={`route-layer-${level}`}
                type="line"
                layout={{ "line-cap": "round", "line-join": "round" }}
                paint={{
                  "line-color": routeStyle.color,
                  "line-width": routeStyle.width,
                }}
              />
            </Source>

            {/* Start marker - small white dot */}
            <Marker longitude={route.startPoint[0]} latitude={route.startPoint[1]}>
              <div className="w-2 h-2 rounded-full bg-white shadow-md" />
            </Marker>

            {/* End marker - prominent */}
            <Marker longitude={route.endPoint[0]} latitude={route.endPoint[1]}>
              <div 
                className="w-4 h-4 rounded-full shadow-lg"
                style={{ 
                  backgroundColor: routeStyle.color,
                  borderWidth: 2,
                  borderColor: routeStyle.markerBorder,
                  borderStyle: "solid",
                }}
              />
            </Marker>
          </Map>

          {/* Location label */}
          <div className={cn("absolute top-2 left-2 px-2 py-0.5 rounded", labelBg)}>
            <span className={cn("text-[9px] uppercase tracking-wider", labelText)}>
              {route.location}
            </span>
          </div>
          
          {/* Distance label */}
          <div className={cn("absolute bottom-2 right-2 px-2 py-0.5 rounded", labelBg)}>
            <span className={cn("text-[10px] font-semibold", labelText)}>
              {(route.distanceMeters / 1609.34).toFixed(1)} mi
            </span>
          </div>
        </div>

        {/* Exercise Rating Bar */}
        <div className="pt-3">
          <div className={cn("text-xs uppercase tracking-wider mb-2", cardStyle.mutedText)}>
            Exercise Needs
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex gap-1.5 flex-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 h-3 rounded-sm"
                  style={{
                    backgroundColor: i < level 
                      ? routeStyle.color + "B3" // 70% opacity
                      : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"
                  }}
                />
              ))}
            </div>
            <span className={cn("font-display font-semibold shrink-0", cardStyle.textColor)}>
              {level}<span className={cn("font-normal", cardStyle.mutedText)}>/5</span>
            </span>
          </div>
        </div>

        {/* Silly description */}
        <div className={cn("pt-4 mt-4 border-t", cardStyle.borderColor)}>
          <div className="flex items-center gap-2 mb-1">
            <span className={cn("font-semibold text-sm", cardStyle.textColor)}>{desc.title}</span>
          </div>
          <p className={cn("text-xs italic mb-2", cardStyle.mutedText)}>{desc.subtitle}</p>
          <p className={cn("text-xs", cardStyle.mutedText)}>{desc.description}</p>
          <div className={cn("mt-2 flex items-center justify-between text-xs", cardStyle.mutedText)}>
            <span>Ideal: {desc.idealDistance}</span>
            <span className="font-mono">
              Current: {(route.distanceMeters / 1609.34).toFixed(1)} mi
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Style Selector Component
// ============================================================================

function StyleSelector<T extends { name: string; description?: string }>({
  title,
  options,
  selected,
  onSelect,
  renderPreview,
}: {
  title: string;
  options: Record<string, T>;
  selected: string;
  onSelect: (key: string) => void;
  renderPreview?: (item: T) => React.ReactNode;
}) {
  return (
    <div>
      <h3 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-2">
        {title}
      </h3>
      <div className="flex flex-wrap gap-2">
        {Object.entries(options).map(([key, item]) => (
          <button
            key={key}
            onClick={() => onSelect(key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
              "border flex items-center gap-2",
              selected === key
                ? "border-orange-500 bg-orange-500/10 text-orange-600"
                : "border-border hover:border-orange-300 text-muted-foreground hover:text-foreground"
            )}
          >
            {renderPreview && renderPreview(item)}
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Main Test Page
// ============================================================================

export default function TestExerciseMapsPage() {
  const [selectedLevel, setSelectedLevel] = useState<number>(3);
  const [selectedMapStyle, setSelectedMapStyle] = useState<string>("alidadeSmooth");
  const [selectedRouteStyle, setSelectedRouteStyle] = useState<string>("orange");
  const [selectedCardStyle, setSelectedCardStyle] = useState<string>("orangeHint");
  
  const mapStyle = MAP_STYLES[selectedMapStyle];
  const routeStyle = ROUTE_STYLES[selectedRouteStyle];
  const cardStyle = CARD_STYLES[selectedCardStyle];
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black tracking-tight mb-2">
            🗺️ Exercise Map Tester
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Test and iterate on the exercise route visualizations. Mix and match map tiles, 
            route colors, and card styles.
          </p>
        </div>

        {/* Style Selectors */}
        <Card className="mb-8 border-0 shadow-soft">
          <CardContent className="p-5 space-y-5">
            {/* Map Style */}
            <StyleSelector
              title="🗺️ Map Tiles"
              options={MAP_STYLES}
              selected={selectedMapStyle}
              onSelect={setSelectedMapStyle}
              renderPreview={(item) => (
                <div className={cn(
                  "w-3 h-3 rounded-sm border",
                  item.isDark ? "bg-neutral-800 border-neutral-600" : "bg-neutral-100 border-neutral-300"
                )} />
              )}
            />
            
            {/* Route Style */}
            <StyleSelector
              title="🛤️ Route Color"
              options={ROUTE_STYLES}
              selected={selectedRouteStyle}
              onSelect={setSelectedRouteStyle}
              renderPreview={(item) => (
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
              )}
            />
            
            {/* Card Style */}
            <StyleSelector
              title="🎴 Card Style"
              options={CARD_STYLES}
              selected={selectedCardStyle}
              onSelect={setSelectedCardStyle}
              renderPreview={(item) => (
                <div className={cn("w-4 h-3 rounded-sm border border-white/20", item.cardBg)} />
              )}
            />

            {/* Current Config Summary */}
            <div className="pt-4 border-t border-border/50">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-6 h-6 rounded-full border-2"
                    style={{ 
                      backgroundColor: routeStyle.color,
                      borderColor: routeStyle.markerBorder 
                    }}
                  />
                  <span className="text-muted-foreground">
                    <code className="bg-muted px-1 rounded text-xs">{routeStyle.color}</code>
                  </span>
                </div>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground text-xs">
                  {mapStyle.name} map + {cardStyle.name} card
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Map Grid - 3 columns, spread across rows */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3, 4, 5].map((level) => (
            <RouteMapCard
              key={`${level}-${selectedMapStyle}-${selectedRouteStyle}-${selectedCardStyle}`}
              route={EXERCISE_ROUTES[level]}
              level={level}
              isSelected={selectedLevel === level}
              onSelect={() => setSelectedLevel(level)}
              mapStyle={mapStyle}
              routeStyle={routeStyle}
              cardStyle={cardStyle}
            />
          ))}
        </div>

        {/* Selected Route Details */}
        <Card className="mb-8 border-0 shadow-soft">
          <CardContent className="p-6">
            <h2 className="font-bold text-lg mb-4">
              📍 Route Details: Level {selectedLevel}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground block">Location</span>
                <span className="font-medium">{EXERCISE_ROUTES[selectedLevel].location}</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Route Name</span>
                <span className="font-medium">{EXERCISE_ROUTES[selectedLevel].name}</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Distance</span>
                <span className="font-medium">
                  {(EXERCISE_ROUTES[selectedLevel].distanceMeters / 1609.34).toFixed(2)} miles
                </span>
              </div>
              <div>
                <span className="text-muted-foreground block">Coordinates</span>
                <span className="font-mono text-xs">
                  {EXERCISE_ROUTES[selectedLevel].coordinates.length} points
                </span>
              </div>
              <div>
                <span className="text-muted-foreground block">Zoom</span>
                <span className="font-mono text-orange-600">{EXERCISE_ROUTES[selectedLevel].zoom}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Instructions for Collaboration */}
        <Card className="border-2 border-dashed border-0 shadow-soft">
          <CardContent className="p-6">
            <h2 className="font-bold text-lg mb-4">🤝 How to Collaborate</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className="font-semibold">To change a route&apos;s character/description:</h3>
                <p className="text-muted-foreground">
                  Edit the <code className="bg-muted px-1 rounded">ROUTE_DESCRIPTIONS</code> in 
                  <code className="bg-muted px-1 rounded">data/exercise-routes.ts</code>. 
                  Change titles, emojis, and descriptions.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">To change actual route paths:</h3>
                <p className="text-muted-foreground">
                  Edit <code className="bg-muted px-1 rounded">EXERCISE_ROUTES</code> in the same file. 
                  For realistic routes, use OSRM API. For silly routes (like level 5), 
                  we can use straight-line coordinates between landmarks.
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-semibold text-purple-700">🚀 Level 5 is now LA → Vegas!</h3>
                <p className="text-purple-600">
                  ~270 miles across the desert. The map zooms way out to show this epic journey.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">Tell me:</h3>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  <li>&quot;Make level X use [city/landmark] to [city/landmark]&quot;</li>
                  <li>&quot;Change level X title to...&quot;</li>
                  <li>&quot;Make level 5 go from NYC to Boston&quot;</li>
                  <li>&quot;All routes should be in [country/region]&quot;</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
