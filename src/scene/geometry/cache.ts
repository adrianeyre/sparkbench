import type { BufferGeometry, Object3D } from 'three/webgpu';

/**
 * Geometry is generated once per definition + Settings combination and once
 * per part, so changing one Setting only rebuilds the parts that depend on it.
 */
export class GeometryCache {
  readonly #parts = new Map<string, BufferGeometry>();
  readonly #templates = new Map<string, Object3D>();
  partBuilds = 0;

  part(key: string, make: () => BufferGeometry): BufferGeometry {
    let geometry = this.#parts.get(key);
    if (!geometry) {
      geometry = make();
      geometry.name = key;
      this.#parts.set(key, geometry);
      this.partBuilds++;
    }
    return geometry;
  }

  template(key: string, make: () => Object3D): Object3D {
    let object = this.#templates.get(key);
    if (!object) {
      object = make();
      this.#templates.set(key, object);
    }
    return object;
  }

  clear(): void {
    for (const g of this.#parts.values()) g.dispose();
    this.#parts.clear();
    this.#templates.clear();
  }
}

/** Stable key for a Settings object. */
export function settingsKey(settings: Readonly<Record<string, unknown>>): string {
  return JSON.stringify(
    Object.keys(settings)
      .sort()
      .map((k) => [k, settings[k]]),
  );
}
