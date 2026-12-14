/**
 * The Embed view (#119, ADR-0021): `/embed#c=…` shows a shared Circuit in a
 * cut-down, read-only Bench for other websites to put in an iframe. It is the
 * same app with layout flags switched off, plus Run/Reset and "Remix in
 * Sparkbench", which opens the full app in a new tab with the same Circuit.
 * Framework-free so it can be unit-tested.
 */
import { layoutFlags, type LayoutFlags } from './layout';

/** Navigation, parts drawer, side panel and Mission panel hidden; toolbar (Run controls) and Bench kept. */
export const EMBED_LAYOUT: LayoutFlags = layoutFlags({
  nav: false,
  drawer: false,
  panel: false,
  mission: false,
  // Embedded in someone else's page, which has its own footer.
  footer: false,
});

/** True for the Embed view's path, `/embed` (or `/embed.html`, the file that serves it). */
export function isEmbedPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '');
  return clean === '/embed' || clean === '/embed.html';
}

/** The full app's address for the same share fragment: what "Remix in Sparkbench" opens. */
export function remixUrl(origin: string, hash: string): string {
  return `${origin.replace(/\/+$/, '')}/${hash}`;
}

/**
 * The Embed view's address for a share link, e.g.
 * https://sparkbench.adrianeyre.co.uk/#c=… → https://sparkbench.adrianeyre.co.uk/embed#c=…
 */
export function embedUrl(shareUrl: string): string {
  const url = new URL(shareUrl);
  url.pathname = '/embed';
  url.search = '';
  return url.toString();
}

export const EMBED_SIZE = { width: 800, height: 500 } as const;

/** Escapes text for an HTML attribute value in double quotes. */
const attribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The HTML a teacher pastes into their page. `title` names the frame for
 * screen readers (translated by the caller).
 */
export function embedCode(shareUrl: string, title: string): string {
  return (
    `<iframe src="${attribute(embedUrl(shareUrl))}" title="${attribute(title)}" ` +
    `width="${EMBED_SIZE.width}" height="${EMBED_SIZE.height}" style="border:0;max-width:100%" ` +
    `allow="fullscreen; clipboard-write" loading="lazy"></iframe>`
  );
}
