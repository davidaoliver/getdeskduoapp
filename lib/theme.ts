function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${a}`;
}

// Preview-mode override: when a Playwright-injected preview sets
// globalThis.__deskduo_preview__.theme before the bundle loads, those values
// replace the defaults below. Real builds never hit this path because the
// global is undefined.
const __preview = (globalThis as { __deskduo_preview__?: { theme?: { primary?: string; primaryLight?: string; primaryDark?: string } } }).__deskduo_preview__;
const PRIMARY = __preview?.theme?.primary ?? "#2563eb";
const PRIMARY_LIGHT_OVERRIDE = __preview?.theme?.primaryLight;
const PRIMARY_DARK_OVERRIDE = __preview?.theme?.primaryDark;
const SUCCESS = "#16a34a";
const WARNING = "#f59e0b";
const ERROR = "#ef4444";

export const colors = {
  primary: PRIMARY,
  primaryLight: PRIMARY_LIGHT_OVERRIDE ?? "#3b82f6",
  primaryDark: PRIMARY_DARK_OVERRIDE ?? "#1d4ed8",
  primarySoft: withAlpha(PRIMARY, 0.12),
  primaryTint: withAlpha(PRIMARY, 0.06),

  background: "#f8fafc",
  surface: "#ffffff",
  cardSurface: "#ffffff",
  surfaceElevated: "#ffffff",

  text: "#1e293b",
  textSecondary: "#64748b",
  textMuted: "#94a3b8",

  border: "#e2e8f0",
  borderLight: "#f1f5f9",

  success: SUCCESS,
  successSoft: withAlpha(SUCCESS, 0.14),
  warning: WARNING,
  warningSoft: withAlpha(WARNING, 0.14),
  error: ERROR,
  errorSoft: withAlpha(ERROR, 0.14),

  overlay: "rgba(0,0,0,0.5)",

  white: "#ffffff",
  black: "#000000",
} as const;

export const fonts = {
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 28,
    "4xl": 36,
  },
  weights: {
    normal: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
    extrabold: "800" as const,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
  full: 9999,
} as const;

export const shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
