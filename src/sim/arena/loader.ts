import type { ArenaWorldFactory } from './types';

/**
 * Loads the physics engine the first time an Arena Run starts (ADR-0066,
 * ADR-0073). Rapier (WebAssembly, about 1.6 MB gzipped) is a dynamic import,
 * so it lands in its own chunk of the solver worker and never in the
 * first-download bundle; the service worker caches that chunk once it has been
 * fetched, not before (vite.config.ts). Later Arena Runs reuse the same load.
 */
let loading: Promise<ArenaWorldFactory> | null = null;

export function loadArenaPhysics(): Promise<ArenaWorldFactory> {
  loading ??= (async () => {
    const [{ default: R }, { createRapierWorld }] = await Promise.all([
      import('@dimforge/rapier3d-compat'),
      import('./physics-world'),
    ]);
    await R.init();
    const factory: ArenaWorldFactory = (spec) => createRapierWorld(R, spec);
    return factory;
  })();
  // A failed load (offline on first use) may be tried again on the next Arena Run.
  loading.catch(() => (loading = null));
  return loading;
}
