import { describe, expect, it } from 'vitest';
import {
  CVD,
  ecgCode,
  gp2y1010Volts,
  max31865Code,
  mhz19Checksum,
  mhz19High,
  mlx90614Raw,
  pms5003Frame,
  pulseCode,
  rtdResistance,
  scd40Words,
  smbusPec,
} from './body-air-sensors';
import { max31865Temperature, mhz19Command, parsePmsFrame, pmsCommand } from './body-air-libraries';
import { DAC_FULL, MQ_281_PROFILES } from '../model/definitions/body-air-sensors';
import { MQ_PROFILES } from '../model/definitions/temperature-sensors';

describe('the #281 sensors’ curves and messages', () => {
  it('the pulse sensor sits at half the supply with no finger, and swings with one', () => {
    expect(pulseCode(false, 0.3)).toBeCloseTo(DAC_FULL / 2, 0);
    const beat = Array.from({ length: 50 }, (_, i) => pulseCode(true, i / 50));
    expect(Math.max(...beat) - Math.min(...beat)).toBeGreaterThan(DAC_FULL / 3);
    for (const c of beat) expect(c).toBeGreaterThanOrEqual(0);
  });

  it('the ECG has one tall R peak a beat', () => {
    const trace = Array.from({ length: 200 }, (_, i) => ecgCode(i / 200, 0));
    const peak = trace.indexOf(Math.max(...trace));
    expect(trace[peak]).toBeGreaterThan(DAC_FULL * 0.75);
    // Away from the QRS complex it is near the baseline.
    expect(Math.abs(trace[(peak + 100) % 200]! - DAC_FULL / 2)).toBeLessThan(DAC_FULL * 0.2);
  });

  it('the MLX90614 sends kelvin in 0.02 K steps, with an SMBus PEC', () => {
    expect(mlx90614Raw(0)).toBe(Math.round(273.15 / 0.02));
    // CRC-8 (x⁸ + x² + x + 1) of "123456789" is 0xF4.
    expect(smbusPec([...'123456789'].map((c) => c.charCodeAt(0)))).toBe(0xf4);
  });

  it('a PT100 follows Callendar–Van Dusen, and Adafruit’s sums read it back', () => {
    expect(rtdResistance(0)).toBeCloseTo(100, 6);
    expect(rtdResistance(100)).toBeCloseTo(138.51, 1);
    expect(rtdResistance(-100)).toBeCloseTo(60.26, 1);
    expect(CVD.A).toBeCloseTo(3.9083e-3, 7);
    for (const t of [-150, -20, 0, 25, 100, 400]) {
      const code = max31865Code(rtdResistance(t), 430);
      expect(max31865Temperature(code, 100, 430)).toBeCloseTo(t, 0);
    }
  });

  it('a PMS5003 frame is 32 bytes with a sum that the parser checks', () => {
    const frame = pms5003Frame(35, 50);
    expect(frame).toHaveLength(32);
    expect(frame.slice(0, 4)).toEqual([0x42, 0x4d, 0, 28]);
    const values = parsePmsFrame(frame)!;
    expect(values[4]).toBe(35);
    expect(values[5]).toBe(50);
    const broken = [...frame];
    broken[10] = frame[10]! ^ 1;
    expect(parsePmsFrame(broken)).toBeNull();
    expect(pmsCommand(0xe2, 0)).toEqual([0x42, 0x4d, 0xe2, 0, 0, 0x01, 0x71]);
  });

  it('MH-Z19 commands carry the datasheet checksum, and PWM is 2 ms plus 1 ms each 5 ppm', () => {
    expect(mhz19Command(0x86)).toEqual([0xff, 0x01, 0x86, 0, 0, 0, 0, 0, 0x79]);
    const answer = [0xff, 0x86, 0x01, 0x90, 0x3d, 0, 0, 0, 0];
    expect(mhz19Checksum(answer)).toBe(0xac);
    expect(mhz19High(400, 5000)).toBeCloseTo(0.082, 6);
    expect(mhz19High(5000, 5000)).toBeCloseTo(1.002, 6);
  });

  it('the SCD40 scales its words as Sensirion’s datasheet says', () => {
    const [co2, t, h] = scd40Words(800, 25, 50);
    expect(co2).toBe(800);
    expect(-45 + (175 * t!) / 65535).toBeCloseTo(25, 2);
    expect((100 * h!) / 65535).toBeCloseTo(50, 2);
  });

  it('the GP2Y1010 gives 0.9 V in clean air and 0.5 V more per 0.1 mg/m³', () => {
    expect(gp2y1010Volts(0)).toBeCloseTo(0.9, 6);
    expect(gp2y1010Volts(0.1)).toBeCloseTo(1.4, 6);
    expect(gp2y1010Volts(10)).toBeCloseTo(3.6, 6);
  });

  it('every MQ Family member has its own curve and a warm-up', () => {
    const all = { ...MQ_PROFILES, ...MQ_281_PROFILES };
    expect(Object.keys(all)).toEqual(
      expect.arrayContaining(['mq2', 'mq3', 'mq4', 'mq5', 'mq7', 'mq8', 'mq9', 'mq135']),
    );
    const curves = new Set(Object.values(all).map((v) => JSON.stringify(v.curve)));
    expect(curves.size).toBe(Object.keys(all).length);
    for (const v of Object.values(all)) expect(v.warmup).toBeGreaterThan(0);
  });
});
