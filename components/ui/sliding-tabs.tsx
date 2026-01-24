"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TabItem {
  key: string | number;
  label: React.ReactNode;
  icon?: React.ReactNode;
  panel?: React.ReactNode;
}

interface SlidingTabsProps {
  items?: TabItem[];
  defaultIndex?: number;
  activeIndex?: number; // Controlled mode - externally set active index
  onChange?: (index: number) => void;
  className?: string;
  tabsClassName?: string;
  panelClassName?: string;
  showPanels?: boolean;
}

export default function SlidingTabs({
  items = [],
  defaultIndex = 0,
  activeIndex,
  onChange,
  className,
  tabsClassName,
  panelClassName,
  showPanels = true,
}: SlidingTabsProps) {
  const [internalActive, setInternalActive] = React.useState<number>(defaultIndex);
  
  // Use controlled value if provided, otherwise use internal state
  const isControlled = activeIndex !== undefined;
  const active = isControlled ? activeIndex : internalActive;
  
  const setActive = React.useCallback((value: number | ((prev: number) => number)) => {
    const newValue = typeof value === 'function' ? value(active) : value;
    if (!isControlled) {
      setInternalActive(newValue);
    }
    onChange?.(newValue);
  }, [isControlled, active, onChange]);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const [indicator, setIndicator] = React.useState<{ left: number; width: number } | null>(null);

  // Measure indicator position
  const measure = React.useCallback(() => {
    const container = containerRef.current;
    const activeBtn = tabRefs.current[active];
    if (!container || !activeBtn) return setIndicator(null);
    const cRect = container.getBoundingClientRect();
    const tRect = activeBtn.getBoundingClientRect();
    setIndicator({ left: tRect.left - cRect.left, width: tRect.width });
  }, [active]);

  React.useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    tabRefs.current.forEach((el) => el && ro.observe(el));
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // Keyboard navigation
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      setActive(Math.min(active + 1, items.length - 1));
    } else if (e.key === "ArrowLeft") {
      setActive(Math.max(active - 1, 0));
    } else if (e.key === "Home") {
      setActive(0);
    } else if (e.key === "End") {
      setActive(items.length - 1);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      {/* Tab list */}
      <div
        ref={containerRef}
        role="tablist"
        aria-label="Navigation tabs"
        onKeyDown={onKeyDown}
        className={cn(
          "relative inline-flex items-center gap-1 p-1.5 rounded-2xl",
          "bg-muted/50 backdrop-blur-sm border border-border/50",
          tabsClassName
        )}
      >
        {/* Glowing blur behind */}
        {indicator && (
          <motion.div
            layout
            initial={false}
            animate={{ left: indicator.left, width: indicator.width }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute pointer-events-none rounded-xl"
            style={{ top: 6, height: `calc(100% - 12px)` }}
          >
            {/* Blur glow layer */}
            <motion.div
              initial={false}
              animate={{ opacity: 0.3 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 rounded-xl filter blur-xl"
              style={{ 
                background: "linear-gradient(90deg, var(--brand-amber), var(--brand-amber-dark))" 
              }}
            />
          </motion.div>
        )}

        {/* Colored sliding bar */}
        {indicator && (
          <motion.div
            layout
            initial={false}
            animate={{ left: indicator.left, width: indicator.width }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="absolute pointer-events-none rounded-xl bg-background shadow-soft"
            style={{
              top: 6,
              height: `calc(100% - 12px)`,
            }}
          />
        )}

        {/* Tabs */}
        {items.map((item, i) => {
          const isActive = i === active;
          return (
            <button
              key={item.key}
              ref={(el) => { tabRefs.current[i] = el; }}
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "relative z-10 px-4 py-2 rounded-xl transition-colors",
                "flex items-center gap-2 text-sm font-medium",
                "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive 
                  ? "text-foreground" 
                  : "text-muted-foreground"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panels */}
      {showPanels && (
        <div className={cn("mt-6", panelClassName)}>
          {items.map((item, i) => (
            <div
              key={item.key}
              role="tabpanel"
              aria-hidden={i !== active}
              hidden={i !== active}
              className={cn(
                i === active && "animate-fade-in"
              )}
            >
              {item.panel ?? null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Export a simpler inline tabs variant for use in cards
export function InlineTabs({
  items,
  value,
  onChange,
  className,
}: {
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = React.useState<{ left: number; width: number } | null>(null);

  const measure = React.useCallback(() => {
    const container = containerRef.current;
    const activeBtn = tabRefs.current.get(value);
    if (!container || !activeBtn) return setIndicator(null);
    const cRect = container.getBoundingClientRect();
    const tRect = activeBtn.getBoundingClientRect();
    setIndicator({ left: tRect.left - cRect.left, width: tRect.width });
  }, [value]);

  React.useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative inline-flex items-center gap-0.5 p-1 rounded-lg bg-muted/50",
        className
      )}
    >
      {indicator && (
        <motion.div
          layout
          initial={false}
          animate={{ left: indicator.left, width: indicator.width }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="absolute h-[calc(100%-8px)] rounded-md bg-background shadow-sm"
          style={{ top: 4 }}
        />
      )}
      {items.map((item) => (
        <button
          key={item.value}
          ref={(el) => { if (el) tabRefs.current.set(item.value, el); }}
          onClick={() => onChange(item.value)}
          className={cn(
            "relative z-10 px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
            value === item.value ? "text-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}


