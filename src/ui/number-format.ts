/**
 * Numbers, SI prefixes and decimals in the reader's language (#122, PRD §6.11).
 * Digits, decimal separators and minus signs come from `Intl.NumberFormat`
 * for the active locale; unit symbols (V, A, Ω) and SI prefixes are not
 * translated. Every function takes an optional locale so it can be tested
 * without the app; by default it uses the active (reactive) locale.
 */
import { currentLocale } from './i18n';

const cache = new Map<string, Intl.NumberFormat>();

function formatter(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = cache.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, options);
    cache.set(key, format);
  }
  return format;
}

/** A plain number in the locale, e.g. 1.5 → "1.5" (en) or "1,5" (de). */
export function formatNumber(
  value: number,
  options: Intl.NumberFormatOptions = {},
  locale: string = currentLocale(),
): string {
  return formatter(locale, options).format(value);
}

/** Exactly `significant` significant figures, keeping trailing zeros: 1.5 → "1.50". */
export function formatSignificant(
  value: number,
  significant: number,
  locale: string = currentLocale(),
): string {
  return formatNumber(
    value,
    {
      minimumSignificantDigits: significant,
      maximumSignificantDigits: significant,
      useGrouping: false,
    },
    locale,
  );
}

/** Exactly `digits` decimal places: 1.2345 with 3 → "1.235". */
export function formatFixed(
  value: number,
  digits: number,
  locale: string = currentLocale(),
): string {
  return formatNumber(
    value,
    { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false },
    locale,
  );
}

/**
 * A decimal written in content with a full stop (e.g. "1.80" in a Lesson's
 * maths), shown in the locale with the same number of decimal places.
 */
export function formatDecimalText(text: string, locale: string = currentLocale()): string {
  const value = Number(text);
  if (!Number.isFinite(value)) return text;
  const decimals = text.includes('.') ? text.length - text.indexOf('.') - 1 : 0;
  return formatFixed(value, decimals, locale);
}

const SI_PREFIXES: readonly (readonly [number, string])[] = [
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
  [1e-9, 'n'],
  [1e-12, 'p'],
];

/**
 * A value with an SI prefix and unit, up to `significant` figures with
 * trailing zeros dropped: 0.12 A → "120 mA", 1500 Ω → "1.5 kΩ" (en) or
 * "1,5 kΩ" (de).
 */
export function formatSi(
  value: number,
  unit: string,
  significant = 2,
  locale: string = currentLocale(),
): string {
  if (!Number.isFinite(value)) return `– ${unit}`;
  const magnitude = Math.abs(value);
  if (magnitude === 0) return `${formatNumber(0, {}, locale)} ${unit}`;
  const [scale, prefix] =
    SI_PREFIXES.find(([s]) => magnitude >= s * 0.9995) ?? SI_PREFIXES[SI_PREFIXES.length - 1]!;
  const scaled = Number((value / scale).toPrecision(significant));
  return `${formatNumber(scaled, { maximumFractionDigits: 3 }, locale)} ${prefix}${unit}`;
}
