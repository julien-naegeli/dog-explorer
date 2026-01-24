"use client";

import { useRef, useState, MouseEvent } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  glowColor?: string;
  borderRadius?: number;
  enableTilt?: boolean;
  enableGlow?: boolean;
}

const springConfig = { stiffness: 400, damping: 40 };

export default function AnimatedCard({
  children,
  className,
  containerClassName,
  glowColor = "var(--brand-amber)",
  borderRadius = 16,
  enableTilt = true,
  enableGlow = true,
}: AnimatedCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);

  // Smooth springs for position
  const x = useSpring(0.5, springConfig);
  const y = useSpring(0.5, springConfig);

  // Derive rotations and glow position from spring values
  const rotateX = useTransform(y, [0, 1], [5, -5]);
  const rotateY = useTransform(x, [0, 1], [-5, 5]);
  const glowX = useTransform(x, [0, 1], ["0%", "100%"]);
  const glowY = useTransform(y, [0, 1], ["0%", "100%"]);

  const handleMouse = (e: MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    x.set(px);
    y.set(py);
  };

  const handleMouseLeave = () => {
    setHovering(false);
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <div
      className={cn("relative perspective-1000", containerClassName)}
      style={{ perspective: 1000 }}
    >
      <motion.div
        ref={ref}
        onMouseEnter={() => setHovering(true)}
        onMouseMove={handleMouse}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: enableTilt ? rotateX : 0,
          rotateY: enableTilt ? rotateY : 0,
          transformStyle: "preserve-3d",
          borderRadius,
        }}
        className={cn(
          "relative overflow-hidden transition-shadow duration-300",
          hovering && "shadow-soft-lg",
          className
        )}
      >
        {/* Gradient glow overlay */}
        {enableGlow && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${glowColor}20 0%, transparent 60%)`,
              left: glowX,
              top: glowY,
              transform: "translate(-50%, -50%)",
              width: "150%",
              height: "150%",
              opacity: hovering ? 1 : 0,
            }}
          />
        )}
        
        {/* Content */}
        <div className="relative z-20">{children}</div>
      </motion.div>
    </div>
  );
}

// Simpler hover card with gradient border
export function GradientBorderCard({
  children,
  className,
  gradientFrom = "var(--rating-1)",
  gradientTo = "var(--rating-5)",
}: {
  children: React.ReactNode;
  className?: string;
  gradientFrom?: string;
  gradientTo?: string;
}) {
  const [hovering, setHovering] = useState(false);

  return (
    <motion.div
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className={cn("relative rounded-2xl p-[1px] overflow-hidden", className)}
      style={{
        background: hovering
          ? `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`
          : "var(--border)",
      }}
    >
      <div className="relative rounded-[15px] bg-card h-full">{children}</div>
    </motion.div>
  );
}

// Interactive stat card
export function StatCard({
  icon,
  label,
  value,
  sublabel,
  color,
  className,
}: {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
  sublabel?: string;
  color?: string;
  className?: string;
}) {
  return (
    <AnimatedCard
      className={cn(
        "bg-card border border-border/50 p-5 h-full",
        className
      )}
      glowColor={color}
      enableTilt={false}
    >
      <div className="flex items-start justify-between gap-3">
        {icon && (
          <div 
            className="p-2 rounded-xl"
            style={{ backgroundColor: color ? `color-mix(in oklch, ${color} 15%, transparent)` : undefined }}
          >
            <span style={{ color }}>{icon}</span>
          </div>
        )}
        <div className="flex-1 text-right">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
            {label}
          </p>
          <p className="text-2xl font-display font-semibold text-foreground">
            {value}
          </p>
          {sublabel && (
            <p className="text-xs text-muted-foreground mt-1">{sublabel}</p>
          )}
        </div>
      </div>
    </AnimatedCard>
  );
}


