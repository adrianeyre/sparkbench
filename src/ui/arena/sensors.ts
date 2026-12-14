import type { Sample } from '../../sim/transient';

/**
 * What a robot's head sensor measures in the Arena (m), for the readout, or
 * null with no reading: the ultrasonic ray cast's distance (#209), which the
 * pose carries in centimetres (null when no echo comes back).
 */
export function measuredDistance(sample: Sample | null, robotId: string): number | null {
  const distance = sample?.robots?.[robotId]?.distance;
  return distance === null || distance === undefined ? null : distance / 100;
}
