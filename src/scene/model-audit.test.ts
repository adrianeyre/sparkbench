import { describe, expect, it } from 'vitest';
import { Group, Mesh, MeshBasicNodeMaterial, BoxGeometry } from 'three/webgpu';
import { builtInComponents } from '../model';
import { GeometryCache } from './geometry/cache';
import { componentTemplate } from './geometry/components';
import { BOARD_PART_BUDGET, PART_BUDGET, budgetFor, modelCost, modelReport } from './model-audit';

/**
 * Entries still over budget at the lowest Quality level. The list may only
 * shrink: each model upgrade (#305–#313) that brings one within budget takes it off.
 */
const OVER_BUDGET: readonly string[] = [];

describe('model costs (#266, ADR-0101)', () => {
  it('counts a draw call per visible mesh, plus the shadow pass where the level casts shadows', () => {
    const root = new Group();
    const material = new MeshBasicNodeMaterial();
    const big = new Mesh(new BoxGeometry(10, 10, 10), material);
    big.castShadow = true;
    const small = new Mesh(new BoxGeometry(0.5, 0.5, 0.5), material);
    const hidden = new Mesh(new BoxGeometry(10, 10, 10), material);
    hidden.visible = false;
    root.add(big, small, hidden);
    expect(modelCost(root, 'low')).toEqual({ drawCalls: 2, triangles: 24 });
    expect(modelCost(root, 'high')).toEqual({ drawCalls: 3, triangles: 36 });
    // In the distance, the small mesh is detail and is dropped.
    expect(modelCost(root, 'low', true)).toEqual({ drawCalls: 1, triangles: 12 });
  });

  it('gives Microcontroller boards the larger budget', () => {
    expect(budgetFor({ category: 'microcontroller' })).toBe(BOARD_PART_BUDGET);
    expect(budgetFor({ category: 'passive' })).toBe(PART_BUDGET);
  });

  it.each(builtInComponents.map((d) => [d.id, d] as const))(
    '%s stays within budget at the lowest Quality level',
    (id, def) => {
      const report = modelReport(def, componentTemplate(new GeometryCache(), def));
      if (OVER_BUDGET.includes(id)) expect(report.overBudget).not.toEqual([]);
      else expect(report.overBudget).toEqual([]);
    },
  );
});
