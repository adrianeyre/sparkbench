import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import type { Component } from '../../model/circuit';
import { IR_REMOTE_KEYS, irRemote, irRemoteKeyFor } from '../../model/definitions';
import StimulusControls from './StimulusControls.svelte';

/** The IR remote's keys in the Settings panel (#234, ADR-0028, ADR-0049). */

const component: Component = {
  id: 'remote',
  definitionId: 'ir-remote',
  placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
  rotation: 0,
  settings: {},
};

function keys(value?: number, running = true) {
  return render(StimulusControls, {
    props: {
      component,
      definition: irRemote,
      idPrefix: 'test',
      value: () => value,
      set: () => {},
      running,
    },
  }).body;
}

describe('IR remote keys (#234)', () => {
  it('has 21 keys, each a button named in words with its shortcut in the tooltip', () => {
    const body = keys();
    expect(body).toMatch(/<legend[^>]*>Remote keys<\/legend>/);
    const buttons = body.match(/<button[^>]*data-testid="ir-key-[^"]+"[^>]*>/g) ?? [];
    expect(buttons).toHaveLength(21);
    for (const b of buttons) {
      expect(b).toMatch(/aria-label="[^"]+"/);
      expect(b).toMatch(/data-tooltip="[^"]+ \(shortcut [^"]+\)"/);
      expect(b).toMatch(/aria-keyshortcuts="[^"]+"/);
    }
    expect(body).toMatch(/aria-label="Power"[^>]*data-tooltip="Power \(shortcut O\)"/);
    expect(body).toMatch(/aria-label="5"[^>]*data-tooltip="5 \(shortcut 5\)"/);
  });

  it('shows the held key pressed, and says a Run is needed when there is none', () => {
    const ok = IR_REMOTE_KEYS.findIndex((k) => k.id === 'ok');
    expect(keys(ok)).toMatch(/aria-pressed="true"[^>]*data-testid="ir-key-ok"/);
    expect(keys(undefined, false)).toContain('Start a Run to send IR messages.');
  });

  it('every shortcut is a different key the Bench does not use, and finds its key', () => {
    const shortcuts = IR_REMOTE_KEYS.map((k) => k.shortcut);
    expect(new Set(shortcuts).size).toBe(21);
    // The Bench's own letters (camera, focus, wiring, editing, drawer, Run).
    for (const used of ['W', 'A', 'S', 'D', 'Q', 'E', 'R', 'H', 'B', 'P', 'C', 'M', 'F', 'I', ' '])
      expect(shortcuts).not.toContain(used);
    IR_REMOTE_KEYS.forEach((k, i) => {
      expect(irRemoteKeyFor(k.shortcut)).toBe(i);
      expect(irRemoteKeyFor(k.shortcut.toLowerCase())).toBe(i);
    });
    expect(irRemoteKeyFor('Enter')).toBe(-1);
  });
});
