import { describe, expect, it } from 'vitest';
import { Box3, BoxGeometry, Mesh, Vector3, type Object3D } from 'three/webgpu';
import { bodyBoundsOf, boundsOf, focusBrackets, frame } from './overlays';
import { GeometryCache } from './geometry/cache';
import { componentTemplate } from './geometry/components';
import { builtInComponents, definitions } from '../model';

/** Longest edge of each bar mesh's geometry. */
const barLengths = (root: Object3D): number[] => {
  const lengths: number[] = [];
  root.traverse((o) => {
    if (o instanceof Mesh && o.geometry instanceof BoxGeometry) {
      const { width, height, depth } = o.geometry.parameters;
      lengths.push(Math.max(width, height, depth));
    }
  });
  return lengths;
};

describe('Board focus overlay (#146)', () => {
  // A Board-sized box: 60 wide, 2 tall, 20 deep.
  const board = new Box3(new Vector3(0, 0, 0), new Vector3(60, 2, 20));

  it('draws corner brackets and a pointer, not a whole box frame like the selection', () => {
    const focus = focusBrackets(board);
    const names: string[] = [];
    focus.traverse((o) => names.push(o.name));
    expect(names).toContain('focus-brackets');
    expect(names).toContain('focus-pointer');
    expect(names).not.toContain('outline:focus');

    const selection = frame(board, 'selected');
    const longestSelectionBar = Math.max(...barLengths(selection));
    const bracketBars = barLengths(focus.getObjectByName('focus-brackets')!);
    // Three arms at each of the 8 corners.
    expect(bracketBars).toHaveLength(24);
    // Every arm is a short stub: none runs the length of a side as the selection's bars do.
    for (const len of bracketBars) expect(len).toBeLessThanOrEqual(6);
    expect(longestSelectionBar).toBeGreaterThan(60);
  });

  it('leaves gaps along every side, so its outline differs in shape from the selection frame', () => {
    const brackets = focusBrackets(board).getObjectByName('focus-brackets')!;
    brackets.updateMatrixWorld(true);
    // The middle of the Board's long front-top edge is empty in the focus overlay...
    const midEdge = new Vector3(30, 2.8, 20.8);
    let covered = false;
    brackets.traverse((o) => {
      if (o instanceof Mesh && new Box3().setFromObject(o).containsPoint(midEdge)) covered = true;
    });
    expect(covered).toBe(false);
    // ...but drawn in the selection frame.
    const selection = frame(board, 'selected');
    selection.updateMatrixWorld(true);
    let selected = false;
    selection.traverse((o) => {
      if (o instanceof Mesh && new Box3().setFromObject(o).containsPoint(midEdge)) selected = true;
    });
    expect(selected).toBe(true);
  });

  it('puts the pointer above the middle of the Board', () => {
    const pointer = focusBrackets(board).getObjectByName('focus-pointer')!;
    pointer.updateMatrixWorld(true);
    const box = new Box3().setFromObject(pointer);
    expect(box.min.y).toBeGreaterThan(board.max.y);
    const centre = box.getCenter(new Vector3());
    expect(centre.x).toBeCloseTo(30);
    expect(centre.z).toBeCloseTo(10);
  });
});

describe('selection frame fits the Component', () => {
  it("leaves a resistor's legs out, so the frame stays above the Board", () => {
    const resistor = componentTemplate(
      new GeometryCache(),
      definitions.requireComponent('resistor'),
    );
    const whole = boundsOf(resistor);
    const body = bodyBoundsOf(resistor);
    // The legs go down into the Holes (below y = 0); the body sits on top.
    expect(whole.min.y).toBeLessThan(0);
    expect(body.min.y).toBeGreaterThan(0);
    expect(body.max.x - body.min.x).toBeLessThan(whole.max.x - whole.min.x);
  });

  it("leaves a battery's flying leads out", () => {
    const battery = componentTemplate(new GeometryCache(), definitions.requireComponent('battery'));
    const whole = boundsOf(battery);
    const body = bodyBoundsOf(battery);
    // The leads run from the snap to the Board; the body box starts at the snap.
    expect(body.min.z).toBeGreaterThan(whole.min.z + 5);
  });

  it.each(builtInComponents.map((d) => [d.id, d] as const))(
    '%s has a body to frame, inside its whole bounds',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const body = bodyBoundsOf(object);
      expect(body.isEmpty()).toBe(false);
      expect(boundsOf(object).containsBox(body)).toBe(true);
    },
  );

  it('draws the frame the given gap clear of the box', () => {
    const box = new Box3(new Vector3(0, 0, 0), new Vector3(10, 4, 2));
    const close = new Box3().setFromObject(frame(box, 'selected', 0.5));
    const loose = new Box3().setFromObject(frame(box, 'selected'));
    expect(close.max.x - close.min.x).toBeLessThan(loose.max.x - loose.min.x);
  });
});
