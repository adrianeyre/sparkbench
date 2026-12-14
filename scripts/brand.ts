/**
 * Sparkbench's brand mark and social card, drawn in code (ADR-0039) so the
 * repository holds no image files (#21): every icon and the Open Graph image
 * are SVG written here and rasterised at build time with resvg (a dev-only
 * tool, never shipped).
 *
 * The mark is a spark jumping across a circuit trace on a deep-blue tile. It
 * comes in four drawings, each tuned to where it is shown:
 * - `full`: the detailed tile (trace, pads, glow), for 64 px and up;
 * - `small`: the bolt alone, bigger and bolder, for favicons (16–48 px);
 * - `maskable`: full-bleed, the artwork inside the 80 % safe zone, for
 *   Android's adaptive icons and iOS's home screen (which round the corners);
 * - `monochrome`: one flat colour, for Android's themed icons and Safari's
 *   pinned tabs.
 */
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { SITE } from '../src/site.ts';

/** Brand colours. The UI's own colours live in src/ui/theme/tokens.css. */
export const BRAND = {
  navy: '#0b1b33',
  ink: '#0f2747',
  blue: '#1d4ed8',
  sky: '#60a5fa',
  sparkLight: '#fff4c2',
  spark: '#fbbf24',
  sparkDeep: '#f59e0b',
  white: '#ffffff',
} as const;

/** The manifest's and browser chrome's theme colour. */
export const THEME_COLOUR = BRAND.ink;
/** The splash screen behind the icon while an installed app starts. */
export const BACKGROUND_COLOUR = BRAND.navy;

export type IconVariant = 'full' | 'small' | 'maskable' | 'monochrome';

/** The bolt on a 512 × 512 grid. Lean, with a flat cap and a sharp tail. */
const BOLT = 'M292 52 L136 286 L238 286 L208 460 L380 218 L276 218 L334 52 Z';

function defs(id: string): string {
  return `<defs>
<linearGradient id="${id}-tile" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${BRAND.blue}"/>
<stop offset="0.55" stop-color="${BRAND.ink}"/>
<stop offset="1" stop-color="${BRAND.navy}"/>
</linearGradient>
<radialGradient id="${id}-sheen" cx="0.3" cy="0.12" r="0.75">
<stop offset="0" stop-color="${BRAND.white}" stop-opacity="0.22"/>
<stop offset="1" stop-color="${BRAND.white}" stop-opacity="0"/>
</radialGradient>
<linearGradient id="${id}-bolt" x1="0.2" y1="0" x2="0.8" y2="1">
<stop offset="0" stop-color="${BRAND.sparkLight}"/>
<stop offset="0.45" stop-color="${BRAND.spark}"/>
<stop offset="1" stop-color="${BRAND.sparkDeep}"/>
</linearGradient>
<filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%">
<feGaussianBlur stdDeviation="18"/>
</filter>
</defs>`;
}

/** The trace the spark jumps: a line with a pad at each end. */
function trace(): string {
  const stroke = `stroke="${BRAND.sky}" stroke-opacity="0.75"`;
  return `<g fill="none" ${stroke} stroke-width="16" stroke-linecap="round">
<path d="M60 372 H150 M362 372 H452"/>
<circle cx="150" cy="372" r="22" fill="${BRAND.ink}"/>
<circle cx="362" cy="372" r="22" fill="${BRAND.ink}"/>
</g>`;
}

function bolt(id: string, { glow }: { glow: boolean }): string {
  const halo = glow
    ? `<path d="${BOLT}" fill="${BRAND.spark}" opacity="0.55" filter="url(#${id}-glow)"/>`
    : '';
  return `${halo}<path d="${BOLT}" fill="url(#${id}-bolt)" stroke="${BRAND.navy}" stroke-opacity="0.35" stroke-width="6" stroke-linejoin="round"/>`;
}

/**
 * The mark as an SVG document, `size` CSS px square (the drawing is always
 * on a 512 grid).
 */
