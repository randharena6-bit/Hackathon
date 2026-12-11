export const Brand = {
  navy: '#0a1a63',
  navyLight: '#16267e',
  green: '#17b83e',
  greenBright: '#22c447',
  greenSoft: '#86e8a0',
  greenRing: 'rgba(23, 184, 62, 0.18)',
  background: '#f3f6fc',
  surface: '#ffffff',
  red: '#e0483a',
  sun: '#e8b93c',
  text: '#0a1a63',
  label: '#34405e',
  muted: '#64708a',
  border: '#d3dbec',
  placeholder: '#a7b3cc',
} as const;

export const BrandFonts = {
  title: 'Poppins_700Bold',
  titleSemi: 'Poppins_600SemiBold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

/** Couleurs d'accompagnement : fond pâle + pictogramme (tuiles, pastilles, encadrés). */
export const BrandTones = {
  green: { bg: '#e3f6e8', fg: '#138a33' },
  red: { bg: '#fde7e4', fg: '#c23b2e' },
  navy: { bg: '#e7ebf8', fg: '#0a1a63' },
  amber: { bg: '#fcf1d6', fg: '#9a6700' },
  muted: { bg: '#eef1f7', fg: '#64708a' },
} as const;

export type Tone = keyof typeof BrandTones;
