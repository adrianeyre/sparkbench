import type { BenchTheme } from '../../scene/looks';
import { readStored, writeStored } from '../storage';

/**
 * App-wide preferences from the Settings page (#109, #110, #113), kept in
 * localStorage (ADR-0009) and applied at once. Mute lives in the audio system
 * and tolerances in their own store; both are on the Settings page too.
 */

/** Light or dark (ADR-0057). `system` follows the operating system, and is the default. */
export const MODES = ['system', 'light', 'dark'] as const;
export type ModeChoice = (typeof MODES)[number];
export type Mode = Exclude<ModeChoice, 'system'>;

/** Colour themes (#110, ADR-0057), each with a light and a dark palette in `tokens.css`. */
export const THEMES = [
  'workshop',
  'blueprint',
  'circuit',
  'copper',
  'ultraviolet',
  'graphite',
] as const;
export type Theme = (typeof THEMES)[number];

/**
 * Before ADR-0057 one setting held both: "auto", "workshop" (light), "darkLab"
 * (dark) or "blueprint" (dark). Keeps an old choice looking the same.
 */
const LEGACY_THEMES: Readonly<Record<string, { theme: Theme; mode: ModeChoice }>> = {
  auto: { theme: 'workshop', mode: 'system' },
  workshop: { theme: 'workshop', mode: 'light' },
  darkLab: { theme: 'workshop', mode: 'dark' },
  blueprint: { theme: 'blueprint', mode: 'dark' },
};

/** Rendering quality (#113): shadows, effects, geometry detail and how far away detail is kept. */
export const QUALITY_LEVELS = ['low', 'medium', 'high'] as const;
export type QualityLevel = (typeof QUALITY_LEVELS)[number];

export const STORAGE_KEYS = {
  reducedMotion: 'sparkbench.reducedMotion',
  theme: 'sparkbench.theme',
  mode: 'sparkbench.mode',
  quality: 'sparkbench.quality',
  /** The low-frame-rate suggestion was dismissed: don't offer it again. */
  qualityHint: 'sparkbench.qualityHintDismissed',
} as const;

function media(query: string): MediaQueryList | null {
  try {
    return typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query) : null;
  } catch {
    return null;
  }
}

function oneOf<T extends string>(value: string | null, options: readonly T[]): T | null {
  return value !== null && (options as readonly string[]).includes(value) ? (value as T) : null;
}

/** Phones and tablets start at medium quality; everything else at high. */
function defaultQuality(): QualityLevel {
  return media('(pointer: coarse)')?.matches ? 'medium' : 'high';
}

class Preferences {
  /** The user's explicit reduced-motion choice; null follows the operating system. */
  reducedMotionChoice = $state<boolean | null>(
    readStored(STORAGE_KEYS.reducedMotion) === null
      ? null
      : readStored(STORAGE_KEYS.reducedMotion) === 'on',
  );
  /** The operating system's `prefers-reduced-motion`, kept up to date. */
  osReducedMotion = $state(media('(prefers-reduced-motion: reduce)')?.matches ?? false);
  mode = $state<ModeChoice>('system');
  theme = $state<Theme>('workshop');
  /** The operating system's dark mode, for the `system` Mode. */
  osDark = $state(media('(prefers-color-scheme: dark)')?.matches ?? false);
  quality = $state<QualityLevel>(
    oneOf(readStored(STORAGE_KEYS.quality), QUALITY_LEVELS) ?? defaultQuality(),
  );
  qualityHintDismissed = $state(readStored(STORAGE_KEYS.qualityHint) === 'true');

  constructor() {
    const storedTheme = readStored(STORAGE_KEYS.theme);
    const storedMode = oneOf(readStored(STORAGE_KEYS.mode), MODES);
    const legacy =
      storedMode === null && storedTheme !== null ? LEGACY_THEMES[storedTheme] : undefined;
    this.theme = oneOf(storedTheme, THEMES) ?? legacy?.theme ?? 'workshop';
    this.mode = storedMode ?? legacy?.mode ?? 'system';
    media('(prefers-reduced-motion: reduce)')?.addEventListener('change', (event) => {
      this.osReducedMotion = event.matches;
    });
    media('(prefers-color-scheme: dark)')?.addEventListener('change', (event) => {
      this.osDark = event.matches;
    });
  }

  /** Whether motion is reduced now: the user's choice, or the operating system's. */
  get reducedMotion(): boolean {
    return this.reducedMotionChoice ?? this.osReducedMotion;
  }

  setReducedMotion(on: boolean): void {
    this.reducedMotionChoice = on;
    writeStored(STORAGE_KEYS.reducedMotion, on ? 'on' : 'off');
  }

  /** The Mode in use: `system` resolved from the operating system. */
  get effectiveMode(): Mode {
    if (this.mode !== 'system') return this.mode;
    return this.osDark ? 'dark' : 'light';
  }

  /** The 3D Bench's look: Blueprint's drawing sheet, else a wooden bench (light) or a black mat (dark). */
  get benchTheme(): BenchTheme {
    if (this.theme === 'blueprint') return 'blueprint';
    return this.effectiveMode === 'dark' ? 'darkLab' : 'workshop';
  }

  setMode(mode: ModeChoice): void {
    this.mode = mode;
    writeStored(STORAGE_KEYS.mode, mode);
  }

  setTheme(theme: Theme): void {
    this.theme = theme;
    writeStored(STORAGE_KEYS.theme, theme);
    // Pin the Mode too, so an old combined value is never read back as both.
    writeStored(STORAGE_KEYS.mode, this.mode);
  }

  setQuality(level: QualityLevel): void {
    this.quality = level;
    writeStored(STORAGE_KEYS.quality, level);
  }

  dismissQualityHint(): void {
    this.qualityHintDismissed = true;
    writeStored(STORAGE_KEYS.qualityHint, 'true');
  }
}

export const preferences = new Preferences();

/**
 * Keeps `<html>` in step with the preferences: `data-theme` and `data-mode`
 * pick the colour tokens and `data-motion` ("reduced" or "full") turns CSS animations off or on. Call once at
 * start-up, before the app mounts, so the first paint is already right.
 */
export function applyPreferences(root: HTMLElement = document.documentElement): () => void {
  return $effect.root(() => {
    $effect(() => {
      root.dataset.theme = preferences.theme;
      root.dataset.mode = preferences.effectiveMode;
      root.style.colorScheme = preferences.effectiveMode;
    });
    // Always set, so the user's choice wins over tokens.css's prefers-reduced-motion fallback.
    $effect(() => {
      root.dataset.motion = preferences.reducedMotion ? 'reduced' : 'full';
    });
  });
}
