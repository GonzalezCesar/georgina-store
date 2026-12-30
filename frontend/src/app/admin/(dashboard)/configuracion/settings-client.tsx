'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { useToast } from '@/components/providers/toast-provider';
import { Button, Input, Skeleton } from '@/components/ui/primitives';
import { CheckIcon, PaletteIcon } from '@/components/ui/icons';
import { FlowerMark } from '@/components/brand';
import { ApiError, getSettings, updateSettings } from '@/lib/api';
import { isHexColor, normalizeHex } from '@/lib/color';
import {
  DEFAULT_THEME,
  STORE_THEME_CACHE_KEY,
  THEME_PRESETS,
  normalizeThemeSettings,
  presetToTheme,
  themeToCssVars,
  type ThemePreset,
} from '@/lib/theme';
import { cn } from '@/lib/utils';
import type { ThemeColors } from '@/lib/types';

type ColorKey = 'backgroundColor' | 'primaryColor' | 'accentColor' | 'cardColor';

const COLOR_FIELDS: { key: ColorKey; label: string; description: string }[] = [
  {
    key: 'backgroundColor',
    label: 'Fondo',
    description: 'Fondo general de la tienda.',
  },
  {
    key: 'primaryColor',
    label: 'Color principal',
    description: 'Botones, enlaces y acentos fuertes.',
  },
  {
    key: 'accentColor',
    label: 'Color de acento',
    description: 'Etiquetas, bordes y detalles suaves.',
  },
  {
    key: 'cardColor',
    label: 'Tarjetas',
    description: 'Fondo de tarjetas, fichas y paneles.',
  },
];

const THEME_KEYS: (keyof ThemeColors)[] = [
  'themePreset',
  'backgroundColor',
  'primaryColor',
  'accentColor',
  'cardColor',
];

const COLOR_KEYS: ColorKey[] = [
  'backgroundColor',
  'primaryColor',
  'accentColor',
  'cardColor',
];

function isPresetActive(theme: ThemeColors, preset: ThemePreset): boolean {
  return (
    theme.themePreset === preset.id &&
    COLOR_KEYS.every((key) => theme[key] === preset.colors[key])
  );
}

