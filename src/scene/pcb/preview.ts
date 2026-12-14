import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
} from 'three/webgpu';
import { useStudio } from '../environment';

import type { PcbLayout } from '../../model/pcb/layout';
import { createRenderer, type RendererHandle } from '../renderer';

/**
 * The PCB view's 3D preview (#116): a green board with copper traces on both
 * layers, gold pads and vias, and white silkscreen outlines and designators.
 * Illustrative only. Drag to turn the board; `setView` jumps to a preset.
 * Renders on demand, never in a loop.
 */

/** Board thickness (mm) and copper thickness (exaggerated so it reads in 3D). */
const BOARD = 1.6;
const COPPER = 0.08;
const TRACE_WIDTH = 0.5;
const PAD_RADIUS = 0.8;
const VIA_RADIUS = 0.45;

export type PcbViewPreset = 'angled' | 'top' | 'bottom';

const PRESETS: Readonly<Record<PcbViewPreset, { azimuth: number; polar: number }>> = {
  angled: { azimuth: -0.5, polar: 0.85 },
  top: { azimuth: 0, polar: 0.001 },
  bottom: { azimuth: 0, polar: Math.PI - 0.001 },
};

export class PcbPreview {
  readonly canvas: HTMLCanvasElement;
  #handle: RendererHandle;
  #scene = new Scene();
  #camera = new PerspectiveCamera(35, 1, 1, 2000);
  #board = new Group();
  #size = { width: 50, height: 40 };
  #azimuth = PRESETS.angled.azimuth;
  #polar = PRESETS.angled.polar;
  /** Mouse-wheel zoom: above 1 the camera moves closer. */
  #zoom = 1;
  #frames = 0;

  private constructor(handle: RendererHandle) {
    this.#handle = handle;
    this.canvas = handle.renderer.domElement;
    this.#scene.background = new Color('#20262e');
    useStudio(this.#scene, handle.renderer);
    this.#scene.add(new AmbientLight('#ffffff', 1.4));
    const sun = new DirectionalLight('#ffffff', 2.2);
    sun.position.set(-60, 120, 80);
    this.#scene.add(sun);
    const under = new DirectionalLight('#ffffff', 1.2);
    under.position.set(40, -120, -60);
    this.#scene.add(under);
    this.#scene.add(this.#board);
  }

  /** Creates the preview, or throws `UnsupportedRendererError` without WebGPU or WebGL 2. */
  static async create(): Promise<PcbPreview> {
    return new PcbPreview(await createRenderer());
  }

  /** Frames drawn so far (for tests). */
  get frames(): number {
    return this.#frames;
  }

  resize(width: number, height: number): void {
    this.#handle.renderer.setSize(width, height, false);
    this.#camera.aspect = width / Math.max(1, height);
    this.#camera.updateProjectionMatrix();
    this.render();
  }

  setLayout(layout: PcbLayout): void {
    for (const child of [...this.#board.children]) {
      this.#board.remove(child);
      child.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          const material = o.material as MeshStandardMaterial;
          material.map?.dispose();
          material.dispose();
        }
      });
    }
    this.#size = { width: layout.width, height: layout.height };
    // Board coordinates: x right, z down the board (layout y), y up; centred.
    const cx = layout.width / 2;
    const cz = layout.height / 2;
    const at = (x: number, y: number) => ({ x: x - cx, z: y - cz });

    const fr4 = new MeshStandardMaterial({ color: '#1f6b3a', roughness: 0.6 });
    const board = new Mesh(new BoxGeometry(layout.width, BOARD, layout.height), fr4);
    this.#board.add(board);

    const copperTop = new MeshStandardMaterial({
      color: '#c9853f',
      metalness: 0.6,
      roughness: 0.35,
    });
    const copperBottom = new MeshStandardMaterial({
      color: '#a86a32',
      metalness: 0.5,
      roughness: 0.45,
    });
    for (const trace of layout.traces) {
      const top = trace.layer === 'top';
      const y = top ? BOARD / 2 + COPPER / 2 : -BOARD / 2 - COPPER / 2;
      for (let i = 1; i < trace.points.length; i += 1) {
        const a = at(trace.points[i - 1]!.x, trace.points[i - 1]!.y);
        const b = at(trace.points[i]!.x, trace.points[i]!.y);
        const length = Math.hypot(b.x - a.x, b.z - a.z) + TRACE_WIDTH;
        const horizontal = Math.abs(b.x - a.x) >= Math.abs(b.z - a.z);
        const mesh = new Mesh(
          new BoxGeometry(
            horizontal ? length : TRACE_WIDTH,
            COPPER,
            horizontal ? TRACE_WIDTH : length,
          ),
          top ? copperTop : copperBottom,
        );
        mesh.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
        this.#board.add(mesh);
      }
    }

