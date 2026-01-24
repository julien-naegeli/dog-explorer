"use client"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"

export interface MiniChartDataPoint {
  label: string
  value: number
  shortLabel?: string
}

export interface MiniChartProps {
  data: MiniChartDataPoint[]
  title?: string
  unit?: string
  showDot?: boolean
  dotColor?: string
  accentColor?: string
  className?: string
  barClassName?: string
  highlightRange?: { start: number; end: number }
}

export function MiniChart({
  data,
  title = "Activity",
  unit = "%",
  showDot = true,
  dotColor = "bg-emerald-500",
  accentColor,
  className,
  barClassName,
  highlightRange,
}: MiniChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [displayValue, setDisplayValue] = useState<number | null>(null)
  const [displayLabel, setDisplayLabel] = useState<string | null>(null)
  const [isHovering, setIsHovering] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const maxValue = Math.max(...data.map((d) => d.value))

  useEffect(() => {
    if (hoveredIndex !== null) {
      setDisplayValue(data[hoveredIndex].value)
      setDisplayLabel(data[hoveredIndex].label)
    }
  }, [hoveredIndex, data])

  const handleContainerEnter = () => setIsHovering(true)
  const handleContainerLeave = () => {
    setIsHovering(false)
    setHoveredIndex(null)
    setTimeout(() => {
      setDisplayValue(null)
      setDisplayLabel(null)
    }, 150)
  }

  // Check if an index is within the highlight range
  const isInHighlightRange = (index: number) => {
    if (!highlightRange) return false
    return index >= highlightRange.start && index <= highlightRange.end
  }

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleContainerEnter}
      onMouseLeave={handleContainerLeave}
      className={cn(
        "group relative p-5 rounded-2xl bg-foreground/[0.02] border border-foreground/[0.06] backdrop-blur-sm transition-all duration-500 hover:bg-foreground/[0.04] hover:border-foreground/[0.1] flex flex-col gap-3",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {showDot && (
            <div className={cn("w-2 h-2 rounded-full", dotColor)} />
          )}
          <span className="text-[10px] font-semibold text-muted-foreground tracking-wider uppercase">
            {title}
          </span>
        </div>
        <div className="relative h-6 flex items-center">
          <span
            className={cn(
              "text-base font-semibold tabular-nums transition-all duration-300 ease-out",
              isHovering && displayValue !== null 
                ? "opacity-100 text-foreground" 
                : "opacity-50 text-muted-foreground",
            )}
          >
            {displayValue !== null ? displayValue : ""}
            <span
              className={cn(
                "text-xs font-normal text-muted-foreground ml-0.5 transition-opacity duration-300",
                displayValue !== null ? "opacity-100" : "opacity-0",
              )}
            >
              {unit}
            </span>
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="flex items-end gap-1.5 h-16">
        {data.map((item, index) => {
          const heightPx = (item.value / maxValue) * 64
          const isHovered = hoveredIndex === index
          const isAnyHovered = hoveredIndex !== null
          const isNeighbor = hoveredIndex !== null && (index === hoveredIndex - 1 || index === hoveredIndex + 1)
          const isHighlighted = isInHighlightRange(index)

          return (
            <div
              key={`${item.label}-${index}`}
              className="relative flex-1 flex flex-col items-center justify-end h-full"
              onMouseEnter={() => setHoveredIndex(index)}
            >
              {/* Bar */}
              <div
                className={cn(
                  "w-full rounded-full cursor-pointer transition-all duration-300 ease-out origin-bottom",
                  barClassName,
                  isHovered
                    ? accentColor || "bg-foreground"
                    : isNeighbor
                      ? "bg-foreground/30"
                      : isHighlighted
                        ? accentColor || "bg-foreground/50"
                        : isAnyHovered
                          ? "bg-foreground/10"
                          : "bg-foreground/20 group-hover:bg-foreground/25",
                )}
                style={{
                  height: `${heightPx}px`,
                  transform: isHovered ? "scaleX(1.15) scaleY(1.02)" : isNeighbor ? "scaleX(1.05)" : "scaleX(1)",
                  backgroundColor: isHovered && accentColor ? accentColor : undefined,
                }}
              />

              {/* Label */}
              <span
                className={cn(
                  "text-[9px] font-medium mt-1.5 transition-all duration-300",
                  isHovered ? "text-foreground" : "text-muted-foreground/60",
                )}
              >
                {item.shortLabel || item.label.charAt(0)}
              </span>

              {/* Tooltip */}
              <div
                className={cn(
                  "absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-foreground text-background text-[10px] font-medium transition-all duration-200 whitespace-nowrap z-10",
                  isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1 pointer-events-none",
                )}
              >
                {item.label}
              </div>
            </div>
          )
        })}
      </div>

      {/* Subtle glow effect on hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-foreground/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </div>
  )
}
