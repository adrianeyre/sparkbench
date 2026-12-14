/**
 * Bench camera controller: orbit, pan, zoom, preset views and keyboard
 * movement. Plain maths with no three.js, so it is unit-testable; the scene
 * controller copies `position()` / `state.target` onto the three.js camera.
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraState {
  readonly target: Readonly<Vec3>;
  /** Degrees around the vertical axis; 0 looks from the front (+z). */
  readonly azimuth: number;
  /** Degrees from straight down onto the Bench (0 = top view, 90 = level). */
  readonly polar: number;
  readonly distance: number;
}

export type PresetName = 'threeQuarter' | 'top' | 'front' | 'bottom';

export const PRESETS: Readonly<Record<PresetName, CameraState>> = {
  threeQuarter: { target: { x: 0, y: 8, z: 4 }, azimuth: 12, polar: 44, distance: 175 },
  top: { target: { x: 0, y: 8, z: 0 }, azimuth: 0, polar: 0.5, distance: 260 },
  front: { target: { x: 0, y: 8, z: 0 }, azimuth: 0, polar: 78, distance: 260 },
  bottom: { target: { x: 0, y: 0, z: 0 }, azimuth: 0, polar: 165, distance: 260 },
};

export const LIMITS = {
  minDistance: 30,
  maxDistance: 900,
  minPolar: 0.5,
  /** Free orbiting stays above the bench top; only the bottom preset goes below. */
  maxPolar: 85,
  maxPan: 600,
};

const ORBIT_DEG_PER_PX = 0.3;
const WHEEL_FACTOR = 1.12;
const TRANSITION_MS = 450;
/** Keyboard speeds per second. */
export const KEY_SPEED = { panPerDistance: 0.8, rotateDeg: 90, zoomFactor: 2 };

export type CameraKey =
  | 'left'
  | 'right'
  | 'forward'
  | 'back'
  | 'rotateLeft'
  | 'rotateRight'
  | 'tiltUp'
  | 'tiltDown'
  | 'zoomIn'
  | 'zoomOut';

/**
 * One step of each camera gesture, for on-screen buttons (#107): every drag,
 * two-finger pan and pinch has a button that does the same thing.
 */
