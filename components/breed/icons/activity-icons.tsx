"use client";

import type { ComponentType } from "react";
import {
  Zap,
  GraduationCap,
  Flag,
  Circle,
  Award,
  Music,
  Shield,
  Target,
  Timer,
  Route,
  Swords,
  Footprints,
  MountainSnow,
  Tent,
  Users,
  ShieldCheck,
  Search,
  Radar,
  ScanSearch,
  Droplet,
  Crosshair,
  Bird,
  MousePointer2,
  Trophy,
  TreePine,
  CircleDashed,
  Rabbit,
  Dumbbell,
  Bike,
  Snowflake,
  ShieldAlert,
  LifeBuoy,
  HeartHandshake,
  Tractor,
  Heart,
  Sofa,
  Home,
  Car,
  Handshake,
  Trees,
  MessageCircle,
  Gamepad2,
  Sun,
  Fence,
  Wind,
  Puzzle,
  Brain,
  EyeOff,
  ToyBrick,
  Shovel,
  Compass,
  Baby,
  Star,
  Link,
  Undo2,
} from "lucide-react";

// Phosphor Bold icons
import {
  Bone,
  TennisBall,
  SoccerBall,
  PersonSimpleWalk,
  SneakerMove,
  PersonSimpleRun,
  PersonSimpleSwim,
  Cow,
  Barn,
  Siren,
  MedalMilitary,
  Mountains,
  PersonSimpleSnowboard,
  Island,
  SwimmingPool,
  Ladder,
  TrafficCone,
} from "@phosphor-icons/react";

// HugeIcons
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  FrisbeeIcon,
  YogaBallIcon,
  WaterPoloIcon,
  WaterEnergyIcon,
  KayakIcon,
  Mouse06Icon,
  SkiIcon,
  MushroomIcon,
  CargoShipIcon,
  Backpack03Icon,
  MagicWand01Icon,
  ShoppingCart02Icon,
  AirplaneTakeOff02Icon,
} from "@hugeicons/core-free-icons";

// Type for our icon components (supports Lucide, Phosphor, and HugeIcons props)
type IconComponent = ComponentType<{ 
  className?: string; 
  size?: number;
  weight?: "bold" | "regular" | "light" | "thin" | "fill" | "duotone";
  strokeWidth?: number;
}>;

// Wrapper for HugeIcons to normalize the API
function createHugeIconWrapper(iconData: IconSvgElement) {
  return function HugeIconWrapper({ className, size = 16 }: { className?: string; size?: number }) {
    return (
      <HugeiconsIcon
        icon={iconData}
        className={className}
        size={size}
        strokeWidth={2}
      />
    );
  };
}

