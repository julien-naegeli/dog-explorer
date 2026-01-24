"use client";

import { useMemo } from "react";
import Map, { Source, Layer, Marker } from "react-map-gl/maplibre";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { getExerciseRoute } from "@/data/exercise-routes";
import { MapPin, Route } from "lucide-react";

interface RouteMapVisualizationProps {
  exerciseRating: number | null | undefined;
}

/**
 * Real Map Route Visualization with MapLibre
 * Uses pre-generated OSRM routes from iconic world locations
 */
export default function RouteMapVisualization({
  exerciseRating,
}: RouteMapVisualizationProps) {
  // Get the appropriate route based on exercise rating
  const route = useMemo(() => getExerciseRoute(exerciseRating), [exerciseRating]);

  // Build GeoJSON from route coordinates
  const routeGeoJSON = useMemo(() => ({
    type: "Feature" as const,
    properties: {},
    geometry: {
      type: "LineString" as const,
      coordinates: route.coordinates,
    },
  }), [route]);

  // Calculate bounds from route coordinates to ensure route is always visible
  const bounds = useMemo(() => {
    const coords = route.coordinates;
    if (coords.length === 0) return null;
    
    let minLng = coords[0][0];
    let maxLng = coords[0][0];
    let minLat = coords[0][1];
    let maxLat = coords[0][1];
    
    for (const [lng, lat] of coords) {
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    }
    
    // Add padding - minimal for local routes, small for cross-country
    const routeSpanLng = maxLng - minLng;
    const routeSpanLat = maxLat - minLat;
    
    // If route spans more than 1 degree (~70 miles), use less padding %
    const isLargeRoute = routeSpanLng > 1 || routeSpanLat > 1;
    const paddingFactor = isLargeRoute ? 0.03 : 0.02;
    
    const lngPad = routeSpanLng * paddingFactor;
    const latPad = routeSpanLat * paddingFactor;
    
    return {
      sw: [minLng - lngPad, minLat - latPad] as [number, number],
      ne: [maxLng + lngPad, maxLat + latPad] as [number, number],
    };
  }, [route]);

  if (!bounds) return null;

  return (
    <div className="relative rounded-xl overflow-hidden h-full min-h-44">
      <Map
        mapLib={maplibregl}
        initialViewState={{
          bounds: [bounds.sw, bounds.ne],
          fitBoundsOptions: { padding: 30 },
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle="https://tiles.stadiamaps.com/styles/alidade_smooth.json"
        interactive={false}
        attributionControl={false}
      >
        {/* Route line - orange to match card theme */}
        <Source id="route" type="geojson" data={routeGeoJSON}>
          <Layer
            id="route-layer"
            type="line"
            layout={{
              "line-cap": "round",
              "line-join": "round",
            }}
            paint={{
              "line-color": "#fb923c",
              "line-width": 4,
            }}
          />
        </Source>

        {/* Start marker - small white dot */}
        <Marker longitude={route.startPoint[0]} latitude={route.startPoint[1]}>
          <div className="w-2 h-2 rounded-full bg-white shadow-md" />
        </Marker>

        {/* End marker - orange to match route */}
        <Marker longitude={route.endPoint[0]} latitude={route.endPoint[1]}>
          <div className="w-4 h-4 rounded-full bg-orange-400 border-2 border-white shadow-lg" />
        </Marker>
      </Map>

      {/* Location label - white pill, top right */}
      <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-white shadow-md flex items-center gap-1">
        <MapPin className="w-3 h-3 text-muted-foreground" />
        <span className="text-[9px] font-medium text-foreground uppercase tracking-wider">
          {route.location}
        </span>
      </div>

      {/* Distance pill - white pill, bottom right */}
      <div className="absolute bottom-2 right-2 px-2 py-1 rounded-full bg-white shadow-md flex items-center gap-1">
        <Route className="w-3 h-3 text-muted-foreground" />
        <span className="text-[9px] font-medium text-foreground">
          {route.distanceMeters >= 1609.34 * 100 
            ? `${Math.round(route.distanceMeters / 1609.34).toLocaleString()} mi`
            : `${(route.distanceMeters / 1609.34).toFixed(1)} mi`
          }
        </span>
      </div>
    </div>
  );
}
