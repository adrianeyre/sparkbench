import type { Component } from '../../model/circuit';
import type { DefinitionRegistry } from '../../model/definitions/types';
import type { PlacedSymbol, SchematicLayout } from '../../model/schematic/layout';
import { formatSi } from '../simulation/format';
import { COLOURS, unitSymbol } from '../settings/setting-text';

/**
 * The Schematic as a standalone SVG document (#121), and the text shown under
 * each symbol. Black on white with fixed colours, so the file looks the same
 * in any viewer, in notes or on a worksheet. The PNG export draws this SVG at
 * `PNG_SCALE` pixels per Schematic unit.
 */

/** PNG export resolution: 2 pixels per Schematic unit (the SVG's viewBox). */
export const PNG_SCALE = 2;

/** The pixel size of the PNG export for a layout. */
export function pngSize(layout: Pick<SchematicLayout, 'width' | 'height'>): {
  width: number;
  height: number;
} {
  return {
    width: Math.ceil(layout.width * PNG_SCALE),
    height: Math.ceil(layout.height * PNG_SCALE),
  };
}

const VALUE_SETTINGS = ['resistance', 'capacitance', 'voltage', 'frequency'] as const;

/** The value printed under a symbol: its main Setting, e.g. "470 Ω", "100 µF", "red". */
export function valueText(component: Component, definitions: DefinitionRegistry): string {
  const definition = definitions.component(component.definitionId);
  if (!definition) return '';
  for (const id of VALUE_SETTINGS) {
    const schema = definition.settings[id];
    if (schema?.type !== 'number') continue;
    const value = component.settings[id];
    return formatSi(typeof value === 'number' ? value : schema.default, unitSymbol(schema.unit), 3);
  }
  const colour = component.settings['colour'];
  if (typeof colour === 'string') return COLOURS[colour]?.() ?? colour;
  return '';
}

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** One symbol's SVG, translated to its place. */
export function symbolSvg(symbol: PlacedSymbol, value: string, attributes = ''): string {
  const { shape } = symbol;
  const parts = [
    ...shape.paths.map((d) => `<path d="${d}" fill="none"/>`),
    ...(shape.filled ?? []).map((d) => `<path d="${d}" class="fill" stroke="none"/>`),
    ...(shape.texts ?? []).map(
      (t) => `<text x="${t.x}" y="${t.y}" class="mark">${escape(t.text)}</text>`,
    ),
  ];
  const labelX = shape.halfWidth + 2;
  return (
    `<g transform="translate(${symbol.x} ${symbol.y})" data-component-id="${escape(symbol.componentId)}"${attributes}>` +
    parts.join('') +
    `<text x="${-labelX}" y="${-shape.halfHeight + 8}" class="designator" text-anchor="end">${escape(symbol.designator)}</text>` +
    (value
      ? `<text x="${-labelX}" y="${-shape.halfHeight + 19}" class="value" text-anchor="end">${escape(value)}</text>`
      : '') +
    `</g>`
  );
}

/** The whole Schematic as an SVG document. */
export function schematicSvg(
  layout: SchematicLayout,
  components: readonly Component[],
  definitions: DefinitionRegistry,
  title: string,
): string {
  const byId = new Map(components.map((c) => [c.id, c]));
  const nets = layout.nets
    .map(
      (net) =>
        `<g data-net="${escape(net.id)}">` +
        net.segments
          .map((s) => `<line x1="${s.from.x}" y1="${s.from.y}" x2="${s.to.x}" y2="${s.to.y}"/>`)
          .join('') +
        net.junctions
          .map((j) => `<circle cx="${j.x}" cy="${j.y}" r="2.5" class="fill"/>`)
          .join('') +
        `</g>`,
    )
    .join('');
  const symbols = layout.symbols
    .map((s) => {
      const component = byId.get(s.componentId);
      return symbolSvg(s, component ? valueText(component, definitions) : '');
    })
    .join('');
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.width} ${layout.height}" width="${layout.width}" height="${layout.height}">` +
    `<title>${escape(title)}</title>` +
    `<style>` +
    `svg{background:#fff}` +
    `path,line{stroke:#111;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}` +
    `.fill{fill:#111}` +
    `text{font-family:Helvetica,Arial,sans-serif;fill:#111}` +
    `.mark{font-size:8px;text-anchor:middle}` +
    `.designator{font-size:9px;font-weight:bold}` +
    `.value{font-size:8px}` +
    `</style>` +
    `<rect width="100%" height="100%" fill="#fff"/>` +
    `<g class="nets">${nets}</g>` +
    `<g class="symbols">${symbols}</g>` +
    `</svg>\n`
  );
}

/** Saves a Blob as a file, as the browser's download. */
export function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Draws an SVG document into a PNG of the given size. */
export async function svgToPng(
  svg: string,
  size: { width: number; height: number },
): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image(size.width, size.height);
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('The Schematic image could not be drawn'));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No 2D canvas');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, size.width, size.height);
    context.drawImage(image, 0, 0, size.width, size.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG failed'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
