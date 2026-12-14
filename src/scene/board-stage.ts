import {
  Box3,
  BoxGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { useStudio } from './environment';
import { boardTop, type ComponentDefinition } from '../model';
import { GeometryCache } from './geometry/cache';
import { componentTemplate } from './geometry/components';
import { highlight } from './materials';
import type { RendererHandle } from './renderer';

/**
 * The board stage (#181, #182, #183): one board on its own, in a small 3D
 * view. The Library datasheet shows it with labels on its Board features,
 * Find the part asks the learner to click one, and Rebuild the board shows
 * each feature back on its footprint as it is placed.
 *
 * - Camera presets look from the top, the bottom and the front.
 * - The board can turn slowly (the caller turns it off under reduced motion).
 * - `labels()` gives each feature's place on the canvas, for HTML labels
 *   over it, so the labels are real text that screen readers can reach.
 * - It renders only when something changed, or while it turns.
 */
export type StagePreset = 'top' | 'bottom' | 'front';

/** Each feature's place on the canvas (CSS pixels from its top-left), or null when behind the board. */
export interface StageLabel {
  readonly featureId: string;
  readonly x: number;
  readonly y: number;
  readonly visible: boolean;
}

/** How a Board feature shows on the stage: as built, hidden (in the tray), or a hint. */
export type FeatureShow = 'shown' | 'hidden';

/** Room around the board, as a fraction of its size. */
const MARGIN = 0.82;
const FOCUS_LINE = new LineBasicMaterial({ color: 0xffd24a });
/** Radians a second while turning. */
const SPIN_SPEED = 0.25;

export class BoardStage {
  readonly canvas: HTMLCanvasElement;
  readonly definition: ComponentDefinition;
  readonly #handle: RendererHandle;
  readonly #scene = new Scene();
  readonly #camera = new PerspectiveCamera(32, 1, 1, 2000);
  readonly #cache = new GeometryCache();
  readonly #turntable = new Group();
  readonly #board: Object3D;
  readonly #raycaster = new Raycaster();
  readonly #highlights = new Group();
  readonly #footprints = new Group();
  readonly #focus = new Group();
  #frames = 0;
  #preset: StagePreset = 'top';
  #spin = false;
  #angle = 0;
  #frame = 0;
  #last = 0;
  #size = { width: 1, height: 1 };
  #radius = 60;
  #centre = new Vector3();
  readonly #listeners = new Set<() => void>();
  #disposed = false;

  constructor(host: HTMLElement, handle: RendererHandle, definition: ComponentDefinition) {
    this.#handle = handle;
    this.definition = definition;
    this.canvas = handle.renderer.domElement;
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    host.appendChild(this.canvas);

    this.#scene.background = new Color(0x1d232b);
    useStudio(this.#scene, handle.renderer);
    this.#scene.add(new HemisphereLight(0xffffff, 0x404850, 2.2));
    const sun = new DirectionalLight(0xffffff, 2.2);
    sun.position.set(80, 200, 140);
    this.#scene.add(sun);
    const under = new DirectionalLight(0xffffff, 1.2);
    under.position.set(-60, -160, -80);
    this.#scene.add(under);

    this.#board = componentTemplate(this.#cache, definition).clone();
    this.#turntable.add(this.#board, this.#footprints, this.#highlights, this.#focus);
    this.#scene.add(this.#turntable);
    this.#drawFootprints();
    // Turn about the middle of the board.
    const box = new Box3().setFromObject(this.#board);
    box.getCenter(this.#centre);
    this.#board.position.sub(new Vector3(this.#centre.x, 0, this.#centre.z));
    this.#footprints.position.copy(this.#board.position);
    this.#highlights.position.copy(this.#board.position);
    this.#focus.position.copy(this.#board.position);
    this.#radius = box.getSize(new Vector3()).length() / 2;
    this.resize();
    this.#render();
  }

  /** Thin outlines where each Board feature sits, shown when it is in the tray (#183). */
  #drawFootprints(): void {
    const top = boardTop(this.definition) + 0.05;
    const material = new LineBasicMaterial({ color: 0xf2f2f2 });
    for (const f of this.definition.boardBody?.features ?? []) {
      for (const b of f.boxes) {
        const geo = new BoxGeometry(b.w, 0.01, b.d);
        if (b.rotate) geo.rotateY(Math.PI / 4);
        const lines = new LineSegments(new EdgesGeometry(geo), material);
        lines.position.set(b.x, top, b.z);
        lines.userData.footprint = f.id;
        lines.visible = false;
        this.#footprints.add(lines);
      }
    }
  }

  get preset(): StagePreset {
    return this.#preset;
  }

  setPreset(preset: StagePreset): void {
    this.#preset = preset;
    this.#render();
  }

  get spinning(): boolean {
    return this.#spin;
  }

  /** Slow rotation; the caller passes false under reduced motion. */
  setSpin(on: boolean): void {
    if (on === this.#spin) return;
    this.#spin = on;
    if (on) {
      this.#last = performance.now();
      this.#loop();
    } else cancelAnimationFrame(this.#frame);
  }

  #loop = (): void => {
    if (!this.#spin || this.#disposed) return;
    const now = performance.now();
    this.#angle += ((now - this.#last) / 1000) * SPIN_SPEED;
    this.#last = now;
    this.#render();
    this.#frame = requestAnimationFrame(this.#loop);
  };

  /** Called after every frame drawn (to move the labels). */
  onFrame(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  resize(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect?.width ?? 1));
    const height = Math.max(1, Math.round(rect?.height ?? 1));
    this.#size = { width, height };
    this.#handle.renderer.setSize(width, height, false);
    this.#camera.aspect = width / height;
    this.#camera.updateProjectionMatrix();
    this.#render();
  }

  #placeCamera(): void {
    // Far enough for the board's bounding sphere to fit the narrower side of the view.
    const vertical = (this.#camera.fov * Math.PI) / 360;
    const horizontal = Math.atan(Math.tan(vertical) * this.#camera.aspect);
    const r = (this.#radius * MARGIN) / Math.sin(Math.min(vertical, horizontal));
    const y = boardTop(this.definition);
    if (this.#preset === 'top') this.#camera.position.set(0, y + r, r * 0.35);
    else if (this.#preset === 'bottom') this.#camera.position.set(0, -r, r * 0.35);
    else this.#camera.position.set(0, y + r * 0.35, r);
    this.#camera.lookAt(0, y / 2, 0);
    this.#turntable.rotation.y = this.#angle;
  }

  #render(): void {
    if (this.#disposed) return;
    this.#placeCamera();
    this.#turntable.updateMatrixWorld(true);
    void this.#handle.renderer.renderAsync(this.#scene, this.#camera).then(() => {
      this.#frames++;
      for (const listener of this.#listeners) listener();
    });
  }

  /** Each Board feature's place on the canvas, for the labels. */
  labels(): StageLabel[] {
    this.#placeCamera();
    this.#turntable.updateMatrixWorld(true);
    this.#camera.updateMatrixWorld(true);
    const out: StageLabel[] = [];
    for (const f of this.definition.boardBody?.features ?? []) {
      const box = this.#featureBox(f.id);
      if (!box) continue;
      const centre = box.getCenter(new Vector3());
      const top = this.#preset === 'bottom' ? box.min.y : box.max.y;
      const p = new Vector3(centre.x, top, centre.z).project(this.#camera);
      // Seen from below, features on the top face are hidden by the board.
      const facing = this.#preset !== 'bottom';
      out.push({
        featureId: f.id,
        x: ((p.x + 1) / 2) * this.#size.width,
        y: ((1 - p.y) / 2) * this.#size.height,
        visible: facing && p.z < 1 && this.#shown(f.id),
      });
    }
    return out;
  }

  #shown(featureId: string): boolean {
    let shown = false;
    this.#board.traverse((o) => {
      if (o.userData.feature === featureId && o.visible) shown = true;
    });
    return shown;
  }

  /** World box around a feature's meshes (its footprint, when they are hidden). */
  #featureBox(featureId: string): Box3 | null {
    const box = new Box3();
    this.#board.traverse((o) => {
      if (o.userData.feature === featureId) box.expandByObject(o, true);
    });
    if (box.isEmpty())
      this.#footprints.traverse((o) => {
        if (o.userData.footprint === featureId) box.expandByObject(o);
      });
    return box.isEmpty() ? null : box;
  }

  /** The Board feature at a client point (a shown one, or an empty footprint), or null. */
  featureAt(clientX: number, clientY: number): string | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const ndc = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.#placeCamera();
    this.#turntable.updateMatrixWorld(true);
    this.#raycaster.setFromCamera(ndc, this.#camera);
    for (const hit of this.#raycaster.intersectObject(this.#board, true)) {
      if (!hit.object.visible || hit.object.name === 'marking') continue;
      let o: Object3D | null = hit.object;
      while (o && o.userData.feature === undefined && o !== this.#board) o = o.parent;
      const feature = o?.userData.feature as string | undefined;
      if (feature) return feature;
      // The board itself is in front of anything behind it.
      return this.#footprintAt(clientX, clientY);
    }
    return this.#footprintAt(clientX, clientY);
  }

  /** An empty footprint (its feature in the tray) under a client point. */
  #footprintAt(clientX: number, clientY: number): string | null {
    let best: { id: string; d: number } | null = null;
    for (const label of this.labels()) {
      if (this.#shown(label.featureId)) continue;
      const rect = this.canvas.getBoundingClientRect();
      const d = Math.hypot(label.x + rect.left - clientX, label.y + rect.top - clientY);
      if (d < 18 && (!best || d < best.d)) best = { id: label.featureId, d };
    }
    return best?.id ?? null;
  }

  /** Client position of a feature's middle, for clicking it (tests and keyboard). */
  featureClientPosition(featureId: string): { x: number; y: number } | null {
    const label = this.labels().find((l) => l.featureId === featureId);
    if (!label) return null;
    const rect = this.canvas.getBoundingClientRect();
    return { x: rect.left + label.x, y: rect.top + label.y };
  }

  /** Frames drawn so far (for tests). */
  get frameCount(): number {
    return this.#frames;
  }

  #boxes(
    group: Group,
    featureIds: readonly string[],
    material: Material | null,
    name: string,
  ): void {
    for (const child of [...group.children]) {
      group.remove(child);
      if (child instanceof Mesh || child instanceof LineSegments) child.geometry.dispose();
    }
    this.#turntable.updateMatrixWorld(true);
    for (const id of featureIds) {
      const box = this.#featureBox(id);
      if (!box) continue;
      // Boxes are in world space; the group sits where the board does.
      const size = box.getSize(new Vector3()).addScalar(3);
      const centre = box.getCenter(new Vector3());
      const local = this.#turntable.worldToLocal(centre.clone()).sub(group.position);
      const geometry = new BoxGeometry(size.x, size.y, size.z);
      // No material: an outline (the focus ring), so the feature still shows through.
      const mesh = material
        ? new Mesh(geometry, material)
        : new LineSegments(new EdgesGeometry(geometry), FOCUS_LINE);
      if (!material) geometry.dispose();
      mesh.position.copy(local);
      mesh.name = `${name}:${id}`;
      mesh.renderOrder = 3;
      group.add(mesh);
    }
    this.#render();
  }

  /** Lights the area around these features (a hint), or nothing. */
  setHighlights(featureIds: readonly string[]): void {
    this.#boxes(this.#highlights, featureIds, highlight('hint') as Material, 'stage-highlight');
  }

  /** The keyboard focus ring, around one feature or none. */
  setFocus(featureId: string | null): void {
    this.#boxes(this.#focus, featureId ? [featureId] : [], null, 'stage-focus');
  }

  /** Shows or hides a feature: hidden ones are in the Rebuild tray, with their footprint outlined. */
  setFeatureShown(featureId: string, shown: boolean): void {
    this.#board.traverse((o) => {
      if (o.userData.feature === featureId) o.visible = shown;
    });
    this.#footprints.traverse((o) => {
      if (o.userData.footprint === featureId) o.visible = !shown;
    });
    this.#render();
  }

  dispose(): void {
    this.#disposed = true;
    cancelAnimationFrame(this.#frame);
    this.#listeners.clear();
    this.#cache.clear();
    this.#handle.renderer.dispose();
    this.canvas.remove();
  }
}
