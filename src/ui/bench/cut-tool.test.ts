import { render } from 'svelte/server';
import { afterEach, describe, expect, it } from 'vitest';

import type { SceneStatus } from '../../scene/controller';
import { bench } from './benchState.svelte';
import { cutAnnouncement } from './cut-tool';
import EditToolbar from './EditToolbar.svelte';

/** The Cut track tool and the Underside view in the edit toolbar (#268, ADR-0097). */

const solder = (cuttable: boolean) => ({
  available: cuttable,
  canSolder: false,
  canDesolder: false,
  cuttable,
});

function toolbar(status: Partial<SceneStatus>): string {
  bench.status = { tool: 'select', underside: false, ...status } as SceneStatus;
  return render(EditToolbar).body;
}

afterEach(() => {
  bench.status = null;
});

describe('Cut track tool (#268)', () => {
  it('shows Cut track and Underside only when a stripboard is on the Bench', () => {
    expect(toolbar({ solder: solder(false) })).not.toContain('data-testid="cut-tool"');
    const body = toolbar({ solder: solder(true) });
    expect(body).toMatch(/<button[^>]*aria-pressed="false"[^>]*data-testid="cut-tool"/);
    expect(body).toMatch(/<button[^>]*aria-pressed="false"[^>]*data-testid="underside"/);
  });

  it('are real toggle buttons with words and a hint, pressed while in use', () => {
    const body = toolbar({ solder: solder(true), tool: 'cut', underside: true });
    const cut = /<button[^>]*data-testid="cut-tool"[^>]*>([^<]*)</.exec(body)!;
    expect(cut[0]).toContain('aria-pressed="true"');
    expect(cut[0]).toMatch(/title="[^"]+"/);
    expect(cut[1]!.trim().length).toBeGreaterThan(0);
    expect(body).toMatch(/<button[^>]*aria-pressed="true"[^>]*data-testid="underside"/);
  });

  it('stays shown while cutting, so the tool can be put down', () => {
    expect(toolbar({ solder: solder(false), tool: 'cut' })).toContain('data-testid="cut-tool"');
  });

  it('announces each cut made or mended, naming its Hole', () => {
    expect(cutAnnouncement({ hole: 'd8', made: true })).toBe('Track cut at hole d8');
    expect(cutAnnouncement({ hole: 'd8', made: false })).toBe('Track mended at hole d8');
  });
});
