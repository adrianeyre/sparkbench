import { PlaneGeometry, type Object3D } from 'three/webgpu';
import { printed } from '../materials';
import { canvasTexture, mesh } from './helpers';

/**
 * Printed text on a horizontal (or, with `vertical`, an x–y facing +z) plane.
 * Returns null without a DOM (unit tests), so the model simply has no marking.
 */
export function marking(
  key: string,
  lines: readonly string[],
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  options: { readonly vertical?: boolean; readonly colour?: string } = {},
): Object3D | null {
  const scale = 24;
  const tex = canvasTexture(Math.round(size.w * scale), Math.round(size.h * scale), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = options.colour ?? '#d8d8d8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontPx = Math.min((size.h * scale) / (lines.length + 0.4), size.w * scale * 0.3);
    ctx.font = `600 ${Math.round(fontPx)}px system-ui, sans-serif`;
    lines.forEach((line, i) =>
      ctx.fillText(line, (size.w * scale) / 2, ((i + 0.5) * size.h * scale) / lines.length),
    );
  });
  if (!tex) return null;
  const geo = markingPlane(size.w, size.h, options.vertical ?? false);
  geo.translate(at.x, at.y, at.z);
  const label = mesh(geo, printed(tex, `marking:${key}`), 'marking');
  label.castShadow = false;
  label.renderOrder = 1;
  return label;
}

function markingPlane(w: number, h: number, vertical: boolean) {
  const geo = new PlaneGeometry(w, h);
  if (!vertical) geo.rotateX(-Math.PI / 2);
  return geo;
}
