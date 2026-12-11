import { Platform } from 'react-native';

/**
 * Cayman Lighting Design System Tokens
 *
 * Neutral white surfaces over a soft light-gray structural canvas (#F5F5F5)
 * accented with official Cayman Logo Navy Blue (#024278).
 */
export const Palette = {
  background: '#FFFFFF',
  canvas: '#F5F5F5',
  surfaceSecondary: '#F6F6F6',
  surfaceTertiary: '#EFEFEF',
  textPrimary: '#111111',
  textSecondary: '#666666',
  textMuted: '#999999',
  buttonPrimary: '#024278',
  buttonText: '#FFFFFF',
  border: '#EAEAEA',
  borderStrong: '#D4D4D4',
  disabled: '#B8B8B8',
  overlayDark: 'rgba(17, 17, 17, 0.56)',
  overlayLight: 'rgba(255, 255, 255, 0.94)',
  // Cayman Brand Navy Blue accents (sampled from Cayman logo #024278)
  accentPrimary: '#024278',
  accentPrimaryDark: '#012E56',
  accentPrimarySoft: '#EBF3FA',
  accentOnDark: '#D6E8F8',
} as const;

export const Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Radii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const FontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'system-ui',
});

export const Typography = {
  heroTitle: {
    fontFamily: FontFamily,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  h1: {
    fontFamily: FontFamily,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
  },
  h2: {
    fontFamily: FontFamily,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: FontFamily,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600' as const,
    letterSpacing: -0.1,
  },
  body: {
    fontFamily: FontFamily,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontFamily: FontFamily,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500' as const,
  },
  caption: {
    fontFamily: FontFamily,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400' as const,
  },
  captionMedium: {
    fontFamily: FontFamily,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600' as const,
  },
  micro: {
    fontFamily: FontFamily,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '500' as const,
    letterSpacing: 0.3,
  },
} as const;

export const Layout = {
  screenPadding: Spacing.md,
  cardGap: Spacing.sm,
  sectionGap: Spacing.xl,
  maxContentWidth: 960,
} as const;

export const Elevation = {
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    },
  }),
} as const;