export function iconSvg(variant: IconVariant = 'full', size = 512): string {
  const id = `sb-${variant}`;
  const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">`;
  if (variant === 'monochrome') {
    // Android tints this one colour; Safari uses its alpha as a mask.
    return `${open}<path d="${BOLT}" transform="translate(51.2 51.2) scale(0.8)" fill="#000000"/></svg>\n`;
  }
  if (variant === 'small') {
    // At 16 px every pixel counts: the tile fills the square and the bolt is scaled up.
    return `${open}${defs(id)}<rect width="512" height="512" rx="112" fill="url(#${id}-tile)"/><g transform="translate(256 256) scale(1.12) translate(-256 -256)">${bolt(id, { glow: false })}</g></svg>\n`;
  }
  if (variant === 'maskable') {
    // Square and full-bleed; the platform crops it. Artwork within the central 80 %.
    return `${open}${defs(id)}<rect width="512" height="512" fill="url(#${id}-tile)"/><rect width="512" height="512" fill="url(#${id}-sheen)"/><g transform="translate(256 256) scale(0.74) translate(-256 -256)">${trace()}${bolt(id, { glow: true })}</g></svg>\n`;
  }
  return `${open}${defs(id)}<rect width="512" height="512" rx="112" fill="url(#${id}-tile)"/><rect width="512" height="512" rx="112" fill="url(#${id}-sheen)"/><rect x="3" y="3" width="506" height="506" rx="109" fill="none" stroke="${BRAND.white}" stroke-opacity="0.12" stroke-width="6"/>${trace()}${bolt(id, { glow: true })}</svg>\n`;
}

const require = createRequire(import.meta.url);
/** Inter (SIL OFL), only to draw text into the social card at build time. */
function interFont(weight: 'Regular' | 'SemiBold' | 'ExtraBold'): string {
  return join(dirname(require.resolve('inter-font/package.json')), 'ttf', `Inter-${weight}.ttf`);
}

