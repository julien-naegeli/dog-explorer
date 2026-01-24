"use client";

import { motion } from "framer-motion";
import { 
  Medal, 
  HeartHandshake, 
  Search, 
  Sparkles, 
  Shield, 
  Tractor,
  Target,
  Award,
  Anchor,
  Swords,
  Container,
  Rabbit,
  Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RatingBar } from "@/components/ui/animated-progress-bar";
import type { Breed } from "../shared/types";
import { getFieldPolarity } from "../shared/types";

interface CapabilitiesPanelProps {
  breed: Breed;
  className?: string;
}

// Extended capability configuration with icons
const CAPABILITIES: Array<{
  key: keyof Breed;
  label: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}> = [
  { 
    key: "capability_service_dog", 
    label: "Service Dog", 
    icon: <Medal className="w-6 h-6" />,
    color: "var(--capability-service)",
    description: "Trained to assist people with disabilities"
  },
  { 
    key: "capability_therapy_dog", 
    label: "Therapy Dog", 
    icon: <HeartHandshake className="w-6 h-6" />,
    color: "var(--capability-therapy)",
    description: "Provides emotional support and comfort"
  },
  { 
    key: "capability_search_rescue", 
    label: "Search & Rescue", 
    icon: <Search className="w-6 h-6" />,
    color: "var(--capability-search)",
    description: "Locates missing people in emergencies"
  },
  { 
    key: "capability_scent_detection", 
    label: "Scent Detection", 
    icon: <Sparkles className="w-6 h-6" />,
    color: "var(--capability-scent)",
    description: "Detects specific scents like drugs or explosives"
  },
  { 
    key: "capability_guard_dog", 
    label: "Guard Dog", 
    icon: <Shield className="w-6 h-6" />,
    color: "var(--capability-guard)",
    description: "Protects property and family members"
  },
  { 
    key: "capability_herding", 
    label: "Herding", 
    icon: <Tractor className="w-6 h-6" />,
    color: "var(--capability-herding)",
    description: "Manages and moves livestock"
  },
  { 
    key: "capability_hunting", 
    label: "Hunting", 
    icon: <Target className="w-6 h-6" />,
    color: "var(--capability-hunting)",
    description: "Assists in hunting and retrieving game"
  },
  { 
    key: "capability_draft_work", 
    label: "Draft Work", 
    icon: <Container className="w-6 h-6" />,
    color: "var(--rating-3)",
    description: "Pulls carts and hauls heavy loads"
  },
  { 
    key: "capability_maritime_work", 
    label: "Maritime Work", 
    icon: <Anchor className="w-6 h-6" />,
    color: "var(--rating-5)",
    description: "Assists in water rescue and maritime tasks"
  },
  { 
    key: "capability_military_history", 
    label: "Military History", 
    icon: <Swords className="w-6 h-6" />,
    color: "var(--rating-4)",
    description: "Historically used in military operations"
  },
];

