import type { ArenaVec3 } from '../../model';
import type { ArenaHandle } from '../../model/arena-edit';
import type { ArenaScene } from '../../scene/arena/arena-scene';

/**
 * End-to-end test hooks for the Arena (#208, #210), installed only with
 * `?test-hooks`: what the Arena draws, and where things are on the screen.
 */
export interface ArenaTestHooks {
  /** The first (or named) robot as drawn: its spot (m) and heading (degrees). */
  robotPose(id?: string): { x: number; z: number; heading: number } | null;
  /** Loop ticks, frames actually drawn, and frames drawn in the last second. */
  frames(): { ticks: number; renders: number; fps: number };
  cameraMode(): string;
  /** Draws every frame, changed or not, so the frame rate can be measured. */
  alwaysRender(on: boolean): void;
  backend(): string;
  quality(): string;
  background(): number;
  /** A point in the arena in client pixels. */
  screenPoint(p: ArenaVec3): { x: number; y: number } | null;
  /** An obstacle's handle in client pixels. */
  handlePoint(id: string, handle: ArenaHandle): { x: number; y: number } | null;
}

declare global {
  interface Window {
    __sparkbenchArena?: ArenaTestHooks;
  }
}

export function installArenaTestHooks(scene: ArenaScene): () => void {
  window.__sparkbenchArena = {
    robotPose: (id) => scene.robotPose(id),
    frames: () => ({ ticks: scene.frameCount, renders: scene.renderCount, fps: scene.fps }),
    cameraMode: () => scene.cameraMode,
    alwaysRender: (on) => {
      scene.alwaysRender = on;
    },
    backend: () => scene.backend,
    quality: () => scene.quality,
    background: () => scene.backgroundColour,
    screenPoint: (p) => scene.screenPoint(p),
    handlePoint: (id, handle) => {
      const p = scene.handlePoint(id, handle);
      return p && scene.screenPoint(p);
    },
  };
  return () => {
    delete window.__sparkbenchArena;
  };
}
