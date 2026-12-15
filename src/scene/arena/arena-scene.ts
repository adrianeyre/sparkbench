import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  LineBasicNodeMaterial,
  LineSegments,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  type Object3D,
  PerspectiveCamera,
  Plane,
  Quaternion,
  Raycaster,
  RingGeometry,
  Scene,
  ShapeGeometry,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three/webgpu';
import {
  ROBOT_CHASSIS,
  arenaItem,
  goalsOf,
  handlesFor,
  headDirection,
  isObstacle,
  robotStart,
  type ArenaDescription,
  type ArenaGoal,
  type ArenaObstacle,
  type ArenaVec3,
  type ComponentDefinition,
  type FloorGrip,
  type Settings,
} from '../../model';
import {
  floorColourOf,
  markingsOf,
  surfaceAt,
  type ArenaMarking,
  type ArenaPoint,
  type MarkingColour,
} from '../../model/arena-markings';
import { MARKING_LIFT, markingTriangles } from './markings';
import { GeometryCache } from '../geometry/cache';
import { componentTemplate } from '../geometry/components';
import { canvasTexture } from '../geometry/helpers';
import { BENCH_LOOKS, QUALITY, type BenchTheme, type QualityLevel } from '../looks';
import { plastic } from '../materials';
import {
  MAX_PIXEL_RATIO,
  renderScene,
  type Backend,
  type RendererHandle,
  type SavedRenderState,
} from '../renderer';
import {
  CHASE_CAMERA,
  OVERHEAD_TILT,
  chaseEase,
  handlePosition,
  type ArenaHandle,
} from './geometry';

/**
 * The Arena view's 3D scene (#208, ADR-0066, ADR-0074): the floor, its
 * obstacles and every Robot chassis, drawn with the same renderer as the Bench
 * but in a scene of its own, in metres. The page never runs physics: each
 * frame it draws the robot poses sampled from the Run (or the start pose when
 * there is no Run). Like the Bench, it renders only when something changed, so
 * an idle Arena costs no GPU time.
 *
 * Two cameras: a fixed one above the arena, and a chase camera that follows
 * the first robot. The chase camera eases after the robot, so the page turns
 * it off with reduced motion.
 *
 * For the arena editor (#210) it picks obstacles, their handles and the start
 * marker under the pointer, and shows the selected obstacle with handles. Goal
 * zones (#211) are flat, see-through, striped patches with their names on.
 */

export type ArenaCameraMode = 'overhead' | 'chase';

/** A robot's pose as drawn: plain numbers, so the page needs no sim types. */
export interface DrawnPose {
  readonly position: ArenaVec3;
  readonly rotation: {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly w: number;
  };
  readonly heading: number;
  readonly wheels: {
    readonly left: { readonly angle: number };
    readonly right: { readonly angle: number };
  };
  readonly headAngle?: number;
}

export type DrawnPoses = Readonly<Record<string, DrawnPose>>;

/** What is under the pointer in the arena editor. */
export type ArenaPick =
  | { readonly kind: 'handle'; readonly id: string; readonly handle: ArenaHandle }
  | { readonly kind: 'obstacle'; readonly id: string }
  | { readonly kind: 'goal'; readonly id: string }
  | { readonly kind: 'marking'; readonly id: string }
  | { readonly kind: 'start' };

export interface ArenaSceneOptions {
  /** Polled every frame: the latest poses from the Run, or null with no Run. */
  readonly poses: () => DrawnPoses | null;
  /** A goal zone's name, written on it (#211): the page's words, not the scene's. */
  readonly goalName?: (id: string) => string;
}

/** Floor colours for each grip: light tiles, warm wood, a blue-grey carpet. */
const FLOOR_LOOKS: Readonly<Record<FloorGrip, { colour: number; lines: number; rough: number }>> = {
  tile: { colour: 0xd9dde2, lines: 0x8b939c, rough: 0.35 },
  wood: { colour: 0xb88a5b, lines: 0x7a5634, rough: 0.6 },
  carpet: { colour: 0x5f6f80, lines: 0x3c4753, rough: 0.95 },
};

