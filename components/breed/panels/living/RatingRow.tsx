import { cn } from "@/lib/utils";

type FixedColor = "blue" | "purple" | "emerald" | "indigo";

interface RatingRowProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  /** 
   * "fixed" uses a static color for all dots (requires `color` prop)
   * "dynamic" calculates color based on value (can use `invert` prop)
   */
  variant?: "fixed" | "dynamic";
  /** Color to use when variant is "fixed" */
  color?: FixedColor;
  /** 
   * When true with variant="dynamic", lower values are green (good) 
   * When false, higher values are green (good)
   */
  invert?: boolean;
}

const FIXED_COLOR_CLASSES: Record<FixedColor, string> = {
  blue: "bg-blue-400",
  purple: "bg-purple-400",
  emerald: "bg-emerald-400",
  indigo: "bg-indigo-400",
};

function getDynamicColor(value: number, invert: boolean): string {
  if (invert) {
    // Lower is better (e.g., barking, drooling)
    if (value <= 2) return "bg-emerald-400";
    if (value === 3) return "bg-amber-400";
    return "bg-rose-400";
  } else {
    // Higher is better
    if (value >= 4) return "bg-emerald-400";
    if (value === 3) return "bg-amber-400";
    return "bg-rose-400";
  }
}

export function RatingRow({ 
  icon, 
  label, 
  value,
  variant = "fixed",
  color = "blue",
  invert = false,
}: RatingRowProps) {
  const getColorClass = (dotIndex: number) => {
    if (dotIndex > value) return "bg-white/20";
    
    if (variant === "fixed") {
      return FIXED_COLOR_CLASSES[color];
    }
    
    return getDynamicColor(value, invert);
  };

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-white/80 min-w-0">
        <span className="flex-shrink-0">{icon}</span>
        <span className="text-sm truncate">{label}</span>
      </div>
      <div className="flex gap-1 flex-shrink-0">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={cn(
              "w-2 h-2 rounded-full",
              getColorClass(i)
            )}
          />
        ))}
      </div>
    </div>
  );
}
