/**
 * Design System Tokens
 * 
 * Centralized design tokens for the Dog Breed Explorer.
 * Inspired by Airbnb, Vercel, and Thiings.co aesthetics.
 */

// ============================================================================
// COLORS
// ============================================================================

export const colors = {
  // Core Brand Colors (Warm, pet-focused palette)
  brand: {
    amber: {
      50: 'oklch(0.98 0.02 85)',
      100: 'oklch(0.95 0.05 85)',
      200: 'oklch(0.90 0.08 80)',
      300: 'oklch(0.85 0.12 75)',
      400: 'oklch(0.80 0.15 70)',
      500: 'oklch(0.75 0.18 65)',
      600: 'oklch(0.65 0.20 55)',
      700: 'oklch(0.55 0.18 50)',
      800: 'oklch(0.45 0.15 45)',
      900: 'oklch(0.35 0.12 40)',
    },
    cream: {
      50: 'oklch(0.99 0.01 90)',
      100: 'oklch(0.97 0.02 85)',
      200: 'oklch(0.95 0.03 80)',
    },
  },

  // Semantic Rating Colors (1-5 scale visualization)
  rating: {
    1: 'oklch(0.70 0.15 160)', // Teal - low/easy
    2: 'oklch(0.75 0.12 130)', // Sage
    3: 'oklch(0.78 0.15 85)',  // Amber - moderate
    4: 'oklch(0.72 0.18 45)',  // Orange
    5: 'oklch(0.65 0.20 25)',  // Coral - high
  },

  // Status Colors
  status: {
    success: 'oklch(0.70 0.18 145)',
    warning: 'oklch(0.78 0.18 80)',
    error: 'oklch(0.65 0.22 25)',
    info: 'oklch(0.70 0.15 230)',
  },

  // Capability Badge Colors
  capability: {
    service: 'oklch(0.55 0.20 260)',      // Purple
    therapy: 'oklch(0.70 0.18 330)',      // Pink
    searchRescue: 'oklch(0.65 0.22 25)',  // Red-orange
    scent: 'oklch(0.70 0.15 85)',         // Amber
    guard: 'oklch(0.45 0.08 250)',        // Slate
    herding: 'oklch(0.70 0.18 145)',      // Green
    hunting: 'oklch(0.55 0.15 50)',       // Brown
    draft: 'oklch(0.50 0.12 240)',        // Blue-gray
    maritime: 'oklch(0.65 0.18 230)',     // Ocean blue
    military: 'oklch(0.40 0.06 100)',     // Olive
  },
} as const;

// ============================================================================
// TYPOGRAPHY
// ============================================================================

export const typography = {
  fonts: {
    display: '"Outfit", "Plus Jakarta Sans", system-ui, sans-serif',
    body: '"DM Sans", "Inter", system-ui, sans-serif',
    mono: '"JetBrains Mono", "SF Mono", "Fira Code", monospace',
  },

  sizes: {
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    lg: '1.125rem',    // 18px
    xl: '1.25rem',     // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
    '6xl': '3.75rem',  // 60px
    '7xl': '4.5rem',   // 72px
  },

  weights: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },

  lineHeights: {
    tight: '1.1',
    snug: '1.25',
    normal: '1.5',
    relaxed: '1.625',
    loose: '1.75',
  },

  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
  },
} as const;

// ============================================================================
// SPACING
// ============================================================================

export const spacing = {
  px: '1px',
  0: '0',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  11: '2.75rem',    // 44px
  12: '3rem',       // 48px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
  28: '7rem',       // 112px
  32: '8rem',       // 128px
} as const;

// ============================================================================
// RADII
// ============================================================================

export const radii = {
  none: '0',
  sm: '0.375rem',   // 6px
  md: '0.5rem',     // 8px
  lg: '0.75rem',    // 12px
  xl: '1rem',       // 16px
  '2xl': '1.25rem', // 20px
  '3xl': '1.5rem',  // 24px
  full: '9999px',
} as const;

// ============================================================================
// SHADOWS
// ============================================================================

export const shadows = {
  xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  glow: {
    amber: '0 0 20px oklch(0.75 0.18 65 / 0.3)',
    success: '0 0 20px oklch(0.70 0.18 145 / 0.3)',
    error: '0 0 20px oklch(0.65 0.22 25 / 0.3)',
  },
} as const;

// ============================================================================
// TRANSITIONS
// ============================================================================

export const transitions = {
  duration: {
    fastest: '50ms',
    faster: '100ms',
    fast: '150ms',
    normal: '200ms',
    slow: '300ms',
    slower: '400ms',
    slowest: '500ms',
  },

  easing: {
    linear: 'linear',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },

  spring: {
    default: { type: 'spring', stiffness: 300, damping: 30 },
    gentle: { type: 'spring', stiffness: 200, damping: 25 },
    bouncy: { type: 'spring', stiffness: 400, damping: 20 },
    stiff: { type: 'spring', stiffness: 500, damping: 35 },
  },
} as const;

// ============================================================================
// BREAKPOINTS
// ============================================================================

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// ============================================================================
// Z-INDEX
// ============================================================================

export const zIndex = {
  behind: -1,
  base: 0,
  raised: 10,
  dropdown: 20,
  sticky: 30,
  overlay: 40,
  modal: 50,
  popover: 60,
  tooltip: 70,
  toast: 80,
} as const;

// ============================================================================
// RATING HELPERS
// ============================================================================

/**
 * Get the color for a rating value (1-5)
 */
export function getRatingColor(rating: number | null | undefined): string {
  if (!rating || rating < 1) return 'oklch(0.7 0 0)'; // Gray for unknown
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  return colors.rating[clamped as keyof typeof colors.rating];
}

/**
 * Get descriptive text for a rating value
 */
export function getRatingLabel(rating: number | null | undefined): string {
  if (!rating) return 'Unknown';
  const labels = ['Very Low', 'Low', 'Moderate', 'High', 'Very High'];
  const index = Math.min(4, Math.max(0, Math.round(rating) - 1));
  return labels[index];
}

/**
 * Get the color for a capability badge
 */
export function getCapabilityColor(capability: keyof typeof colors.capability): string {
  return colors.capability[capability];
}

// ============================================================================
// CSS VARIABLE NAMES
// ============================================================================

export const cssVars = {
  // Brand
  '--brand-amber-500': colors.brand.amber[500],
  '--brand-amber-600': colors.brand.amber[600],
  
  // Rating
  '--rating-1': colors.rating[1],
  '--rating-2': colors.rating[2],
  '--rating-3': colors.rating[3],
  '--rating-4': colors.rating[4],
  '--rating-5': colors.rating[5],
  
  // Typography
  '--font-display': typography.fonts.display,
  '--font-body': typography.fonts.body,
  '--font-mono': typography.fonts.mono,
} as const;


