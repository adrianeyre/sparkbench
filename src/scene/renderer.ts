import { WebGPURenderer } from 'three/webgpu';

export type Backend = 'webgpu' | 'webgl2';

export class UnsupportedRendererError extends Error {
  constructor() {
    super('Neither WebGPU nor WebGL 2 is available');
    this.name = 'UnsupportedRendererError';
  }
}

export interface RendererHandle {
  readonly renderer: WebGPURenderer;
  readonly backend: Backend;
}

/** Largest devicePixelRatio we render at (ADR-0012 performance budget). */
export const MAX_PIXEL_RATIO = 2;

export function hasWebGL2(): boolean {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

/**
 * Creates three.js's WebGPURenderer, which falls back to WebGL 2 on its own
 * (ADR-0012). Throws UnsupportedRendererError when neither backend works.
 */
export async function createRenderer(): Promise<RendererHandle> {
  const gpu = (navigator as Navigator & { gpu?: unknown }).gpu;
  if (!gpu && !hasWebGL2()) throw new UnsupportedRendererError();
  const renderer = new WebGPURenderer({ antialias: true, alpha: false });
  try {
    await renderer.init();
  } catch {
    renderer.dispose();
    throw new UnsupportedRendererError();
  }
  const isWebGPU = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend === true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
  renderer.shadowMap.enabled = true;
  return { renderer, backend: isWebGPU ? 'webgpu' : 'webgl2' };
}
