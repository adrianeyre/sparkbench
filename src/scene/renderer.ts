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
 * Whether WebGPU can give an adapter. `navigator.gpu` alone is not enough: a browser can
 * offer the API with no adapter behind it, and three.js then falls back to WebGL 2, which
 * throws (uncaught) when WebGL 2 is missing too.
 */
async function hasWebGPUAdapter(): Promise<boolean> {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
  if (!gpu) return false;
  try {
    return (await gpu.requestAdapter()) !== null;
  } catch {
    return false;
  }
}

/**
 * Creates three.js's WebGPURenderer, which falls back to WebGL 2 on its own
 * (ADR-0012). Throws UnsupportedRendererError when neither backend works.
 */
export async function createRenderer(): Promise<RendererHandle> {
  if (!hasWebGL2() && !(await hasWebGPUAdapter())) throw new UnsupportedRendererError();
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