function escapeXml(text: string): string {
  return text.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * The social card (Open Graph and X/Twitter), 1200 × 630: the mark, the
 * name and the strapline on a breadboard grid, with a lit circuit on the
 * right.
 */
export function ogImageSvg(): string {
  const id = 'sb-og';
  const holes: string[] = [];
  for (let y = 45; y < 630; y += 30) {
    for (let x = 45; x < 1200; x += 30) {
      holes.push(`<rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="2"/>`);
    }
  }
  const mark = iconSvg('full')
    .replace(/<svg[^>]*>/, '')
    .replace('</svg>\n', '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<defs>
<linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${BRAND.ink}"/>
<stop offset="1" stop-color="${BRAND.navy}"/>
</linearGradient>
<radialGradient id="${id}-light" cx="0.82" cy="0.42" r="0.45">
<stop offset="0" stop-color="${BRAND.blue}" stop-opacity="0.55"/>
<stop offset="1" stop-color="${BRAND.blue}" stop-opacity="0"/>
</radialGradient>
<radialGradient id="${id}-led" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="${BRAND.sparkLight}"/>
<stop offset="0.4" stop-color="${BRAND.spark}" stop-opacity="0.8"/>
<stop offset="1" stop-color="${BRAND.spark}" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="1200" height="630" fill="url(#${id}-bg)"/>
<rect width="1200" height="630" fill="url(#${id}-light)"/>
<g fill="${BRAND.white}" fill-opacity="0.06">${holes.join('')}</g>
<g fill="none" stroke="${BRAND.sky}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.85">
<path d="M840 170 H1080 V460 H840 Z"/>
</g>
<g stroke="${BRAND.navy}" stroke-width="0">
<rect x="900" y="152" width="120" height="36" rx="10" fill="#d6b48a"/>
<rect x="926" y="152" width="10" height="36" fill="#8b4513"/>
<rect x="946" y="152" width="10" height="36" fill="#111111"/>
<rect x="966" y="152" width="10" height="36" fill="#d4380d"/>
<rect x="996" y="152" width="8" height="36" fill="#c9a227"/>
<rect x="822" y="282" width="36" height="76" rx="6" fill="${BRAND.navy}" stroke="${BRAND.sky}" stroke-width="5"/>
<rect x="830" y="292" width="20" height="10" fill="${BRAND.sky}"/>
</g>
<circle cx="1080" cy="315" r="110" fill="url(#${id}-led)"/>
<circle cx="1080" cy="315" r="34" fill="${BRAND.spark}" stroke="${BRAND.sparkLight}" stroke-width="6"/>
<g transform="translate(96 72) scale(0.25)">${mark}</g>
<text x="96" y="318" font-family="Inter" font-weight="800" font-size="104" letter-spacing="-3" fill="${BRAND.white}">${escapeXml(SITE.name)}</text>
<text font-family="Inter" font-weight="400" font-size="38" fill="#cbd5e1">
<tspan x="96" y="396">${escapeXml('Build, simulate and learn electronics')}</tspan>
<tspan x="96" y="446">${escapeXml('in 3D — free, in your browser.')}</tspan>
</text>
<text x="96" y="548" font-family="Inter" font-weight="600" font-size="28" fill="${BRAND.spark}">${escapeXml(SITE.host)}</text>
</svg>
`;
}

/** `svg` as a PNG `width` px wide. */
export function rasterise(svg: string, width: number): Uint8Array {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: {
      fontFiles: [interFont('Regular'), interFont('SemiBold'), interFont('ExtraBold')],
      loadSystemFonts: false,
      defaultFontFamily: 'Inter',
    },
    shapeRendering: 2,
    textRendering: 2,
  });
  return new Uint8Array(resvg.render().asPng());
}

/** A Windows/legacy `.ico` holding the given PNGs (each stored as PNG, which every current browser reads). */
export function ico(images: readonly { size: number; png: Uint8Array }[]): Uint8Array {
  const header = 6 + 16 * images.length;
  const total = header + images.reduce((n, i) => n + i.png.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true); // icon
  view.setUint16(4, images.length, true);
  let offset = header;
  images.forEach(({ size, png }, index) => {
    const entry = 6 + index * 16;
    view.setUint8(entry, size >= 256 ? 0 : size);
    view.setUint8(entry + 1, size >= 256 ? 0 : size);
    view.setUint16(entry + 4, 1, true); // colour planes
    view.setUint16(entry + 6, 32, true); // bits per pixel
    view.setUint32(entry + 8, png.length, true);
    view.setUint32(entry + 12, offset, true);
    out.set(png, offset);
    offset += png.length;
  });
  return out;
}

/** Windows tiles (pinned sites on Windows and older Edge). */
function browserconfig(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<browserconfig>
  <msapplication>
    <tile>
      <square150x150logo src="/icons/mstile-150x150.png"/>
      <TileColor>${THEME_COLOUR}</TileColor>
    </tile>
  </msapplication>
</browserconfig>
`;
}

/** Every brand file the build writes, by path under the site root. */
export function brandFiles(): Record<string, string | Uint8Array> {
  const full = iconSvg('full');
  const small = iconSvg('small');
  const maskable = iconSvg('maskable');
  const png = (svg: string, size: number) => rasterise(svg, size);
  return {
    'favicon.ico': ico([16, 32, 48].map((size) => ({ size, png: png(small, size) }))),
    'favicon.svg': small,
    'icons/favicon-16x16.png': png(small, 16),
    'icons/favicon-32x32.png': png(small, 32),
    'icons/favicon-48x48.png': png(small, 48),
    'icons/icon.svg': full,
    'icons/icon-maskable.svg': maskable,
    'icons/icon-monochrome.svg': iconSvg('monochrome'),
    'icons/safari-pinned-tab.svg': iconSvg('monochrome'),
    'icons/icon-96.png': png(full, 96),
    'icons/icon-192.png': png(full, 192),
    'icons/icon-512.png': png(full, 512),
    'icons/icon-1024.png': png(full, 1024),
    'icons/icon-maskable-192.png': png(maskable, 192),
    'icons/icon-maskable-512.png': png(maskable, 512),
    'icons/icon-monochrome-512.png': png(iconSvg('monochrome'), 512),
    // iOS rounds the corners itself and shows transparency as black: full-bleed.
    'apple-touch-icon.png': png(maskable, 180),
    'icons/apple-touch-icon.png': png(maskable, 180),
    'icons/mstile-150x150.png': png(full, 150),
    'browserconfig.xml': browserconfig(),
    [SITE.ogImage.path.replace(/^\//, '')]: png(ogImageSvg(), SITE.ogImage.width),
  };
}

/** The content type for a brand file, by extension. */
export function contentType(path: string): string {
  if (path.endsWith('.svg')) return 'image/svg+xml';
  if (path.endsWith('.ico')) return 'image/x-icon';
  if (path.endsWith('.xml')) return 'application/xml';
  return 'image/png';
}

// `node scripts/brand.ts <dir>` writes every file into <dir>, to look at them.
if (import.meta.main) {
  const { mkdirSync, writeFileSync } = await import('node:fs');
  const out = process.argv[2] ?? 'brand-preview';
  for (const [path, data] of Object.entries(brandFiles())) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), data);
  }
  console.log(`Wrote the brand files to ${out}/`);
}
