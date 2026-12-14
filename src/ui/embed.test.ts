import { describe, expect, it } from 'vitest';
import { EMBED_LAYOUT, embedCode, embedUrl, isEmbedPath, remixUrl } from './embed';

describe('Embed view (#119)', () => {
  it('recognises the embed path', () => {
    expect(isEmbedPath('/embed')).toBe(true);
    expect(isEmbedPath('/embed/')).toBe(true);
    expect(isEmbedPath('/embed.html')).toBe(true);
    expect(isEmbedPath('/')).toBe(false);
    expect(isEmbedPath('/lessons')).toBe(false);
  });

  it('hides navigation, drawer, panels, the Mission panel and the footer, keeping the toolbar and Bench', () => {
    expect(EMBED_LAYOUT).toEqual({
      nav: false,
      drawer: false,
      bench: true,
      panel: false,
      toolbar: true,
      statusbar: true,
      mission: false,
      footer: false,
    });
  });

  it('builds embed and remix addresses from a share link', () => {
    const share = 'https://sparkbench.adrianeyre.co.uk/#c=sbAbC-_';
    expect(embedUrl(share)).toBe('https://sparkbench.adrianeyre.co.uk/embed#c=sbAbC-_');
    expect(remixUrl('https://sparkbench.adrianeyre.co.uk', '#c=sbAbC-_')).toBe(
      'https://sparkbench.adrianeyre.co.uk/#c=sbAbC-_',
    );
  });

  it('makes iframe code with an escaped title', () => {
    const code = embedCode('https://sparkbench.adrianeyre.co.uk/#c=x', 'A "circuit" <b>');
    expect(code).toBe(
      '<iframe src="https://sparkbench.adrianeyre.co.uk/embed#c=x" title="A &quot;circuit&quot; &lt;b&gt;" width="800" height="500" style="border:0;max-width:100%" allow="fullscreen; clipboard-write" loading="lazy"></iframe>',
    );
  });
});
