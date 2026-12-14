import {
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  RenderTarget,
  Scene,
  Vector3,
  type Object3D,
  type WebGPURenderer,
} from 'three/webgpu';
import { useStudio } from './environment';

/**
 * Pictures of a single part: the parts drawer's thumbnails, and the model
 * audit contact sheet's close-ups (#266). Both stage the part on its own, lit
 * by the studio environment (ADR-0080), so the sheet shows exactly what the
 * drawer does.
 */

/** The centre and radius of the box around every mesh under `object`. */
export function boundingSphere(object: Object3D): { center: Vector3; radius: number } {
  object.updateMatrixWorld(true);
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  const v = new Vector3();
  object.traverse((o) => {
    // A hidden mesh or an effect (a laser's beam, a glow) isn't the part: frame what shows.
    if (!(o instanceof Mesh) || !o.visible || o.userData.effect) return;
    const geometry = o.geometry;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    if (!box) return;
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z]) {
          v.set(x, y, z).applyMatrix4(o.matrixWorld);
          min.min(v);
          max.max(v);
        }
  });
  const center = min.clone().add(max).multiplyScalar(0.5);
  return { center, radius: Math.max(1, max.distanceTo(min) / 2) };
}

/** The drawer thumbnail's stage: a pale backdrop, the studio, a sky lamp and a key light. */
export function thumbnailStage(renderer: WebGPURenderer): {
  scene: Scene;
  camera: PerspectiveCamera;
} {
  const scene = new Scene();
  scene.background = new Color(0xe9edf2);
  useStudio(scene, renderer);
  scene.add(new HemisphereLight(0xffffff, 0x8a8f99, 2.2));
  const key = new DirectionalLight(0xffffff, 2);
  key.position.set(60, 120, 90);
  scene.add(key);
  return { scene, camera: new PerspectiveCamera(30, 1, 0.5, 2000) };
}

/** Points the thumbnail camera at `object` from above and in front, filling the frame. */
export function frameThumbnail(camera: PerspectiveCamera, object: Object3D): void {
  const { center, radius } = boundingSphere(object);
  const dir = new Vector3(0.55, 0.75, 1).normalize();
  const distance = radius / Math.sin(((camera.fov / 2) * Math.PI) / 180);
  camera.position.copy(center).addScaledVector(dir, distance * 1.05);
  camera.lookAt(center);
  camera.updateProjectionMatrix();
}

/**
 * Renders `scene` from `camera` into a `width` × `height` image, RGBA in sRGB,
 * top row first. Uses a render target, so it works the same on WebGPU and WebGL 2.
 */
export async function renderPicture(
  renderer: WebGPURenderer,
  scene: Scene,
  camera: PerspectiveCamera,
  width: number,
  height: number,
  flip: boolean,
): Promise<ImageData> {
  const target = new RenderTarget(width, height, { samples: 4 });
  try {
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    const pixels = (await renderer.readRenderTargetPixelsAsync(
      target,
      0,
      0,
      width,
      height,
    )) as Uint8Array;
    const image = new ImageData(width, height);
    for (let y = 0; y < height; y++) {
      const srcRow = flip ? height - 1 - y : y;
      for (let x = 0; x < width * 4; x++) {
        const v = pixels[srcRow * width * 4 + x] ?? 0;
        // Render targets hold linear colour; convert to sRGB for display (alpha untouched).
        image.data[y * width * 4 + x] =
          x % 4 === 3 ? 255 : Math.round(255 * (v / 255) ** (1 / 2.2));
      }
    }
    return image;
  } finally {
    target.dispose();
  }
}
