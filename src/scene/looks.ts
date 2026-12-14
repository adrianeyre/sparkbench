import type { MeshStandardNodeMaterial } from 'three/webgpu';
import { benchBlueprint, benchMat, benchWood } from './materials';

/**
 * How the 3D Bench looks in each theme (#110) and at each quality level (#113).
 * The UI's theme tokens live in `src/ui/theme/tokens.css`; these are their
 * Bench counterparts: background, lighting and the surface the Boards sit on.
 * Wire, Component and Fault colours are the same in every theme, so they stay
 * as recognisable as on a real bench.
 */
export type BenchTheme = 'workshop' | 'darkLab' | 'blueprint';

export interface BenchLook {
  readonly background: number;
  readonly sky: number;
  readonly ground: number;
  readonly hemisphere: number;
  readonly sun: number;
  readonly sunIntensity: number;
  readonly surface: () => MeshStandardNodeMaterial;
}

export const BENCH_LOOKS: Readonly<Record<BenchTheme, BenchLook>> = {
  workshop: {
    background: 0x2b2f36,
    sky: 0xffffff,
    ground: 0x6d5a45,
    hemisphere: 1.6,
    sun: 0xffffff,
    sunIntensity: 2.4,
    surface: benchWood,
  },
  darkLab: {
    background: 0x0c0e11,
    sky: 0xe4ebff,
    ground: 0x1c1f24,
    hemisphere: 1.35,
    sun: 0xf2f5ff,
    sunIntensity: 2.6,
    surface: benchMat,
  },
  blueprint: {
    background: 0x0b2545,
    sky: 0xeaf2ff,
    ground: 0x16365f,
    hemisphere: 1.55,
    sun: 0xffffff,
    sunIntensity: 2.3,
    surface: benchBlueprint,
  },
};

export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualitySettings {
  /** The sun casts shadows, with a shadow map this many texels square. */
  readonly shadows: boolean;
  readonly shadowMapSize: number;
  /** Sparks, smoke, flashes and pulses: 'off' keeps only static highlights. */
  readonly effects: 'full' | 'off';
  /** Largest device pixel ratio rendered at. */
  readonly pixelRatio: number;
  /** Components farther than this (mm) from the camera drop their small detail. */
  readonly detailDistance: number;
}

export const QUALITY: Readonly<Record<QualityLevel, QualitySettings>> = {
  low: { shadows: false, shadowMapSize: 512, effects: 'off', pixelRatio: 1, detailDistance: 300 },
  medium: {
    shadows: true,
    shadowMapSize: 1024,
    effects: 'full',
    pixelRatio: 1.5,
    detailDistance: 600,
  },
  high: {
    shadows: true,
    shadowMapSize: 2048,
    effects: 'full',
    pixelRatio: 2,
    detailDistance: 1200,
  },
};

/**
 * The draw-call budget for one frame of the benchmark Circuit (50 Components,
 * 100 Wires) at medium quality, shadow pass included (#113, ADR-0044):
 * instancing and merging keep it near the number of distinct parts, not the
 * number of meshes.
 */
export const BENCHMARK_DRAW_CALL_BUDGET = 300;
