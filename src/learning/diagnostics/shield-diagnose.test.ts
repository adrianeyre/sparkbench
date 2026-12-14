import { describe, expect, it } from 'vitest';
import type { Component, ComponentDefinition } from '../../model';
import { dcMotor, motorDriver } from '../../model/definitions/actuators';
import { battery } from '../../model/definitions/components';
import { shieldDiagnoses } from './shield-diagnose';

/** A Component placed nowhere in particular: the rule only looks at nets. */
const known = (id: string, definition: ComponentDefinition) => ({
  component: {
    id,
    definitionId: definition.id,
    placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
    rotation: 0,
    settings: {},
  } as unknown as Component,
  definition,
});

const nets =
  (map: Record<string, string>) =>
  (componentId: string, pinId: string): string | undefined =>
    map[`${componentId}:${pinId}`];

describe('motor-supply Diagnoses (#280)', () => {
  // A motor shield's two drivers share EXT_PWR; M1 is on IC1's 1Y/2Y.
  const parts = [
    known('sh-ic1', motorDriver),
    known('sh-ic2', motorDriver),
    known('motor', dcMotor),
    known('battery', battery),
  ];
  const wiring = {
    'sh-ic1:3': 'm1a',
    'sh-ic1:6': 'm1b',
    'motor:positive': 'm1a',
    'motor:negative': 'm1b',
    'sh-ic1:8': 'ext',
    'sh-ic2:8': 'ext',
  };

  it('[unit] a motor on a driver with nothing on EXT_PWR is a Diagnosis naming both', () => {
    const found = shieldDiagnoses(parts, nets(wiring));
    expect(found.map((d) => d.rule)).toEqual(['motorDriverNoSupply']);
    expect(found[0]!.components).toEqual(['sh-ic1', 'motor']);
  });

  it('[unit] a battery on EXT_PWR is no Diagnosis', () => {
    expect(shieldDiagnoses(parts, nets({ ...wiring, 'battery:positive': 'ext' }))).toEqual([]);
  });

  it('[unit] a driver with no motor on it is no Diagnosis', () => {
    expect(shieldDiagnoses(parts, nets({ 'sh-ic1:8': 'ext' }))).toEqual([]);
  });
});