// Complete mapping of all 99 canonical activities to icons
export const ACTIVITY_ICONS: Record<string, { icon: IconComponent; source: "lucide" | "phosphor" | "hugeicons" }> = {
  // === Sports / Competition ===
  "agility": { icon: Zap, source: "lucide" },
  "obedience": { icon: GraduationCap, source: "lucide" },
  "rally": { icon: Flag, source: "lucide" },
  "flyball": { icon: TennisBall, source: "phosphor" }, // Tennis ball for flyball
  "conformation": { icon: Award, source: "lucide" },
  "freestyle": { icon: Music, source: "lucide" },
  "treibball": { icon: Circle, source: "lucide" }, // Simple circle for big ball
  "schutzhund": { icon: Shield, source: "lucide" },
  "french-ring-sport": { icon: Target, source: "lucide" },
  "terrier-trials": { icon: Timer, source: "lucide" },
  "dalmatian-road-trials": { icon: Route, source: "lucide" },

  // === Fetch / Ball / Frisbee ===
  "fetch": { icon: createHugeIconWrapper(YogaBallIcon), source: "hugeicons" }, // Yoga ball for fetch
  "frisbee": { icon: createHugeIconWrapper(FrisbeeIcon), source: "hugeicons" }, // Frisbee icon
  "retrieving": { icon: Undo2, source: "lucide" }, // Undo for retrieving/returning
  "ball-games": { icon: SoccerBall, source: "phosphor" }, // Soccer ball
  "tug": { icon: Link, source: "lucide" }, // Link for rope/tug
  "roughhousing": { icon: Swords, source: "lucide" },

  // === Walking / Running / Hiking ===
  "walking": { icon: PersonSimpleWalk, source: "phosphor" }, // Person walking
  "jogging": { icon: SneakerMove, source: "phosphor" }, // Sneaker with motion
  "running": { icon: PersonSimpleRun, source: "phosphor" }, // Person running
  "hiking": { icon: MountainSnow, source: "lucide" }, // Mountain with snow
  "backpacking": { icon: createHugeIconWrapper(Backpack03Icon), source: "hugeicons" },
  "camping": { icon: Tent, source: "lucide" },

  // === Water Activities ===
  "swimming": { icon: PersonSimpleSwim, source: "phosphor" }, // Person swimming
  "dock-diving": { icon: SwimmingPool, source: "phosphor" }, // Swimming pool for dock diving
  "water-retrieving": { icon: createHugeIconWrapper(WaterEnergyIcon), source: "hugeicons" }, // Water energy
  "water-sports": { icon: createHugeIconWrapper(WaterPoloIcon), source: "hugeicons" }, // Water polo
  "kayaking": { icon: createHugeIconWrapper(KayakIcon), source: "hugeicons" }, // Kayak icon
  "maritime-work": { icon: createHugeIconWrapper(CargoShipIcon), source: "hugeicons" },

  // === Herding / Livestock ===
  "herding": { icon: Cow, source: "phosphor" }, // Cow for herding
  "livestock-guarding": { icon: ShieldCheck, source: "lucide" },

  // === Scent Work / Tracking ===
  "nosework": { icon: Search, source: "lucide" },
  "tracking": { icon: Radar, source: "lucide" },
  "scent-detection": { icon: ScanSearch, source: "lucide" },
  "blood-trailing": { icon: Droplet, source: "lucide" },

  // === Hunting / Field Work ===
  "hunting": { icon: Crosshair, source: "lucide" },
  "bird-hunting": { icon: Bird, source: "lucide" },
  "pointing": { icon: MousePointer2, source: "lucide" },
  "field-trials": { icon: Trophy, source: "lucide" },
  "treeing": { icon: TreePine, source: "lucide" },
  "ratting": { icon: createHugeIconWrapper(Mouse06Icon), source: "hugeicons" }, // Mouse icon
  "truffle-hunting": { icon: createHugeIconWrapper(MushroomIcon), source: "hugeicons" }, // Mushroom for truffles

  // === Earth/Barn Activities ===
  "barn-hunt": { icon: Barn, source: "phosphor" }, // Barn icon
  "earthdog": { icon: CircleDashed, source: "lucide" },

  // === Coursing / Racing ===
  "lure-coursing": { icon: Rabbit, source: "lucide" },
  "fastcat": { icon: Zap, source: "lucide" },
  "racing": { icon: Timer, source: "lucide" },

  // === Tricks / Training ===
  "tricks": { icon: createHugeIconWrapper(MagicWand01Icon), source: "hugeicons" },
  "training": { icon: GraduationCap, source: "lucide" },

  // === Pulling / Draft Work ===
  "sled-pulling": { icon: Snowflake, source: "lucide" },
  "weight-pulling": { icon: Dumbbell, source: "lucide" },
  "carting": { icon: createHugeIconWrapper(ShoppingCart02Icon), source: "hugeicons" },

  // === Biking / Skiing Sports ===
  "bikejoring": { icon: Bike, source: "lucide" },
  "skijoring": { icon: createHugeIconWrapper(SkiIcon), source: "hugeicons" }, // Ski icon
  "canicross": { icon: Footprints, source: "lucide" },
  "biking": { icon: Bike, source: "lucide" },

  // === Protection / Guard Work ===
  "guard-duty": { icon: Shield, source: "lucide" },
  "patrolling": { icon: Radar, source: "lucide" },
  "protection-work": { icon: ShieldAlert, source: "lucide" },

  // === Service / Professional Work ===
  "search-and-rescue": { icon: LifeBuoy, source: "lucide" },
  "therapy-work": { icon: HeartHandshake, source: "lucide" },
  "police-work": { icon: Siren, source: "phosphor" }, // Police siren
  "military-work": { icon: MedalMilitary, source: "phosphor" }, // Military medal
  "farm-work": { icon: Tractor, source: "lucide" },

  // === Cuddling / Relaxing ===
  "cuddling": { icon: Heart, source: "lucide" },
  "lounging": { icon: Sofa, source: "lucide" },

  // === Family / Social ===
  "family-time": { icon: Home, source: "lucide" },
  "family-activities": { icon: Users, source: "lucide" },
  "family-outings": { icon: Car, source: "lucide" },
  "companionship": { icon: Handshake, source: "lucide" },

  // === Dog Park / Socializing ===
  "dog-park": { icon: Trees, source: "lucide" },
  "socializing": { icon: MessageCircle, source: "lucide" },

  // === General Play ===
  "playing": { icon: Gamepad2, source: "lucide" },
  "indoor-play": { icon: Home, source: "lucide" },
  "outdoor-play": { icon: Sun, source: "lucide" },
  "yard-play": { icon: Fence, source: "lucide" },

  // === Chasing ===
  "chasing": { icon: Wind, source: "lucide" },
  "chasing-wildlife": { icon: Rabbit, source: "lucide" },
  "chasing-toys": { icon: createHugeIconWrapper(YogaBallIcon), source: "hugeicons" }, // Same yoga ball as fetch

  // === Mental Stimulation / Puzzles ===
  "puzzle-toys": { icon: Puzzle, source: "lucide" },
  "mental-stimulation": { icon: Brain, source: "lucide" },
  "hide-and-seek": { icon: EyeOff, source: "lucide" },

  // === Interactive Games ===
  "interactive-games": { icon: Gamepad2, source: "lucide" },
  "interactive-toys": { icon: ToyBrick, source: "lucide" },

  // === Chewing / Digging / Other ===
  "chewing": { icon: Bone, source: "phosphor" }, // Bone for chewing
  "digging": { icon: Shovel, source: "lucide" },
  "climbing": { icon: Ladder, source: "phosphor" },
  "jumping": { icon: createHugeIconWrapper(AirplaneTakeOff02Icon), source: "hugeicons" },
  "exploring": { icon: Compass, source: "lucide" },

  // === Other Specific Activities ===
  "obstacle-courses": { icon: TrafficCone, source: "phosphor" },
  "parkour": { icon: Mountains, source: "phosphor" }, // Mountains for parkour
  "skateboarding": { icon: PersonSimpleSnowboard, source: "phosphor" }, // Board sport
  "beach-trips": { icon: Island, source: "phosphor" }, // Island for beach
  "snow-play": { icon: Snowflake, source: "lucide" },

  // === Playing With ===
  "playing-with-children": { icon: Baby, source: "lucide" },
  "playing-with-toys": { icon: ToyBrick, source: "lucide" },
  "being-center-of-attention": { icon: Star, source: "lucide" },

  // === Generic Categories ===
  "canine-sports": { icon: Trophy, source: "lucide" },
  "performance-trials": { icon: Award, source: "lucide" },
};

// Helper component to render an activity icon
export function ActivityIcon({
  activity,
  className = "w-4 h-4",
  size = 16,
}: {
  activity: string;
  className?: string;
  size?: number;
}) {
  const mapping = ACTIVITY_ICONS[activity];
  if (!mapping) return null;

  const { icon: Icon, source } = mapping;

  if (source === "phosphor") {
    return <Icon weight="bold" className={className} size={size} />;
  }

  if (source === "hugeicons") {
    return <Icon className={className} size={size} />;
  }

  return <Icon className={className} strokeWidth={2} size={size} />;
}

// Get all activities with their icons for display
export function getAllActivities() {
  return Object.entries(ACTIVITY_ICONS).map(([activity, { icon, source }]) => ({
    activity,
    icon,
    source,
  }));
}
