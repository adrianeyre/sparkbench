import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three/webgpu';
import { microsdModule } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';

/** The microSD card module's model (#248, ADR-0080). */
describe('microSD card module model', () => {
  it('builds with a leg for each of its six Pins', () => {
    const object = componentTemplate(new GeometryCache(), microsdModule, {});
    const legs: unknown[] = [];
    object.traverse((o) => {
      if (o.name === 'leg') legs.push(o);
    });
    expect(legs).toHaveLength(6);
  });

  it('is the size of the real board: about 24 mm along the header and 42 mm deep', () => {
    const object = componentTemplate(new GeometryCache(), microsdModule, {});
    const size = new Box3().setFromObject(object).getSize(new Vector3());
    expect(size.x).toBeGreaterThan(23);
    expect(size.x).toBeLessThan(26);
    expect(size.z).toBeGreaterThan(42);
    expect(size.z).toBeLessThan(48);
  });
});
