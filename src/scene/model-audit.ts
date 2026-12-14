import { Mesh, type Object3D } from 'three/webgpu';
import type { ComponentDefinition } from '../model';
import { isDetail } from './batching';
import { QUALITY, type QualityLevel } from './looks';

/**
 * What one Component's model costs to draw (#266, ADR-0101), for the audit
 * contact sheet and the budget test. Counted on the template alone, unbatched,
 * the way a single Component is drawn when nothing else shares its meshes.
 */
export interface ModelCost {
  /** Draw calls: one per visible mesh, plus the shadow pass when the level casts shadows. */
  readonly drawCalls: number;
  readonly triangles: number;
}

/** A Component's model budget at the lowest Quality level (ADR-0101). */
export interface ModelBudget {
  readonly drawCalls: number;
  readonly triangles: number;
}

/**
 * The budget for one Component at the lowest Quality level, close to the
 * camera (so no detail is dropped). Most parts appear many times in a Circuit
 * and are instanced by the batcher; these figures keep a single unbatched copy
 * cheap enough that the 50-Component benchmark stays within
 * `BENCHMARK_DRAW_CALL_BUDGET` once batched.
 */
export const PART_BUDGET: ModelBudget = { drawCalls: 64, triangles: 80_000 };

/**
 * Microcontroller boards and the Single-board computer: one or two per
 * Circuit, carrying dozens of real parts, so they get a larger allowance.
 */
export const BOARD_PART_BUDGET: ModelBudget = { drawCalls: 200, triangles: 160_000 };

export function budgetFor(def: Pick<ComponentDefinition, 'category'>): ModelBudget {
  return def.category === 'microcontroller' ? BOARD_PART_BUDGET : PART_BUDGET;
}

function trianglesOf(mesh: Mesh): number {
  const g = mesh.geometry;
  const count = g.index ? g.index.count : g.getAttribute('position').count;
  return Math.round(count / 3);
}

function visible(object: Object3D, root: Object3D): boolean {
  for (let o: Object3D | null = object; o; o = o.parent) {
    if (!o.visible) return false;
    if (o === root) return true;
  }
  return true;
}

/**
 * What a model costs at a Quality level. `far`: the Component is farther than
 * the level's detail distance, so meshes smaller than `DETAIL_RADIUS` are dropped.
 */
export function modelCost(root: Object3D, level: QualityLevel, far = false): ModelCost {
  const shadows = QUALITY[level].shadows;
  let drawCalls = 0;
  let triangles = 0;
  root.traverse((o) => {
    if (!(o instanceof Mesh) || !visible(o, root)) return;
    if (far && isDetail(o)) return;
    const t = trianglesOf(o);
    drawCalls += 1;
    triangles += t;
    if (shadows && o.castShadow) {
      drawCalls += 1;
      triangles += t;
    }
  });
  return { drawCalls, triangles };
}

export interface ModelReport {
  readonly id: string;
  readonly levels: Readonly<Record<QualityLevel, ModelCost>>;
  /** The lowest level with every Component in the distance (small detail dropped). */
  readonly lowFar: ModelCost;
  readonly budget: ModelBudget;
  /** Which limits the lowest Quality level goes over, if any. */
  readonly overBudget: readonly ('drawCalls' | 'triangles')[];
}

export function modelReport(def: ComponentDefinition, root: Object3D): ModelReport {
  const levels = {
    low: modelCost(root, 'low'),
    medium: modelCost(root, 'medium'),
    high: modelCost(root, 'high'),
  };
  const budget = budgetFor(def);
  const overBudget: ('drawCalls' | 'triangles')[] = [];
  if (levels.low.drawCalls > budget.drawCalls) overBudget.push('drawCalls');
  if (levels.low.triangles > budget.triangles) overBudget.push('triangles');
  return { id: def.id, levels, lowFar: modelCost(root, 'low', true), budget, overBudget };
}
