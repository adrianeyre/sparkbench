import { describe, expect, it } from 'vitest';
import { renderMaths } from '../learning/markdown/render';
import { formatSig } from './explain/explain-values';
import { formatReading } from './instruments/meter-reading';
import {
  formatDecimalText,
  formatFixed,
  formatNumber,
  formatSignificant,
  formatSi,
} from './number-format';
import { formatScale, formatTime } from './simulation/format';

const show = (d: { digits: string; unit: string }) => `${d.digits} ${d.unit}`;

describe('number, unit and decimal formatting by language (#122)', () => {
  it('formats 1.5 kΩ as "1.5 kΩ" in English and "1,5 kΩ" in German', () => {
    expect(formatSi(1500, 'Ω', 2, 'en')).toBe('1.5 kΩ');
    expect(formatSi(1500, 'Ω', 2, 'de')).toBe('1,5 kΩ');
  });

  it('keeps SI prefixes and unit symbols untranslated', () => {
    expect(formatSi(0.12, 'A', 2, 'de')).toBe('120 mA');
    expect(formatSi(4.7e-6, 'F', 2, 'de')).toBe('4,7 µF');
    expect(formatSi(0, 'V', 2, 'de')).toBe('0 V');
  });

  it('formats multimeter readings in the locale, keeping three figures', () => {
    expect(show(formatReading(1500, 'ohms', 'Ω', 'en'))).toBe('1.50 kΩ');
    expect(show(formatReading(1500, 'ohms', 'Ω', 'de'))).toBe('1,50 kΩ');
    expect(show(formatReading(-5.5, 'volts', 'V', 'de'))).toBe('-5,50 V');
    expect(show(formatReading(0, 'volts', 'V', 'de'))).toBe('0,00 V');
    expect(formatReading(50e6, 'ohms', 'Ω', 'de').digits).toBe('OL');
  });

  it('formats Explain mode values, Run time and Time scale in the locale', () => {
    expect(formatSig(0.0811, 'W', 'de')).toBe('81,1 mW');
    expect(formatSig(9, 'V', 'en')).toBe('9.00 V');
    expect(formatTime(1.2345, 'de')).toBe('1,235 s');
    expect(formatTime(1.2345, 'en')).toBe('1.235 s');
    expect(formatScale(0.4123, 'de')).toBe('0,4');
    expect(formatScale(0.0123, 'en')).toBe('0.012');
  });

  it('formats plain, fixed and significant numbers', () => {
    expect(formatNumber(1234.5, {}, 'en')).toBe('1,234.5');
    expect(formatNumber(1234.5, {}, 'de')).toBe('1.234,5');
    expect(formatFixed(2, 2, 'de')).toBe('2,00');
    expect(formatSignificant(0.000421, 3, 'en')).toBe('0.000421');
  });

  it('shows Lesson maths numbers with the locale’s decimal separator, keeping decimal places', () => {
    expect(formatDecimalText('1.80', 'de')).toBe('1,80');
    expect(formatDecimalText('9', 'de')).toBe('9');
    expect(formatDecimalText('1.8', 'en')).toBe('1.8');
    expect(formatDecimalText('1.80', 'fr')).toBe('1,80');
    const german = (text: string) => formatDecimalText(text, 'de');
    expect(renderMaths('V_R = 9 - 1.8', german)).toContain('<mn>1,8</mn>');
    expect(renderMaths('V_R = 9 - 1.8')).toContain('<mn>1.8</mn>');
  });

  it('formats French with a decimal comma and a narrow no-break space between thousands (ADR-0051)', () => {
    expect(formatSi(1500, 'Ω', 2, 'fr')).toBe('1,5 kΩ');
    expect(formatSi(4.7e-6, 'F', 2, 'fr')).toBe('4,7 µF');
    expect(show(formatReading(-5.5, 'volts', 'V', 'fr'))).toBe('-5,50 V');
    expect(formatTime(1.2345, 'fr')).toBe('1,235 s');
    expect(formatNumber(1234.5, {}, 'fr')).toBe('1\u202f234,5');
    expect(formatFixed(2, 2, 'fr')).toBe('2,00');
  });
});