export const CAMERA_STEP = { orbitDeg: 15, tiltDeg: 10, panFraction: 0.15, zoomFactor: 1.25 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rad = (d: number) => (d * Math.PI) / 180;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class CameraRig {
  target: Vec3;
  azimuth: number;
  polar: number;
  distance: number;
  /** True only after the bottom preset, which may look up from below. */
  #below = false;
  #transition: { from: CameraState; to: CameraState; elapsed: number } | null = null;
  readonly #held = new Set<CameraKey>();
  #version = 0;

  constructor(initial: CameraState = PRESETS.threeQuarter) {
    this.target = { ...initial.target };
    this.azimuth = initial.azimuth;
    this.polar = initial.polar;
    this.distance = initial.distance;
  }

  /** Increments whenever the camera moves, so callers can skip redundant renders. */
  get version(): number {
    return this.#version;
  }

  get state(): CameraState {
    return {
      target: { ...this.target },
      azimuth: this.azimuth,
      polar: this.polar,
      distance: this.distance,
    };
  }

  get animating(): boolean {
    return this.#transition !== null;
  }

  /** Camera position in world space. */
  position(): Vec3 {
    const p = rad(this.polar);
    const a = rad(this.azimuth);
    return {
      x: this.target.x + this.distance * Math.sin(p) * Math.sin(a),
      y: this.target.y + this.distance * Math.cos(p),
      z: this.target.z + this.distance * Math.sin(p) * Math.cos(a),
    };
  }

  /** Unit vector pointing to screen-right, flat on the Bench. */
  right(): Vec3 {
    const a = rad(this.azimuth);
    return { x: Math.cos(a), y: 0, z: -Math.sin(a) };
  }

  /** Unit vector pointing away from the viewer, flat on the Bench. */
  forward(): Vec3 {
    const a = rad(this.azimuth);
    return { x: -Math.sin(a), y: 0, z: -Math.cos(a) };
  }

  setState(state: Partial<CameraState>): void {
    this.#transition = null;
    if (state.target) this.target = { ...state.target };
    if (state.azimuth !== undefined) this.azimuth = state.azimuth;
    if (state.polar !== undefined) this.polar = state.polar;
    if (state.distance !== undefined) this.distance = state.distance;
    this.#below = this.polar > LIMITS.maxPolar;
    this.#clamp();
    this.#version++;
  }

  /** Orbit by a pointer drag of (dx, dy) pixels. */
  orbit(dx: number, dy: number): void {
    this.#transition = null;
    this.#below = false;
    this.azimuth -= dx * ORBIT_DEG_PER_PX;
    this.polar -= dy * ORBIT_DEG_PER_PX;
    this.#clamp();
    this.#version++;
  }

  /** Pan by a pointer drag of (dx, dy) pixels in a viewport `height` pixels tall. */
  pan(dx: number, dy: number, height: number): void {
    this.#transition = null;
    const mmPerPx = (2 * this.distance * Math.tan(rad(22.5))) / Math.max(1, height);
    this.#move(-dx * mmPerPx, dy * mmPerPx);
  }

  /** Zoom by wheel ticks: positive zooms out. */
  zoom(ticks: number): void {
    this.dolly(WHEEL_FACTOR ** ticks);
  }

  /** Multiply the distance by `factor` (pinch zoom). */
  dolly(factor: number): void {
    this.#transition = null;
    this.distance *= factor;
    this.#clamp();
    this.#version++;
  }

  /** One button press of a camera gesture (#107), in a viewport `height` pixels tall. */
  nudge(key: CameraKey, height: number): void {
    const panPx = Math.max(1, height) * CAMERA_STEP.panFraction;
    switch (key) {
      case 'left':
        return this.pan(panPx, 0, height);
      case 'right':
        return this.pan(-panPx, 0, height);
      case 'forward':
        return this.pan(0, panPx, height);
      case 'back':
        return this.pan(0, -panPx, height);
      case 'rotateLeft':
        return this.orbit(-CAMERA_STEP.orbitDeg / ORBIT_DEG_PER_PX, 0);
      case 'rotateRight':
        return this.orbit(CAMERA_STEP.orbitDeg / ORBIT_DEG_PER_PX, 0);
      case 'tiltUp':
        return this.orbit(0, CAMERA_STEP.tiltDeg / ORBIT_DEG_PER_PX);
      case 'tiltDown':
        return this.orbit(0, -CAMERA_STEP.tiltDeg / ORBIT_DEG_PER_PX);
      case 'zoomIn':
        return this.dolly(1 / CAMERA_STEP.zoomFactor);
      case 'zoomOut':
        return this.dolly(CAMERA_STEP.zoomFactor);
    }
  }

  /**
   * Zoom by `factor` keeping a point on the Bench where it is on screen (#107's
   * zoom-to-Pin assist): the camera moves straight towards or away from it.
   */
  zoomAbout(point: Readonly<Vec3>, factor: number): void {
    this.#transition = null;
    const distance = clamp(this.distance * factor, LIMITS.minDistance, LIMITS.maxDistance);
    const k = distance / this.distance;
    this.target = {
      x: point.x + (this.target.x - point.x) * k,
      y: point.y + (this.target.y - point.y) * k,
      z: point.z + (this.target.z - point.z) * k,
    };
    this.distance = distance;
    this.#clamp();
    this.#version++;
  }

  goTo(preset: PresetName, { instant = false } = {}): void {
    const to = PRESETS[preset];
    if (instant) {
      this.setState(to);
      return;
    }
    // Take the short way round.
    let from = this.state;
    const delta = ((((to.azimuth - from.azimuth) % 360) + 540) % 360) - 180;
    from = { ...from, azimuth: to.azimuth - delta };
    this.#transition = { from, to, elapsed: 0 };
  }

  press(key: CameraKey): void {
    this.#held.add(key);
  }

  release(key: CameraKey): void {
    this.#held.delete(key);
  }

  releaseAll(): void {
    this.#held.clear();
  }

  get keysHeld(): boolean {
    return this.#held.size > 0;
  }

  /** Advance transitions and held keys by `dt` seconds. Movement scales with `dt`. */
  update(dt: number): void {
    if (this.#transition) {
      const t = this.#transition;
      t.elapsed += dt * 1000;
      const k = ease(Math.min(1, t.elapsed / TRANSITION_MS));
      const lerp = (a: number, b: number) => a + (b - a) * k;
      this.target = {
        x: lerp(t.from.target.x, t.to.target.x),
        y: lerp(t.from.target.y, t.to.target.y),
        z: lerp(t.from.target.z, t.to.target.z),
      };
      this.azimuth = lerp(t.from.azimuth, t.to.azimuth);
      this.polar = lerp(t.from.polar, t.to.polar);
      this.distance = lerp(t.from.distance, t.to.distance);
      if (t.elapsed >= TRANSITION_MS) {
        this.#transition = null;
        this.setState(t.to);
      }
      this.#version++;
    }
    if (this.#held.size === 0 || dt <= 0) return;
    const h = this.#held;
    const step = this.distance * KEY_SPEED.panPerDistance * dt;
    const sx = (h.has('right') ? 1 : 0) - (h.has('left') ? 1 : 0);
    const sf = (h.has('forward') ? 1 : 0) - (h.has('back') ? 1 : 0);
    if (sx || sf) this.#move(sx * step, sf * step);
    const rot = (h.has('rotateLeft') ? 1 : 0) - (h.has('rotateRight') ? 1 : 0);
    if (rot) {
      this.#transition = null;
      this.azimuth += rot * KEY_SPEED.rotateDeg * dt;
      this.#version++;
    }
    const tilt = (h.has('tiltDown') ? 1 : 0) - (h.has('tiltUp') ? 1 : 0);
    if (tilt) {
      this.#transition = null;
      this.#below = false;
      this.polar += tilt * KEY_SPEED.rotateDeg * dt;
      this.#clamp();
      this.#version++;
    }
    const z = (h.has('zoomOut') ? 1 : 0) - (h.has('zoomIn') ? 1 : 0);
    if (z) this.dolly(KEY_SPEED.zoomFactor ** (z * dt));
  }

  #move(alongRight: number, alongForward: number): void {
    const r = this.right();
    const f = this.forward();
    this.target = {
      x: clamp(
        this.target.x + r.x * alongRight + f.x * alongForward,
        -LIMITS.maxPan,
        LIMITS.maxPan,
      ),
      y: this.target.y,
      z: clamp(
        this.target.z + r.z * alongRight + f.z * alongForward,
        -LIMITS.maxPan,
        LIMITS.maxPan,
      ),
    };
    this.#version++;
  }

  #clamp(): void {
    this.distance = clamp(this.distance, LIMITS.minDistance, LIMITS.maxDistance);
    this.polar = clamp(this.polar, LIMITS.minPolar, this.#below ? 179.5 : LIMITS.maxPolar);
    this.azimuth = ((this.azimuth % 360) + 360) % 360;
  }
}

/** A Board on the Bench, as the Underside view needs it. */
export interface UndersideBoard {
  readonly position: Readonly<Vec3>;
  /** Degrees about the vertical axis. */
  readonly rotation: number;
  /** A stripboard, whose copper side (and Track cuts) the view is for. */
  readonly trackCuts: boolean;
}

/** How far below and how close the Underside view looks (#268). */
export const UNDERSIDE = { polar: 168, distance: 140 } as const;

/**
 * The Underside view (#268): looking up from below, square on to the first
 * stripboard (or, without one, the first Board) and close enough to see each
 * Track cut. Null with no Board on the Bench.
 */
export function undersideView(boards: readonly UndersideBoard[]): CameraState | null {
  const board = boards.find((b) => b.trackCuts) ?? boards[0];
  if (!board) return null;
  const { x, y, z } = board.position;
  return { target: { x, y, z }, azimuth: board.rotation, ...UNDERSIDE };
}

/** Maps a keyboard event key to a camera action (WASD, arrows, Q/E, Page Up/Down, +/-). */
export function cameraKeyFor(key: string): CameraKey | null {
  switch (key.toLowerCase()) {
    case 'w':
    case 'arrowup':
      return 'forward';
    case 's':
    case 'arrowdown':
      return 'back';
    case 'a':
    case 'arrowleft':
      return 'left';
    case 'd':
    case 'arrowright':
      return 'right';
    case 'q':
      return 'rotateLeft';
    case 'e':
      return 'rotateRight';
    case 'pageup':
      return 'tiltUp';
    case 'pagedown':
      return 'tiltDown';
    case '+':
    case '=':
      return 'zoomIn';
    case '-':
    case '_':
      return 'zoomOut';
    default:
      return null;
  }
}

/** True when keyboard input is going to a text field, so camera keys must be ignored. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== 'string') return false;
  const el = target as HTMLElement;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
}
