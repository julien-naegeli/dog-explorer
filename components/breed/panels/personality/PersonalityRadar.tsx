"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart, PolarRadiusAxis } from "recharts";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/radar-chart";

interface RadarDataPoint {
  label: string;
  value: number | null | undefined;
  description?: string;
  derivedFrom?: string; // Explanation if this is a derived/calculated value
}

interface PersonalityRadarProps {
  data: RadarDataPoint[];
  className?: string;
}

// Per-label offset configuration: { x: horizontal, y: vertical }
// Positive x = right, negative x = left
// Positive y = down, negative y = up
const LABEL_OFFSETS: Record<string, { x: number; y: number }> = {
  "Affection": { x: 0, y: -25 },       // Top
  "Sociability": { x: -5, y: -25 },    // Top-right
  "Playfulness": { x: 20, y: 12 },     // Bottom-right
  "Companionship": { x: -20, y: 12 },  // Bottom-left
  "Sensitivity": { x: 5, y: -25 },     // Top-left
};

// Custom tick component for labels with trait name + value
function CustomAxisTick({ 
  x, 
  y, 
  payload, 
  cx, 
  cy,
  chartData,
}: { 
  x: number; 
  y: number; 
  payload: { value: string }; 
  cx: number; 
  cy: number;
  chartData: Array<{ trait: string; value: number }>;
}) {
  const dx = x - cx;
  const dy = y - cy;
  
  // Get per-label offsets or use defaults
  const labelConfig = LABEL_OFFSETS[payload.value] || { x: 16, y: 0 };
  const offsetX = labelConfig.x;
  const offsetY = labelConfig.y;
  
  let textAnchor: "start" | "middle" | "end" = "middle";
  if (dx > 10) textAnchor = "start";
  else if (dx < -10) textAnchor = "end";
  
  const dataPoint = chartData.find(d => d.trait === payload.value);
  
  return (
    <g>
      <text
        x={x + offsetX}
        y={y + offsetY - 9}
        textAnchor={textAnchor}
        dominantBaseline="middle"
        fontSize={12}
        fontWeight={700}
        letterSpacing="0.04em"
        style={{ 
          fill: "oklch(0.40 0.03 30)",
          textTransform: "uppercase",
        }}
      >
        {payload.value}
      </text>
      <text
        x={x + offsetX}
        y={y + offsetY + 10}
        textAnchor={textAnchor}
        dominantBaseline="middle"
        fontSize={15}
        fontWeight={700}
        style={{ fill: "oklch(0.58 0.14 15)" }}
      >
        {dataPoint?.value}/5
      </text>
    </g>
  );
}

/**
 * PersonalityRadar - Using recharts with ChartContainer from shadcn.
 * Styled with warm coral/rose/amber palette.
 */
export default function PersonalityRadar({
  data,
  className,
}: PersonalityRadarProps) {
  const validData = data.filter(d => d.value !== null && d.value !== undefined);
  
  if (validData.length < 3) return null;

  // Transform data for recharts
  const chartData = validData.map(d => ({
    trait: d.label,
    value: d.value as number,
    description: d.description,
  }));

  const chartConfig: ChartConfig = {
    value: {
      label: "Rating",
      color: "oklch(0.70 0.18 15)",
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={cn("w-full", className)}
    >
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square w-full !justify-start !items-start [&_.recharts-dot]:!stroke-white"
      >
        <RadarChart data={chartData} margin={{ top: 0, right: 40, bottom: 0, left: 40 }}>
          {/* Tooltip */}
          <ChartTooltip 
            cursor={false} 
            content={
              <ChartTooltipContent 
                labelKey="trait"
                formatter={(value, name, item) => (
                  <div className="flex flex-col gap-1.5 max-w-[220px]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-bold">{item.payload.trait}</span>
                      <span 
                        className="text-sm font-bold px-2 py-0.5 rounded-md"
                        style={{ 
                          backgroundColor: "oklch(0.72 0.15 15 / 0.15)",
                          color: "oklch(0.55 0.18 15)" 
                        }}
                      >
                        {value}/5
                      </span>
                    </div>
                    {item.payload.description && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.payload.description}
                      </p>
                    )}
                    {item.payload.derivedFrom && (
                      <p className="text-[11px] text-muted-foreground/70 leading-relaxed italic border-t border-border/50 pt-1.5 mt-0.5">
                        📊 {item.payload.derivedFrom}
                      </p>
                    )}
                  </div>
                )}
              />
            }
          />
          
          {/* Grid with 5 levels (1-5) */}
          <PolarGrid 
            stroke="oklch(0.55 0.02 30 / 0.18)"
            strokeDasharray="none"
            gridType="polygon"
          />
          
          {/* Ensure 0-5 scale with 5 ticks */}
          <PolarRadiusAxis 
            domain={[0, 5]} 
            tickCount={6}
            tick={false}
            axisLine={false}
          />
          
          {/* Axis labels with custom styling */}
          <PolarAngleAxis 
            dataKey="trait"
            tick={(props) => (
              <CustomAxisTick 
                x={Number(props.x) || 0}
                y={Number(props.y) || 0}
                payload={props.payload}
                cx={Number(props.cx) || 0}
                cy={Number(props.cy) || 0}
                chartData={chartData}
              />
            )}
            tickLine={false}
            axisLine={false}
          />
          
          {/* The radar shape */}
          <Radar
            dataKey="value"
            stroke="oklch(0.65 0.18 15)"
            strokeWidth={2.5}
            fill="oklch(0.72 0.16 15)"
            fillOpacity={0.28}
            dot={{
              r: 6,
              fill: "oklch(0.70 0.18 15)",
              fillOpacity: 1,
              stroke: "white",
              strokeOpacity: 1,
              strokeWidth: 2.5,
            }}
            activeDot={{
              r: 8,
              fill: "oklch(0.62 0.20 10)",
              fillOpacity: 1,
              stroke: "white",
              strokeOpacity: 1,
              strokeWidth: 2.5,
            }}
          />
        </RadarChart>
      </ChartContainer>
    </motion.div>
  );
}
