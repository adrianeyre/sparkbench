import { formatFixed, formatNumber, formatSi } from '../number-format';

/** Formats a value with an SI prefix and unit, e.g. 0.12 A → "120 mA", 4700 Ω → "4.7 kΩ" (#122: in the reader's language). */
export { formatSi };

/** Simulated time as seconds with millisecond resolution, e.g. "1.234 s". */
export const formatTime = (seconds: number, locale?: string): string =>
  `${formatFixed(seconds, 3, locale)} s`;

/** A Time scale such as 0.4×, 0.01×. */
export const formatScale = (scale: number, locale?: string): string =>
  formatNumber(
    Number(scale.toPrecision(scale >= 0.095 ? 1 : 2)),
    { maximumFractionDigits: 6 },
    locale,
  );
