import { describe, expect, it } from 'vitest';
import {
  CameraRig,
  LIMITS,
  PRESETS,
  UNDERSIDE,
  cameraKeyFor,
  isTypingTarget,
  undersideView,
} from './camera';

describe('CameraRig', () => {
  it('pan distance for a held key over 1 s is the same (±5%) at 30 fps and 120 fps', () => {
    const run = (fps: number) => {
      const rig = new CameraRig();
      rig.press('right');
      for (let i = 0; i < fps; i++) rig.update(1 / fps);
      return Math.hypot(
        rig.target.x - PRESETS.threeQuarter.target.x,
        rig.target.z - PRESETS.threeQuarter.target.z,
      );
    };
    const slow = run(30);
    const fast = run(120);
    expect(slow).toBeGreaterThan(0);
    expect(Math.abs(slow - fast) / fast).toBeLessThan(0.05);
  });

  it('holding right moves the target to screen-right', () => {
    const rig = new CameraRig({ ...PRESETS.front });
    rig.press('right');
    rig.update(0.5);
    expect(rig.target.x).toBeGreaterThan(0);
  });

  it('Q and E rotate the azimuth in opposite directions', () => {
    const a = new CameraRig();
    a.press('rotateLeft');
    a.update(0.1);
    const b = new CameraRig();
    b.press('rotateRight');
    b.update(0.1);
    const start = PRESETS.threeQuarter.azimuth;
    expect(a.azimuth).toBeGreaterThan(start);
    expect(b.azimuth).toBeLessThan(start);
  });

  it('zoom stays within limits after 50 ticks either way', () => {
    const rig = new CameraRig();
    rig.zoom(50);
    expect(rig.distance).toBe(LIMITS.maxDistance);
    rig.zoom(-50);
    expect(rig.distance).toBe(LIMITS.minDistance);
  });

  it('free orbit cannot go below the bench top; the bottom preset can', () => {
    const rig = new CameraRig();
    rig.orbit(0, -10_000);
    expect(rig.polar).toBe(LIMITS.maxPolar);
    expect(rig.position().y).toBeGreaterThan(rig.target.y);
    rig.goTo('bottom', { instant: true });
    expect(rig.polar).toBe(PRESETS.bottom.polar);
    expect(rig.position().y).toBeLessThan(0);
    rig.orbit(1, 0);
    expect(rig.polar).toBe(LIMITS.maxPolar);
  });

  it('preset transitions ease to the exact preset', () => {
    const rig = new CameraRig();
    rig.goTo('top');
    rig.update(0.1);
    expect(rig.animating).toBe(true);
    for (let i = 0; i < 20; i++) rig.update(0.05);
    expect(rig.animating).toBe(false);
    expect(rig.state).toEqual(PRESETS.top);
  });

  it('maps keys and spots text fields', () => {
    expect(cameraKeyFor('D')).toBe('right');
    expect(cameraKeyFor('ArrowLeft')).toBe('left');
    expect(cameraKeyFor('x')).toBeNull();
    expect(isTypingTarget({ tagName: 'INPUT' } as unknown as EventTarget)).toBe(true);
    expect(isTypingTarget({ tagName: 'CANVAS' } as unknown as EventTarget)).toBe(false);
  });
});

