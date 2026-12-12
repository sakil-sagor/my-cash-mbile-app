export const colors = {
  page: '#F8FAF7',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F4F1',
  border: '#E5EAE6',
  borderSoft: '#F0F4F1',
  text: '#17221D',
  textSecondary: '#737D77',
  textMuted: '#9AA39D',
  accent: '#087F5B',
  accentPressed: '#066649',
  accentSoft: '#E6F4EF',
  accentBorder: '#B7D9CC',
  income: '#16A36A',
  incomeSoft: '#E8F7F0',
  expense: '#E5485D',
  expenseSoft: '#FDF0F2',
  error: '#E5485D',
  shadow: '#17221D',
  backdrop: 'rgba(23, 34, 29, 0.4)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const typography = {
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
  },
  label: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
  },
  bodyStrong: {
    fontSize: 15,
    fontWeight: '600' as const,
  },
  title: {
    fontSize: 18,
    fontWeight: '600' as const,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700' as const,
  },
  hero: {
    fontSize: 34,
    fontWeight: '700' as const,
  },
} as const;

export const shadows = {
  soft: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  nav: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 6,
  },
} as const;

export const hitSlop = {
  sm: { top: 8, bottom: 8, left: 8, right: 8 },
  md: { top: 12, bottom: 12, left: 12, right: 12 },
} as const;

export const minTouchTarget = 44;
