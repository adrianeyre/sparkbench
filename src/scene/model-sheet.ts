import {
  Color,
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  Vector3,
  type Object3D,
  type WebGPURenderer,
} from 'three/webgpu';
import { builtInComponents, type ComponentDefinition } from '../model';
import { PRESETS, LIMITS } from './camera';
import { useStudio } from './environment';
import { GeometryCache } from './geometry/cache';
import { componentTemplate } from './geometry/components';
import { BENCH_LOOKS } from './looks';
import { modelReport, type ModelReport } from './model-audit';
import { boundingSphere, frameThumbnail, renderPicture, thumbnailStage } from './part-pictures';
import { createRenderer } from './renderer';

/**
 * The model audit contact sheet's page (#266, ADR-0101): `pnpm models:sheet`
 * opens it headless and asks it for each Catalogue entry's pictures and costs.
 *
 * - **close**: the Bench's closest zoom (`LIMITS.minDistance` from the part's
 *   centre, the three-quarter preset's angle, the Bench's lens and lamps), at
 *   the highest Quality level, so every detail is drawn;
 * - **whole**: the same lamps and angle, far enough back to frame the part;
 * - **thumb**: the parts drawer's thumbnail, rendered exactly as the drawer does.
 */

export interface SheetEntry {
  readonly id: string;
  readonly category: ComponentDefinition['category'];
  readonly group: ComponentDefinition['group'];
  readonly kind: string;
}

export interface SheetPictures {
  readonly close: string;
  readonly whole: string;
  readonly thumb: string;
  readonly report: ModelReport;
}

export interface ModelSheetHooks {
  readonly backend: string;
  entries(): SheetEntry[];
  render(id: string): Promise<SheetPictures>;
}

declare global {
  interface Window {
    __modelSheet?: ModelSheetHooks;
  }
}

const CLOSE_SIZE = 640;
const THUMB_SIZE = 96;
/** The Bench camera's vertical field of view (degrees). */
const BENCH_FOV = 45;

function benchStage(renderer: WebGPURenderer): Scene {
  const look = BENCH_LOOKS.workshop;
  const scene = new Scene();
  scene.background = new Color(look.background);
  useStudio(scene, renderer);
  scene.add(new HemisphereLight(look.sky, look.ground, look.hemisphere));
  const sun = new DirectionalLight(look.sun, look.sunIntensity);
  sun.position.set(140, 320, 180);
  scene.add(sun);
  return scene;
}

/** The three-quarter preset's viewing direction, from the target towards the camera. */
function presetDirection(): Vector3 {
  const { azimuth, polar } = PRESETS.threeQuarter;
  const a = (azimuth * Math.PI) / 180;
  const p = (polar * Math.PI) / 180;
  return new Vector3(Math.sin(p) * Math.sin(a), Math.cos(p), Math.sin(p) * Math.cos(a));
}

function aim(camera: PerspectiveCamera, object: Object3D, distance: number | 'fit'): void {
  const { center, radius } = boundingSphere(object);
  const d =
    distance === 'fit' ? (radius / Math.sin(((camera.fov / 2) * Math.PI) / 180)) * 1.05 : distance;
  camera.position.copy(center).addScaledVector(presetDirection(), d);
  camera.lookAt(center);
  camera.near = Math.max(0.1, d / 200);
  camera.far = d + radius * 4 + 100;
  camera.updateProjectionMatrix();
}

function toDataUrl(image: ImageData): string {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext('2d')!.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
}

export async function startModelSheet(): Promise<void> {
  const { renderer, backend } = await createRenderer();
  const flip = backend === 'webgl2';
  const cache = new GeometryCache();
  const bench = benchStage(renderer);
  const benchCamera = new PerspectiveCamera(BENCH_FOV, 1, 0.5, 2000);
  const thumb = thumbnailStage(renderer);
  const byId = new Map(builtInComponents.map((d) => [d.id, d]));

  window.__modelSheet = {
    backend,
    entries: () =>
      builtInComponents.map((d) => ({
        id: d.id,
        category: d.category,
        group: d.group,
        kind: d.geometry.kind,
      })),
    async render(id) {
      const def = byId.get(id);
      if (!def) throw new Error(`No Catalogue entry "${id}"`);
      const template = componentTemplate(cache, def);
      const report = modelReport(def, template);

      const object = template.clone();
      bench.add(object);
      aim(benchCamera, object, LIMITS.minDistance);
      const close = toDataUrl(
        await renderPicture(renderer, bench, benchCamera, CLOSE_SIZE, CLOSE_SIZE, flip),
      );
      aim(benchCamera, object, 'fit');
      const whole = toDataUrl(
        await renderPicture(renderer, bench, benchCamera, CLOSE_SIZE, CLOSE_SIZE, flip),
      );
      bench.remove(object);

      thumb.scene.add(object);
      frameThumbnail(thumb.camera, object);
      const small = toDataUrl(
        await renderPicture(renderer, thumb.scene, thumb.camera, THUMB_SIZE, THUMB_SIZE, flip),
      );
      thumb.scene.remove(object);
      return { close, whole, thumb: small, report };
    },
  };
}
