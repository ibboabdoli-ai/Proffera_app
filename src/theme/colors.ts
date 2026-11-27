// Marketplace palette from Proffera's web design system.

export const colors = {
  // Backgrounds
  background: '#F6F9FD',
  surface: '#FFFFFF',
  surfaceAlt: '#EAF2FC',

  // Brand
  primary: '#1469D8',
  primaryDark: '#0A2E63',
  primaryMuted: '#EAF2FC',

  // Text
  text: '#11213B',
  textMuted: '#617085',
  textPlaceholder: '#617085',

  // Border / dividers
  cardBorder: '#DCE4EE',
  divider: '#DCE4EE',

  // Status
  success: '#087557',
  warning: '#8A5109',
  error: '#B42318',
  locked: '#475569',

  // Tab bar
  tabBar: '#FFFFFF',
  tabBarBorder: '#DCE4EE',
  tabActive: '#1469D8',
  tabInactive: '#617085',
} as const;

export type ColorKey = keyof typeof colors;