const OBSTACLE_COLOURS = { box: 0xc0623b, cylinder: 0x3b7fc0, ramp: 0x7d8f2f } as const;
const SELECTED = 0xffb000;
/** Goal zones: a see-through green patch, striped and labelled so colour is not the only cue. */
const GOAL_LOOK = {
  fill: 'rgba(46, 160, 67, 0.45)',
  stripe: 'rgba(255, 255, 255, 0.55)',
  edge: '#1a7f37',
  text: '#0b3d17',
};
/** How far above its surface a goal zone is drawn (m), clear of the floor grid. */
const GOAL_LIFT = 0.004;
const START_COLOUR = 0x2da44e;
/** Floor grid spacing (m). */
const GRID = 0.25;
/** A dark floor (#236) and its grid, whatever the grip. */
const DARK_FLOOR = { colour: 0x2b2e33, lines: 0x575c63 };
/** Floor marking tape (#236): matt black and white. */
const TAPE: Readonly<Record<MarkingColour, number>> = { black: 0x141414, white: 0xf0f0ee };

/**
 * Floor markings' triangles in 3D, each turned to face up, the later markings
 * drawn a hair above the earlier ones so they paint over them.
 */
function markingGeometry(markings: readonly { marking: ArenaMarking; index: number }[]) {
  const positions: number[] = [];
  for (const { marking, index } of markings) {
    const y = MARKING_LIFT.base + index * MARKING_LIFT.step;
    const t = markingTriangles(marking);
    for (let i = 0; i + 5 < t.length; i += 6) {
      const [ax, az, bx, bz, cx, cz] = t.slice(i, i + 6) as [
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      // Facing up (+y) needs (b − a) × (c − a) to point up.
      const up = (bz - az) * (cx - ax) - (bx - ax) * (cz - az) > 0;
      if (up) positions.push(ax, y, az, bx, y, bz, cx, y, cz);
      else positions.push(ax, y, az, cx, y, cz, bx, y, bz);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute(
    'normal',
    new Float32BufferAttribute(
      Array.from({ length: positions.length }, (_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  return geometry;
}

const disposeTree = (object: Object3D) =>
  object.traverse((o) => {
    if (o instanceof Mesh || o instanceof LineSegments) o.geometry.dispose();
  });

/** A wedge: no height at −z, `size.y` at +z, as the physics' ramp. */
function rampGeometry(size: ArenaVec3): BufferGeometry {
  const x = size.x / 2;
  const z = size.z / 2;
  const h = size.y;
  // Bottom, back (tall end), slope, and the two sides.
  const v = [
    // bottom
    [-x, 0, -z],
    [x, 0, -z],
    [x, 0, z],
    [-x, 0, -z],
    [x, 0, z],
    [-x, 0, z],
    // back (+z face)
    [-x, 0, z],
    [x, 0, z],
    [x, h, z],
    [-x, 0, z],
    [x, h, z],
    [-x, h, z],
    // slope
    [-x, 0, -z],
    [-x, h, z],
    [x, h, z],
    [-x, 0, -z],
    [x, h, z],
    [x, 0, -z],
    // left side (−x)
    [-x, 0, -z],
    [-x, 0, z],
    [-x, h, z],
    // right side (+x)
    [x, 0, -z],
    [x, h, z],
    [x, 0, z],
  ].flat();
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

function obstacleGeometry(o: ArenaObstacle): BufferGeometry {
  const { x, y, z } = o.size;
  switch (o.kind) {
    case 'box': {
      const g = new BoxGeometry(x, y, z);
      g.translate(0, y / 2, 0);
      return g;
    }
    case 'cylinder': {
      const g = new CylinderGeometry(x / 2, x / 2, y, 32);
      g.translate(0, y / 2, 0);
      return g;
    }
    case 'ramp':
      return rampGeometry(o.size);
  }
}

const obstacleKey = (o: ArenaObstacle) => JSON.stringify(o);

/** A goal zone's picture: diagonal stripes, a dashed edge and its name, in a canvas texture. */
function goalTexture(goal: ArenaGoal, name: string): ReturnType<typeof canvasTexture> {
  const perMetre = 512;
  const width = Math.max(64, Math.min(1024, Math.round(goal.size.x * perMetre)));
  const height = Math.max(64, Math.min(1024, Math.round(goal.size.z * perMetre)));
  return canvasTexture(width, height, (ctx) => {
    ctx.fillStyle = GOAL_LOOK.fill;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = GOAL_LOOK.stripe;
    ctx.lineWidth = 10;
    for (let d = -height; d < width; d += 40) {
      ctx.beginPath();
      ctx.moveTo(d, height);
      ctx.lineTo(d + height, 0);
      ctx.stroke();
    }
    ctx.strokeStyle = GOAL_LOOK.edge;
    ctx.lineWidth = 12;
    ctx.setLineDash([28, 16]);
    ctx.strokeRect(6, 6, width - 12, height - 12);
    ctx.setLineDash([]);
    const size = Math.max(
      14,
      Math.min(64, Math.round(Math.min(width / (name.length * 0.62 + 1), height / 2.2))),
    );
    ctx.font = `700 ${size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size / 6);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeText(name, width / 2, height / 2);
    ctx.fillStyle = GOAL_LOOK.text;
    ctx.fillText(name, width / 2, height / 2);
  });
}

/** Quaternion for `degrees` about the vertical (positive turns left). */
function yaw(degrees: number): Quaternion {
  return new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), (degrees * Math.PI) / 180);
}

export class ArenaScene {
  readonly canvas: HTMLCanvasElement;
  readonly backend: Backend;
  readonly #handle: RendererHandle;
  readonly #savedRenderState: SavedRenderState = {};
  readonly #options: ArenaSceneOptions;
  readonly #scene = new Scene();
  readonly #camera = new PerspectiveCamera(50, 1, 0.02, 60);
  readonly #hemisphere = new HemisphereLight(0xffffff, 0x6d5a45, 1.6);
  readonly #sun = new DirectionalLight(0xffffff, 2.4);
  readonly #floor = new Group();
  readonly #obstacles = new Group();
  readonly #goals = new Group();
  readonly #markings = new Group();
  readonly #stroke = new Group();
  #markingsKey = '';
  readonly #robots = new Group();
  readonly #overlay = new Group();
  readonly #start = new Group();
  readonly #cache = new GeometryCache();
  readonly #raycaster = new Raycaster();
  readonly #obstacleObjects = new Map<string, { key: string; mesh: Mesh }>();
  readonly #goalObjects = new Map<string, { key: string; mesh: Mesh }>();
  readonly #robotObjects = new Map<string, Object3D>();
  #robotIds: readonly string[] = [];
  #arena: ArenaDescription | null = null;
  #selected: string | null = null;
  #cameraMode: ArenaCameraMode = 'overhead';
  #theme: BenchTheme = 'workshop';
  #quality: QualityLevel = 'high';
  #active = false;
  #dirty = true;
  #lastPoses: DrawnPoses | null | undefined = undefined;
  #lastView = '';
  #lastFrame = 0;
  #fpsWindowStart = 0;
  #framesInWindow = 0;
  #width = 1;
  #height = 1;
  /** The chase camera's current spot and aim, eased towards the robot. */
  #chase: { position: Vector3; target: Vector3 } | null = null;
  /** Frames the loop has ticked, and frames actually drawn (test hooks, fps measurement). */
  frameCount = 0;
  renderCount = 0;
  fps = 0;
  /** Draw every frame, changed or not (measuring the frame rate). */
  alwaysRender = false;

  constructor(handle: RendererHandle, host: HTMLElement, options: ArenaSceneOptions) {
    this.#handle = handle;
    this.#options = options;
    this.backend = handle.backend;
    this.canvas = handle.renderer.domElement;
    this.canvas.classList.add('arena-canvas');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.touchAction = 'none';
    host.appendChild(this.canvas);

    this.#scene.background = new Color(BENCH_LOOKS.workshop.background);
    this.#scene.add(this.#hemisphere);
    this.#sun.position.set(1.5, 4, 2.5);
    this.#sun.castShadow = true;
    this.#sun.shadow.bias = -0.0005;
    this.#sun.shadow.normalBias = 0.01;
    this.#scene.add(this.#sun, this.#sun.target);
    this.#scene.add(
      this.#floor,
      this.#markings,
      this.#stroke,
      this.#obstacles,
      this.#goals,
      this.#start,
      this.#robots,
      this.#overlay,
    );
    this.setTheme('workshop');
    this.#applyQuality();
  }

  // ---- content -------------------------------------------------------------

  /** Draws an Arena: rebuilds the floor when its size or grip changes, and each changed obstacle. */
  setArena(arena: ArenaDescription): void {
    const previous = this.#arena;
    this.#arena = arena;
    this.#dirty = true;
    if (
      !previous ||
      previous.floor.grip !== arena.floor.grip ||
      floorColourOf(previous) !== floorColourOf(arena) ||
      previous.floor.size.x !== arena.floor.size.x ||
      previous.floor.size.z !== arena.floor.size.z
    )
      this.#buildFloor();
    const seen = new Set<string>();
    for (const obstacle of arena.obstacles) {
      seen.add(obstacle.id);
      const key = obstacleKey(obstacle);
      const existing = this.#obstacleObjects.get(obstacle.id);
      if (existing?.key === key) continue;
      if (existing) {
        this.#obstacles.remove(existing.mesh);
        existing.mesh.geometry.dispose();
      }
      const mesh = new Mesh(
        obstacleGeometry(obstacle),
        plastic(OBSTACLE_COLOURS[obstacle.kind], 0.6),
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.position.set(obstacle.position.x, obstacle.position.y, obstacle.position.z);
      mesh.quaternion.copy(yaw(obstacle.rotation));
      mesh.name = `obstacle-${obstacle.id}`;
      mesh.userData.obstacle = obstacle.id;
      this.#obstacles.add(mesh);
      this.#obstacleObjects.set(obstacle.id, { key, mesh });
    }
    for (const [id, entry] of [...this.#obstacleObjects]) {
      if (seen.has(id)) continue;
      this.#obstacles.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      this.#obstacleObjects.delete(id);
    }
    this.#buildGoals(arena);
    this.#buildMarkings(arena);
    this.#buildStart();
    this.#buildOverlay();
    this.#lastPoses = undefined;
  }

  /**
   * Floor markings (#236): all the black tape as one mesh and all the white as
   * another, so a track of any length is two draw calls. Rebuilt only when
   * the markings change.
   */
  #buildMarkings(arena: ArenaDescription): void {
    const markings = markingsOf(arena);
    const key = JSON.stringify(markings);
    if (key === this.#markingsKey) return;
    this.#markingsKey = key;
    for (const child of [...this.#markings.children]) {
      this.#markings.remove(child);
      disposeTree(child);
    }
    for (const colour of ['black', 'white'] as const) {
      const mine = markings
        .map((marking, index) => ({ marking, index }))
        .filter(({ marking }) => marking.colour === colour);
      if (mine.length === 0) continue;
      const mesh = new Mesh(markingGeometry(mine), plastic(TAPE[colour], 0.85));
      mesh.receiveShadow = true;
      mesh.name = `arena-markings-${colour}`;
      this.#markings.add(mesh);
    }
  }

  /**
   * A freehand line being painted (#236): drawn as it grows, before it becomes
   * a marking when the pointer lets go. Null clears it.
   */
  setStroke(
    stroke: {
      readonly points: readonly ArenaPoint[];
      readonly colour: MarkingColour;
      readonly width: number;
    } | null,
  ): void {
    for (const child of [...this.#stroke.children]) {
      this.#stroke.remove(child);
      disposeTree(child);
    }
    this.#dirty = true;
    if (!stroke || stroke.points.length < 2) return;
    const preview: ArenaMarking = {
      id: 'stroke',
      kind: 'freehand',
      colour: stroke.colour,
      width: stroke.width,
      points: stroke.points,
    };
    const mesh = new Mesh(
      markingGeometry([{ marking: preview, index: markingsOf(this.#arena ?? {}).length + 1 }]),
      plastic(TAPE[stroke.colour], 0.85),
    );
    mesh.name = 'arena-stroke';
    this.#stroke.add(mesh);
  }

  /** How many meshes the Floor markings are drawn with (test hook: a whole track is at most two). */
  get markingMeshes(): number {
    return this.#markings.children.length;
  }

  /** Each goal zone (#211): a flat, see-through, striped patch with its name, rebuilt when it changes. */
  #buildGoals(arena: ArenaDescription): void {
    const seen = new Set<string>();
    for (const goal of goalsOf(arena)) {
      seen.add(goal.id);
      const name = this.#options.goalName?.(goal.id) ?? goal.id;
      const key = `${JSON.stringify(goal)}\u0000${name}`;
      const existing = this.#goalObjects.get(goal.id);
      if (existing?.key === key) continue;
      if (existing) this.#removeGoal(goal.id);
      const geometry = new PlaneGeometry(goal.size.x, goal.size.z);
      // The plane faces +z: lay it on the floor, its top edge towards −z.
      geometry.rotateX(-Math.PI / 2);
      const material = new MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
      });
      const texture = goalTexture(goal, name);
      if (texture) material.map = texture;
      else material.color.setHex(0x2ea043);
      if (!texture) material.opacity = 0.45;
      const mesh = new Mesh(geometry, material);
      mesh.position.set(goal.position.x, goal.position.y + GOAL_LIFT, goal.position.z);
      mesh.quaternion.copy(yaw(goal.rotation));
      mesh.renderOrder = 1;
      mesh.name = `goal-${goal.id}`;
      mesh.userData.goal = goal.id;
      this.#goals.add(mesh);
      this.#goalObjects.set(goal.id, { key, mesh });
    }
    for (const id of [...this.#goalObjects.keys()]) if (!seen.has(id)) this.#removeGoal(id);
  }

  #removeGoal(id: string): void {
    const entry = this.#goalObjects.get(id);
    if (!entry) return;
    this.#goals.remove(entry.mesh);
    entry.mesh.geometry.dispose();
    const material = entry.mesh.material as MeshBasicNodeMaterial;
    material.map?.dispose();
    material.dispose();
    this.#goalObjects.delete(id);
  }

  /** The Robot chassis to draw, by Component id, with their Settings. */
  setRobots(
    robots: readonly { readonly id: string; readonly settings: Settings }[],
    definition: ComponentDefinition,
  ): void {
    const ids = robots.map((r) => r.id);
    if (ids.join('\u0000') === this.#robotIds.join('\u0000')) return;
    this.#robotIds = ids;
    for (const object of this.#robotObjects.values()) this.#robots.remove(object);
    this.#robotObjects.clear();
    for (const robot of robots) {
      const model = componentTemplate(this.#cache, definition, robot.settings).clone();
      // The model's origin is on the floor under the first terminal; the chassis frame's is
      // on the floor under the plate's middle (ADR-0072).
      model.position.set(ROBOT_CHASSIS.firstPin.x, 0, ROBOT_CHASSIS.firstPin.z);
      const wrapper = new Group();
      wrapper.name = `robot-${robot.id}`;
      wrapper.scale.setScalar(0.001);
      wrapper.add(model);
      this.#robots.add(wrapper);
      this.#robotObjects.set(robot.id, wrapper);
    }
    this.#lastPoses = undefined;
    this.#dirty = true;
  }

  /** The obstacle or goal zone shown with handles in the editor, or null. */
  setSelected(id: string | null): void {
    if (id === this.#selected) return;
    this.#selected = id;
    this.#buildOverlay();
    this.#dirty = true;
  }

  setCameraMode(mode: ArenaCameraMode): void {
    if (mode === this.#cameraMode) return;
    this.#cameraMode = mode;
    this.#chase = null;
    this.#dirty = true;
  }

  get cameraMode(): ArenaCameraMode {
    return this.#cameraMode;
  }

  setTheme(theme: BenchTheme): void {
    this.#theme = theme;
    const look = BENCH_LOOKS[theme];
    (this.#scene.background as Color).setHex(look.background);
    this.#hemisphere.color.setHex(look.sky);
    this.#hemisphere.groundColor.setHex(look.ground);
    this.#hemisphere.intensity = look.hemisphere;
    this.#sun.color.setHex(look.sun);
    this.#sun.intensity = look.sunIntensity;
    this.#dirty = true;
  }

  get theme(): BenchTheme {
    return this.#theme;
  }

  /** A Quality level (ADR-0044): shadows and their map size, and the largest pixel ratio. */
  setQuality(level: QualityLevel): void {
    if (level === this.#quality) return;
    this.#quality = level;
    this.#applyQuality();
  }

  get quality(): QualityLevel {
    return this.#quality;
  }

  #applyQuality(): void {
    const q = QUALITY[this.#quality];
    this.#sun.castShadow = q.shadows;
    if (this.#sun.shadow.mapSize.x !== q.shadowMapSize) {
      this.#sun.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
      this.#sun.shadow.map?.dispose();
      this.#sun.shadow.map = null;
    }
    this.resize(this.#width, this.#height);
  }

  resize(width: number, height: number): void {
    this.#width = Math.max(1, Math.floor(width));
    this.#height = Math.max(1, Math.floor(height));
    const renderer = this.#handle.renderer;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO, QUALITY[this.#quality].pixelRatio),
    );
    renderer.setSize(this.#width, this.#height, false);
    this.#camera.aspect = this.#width / this.#height;
    this.#camera.updateProjectionMatrix();
    this.#dirty = true;
  }

  // ---- loop ----------------------------------------------------------------

  /** Runs the render loop while the Arena is shown; stops it while hidden. */
  setActive(active: boolean): void {
    if (active === this.#active) return;
    this.#active = active;
    this.#dirty = true;
    this.#chase = null;
    if (active) {
      this.#lastFrame = performance.now();
      this.#fpsWindowStart = this.#lastFrame;
      this.#framesInWindow = 0;
      this.#handle.renderer.setAnimationLoop((time) => this.#tick(time));
    } else this.#handle.renderer.setAnimationLoop(null);
  }

  #tick(time: number): void {
    const dt = Math.min(0.1, Math.max(0, (time - this.#lastFrame) / 1000));
    this.#lastFrame = time;
    this.frameCount += 1;
    const poses = this.#options.poses();
    if (poses !== this.#lastPoses) {
      this.#lastPoses = poses;
      this.#placeRobots(poses);
      this.#dirty = true;
    }
    this.#applyCamera(dt);
    const view = this.#camera.matrixWorld.elements.join(',');
    if (this.#dirty || this.alwaysRender || view !== this.#lastView) {
      renderScene(this.#handle.renderer, this.#scene, this.#camera, this.#savedRenderState);
      this.renderCount += 1;
      this.#framesInWindow += 1;
      this.#dirty = false;
      this.#lastView = view;
    }
    if (time - this.#fpsWindowStart >= 1000) {
      this.fps = Math.round((this.#framesInWindow * 1000) / (time - this.#fpsWindowStart));
      this.#framesInWindow = 0;
      this.#fpsWindowStart = time;
    }
  }

  /** Draws one frame now (a test, or a capture). */
  renderNow(): void {
    this.#placeRobots(this.#options.poses());
    this.#applyCamera(0);
    renderScene(this.#handle.renderer, this.#scene, this.#camera, this.#savedRenderState);
    this.renderCount += 1;
  }

  /** Where each robot is drawn: its sampled pose, or its start with no Run. */
  #placeRobots(poses: DrawnPoses | null): void {
    const start = this.#arena?.start ?? { x: 0, z: 0, heading: 0 };
    this.#robotIds.forEach((id, index) => {
      const object = this.#robotObjects.get(id);
      if (!object) return;
      const pose = poses?.[id];
      if (pose) {
        object.position.set(pose.position.x, pose.position.y, pose.position.z);
        object.quaternion.set(pose.rotation.x, pose.rotation.y, pose.rotation.z, pose.rotation.w);
      } else {
        const s = robotStart(start, index);
        object.position.set(s.x, 0, s.z);
        object.quaternion.copy(yaw(s.heading));
      }
      for (const side of ['left', 'right'] as const) {
        const wheel = object.getObjectByName(`robot-wheel-${side}`);
        // Rolling forward (−z) is a negative turn about x.
        if (wheel) wheel.rotation.x = -(pose?.wheels[side].angle ?? 0);
      }
      const head = object.getObjectByName('robot-head');
      if (head)
        head.rotation.y =
          (headDirection(pose?.headAngle ?? ROBOT_CHASSIS.headForward) * Math.PI) / 180;
    });
  }

  /** The first robot's drawn spot and heading (test hook, the chase camera). */
  robotPose(id?: string): { x: number; z: number; heading: number } | null {
    const object = this.#robotObjects.get(id ?? this.#robotIds[0] ?? '');
    if (!object) return null;
    const forward = new Vector3(0, 0, -1).applyQuaternion(object.quaternion);
    const heading = (Math.atan2(-forward.x, -forward.z) * 180) / Math.PI;
    return { x: object.position.x, z: object.position.z, heading };
  }

  #applyCamera(dt: number): void {
    const camera = this.#camera;
    const size = this.#arena?.floor.size ?? { x: 3, z: 3 };
    if (this.#cameraMode === 'chase' && this.#robotIds.length > 0) {
      const object = this.#robotObjects.get(this.#robotIds[0]!)!;
      const forward = new Vector3(0, 0, -1).applyQuaternion(object.quaternion);
      forward.y = 0;
      if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
      forward.normalize();
      const at = object.position;
      const want = {
        position: new Vector3(
          at.x - forward.x * CHASE_CAMERA.behind,
          at.y + CHASE_CAMERA.above,
          at.z - forward.z * CHASE_CAMERA.behind,
        ),
        target: new Vector3(
          at.x + forward.x * CHASE_CAMERA.ahead,
          at.y + 0.04,
          at.z + forward.z * CHASE_CAMERA.ahead,
        ),
      };
      if (!this.#chase) this.#chase = want;
      else {
        const k = chaseEase(dt);
        this.#chase.position.lerp(want.position, k);
        this.#chase.target.lerp(want.target, k);
      }
      camera.position.copy(this.#chase.position);
      camera.up.set(0, 1, 0);
      camera.lookAt(this.#chase.target);
    } else {
      // Far enough back that the whole floor fits, tipped so heights read.
      const half = (Math.max(size.x, size.z) / 2) * 1.25;
      const vertical = half / Math.tan((camera.fov * Math.PI) / 360);
      const horizontal = vertical / Math.min(1, camera.aspect);
      const distance = Math.max(vertical, horizontal);
      camera.position.set(
        0,
        distance * Math.cos(OVERHEAD_TILT),
        distance * Math.sin(OVERHEAD_TILT),
      );
      camera.up.set(0, 1, 0);
      camera.lookAt(0, 0, 0);
    }
    camera.updateMatrixWorld();
  }

  // ---- building ------------------------------------------------------------

  #buildFloor(): void {
    for (const child of [...this.#floor.children]) {
      this.#floor.remove(child);
      disposeTree(child);
    }
    const arena = this.#arena!;
    const { x: sx, z: sz } = arena.floor.size;
    const grip = FLOOR_LOOKS[arena.floor.grip];
    // A dark floor (#236) is dark whatever it is made of; it keeps its grip's sheen.
    const look = floorColourOf(arena) === 'dark' ? { ...grip, ...DARK_FLOOR } : grip;
    const slab = new Mesh(new BoxGeometry(sx, 0.02, sz), plastic(look.colour, look.rough));
    slab.position.y = -0.01;
    slab.receiveShadow = true;
    slab.name = 'arena-floor';
    this.#floor.add(slab);
    // A grid every 25 cm, so speed and distance can be judged by eye.
    const points: number[] = [];
    for (let x = -sx / 2; x <= sx / 2 + 1e-6; x += GRID)
      points.push(x, 0.001, -sz / 2, x, 0.001, sz / 2);
    for (let z = -sz / 2; z <= sz / 2 + 1e-6; z += GRID)
      points.push(-sx / 2, 0.001, z, sx / 2, 0.001, z);
    const grid = new BufferGeometry();
    grid.setAttribute('position', new Float32BufferAttribute(points, 3));
    const lines = new LineSegments(grid, new LineBasicNodeMaterial({ color: look.lines }));
    lines.name = 'arena-grid';
    this.#floor.add(lines);
    // Shadows only where the floor is.
    const camera = this.#sun.shadow.camera;
    const reach = Math.max(sx, sz) / 2 + 0.5;
    Object.assign(camera, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: 0.5,
      far: 12,
    });
    camera.updateProjectionMatrix();
  }

  /** The start marker: a ring with an arrow pointing the start heading. */
  #buildStart(): void {
    for (const child of [...this.#start.children]) {
      this.#start.remove(child);
      disposeTree(child);
    }
    const start = this.#arena!.start;
    const ring = new RingGeometry(0.1, 0.12, 40);
    ring.rotateX(-Math.PI / 2);
    const material = plastic(START_COLOUR, 0.5);
    const ringMesh = new Mesh(ring, material);
    ringMesh.position.y = 0.002;
    ringMesh.userData.start = true;
    const arrow = new Shape();
    arrow.moveTo(0, 0.2);
    arrow.lineTo(0.05, 0.12);
    arrow.lineTo(-0.05, 0.12);
    arrow.closePath();
    const arrowGeometry = new ShapeGeometry(arrow);
    // The shape's +y is the heading: lay it on the floor pointing −z.
    arrowGeometry.rotateX(-Math.PI / 2);
    const arrowMesh = new Mesh(arrowGeometry, material);
    arrowMesh.position.y = 0.003;
    arrowMesh.userData.start = true;
    this.#start.add(ringMesh, arrowMesh);
    this.#start.position.set(start.x, 0, start.z);
    this.#start.quaternion.copy(yaw(start.heading));
    this.#start.name = 'arena-start';
  }

  /** The selected obstacle's outline and handles. */
  #buildOverlay(): void {
    for (const child of [...this.#overlay.children]) {
      this.#overlay.remove(child);
      disposeTree(child);
    }
    const index = this.#arena
      ? markingsOf(this.#arena).findIndex((m) => m.id === this.#selected)
      : -1;
    if (index >= 0) {
      // A selected Floor marking (#236): its edge outlined, lifted above every marking.
      const marking = markingsOf(this.#arena!)[index]!;
      const fill = markingGeometry([{ marking, index }]);
      const outline = new LineSegments(
        new EdgesGeometry(fill, 1),
        new LineBasicNodeMaterial({ color: SELECTED }),
      );
      fill.dispose();
      outline.position.y = 0.012;
      outline.name = 'marking-outline';
      this.#overlay.add(outline);
      return;
    }
    const item = this.#arena && this.#selected ? arenaItem(this.#arena, this.#selected) : undefined;
    const entry =
      item && (isObstacle(item) ? this.#obstacleObjects : this.#goalObjects).get(item.id);
    if (!item || !entry) return;
    const outline = new LineSegments(
      new EdgesGeometry(entry.mesh.geometry, 30),
      new LineBasicNodeMaterial({ color: SELECTED }),
    );
    outline.position.copy(entry.mesh.position);
    outline.quaternion.copy(entry.mesh.quaternion);
    outline.scale.setScalar(1.002);
    this.#overlay.add(outline);
    const knob = plastic(SELECTED, 0.3);
    for (const handle of handlesFor(isObstacle(item) ? item.kind : 'goal')) {
      const local = handlePosition(item, handle);
      const geometry =
        handle === 'rotate'
          ? new SphereGeometry(0.035, 20, 12)
          : handle === 'height'
            ? new CylinderGeometry(0, 0.035, 0.06, 4)
            : new BoxGeometry(0.05, 0.05, 0.05);
      const mesh = new Mesh(geometry, knob);
      const p = new Vector3(local.x, local.y, local.z).applyQuaternion(yaw(item.rotation));
      mesh.position.set(item.position.x + p.x, item.position.y + p.y, item.position.z + p.z);
      mesh.userData.handle = handle;
      mesh.userData.obstacle = item.id;
      mesh.name = `handle-${handle}`;
      this.#overlay.add(mesh);
    }
  }

  // ---- picking -------------------------------------------------------------

  #ray(clientX: number, clientY: number): boolean {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    const ndc = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.#raycaster.setFromCamera(ndc, this.#camera);
    return true;
  }

  /** The handle, obstacle, start marker or goal zone under a point on the screen, handles first. */
  pick(clientX: number, clientY: number): ArenaPick | null {
    if (!this.#ray(clientX, clientY)) return null;
    const handles = this.#raycaster.intersectObjects(
      this.#overlay.children.filter((c) => c.userData.handle),
      false,
    );
    const handle = handles[0]?.object.userData;
    if (handle) return { kind: 'handle', id: handle.obstacle as string, handle: handle.handle };
    const hits = this.#raycaster.intersectObjects(
      [...this.#obstacles.children, ...this.#start.children],
      false,
    );
    const first = hits[0]?.object.userData;
    if (first?.start) return { kind: 'start' };
    if (first) return { kind: 'obstacle', id: first.obstacle as string };
    // A goal zone lies flat under everything else: picked only where nothing stands on it.
    const goal = this.#raycaster.intersectObjects(this.#goals.children, false)[0]?.object.userData;
    if (goal) return { kind: 'goal', id: goal.goal as string };
    // Floor markings (#236) lie under everything: the one painted on top at that spot.
    const floor = this.floorPoint(clientX, clientY);
    const marking = floor && this.#arena ? surfaceAt(this.#arena, floor).marking : null;
    return marking ? { kind: 'marking', id: marking } : null;
  }

  /** Where a point on the screen meets the horizontal plane at `height` (m). */
  floorPoint(clientX: number, clientY: number, height = 0): { x: number; z: number } | null {
    if (!this.#ray(clientX, clientY)) return null;
    const hit = this.#raycaster.ray.intersectPlane(
      new Plane(new Vector3(0, 1, 0), -height),
      new Vector3(),
    );
    return hit ? { x: hit.x, z: hit.z } : null;
  }

  /** A point in the arena on the screen, in client pixels (tests, the editor's height drag). */
  screenPoint(p: ArenaVec3): { x: number; y: number } | null {
    this.#applyCamera(0);
    const v = new Vector3(p.x, p.y, p.z).project(this.#camera);
    if (v.z > 1) return null;
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: rect.left + ((v.x + 1) / 2) * rect.width,
      y: rect.top + ((1 - v.y) / 2) * rect.height,
    };
  }

  /** A handle's spot in the arena. */
  handlePoint(id: string, handle: ArenaHandle): ArenaVec3 | null {
    const item = this.#arena ? arenaItem(this.#arena, id) : undefined;
    if (!item) return null;
    const local = handlePosition(item, handle);
    const p = new Vector3(local.x, local.y, local.z).applyQuaternion(yaw(item.rotation));
    return { x: item.position.x + p.x, y: item.position.y + p.y, z: item.position.z + p.z };
  }

  /** The scene's background colour (test hook). */
  get backgroundColour(): number {
    return (this.#scene.background as Color).getHex();
  }

  dispose(): void {
    this.setActive(false);
    for (const id of [...this.#goalObjects.keys()]) this.#removeGoal(id);
    for (const group of [
      this.#floor,
      this.#markings,
      this.#stroke,
      this.#obstacles,
      this.#start,
      this.#overlay,
    ])
      disposeTree(group);
    this.#cache.clear();
    this.#handle.renderer.dispose();
    this.canvas.remove();
  }
}