    const gold = new MeshStandardMaterial({ color: '#e0b84a', metalness: 0.8, roughness: 0.25 });
    const hole = new MeshStandardMaterial({ color: '#111111', roughness: 0.9 });
    const ring = (x: number, y: number, radius: number) => {
      const p = at(x, y);
      const pad = new Mesh(
        new CylinderGeometry(radius, radius, BOARD + 2 * COPPER + 0.02, 20),
        gold,
      );
      pad.position.set(p.x, 0, p.z);
      this.#board.add(pad);
      const drill = new Mesh(
        new CylinderGeometry(radius * 0.45, radius * 0.45, BOARD + 0.2, 12),
        hole,
      );
      drill.position.set(p.x, 0, p.z);
      this.#board.add(drill);
    };
    for (const footprint of layout.footprints)
      for (const pad of footprint.pads) ring(pad.x, pad.y, PAD_RADIUS);
    for (const via of layout.vias) ring(via.x, via.y, VIA_RADIUS);

    // Silkscreen: outlines as thin white strips, designators as text decals.
    const silk = new MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.8 });
    const silkY = BOARD / 2 + COPPER + 0.01;
    for (const footprint of layout.footprints) {
      const { x, y, width, height } = footprint.outline;
      const strip = (sx: number, sy: number, w: number, h: number) => {
        const p = at(sx + w / 2, sy + h / 2);
        const mesh = new Mesh(new BoxGeometry(w, 0.02, h), silk);
        mesh.position.set(p.x, silkY, p.z);
        this.#board.add(mesh);
      };
      const line = 0.2;
      strip(x, y, width, line);
      strip(x, y + height - line, width, line);
      strip(x, y, line, height);
      strip(x + width - line, y, line, height);

      const label = textDecal(footprint.designator);
      const p = at(x + width / 2, y - 1.4);
      const decal = new Mesh(new PlaneGeometry(label.aspect * 1.8, 1.8), label.material);
      decal.rotation.x = -Math.PI / 2;
      decal.position.set(p.x, silkY + 0.01, p.z);
      this.#board.add(decal);
    }
    this.render();
  }

  setView(preset: PcbViewPreset): void {
    this.#azimuth = PRESETS[preset].azimuth;
    this.#polar = PRESETS[preset].polar;
    this.render();
  }

  /** Turns the board by a drag of (dx, dy) pixels. */
  orbit(dx: number, dy: number): void {
    this.#azimuth -= dx * 0.008;
    this.#polar = Math.min(Math.PI - 0.001, Math.max(0.001, this.#polar - dy * 0.008));
    this.render();
  }

  /** How close the camera is (1 frames the whole board). */
  get zoom(): number {
    return this.#zoom;
  }

  /** Moves the camera closer (above 1) or further away, keeping the view's direction. */
  setZoom(zoom: number): void {
    this.#zoom = zoom;
    this.render();
  }

  render(): void {
    const radius = (Math.max(this.#size.width, this.#size.height) * 1.9 + 20) / this.#zoom;
    const { sin, cos } = Math;
    this.#camera.position.set(
      radius * sin(this.#polar) * sin(this.#azimuth),
      radius * cos(this.#polar),
      radius * sin(this.#polar) * cos(this.#azimuth),
    );
    // Straight down (or up) the y axis there is no "up": use the board's far edge.
    const overhead = this.#polar < 0.01 || this.#polar > Math.PI - 0.01;
    this.#camera.up.set(0, overhead ? 0 : 1, overhead ? -1 : 0);
    this.#camera.lookAt(0, 0, 0);
    void this.#handle.renderer.renderAsync(this.#scene, this.#camera).then(() => {
      this.#frames += 1;
    });
  }

  dispose(): void {
    this.setLayout({
      width: 1,
      height: 1,
      footprints: [],
      traces: [],
      vias: [],
      nets: [],
      unrouted: [],
    });
    this.#handle.renderer.dispose();
  }
}

/** White text on a transparent canvas, as a material for a silkscreen decal. */
function textDecal(text: string): { material: MeshStandardMaterial; aspect: number } {
  const canvas = document.createElement('canvas');
  const height = 64;
  const context = canvas.getContext('2d')!;
  context.font = `bold ${height * 0.8}px sans-serif`;
  const width = Math.ceil(context.measureText(text).width) + 8;
  canvas.width = width;
  canvas.height = height;
  context.font = `bold ${height * 0.8}px sans-serif`;
  context.fillStyle = '#f4f4f0';
  context.textBaseline = 'middle';
  context.fillText(text, 4, height / 2);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return {
    material: new MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.8 }),
    aspect: width / height,
  };
}
