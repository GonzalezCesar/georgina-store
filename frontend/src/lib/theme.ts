import type { CSSProperties } from 'react';
import type { StoreSettings, ThemeColors } from './types';
import {
  contrastText,
  darkenHex,
  isHexColor,
  lightenHex,
  mixHex,
  normalizeHex,
} from './color';

export const STORE_THEME_CACHE_KEY = 'georgina_store_theme_v1';

export type ThemePreset = {
  id: string;
  name: string;
  description: string;
  colors: Omit<ThemeColors, 'themePreset'>;
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'rosa-pastel',
    name: 'Rosa Pastel',
    description: 'El clásico romántico de Georgina Atelier.',
    colors: {
      backgroundColor: '#FFF7F9',
      primaryColor: '#B84A6B',
      accentColor: '#FCE7F3',
      cardColor: '#FFFFFF',
    },
  },
  {
    id: 'amarillo-girasol',
    name: 'Amarillo Girasol',
    description: 'Cálido y luminoso, ideal para días soleados.',
    colors: {
      backgroundColor: '#FFFDF4',
      primaryColor: '#9A6B12',
      accentColor: '#FDF0C4',
      cardColor: '#FFFDF8',
    },
  },
  {
    id: 'lavanda-suave',
    name: 'Lavanda Suave',
    description: 'Sereno, delicado y con aire de ensueño.',
    colors: {
      backgroundColor: '#FAF7FF',
      primaryColor: '#7656AE',
      accentColor: '#EDE4FB',
      cardColor: '#FFFFFF',
    },
  },
  {
    id: 'menta-fresca',
    name: 'Menta Fresca',
    description: 'Fresco y natural para la temporada de primavera.',
    colors: {
      backgroundColor: '#F4FBF7',
      primaryColor: '#3B8A66',
      accentColor: '#D9F2E4',
      cardColor: '#FFFFFF',
    },
  },
  {
    id: 'crema-dorado',
    name: 'Crema & Dorado',
    description: 'Elegante y atemporal, con toques de oro.',
    colors: {
      backgroundColor: '#FBF6EC',
      primaryColor: '#96743A',
      accentColor: '#F1E3C4',
      cardColor: '#FFFDF7',
    },
  },
];

export const DEFAULT_THEME: ThemeColors = {
  themePreset: THEME_PRESETS[0].id,
  ...THEME_PRESETS[0].colors,
};

export function presetToTheme(preset: ThemePreset): ThemeColors {
  return { themePreset: preset.id, ...preset.colors };
}

export function findPreset(id: string): ThemePreset | undefined {
  return THEME_PRESETS.find((preset) => preset.id === id);
}

/** Coerces arbitrary (possibly partial/invalid) values into a safe theme. */
export function normalizeThemeSettings(
  input: Partial<StoreSettings> | Partial<ThemeColors> | null | undefined,
): ThemeColors {
  const source = input ?? {};
  const pick = (value: unknown, fallback: string) =>
    isHexColor(value) ? normalizeHex(value) : fallback;

  return {
    themePreset:
      typeof source.themePreset === 'string' && source.themePreset.trim()
        ? source.themePreset.trim()
        : DEFAULT_THEME.themePreset,
    backgroundColor: pick(source.backgroundColor, DEFAULT_THEME.backgroundColor),
    primaryColor: pick(source.primaryColor, DEFAULT_THEME.primaryColor),
    accentColor: pick(source.accentColor, DEFAULT_THEME.accentColor),
    cardColor: pick(source.cardColor, DEFAULT_THEME.cardColor),
  };
}

function svgDataUrl(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function floralPattern(color: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'><g fill='none' stroke='${color}' stroke-width='1.1' opacity='.13'><path d='M40 34c0-7 11-9 14-3 5-1 9 6 5 11 3 4-2 10-7 8-5 5-13 0-11-6-4-3-3-8-1-10Z'/><circle cx='47' cy='41' r='2.2' fill='${color}' stroke='none'/><path d='M122 116c0-7 11-9 14-3 5-1 9 6 5 11 3 4-2 10-7 8-5 5-13 0-11-6-4-3-3-8-1-10Z'/><circle cx='129' cy='123' r='2.2' fill='${color}' stroke='none'/><path d='M118 30c4 4 4 10 0 14M111 37c5 0 9 3 10 8M125 37c-5 0-9 3-10 8'/><path d='M36 120c4 4 4 10 0 14M29 127c5 0 9 3 10 8M43 127c-5 0-9 3-10 8'/></g></svg>`;
  return svgDataUrl(svg);
}

function floralPatternSoft(color: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'><g fill='none' stroke='${color}' stroke-width='1' opacity='.1'><path d='M110 42c8 10 8 22 0 32-8-10-8-22 0-32Z'/><path d='M94 58c12-4 22 2 26 14-12 4-22-2-26-14Z'/><path d='M126 58c-12-4-22 2-26 14 12 4 22-2 26-14Z'/><circle cx='110' cy='64' r='3' fill='${color}' stroke='none'/><path d='M44 160c8 10 8 22 0 32-8-10-8-22 0-32Z'/><path d='M28 176c12-4 22 2 26 14-12 4-22-2-26-14Z'/><path d='M60 176c-12-4-22 2-26 14 12 4 22-2 26-14Z'/></g></svg>`;
  return svgDataUrl(svg);
}

/**
 * Maps store colors to CSS custom properties. Applied inline on the public
 * store wrapper so Tailwind `brand-*` utilities and floral patterns follow the
 * admin's palette, while the admin keeps the default root variables.
 */
export function themeToCssVars(settings: ThemeColors): CSSProperties {
  const theme = normalizeThemeSettings(settings);
  const { backgroundColor, primaryColor, accentColor, cardColor } = theme;

  const vars: Record<string, string> = {
    '--store-bg': backgroundColor,
    '--store-primary': primaryColor,
    '--store-accent': accentColor,
    '--store-card': cardColor,
    '--color-brand-50': backgroundColor,
    '--color-brand-100': accentColor,
    '--color-brand-200': mixHex(accentColor, primaryColor, 0.16),
    '--color-brand-300': mixHex(accentColor, primaryColor, 0.38),
    '--color-brand-400': lightenHex(primaryColor, 0.3),
    '--color-brand-500': lightenHex(primaryColor, 0.12),
    '--color-brand-600': primaryColor,
    '--color-brand-700': darkenHex(primaryColor, 0.18),
    '--color-card': cardColor,
    '--color-cream': cardColor,
    '--color-on-primary': contrastText(primaryColor),
    '--floral-pattern': floralPattern(primaryColor),
    '--floral-pattern-soft': floralPatternSoft(mixHex(primaryColor, accentColor, 0.35)),
  };

  return vars as CSSProperties;
}