describe('gesture buttons and the zoom-to-Pin assist (#107)', () => {
  const start = { target: { x: 0, y: 8, z: 0 }, azimuth: 0, polar: 45, distance: 300 };

  it('each button moves the camera the way its gesture does', () => {
    const moved = (key: Parameters<CameraRig['nudge']>[0]) => {
      const rig = new CameraRig(start);
      rig.nudge(key, 600);
      return rig.state;
    };
    expect(moved('rotateLeft').azimuth).not.toBe(start.azimuth);
    expect(moved('rotateRight').azimuth).not.toBe(moved('rotateLeft').azimuth);
    expect(moved('tiltUp').polar).toBeLessThan(start.polar);
    expect(moved('tiltDown').polar).toBeGreaterThan(start.polar);
    expect(moved('left').target.x).toBeLessThan(0);
    expect(moved('right').target.x).toBeGreaterThan(0);
    expect(moved('forward').target.z).toBeLessThan(0);
    expect(moved('back').target.z).toBeGreaterThan(0);
    expect(moved('zoomIn').distance).toBeLessThan(start.distance);
    expect(moved('zoomOut').distance).toBeGreaterThan(start.distance);
  });

  it('Page Up and Page Down tilt', () => {
    expect(cameraKeyFor('PageUp')).toBe('tiltUp');
    expect(cameraKeyFor('PageDown')).toBe('tiltDown');
    const rig = new CameraRig(start);
    rig.press('tiltUp');
    rig.update(0.1);
    expect(rig.polar).toBeLessThan(start.polar);
  });

  it('zooming about a point keeps that point on the line of sight it was on', () => {
    const rig = new CameraRig(start);
    const point = { x: 30, y: 8, z: -20 };
    const before = rig.position();
    const dir = (from: { x: number; y: number; z: number }) => {
      const d = Math.hypot(point.x - from.x, point.y - from.y, point.z - from.z);
      return [(point.x - from.x) / d, (point.y - from.y) / d, (point.z - from.z) / d];
    };
    const forward = (r: CameraRig) => {
      const p = r.position();
      const d = Math.hypot(r.target.x - p.x, r.target.y - p.y, r.target.z - p.z);
      return [(r.target.x - p.x) / d, (r.target.y - p.y) / d, (r.target.z - p.z) / d];
    };
    // The angle between "where the camera looks" and "where the point is" is unchanged.
    const angle = (r: CameraRig, from: { x: number; y: number; z: number }) => {
      const a = forward(r);
      const b = dir(from);
      return Math.acos(a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!);
    };
    const angleBefore = angle(rig, before);
    rig.zoomAbout(point, 0.25);
    expect(rig.distance).toBeCloseTo(75);
    expect(angle(rig, rig.position())).toBeCloseTo(angleBefore, 6);
  });

  it('never zooms past the closest distance', () => {
    const rig = new CameraRig(start);
    rig.zoomAbout({ x: 0, y: 8, z: 0 }, 0.001);
    expect(rig.distance).toBe(LIMITS.minDistance);
  });
});

describe('the Underside view of a stripboard (#268)', () => {
  const breadboard = { position: { x: 0, y: 0, z: 0 }, rotation: 0, trackCuts: false };
  const stripboard = { position: { x: 120, y: 0, z: -40 }, rotation: 90, trackCuts: true };

  it('looks at the stripboard, square on to it, even when another Board comes first', () => {
    expect(undersideView([breadboard, stripboard])).toEqual({
      target: { x: 120, y: 0, z: -40 },
      azimuth: 90,
      ...UNDERSIDE,
    });
  });

  it('looks under the first Board when there is no stripboard, and does nothing with none', () => {
    expect(undersideView([breadboard])?.target).toEqual(breadboard.position);
    expect(undersideView([])).toBeNull();
  });

  it('puts the camera below the board looking up, close enough to see a cut, and back above after', () => {
    const rig = new CameraRig();
    rig.setState(undersideView([breadboard, stripboard])!);
    expect(rig.state).toEqual(undersideView([breadboard, stripboard]));
    const eye = rig.position();
    expect(eye.y).toBeLessThan(stripboard.position.y);
    // Nearly straight up: within the board's 64 mm half-width of its centre.
    expect(Math.hypot(eye.x - 120, eye.z + 40)).toBeLessThan(32);
    expect(rig.distance).toBeLessThan(PRESETS.bottom.distance);

    // A held key moves it without letting it be clamped back above the Bench.
    rig.press('right');
    rig.update(0.1);
    expect(rig.polar).toBe(UNDERSIDE.polar);

    rig.goTo('threeQuarter', { instant: true });
    expect(rig.position().y).toBeGreaterThan(0);
    rig.orbit(0, -10_000);
    expect(rig.polar).toBe(LIMITS.maxPolar);
  });
});