function ColorControl({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleTextChange = (next: string) => {
    setDraft(next);
    if (isHexColor(next)) onChange(normalizeHex(next));
  };

  const handleBlur = () => {
    if (!isHexColor(draft)) {
      setDraft(value);
      return;
    }
    onChange(normalizeHex(draft));
  };

  return (
    <div className="rounded-2xl border border-brand-100 bg-white/70 p-3.5">
      <div className="flex items-start gap-3">
        <input
          type="color"
          value={value.toLowerCase()}
          onChange={(event) => {
            const next = normalizeHex(event.target.value);
            onChange(next);
            setDraft(next);
          }}
          aria-label={`Elegir ${label.toLowerCase()}`}
          className="h-11 w-12 shrink-0 cursor-pointer rounded-xl border border-brand-200 bg-white p-1"
        />
        <label className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-ink-900">{label}</span>
          <span className="mt-0.5 block text-[11px] text-ink-400">{description}</span>
          <Input
            value={draft}
            onChange={(event) => handleTextChange(event.target.value)}
            onBlur={handleBlur}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            aria-label={`Código hexadecimal de ${label.toLowerCase()}`}
            className="mt-2 h-9 font-mono text-xs uppercase"
          />
        </label>
      </div>
    </div>
  );
}

function ThemePreview({ theme }: { theme: ThemeColors }) {
  return (
    <div
      className="store-theme overflow-hidden rounded-3xl border border-brand-100 p-4 shadow-inner sm:p-5"
      style={themeToCssVars(theme)}
      aria-label="Vista previa del tema de la tienda"
    >
      <div className="pointer-events-none">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-display text-lg text-ink-900">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-brand-600">
              <FlowerMark className="h-5 w-5" />
            </span>
            Georgina
            <span className="hidden text-[9px] font-sans font-medium uppercase tracking-[0.28em] text-brand-600 sm:inline">
              Atelier
            </span>
          </span>
          <span className="rounded-full border border-brand-200 bg-card/70 px-2.5 py-1 text-[10px] font-medium text-brand-700">
            Nueva colección
          </span>
        </div>

        <div className="mt-4 rounded-2xl border border-brand-100 bg-card/90 p-3 shadow-[0_10px_30px_-24px_rgba(63,42,50,0.35)]">
          <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-xl bg-brand-100">
            <div className="floral-bg absolute inset-0 opacity-90" aria-hidden />
            <div className="absolute inset-0 grid place-items-center text-brand-600">
              <FlowerMark className="h-12 w-12" />
            </div>
          </div>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-brand-500">
            Vestidos
          </span>
          <p className="mt-0.5 font-display text-lg leading-snug text-ink-900">
            Vestido Aurora
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink-900">89,90 €</span>
            <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-medium text-brand-700">
              Recomendado
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center rounded-full bg-brand-600 px-4 text-xs font-medium text-on-primary shadow-sm">
            Agregar al carrito
          </span>
          <span className="inline-flex h-9 items-center rounded-full border border-brand-300 bg-card/70 px-4 text-xs font-medium text-brand-700">
            Ver detalles
          </span>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-ink-500">
          Así se verán los botones, las tarjetas y el fondo de tu tienda.
        </p>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [theme, setTheme] = useState<ThemeColors>(DEFAULT_THEME);
  const [savedTheme, setSavedTheme] = useState<ThemeColors>(DEFAULT_THEME);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getSettings(controller.signal)
      .then((settings) => {
        if (cancelled) return;
        const normalized = normalizeThemeSettings(settings);
        setTheme(normalized);
        setSavedTheme(normalized);
      })
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'No pudimos cargar la configuración de la tienda.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [token, refreshTick]);

  const dirty = THEME_KEYS.some((key) => theme[key] !== savedTheme[key]);

  const handleColorChange = (key: ColorKey, value: string) => {
    setTheme((current) => ({
      ...current,
      themePreset: 'personalizada',
      [key]: value,
    }));
  };

  const applyPreset = (preset: ThemePreset) => {
    setTheme(presetToTheme(preset));
  };

  const restoreDefault = () => {
    setTheme(DEFAULT_THEME);
  };

  const handleSave = async () => {
    if (!token) return;
    setSaving(true);

    try {
      const updated = await updateSettings(theme, token);
      const normalized = normalizeThemeSettings(updated);
      setTheme(normalized);
      setSavedTheme(normalized);
      try {
        window.localStorage.setItem(STORE_THEME_CACHE_KEY, JSON.stringify(normalized));
      } catch {
        // Storage can be unavailable in private mode; the saved API value still applies.
      }
      toast('Apariencia de la tienda guardada');
    } catch (saveError) {
      toast(
        saveError instanceof ApiError
          ? saveError.message
          : 'No pudimos guardar la apariencia de la tienda.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-500">
            Tienda
          </p>
          <h1 className="mt-1 font-display text-3xl text-ink-900 sm:text-4xl">
            Configuración de apariencia
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-500">
            Elige una paleta o ajusta los colores de la tienda pública. El panel
            administrativo conserva su diseño original.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dirty ? (
            <span className="inline-flex h-9 items-center rounded-full bg-amber-100 px-3 text-xs font-medium text-amber-800">
              Cambios sin guardar
            </span>
          ) : null}
          <Button
            variant="outline"
            onClick={restoreDefault}
            disabled={saving || loading}
          >
            Restaurar rosa pastel
          </Button>
          <Button onClick={() => void handleSave()} disabled={saving || loading || !dirty}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => setRefreshTick((value) => value + 1)}
            className="ml-2 underline"
          >
            Reintentar
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <Skeleton className="h-72 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
          <Skeleton className="h-[30rem] rounded-3xl" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr] xl:items-start">
          <div className="space-y-6">
            <section className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
              <div className="flex items-center gap-2">
                <PaletteIcon className="h-5 w-5 text-brand-500" />
                <h2 className="font-display text-xl text-ink-900">Paletas predefinidas</h2>
              </div>
              <p className="mt-1 text-xs text-ink-400">
                Un clic aplica la paleta completa a la vista previa. Recuerda guardar
                los cambios.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {THEME_PRESETS.map((preset) => {
                  const active = isPresetActive(theme, preset);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      aria-pressed={active}
                      className={cn(
                        'rounded-2xl border p-3.5 text-left transition',
                        active
                          ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200/70'
                          : 'border-brand-100 bg-white/70 hover:border-brand-300 hover:bg-brand-50/60',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink-900">
                          {preset.name}
                        </span>
                        {active ? (
                          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
                            <CheckIcon className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-2.5 flex gap-1.5">
                        {COLOR_KEYS.map((key) => (
                          <span
                            key={key}
                            className="h-6 w-6 rounded-full border border-black/10 shadow-sm"
                            style={{ backgroundColor: preset.colors[key] }}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-ink-500">
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
              <h2 className="font-display text-xl text-ink-900">Colores personalizados</h2>
              <p className="mt-1 text-xs text-ink-400">
                Ajusta cada color con el selector o escribiendo su código hexadecimal.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {COLOR_FIELDS.map((field) => (
                  <ColorControl
                    key={field.key}
                    label={field.label}
                    description={field.description}
                    value={theme[field.key]}
                    onChange={(value) => handleColorChange(field.key, value)}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-4 xl:sticky xl:top-24">
            <section className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl text-ink-900">Vista previa en vivo</h2>
                  <p className="mt-1 text-xs text-ink-400">
                    Refleja los colores actuales, incluso antes de guardar.
                  </p>
                </div>
                <PaletteIcon className="h-5 w-5 shrink-0 text-brand-400" />
              </div>
              <div className="mt-4">
                <ThemePreview theme={theme} />
              </div>
            </section>

            <div className="rounded-3xl border border-brand-100 bg-brand-50/70 p-5 text-xs leading-relaxed text-ink-500">
              <p className="font-semibold text-ink-900">Solo afecta a la tienda pública</p>
              <p className="mt-2">
                Los colores se aplican a la tienda y sus fichas, carrito y favoritos.
                El panel de administración mantiene siempre su paleta rosa original.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
