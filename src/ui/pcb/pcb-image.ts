import type { PcbLayout } from '../../model/pcb/layout';

/**
 * The PCB as a flat top-down picture (#116): the image export, and what the
 * PCB view shows when 3D isn't available. Top copper is drawn bright and
 * bottom copper dimmer underneath it, so both layers show.
 */

/** PNG export resolution: 10 pixels per millimetre of board. */
export const PCB_PNG_PX_PER_MM = 10;

export function pcbImageSize(layout: Pick<PcbLayout, 'width' | 'height'>): {
  width: number;
  height: number;
} {
  return {
    width: Math.ceil(layout.width * PCB_PNG_PX_PER_MM),
    height: Math.ceil(layout.height * PCB_PNG_PX_PER_MM),
  };
}

export function drawPcb(context: CanvasRenderingContext2D, layout: PcbLayout, scale: number): void {
  const s = (v: number) => v * scale;
  context.save();
  context.fillStyle = '#1f6b3a';
  context.fillRect(0, 0, s(layout.width), s(layout.height));
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const layer of ['bottom', 'top'] as const) {
    context.strokeStyle = layer === 'top' ? '#d08a43' : 'rgba(150, 95, 45, 0.75)';
    context.lineWidth = s(0.5);
    for (const trace of layout.traces) {
      if (trace.layer !== layer) continue;
      context.beginPath();
      trace.points.forEach((p, i) =>
        i === 0 ? context.moveTo(s(p.x), s(p.y)) : context.lineTo(s(p.x), s(p.y)),
      );
      context.stroke();
    }
  }
  const ring = (x: number, y: number, r: number) => {
    context.fillStyle = '#e0b84a';
    context.beginPath();
    context.arc(s(x), s(y), s(r), 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#111';
    context.beginPath();
    context.arc(s(x), s(y), s(r * 0.45), 0, Math.PI * 2);
    context.fill();
  };
  for (const f of layout.footprints) for (const p of f.pads) ring(p.x, p.y, 0.8);
  for (const v of layout.vias) ring(v.x, v.y, 0.45);
  context.strokeStyle = '#f4f4f0';
  context.fillStyle = '#f4f4f0';
  context.lineWidth = s(0.2);
  context.font = `bold ${s(1.6)}px sans-serif`;
  context.textBaseline = 'bottom';
  for (const f of layout.footprints) {
    const { x, y, width, height } = f.outline;
    context.strokeRect(s(x), s(y), s(width), s(height));
    context.fillText(f.designator, s(x), s(y - 0.3));
  }
  context.restore();
}

export async function pcbPng(layout: PcbLayout): Promise<Blob> {
  const size = pcbImageSize(layout);
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D canvas');
  drawPcb(context, layout, PCB_PNG_PX_PER_MM);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG failed'))), 'image/png'),
  );
}
