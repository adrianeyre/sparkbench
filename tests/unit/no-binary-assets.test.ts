import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('no model or image files (#21, #22, #23)', () => {
  const root = resolve(import.meta.dirname, '../..');
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name: string) => {
      const path = join(dir, name);
      if (
        ['node_modules', '.git', 'dist', 'test-results', 'playwright-report', 'e2e'].includes(name)
      )
        return [];
      return statSync(path).isDirectory() ? walk(path) : [path];
    });
  const files = walk(root);

  it('the repository contains no model files and src contains no image files', () => {
    expect(files.filter((f) => /\.(glb|gltf|obj|fbx|stl|3ds|dae)$/i.test(f))).toEqual([]);
    expect(
      files.filter(
        (f) => f.includes('/src/') && /\.(png|jpe?g|gif|webp|avif|ktx2|hdr|exr)$/i.test(f),
      ),
    ).toEqual([]);
  });

  it('scene code uses no model or texture loaders', () => {
    const scene = files.filter(
      (f) => f.includes('/src/scene/') && f.endsWith('.ts') && !f.endsWith('.test.ts'),
    );
    for (const file of scene) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(
        /GLTFLoader|OBJLoader|FBXLoader|TextureLoader|ImageLoader|\.glb|\.gltf|\.png|\.jpg/,
      );
    }
  });
});