export default function CapabilitiesPanel({ breed, className }: CapabilitiesPanelProps) {
  // Get all capabilities that are true
  const activeCapabilities = CAPABILITIES.filter(cap => breed[cap.key] === true);
  const inactiveCapabilities = CAPABILITIES.filter(cap => breed[cap.key] !== true);

  const hasInstinctRatings = breed.rating_prey_drive || breed.rating_watchdog_instinct;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Active Capabilities */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h3 className="text-lg font-display font-semibold mb-4 flex items-center gap-2">
          <Medal className="w-5 h-5 text-primary" />
          Special Capabilities
        </h3>
        
        {activeCapabilities.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {activeCapabilities.map((cap, index) => (
              <motion.div
                key={cap.key}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + index * 0.1 }}
              >
                <CapabilityBadge
                  icon={cap.icon}
                  label={cap.label}
                  description={cap.description}
                  color={cap.color}
                  active={true}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="border-0 shadow-soft bg-muted/30">
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                No specific working capabilities documented for this breed.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                This breed may excel as a companion rather than a working dog.
              </p>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Natural Instincts */}
      {hasInstinctRatings && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-soft">
            <CardHeader className="pb-2 bg-gradient-to-r from-amber-500/10 to-transparent">
              <CardTitle className="flex items-center gap-2 text-lg font-display">
                <Eye className="w-5 h-5 text-amber-500" />
                Natural Instincts
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {breed.rating_prey_drive && (
                <RatingBar
                  value={breed.rating_prey_drive}
                  label="Prey Drive"
                  icon={<Rabbit className="w-4 h-4" />}
                  iconColor="var(--rating-4)"
                  polarity={getFieldPolarity("rating_prey_drive")}
                />
              )}
              {breed.rating_watchdog_instinct && (
                <RatingBar
                  value={breed.rating_watchdog_instinct}
                  label="Watchdog Instinct"
                  icon={<Shield className="w-4 h-4" />}
                  iconColor="var(--rating-5)"
                  polarity={getFieldPolarity("rating_watchdog_instinct")}
                />
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Training Text */}
      {breed.text_training && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-soft">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-display">Training Guide</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {breed.text_training}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Kennel Club Recognition */}
      {(breed.akc_group || breed.fci_group || breed.ukc_group) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Card className="border-0 shadow-soft">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg font-display">
                <Award className="w-5 h-5 text-blue-500" />
                Kennel Club Recognition
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {breed.akc_group && (
                  <KennelClubBadge 
                    club="AKC" 
                    fullName="American Kennel Club"
                    group={breed.akc_group}
                    color="var(--rating-3)"
                  />
                )}
                {breed.fci_group && (
                  <KennelClubBadge 
                    club="FCI" 
                    fullName="Fédération Cynologique"
                    group={breed.fci_group}
                    color="var(--rating-2)"
                  />
                )}
                {breed.ukc_group && (
                  <KennelClubBadge 
                    club="UKC" 
                    fullName="United Kennel Club"
                    group={breed.ukc_group}
                    color="var(--rating-4)"
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Other possible capabilities (not active) */}
      {inactiveCapabilities.length > 0 && activeCapabilities.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="pt-4"
        >
          <p className="text-sm text-muted-foreground mb-3">Other Working Roles</p>
          <div className="flex flex-wrap gap-2">
            {inactiveCapabilities.map((cap) => (
              <span
                key={cap.key}
                className="px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-sm"
              >
                {cap.label}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function CapabilityBadge({
  icon,
  label,
  description,
  color,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  color: string;
  active: boolean;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -2 }}
      className={cn(
        "relative p-4 rounded-2xl transition-all cursor-default",
        "border-2 overflow-hidden group",
        active 
          ? "shadow-soft" 
          : "opacity-50"
      )}
      style={{
        borderColor: active ? color : 'var(--border)',
        backgroundColor: active 
          ? `color-mix(in oklch, ${color} 8%, transparent)` 
          : 'var(--muted)',
      }}
    >
      {/* Glow effect */}
      {active && (
        <div 
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{
            background: `radial-gradient(circle at center, ${color}20 0%, transparent 70%)`,
          }}
        />
      )}
      
      <div className="relative z-10 flex flex-col items-center text-center">
        <div 
          className="p-3 rounded-xl mb-3"
          style={{
            backgroundColor: active 
              ? `color-mix(in oklch, ${color} 15%, transparent)` 
              : 'var(--muted)',
            color: active ? color : 'var(--muted-foreground)',
          }}
        >
          {icon}
        </div>
        <p className="font-semibold text-sm mb-1">{label}</p>
        <p className="text-xs text-muted-foreground line-clamp-2">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

function KennelClubBadge({
  club,
  fullName,
  group,
  color,
}: {
  club: string;
  fullName: string;
  group: string;
  color: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="p-4 rounded-xl border-2 transition-all"
      style={{
        borderColor: color,
        backgroundColor: `color-mix(in oklch, ${color} 8%, transparent)`,
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <span 
          className="px-2 py-0.5 rounded text-xs font-bold"
          style={{ backgroundColor: color, color: 'white' }}
        >
          {club}
        </span>
      </div>
      <p className="text-xs text-muted-foreground mb-1">{fullName}</p>
      <p className="font-semibold">{group}</p>
    </motion.div>
  );
}

