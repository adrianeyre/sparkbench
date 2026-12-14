import { color, mix, positionLocal, smoothstep } from 'three/tsl';
import {
  BackSide,
  BoxGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGPURenderer,
} from 'three/webgpu';

/**
 * A soft studio for reflections: a grey room with a few bright strip lights,
 * prefiltered once per renderer into an environment map. Metal (header pins,
 * USB shells, crystal cans, screws) and glossy plastic pick up highlights
 * from it the way they do under real workshop lights, rather than going flat
 * black where no lamp reaches. Built in code from `three/webgpu` (PRD §1), so
 * no image files and no second copy of three.js.
 */
const environments = new WeakMap<WebGPURenderer, Texture>();

/** How strongly the studio lights a scene's materials, next to its lamps. */
export const ENVIRONMENT_INTENSITY = 0.75;

function studio(): Scene {
  const scene = new Scene();
  // Unlit throughout, so building the map compiles no lighting shaders. The room is
  // a mid-grey floor under a dark ceiling: what metal's sides and undersides reflect
  // is lit, but little light falls straight down, where it would fill in the sun's
  // shadows on boards and the breadboard.
  const walls = new MeshBasicNodeMaterial({ side: BackSide });
  walls.colorNode = mix(color(0x77746f), color(0x3a3c40), smoothstep(-3, 3, positionLocal.y));
  const room = new Mesh(new BoxGeometry(10, 6, 10), walls);
  room.position.y = 2.5;
  scene.add(room);
  // Lamps placed like a product-photo set: tall strips either side, a wide strip high
  // on the back wall (the tops of parts reflect it towards the viewer), a low strip in
  // front for the faces turned to the viewer, and only a small, dim light overhead.
  const panel = (w: number, h: number, d: number, x: number, y: number, z: number, k: number) => {
    const m = new MeshBasicNodeMaterial({ color: 0xffffff });
    m.color.setScalar(k);
    const p = new Mesh(new BoxGeometry(w, h, d), m);
    p.position.set(x, y, z);
    scene.add(p);
  };
  panel(2.4, 0.1, 1.6, 0, 5.4, 0, 2);
  panel(0.1, 3, 1.4, -4.9, 2.4, 0, 6);
  panel(0.1, 3, 1.4, 4.9, 2.4, 0, 4);
  panel(6, 1.2, 0.1, 0, 4.4, -4.9, 5);
  panel(7, 1.4, 0.1, 0, 1.2, 4.9, 4);
  return scene;
}

/** The studio environment map for a renderer, made the first time it is asked for. */
export function studioEnvironment(renderer: WebGPURenderer): Texture {
  let texture = environments.get(renderer);
  if (!texture) {
    const pmrem = new PMREMGenerator(renderer);
    // Reflections are soft, so a small cube is plenty and quick to prefilter at load.
    texture = pmrem.fromScene(studio(), 0.04, 0.1, 100, { size: 128 }).texture;
    pmrem.dispose();
    environments.set(renderer, texture);
  }
  return texture;
}

/** Lights a scene's materials with the studio, as well as its own lamps. */
export function useStudio(scene: Scene, renderer: WebGPURenderer): void {
  scene.environment = studioEnvironment(renderer);
  scene.environmentIntensity = ENVIRONMENT_INTENSITY;
}
