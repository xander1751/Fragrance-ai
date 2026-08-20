export const colors = {
  // Core backgrounds — deep black/charcoal
  background: '#0A0A0F',
  surface: '#14141B',
  surfaceElevated: '#1C1C26',
  surfaceGlass: 'rgba(28, 28, 38, 0.72)',
  surfaceGlassLight: 'rgba(255, 255, 255, 0.06)',

  // Rich dark purple accents
  purple: {
    50: '#F3EEFF',
    100: '#E2D2FF',
    200: '#C9AFFF',
    300: '#B088FF',
    400: '#9467F0',
    500: '#7B4FE0',
    600: '#6238C0',
    700: '#4A2799',
    800: '#321A6E',
    900: '#1E0F47',
  },

  // Subtle gold luxury accents
  gold: {
    50: '#FFF9E6',
    100: '#FFEFBF',
    200: '#FFE08C',
    300: '#FFD05C',
    400: '#F5B83C',
    500: '#E0A02A',
    600: '#B87D1E',
    700: '#8A5E18',
  },

  // Text
  text: {
    primary: '#FAFAFA',
    secondary: '#B8B8C8',
    tertiary: '#7C7C8E',
    onGold: '#1A1408',
    onPurple: '#FFFFFF',
  },

  // Semantic
  success: '#3DDC84',
  warning: '#FFB340',
  error: '#FF5E5E',
  info: '#5AC8FA',

  // Borders / dividers
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.14)',
  borderGold: 'rgba(245, 184, 60, 0.28)',

  // Overlays
  overlay: 'rgba(10, 10, 15, 0.6)',
  overlayStrong: 'rgba(10, 10, 15, 0.85)',
} as const;

export type ColorTheme = typeof colors;
