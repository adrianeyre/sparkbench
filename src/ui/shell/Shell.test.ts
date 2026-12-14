import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Shell from './Shell.svelte';
import { layoutFlags, type LayoutFlags } from '../layout';

const snippet = (name: string) =>
  createRawSnippet(() => ({ render: () => `<p data-content="${name}">${name}</p>` }));

const allSnippets = {
  nav: snippet('nav'),
  drawer: snippet('drawer'),
  bench: snippet('bench'),
  panel: snippet('panel'),
  toolbar: snippet('toolbar'),
  statusbar: snippet('statusbar'),
  mission: snippet('mission'),
};

const renderShell = (flags: LayoutFlags) =>
  render(Shell, { props: { flags, ...allSnippets } }).body;
const regions = (html: string) => [...html.matchAll(/data-region="(\w+)"/g)].map((m) => m[1]);

describe('Shell layout flags (#13)', () => {
  it('renders every region with the full layout', () => {
    expect(regions(renderShell(layoutFlags())).sort()).toEqual([
      'bench',
      'drawer',
      'mission',
      'nav',
      'panel',
      'statusbar',
      'toolbar',
    ]);
  });

  it('with { nav: false, drawer: false, panel: false } renders only the bench region', () => {
    const html = renderShell(layoutFlags({ nav: false, drawer: false, panel: false }));
    // The toolbar and status bar sit inside the Bench region; nothing renders beside it.
    expect(
      regions(html).filter((r) => r !== 'toolbar' && r !== 'statusbar' && r !== 'mission'),
    ).toEqual(['bench']);
    expect(html).not.toMatch(/<(nav|aside|header)\b/);
    expect(html).toContain('data-content="bench"');
    expect(html).not.toContain('data-content="nav"');
    expect(html).not.toContain('data-content="drawer"');
    expect(html).not.toContain('data-content="panel"');
    // Nothing to open as a sheet, so no sheet toggles either.
    expect(html).not.toContain('sheet-bar');
  });

  it('switching every optional region off leaves just the bench', () => {
    const html = renderShell(
      layoutFlags({
        nav: false,
        drawer: false,
        panel: false,
        toolbar: false,
        statusbar: false,
        mission: false,
      }),
    );
    expect(regions(html)).toEqual(['bench']);
  });

  it('uses landmarks for nav, main and asides, with a skip link to the Bench', () => {
    const html = renderShell(layoutFlags());
    expect(html).toMatch(/<main id="bench"/);
    expect(html.match(/<aside\b/g)).toHaveLength(2);
    expect(html).toMatch(/<a class="skip-link[^"]*" href="#bench"/);
  });
});
