import { describe, expect, it } from 'vitest';

import { LOGIC_CHANNELS, PROBE_CHANNELS, isLogicChannel, type Circuit } from '../circuit';
import { createHistory } from '../commands/history';
import { createCircuitStore } from '../store';
import { breadboardAt, circuit, hole, onBoard, pin } from '../testing/builders';
import { fixturesForVersion } from './fixtures/fixtures';
import { CURRENT_VERSION, migrateV10ToV11 } from './migrations';
import { pack, unpack } from './pack';
import { deserialise, serialise } from './serialise';

/**
 * The logic analyser's probes (#249, save format version 11, ADR-0102):
 * clipped to connection points like the oscilloscope's, saved with the
 * Circuit, through a save, a Share link and the v10 → v11 step unchanged.
 */
const withLogic = fixturesForVersion(11).find((f) => f.name === 'logic-analyser-probes')!.data as {
  circuit: Circuit;
};

describe('logic analyser probes in the Circuit (#249)', () => {
  it('has eight channels, D0–D7, beside the scope’s two', () => {
    expect(LOGIC_CHANNELS).toEqual(['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7']);
    expect(PROBE_CHANNELS).toHaveLength(10);
    expect(isLogicChannel('d4')).toBe(true);
    expect(isLogicChannel('ch1')).toBe(false);
  });

  it('[unit] setProbe clips, moves and removes a logic probe, each undoable', () => {
    const store = createCircuitStore(
      circuit({
        boards: [breadboardAt()],
        components: [onBoard('r1', 'resistor', { '1': 'a1', '2': 'a5' })],
      }),
    );
    const history = createHistory(store);
    history.apply({ type: 'setProbe', channel: 'd7', at: pin('r1', '2') });
    history.apply({ type: 'setProbe', channel: 'd0', at: hole('b1') });
    history.apply({ type: 'setProbe', channel: 'ch1', at: hole('c1') });
    expect(store.get().probes?.map((p) => p.channel)).toEqual(['ch1', 'd0', 'd7']);
    history.apply({ type: 'setProbe', channel: 'd0', at: null });
    expect(store.get().probes?.map((p) => p.channel)).toEqual(['ch1', 'd7']);
    history.undo();
    expect(store.get().probes?.find((p) => p.channel === 'd0')?.at).toEqual(hole('b1'));
  });

  it('[unit] is saved in format 11 and round-trips through a save and a Share link', () => {
    expect(CURRENT_VERSION).toBe(13);
    const c = withLogic.circuit;
    expect(c.probes?.map((p) => p.channel)).toEqual(['ch1', 'ch2', 'd0', 'd3', 'd7']);
    expect(deserialise(JSON.parse(JSON.stringify(serialise(c))))).toEqual({ ok: true, value: c });
    expect(unpack(JSON.parse(JSON.stringify(pack(c, CURRENT_VERSION))))).toEqual({
      format: 'sparkbench-circuit',
      version: CURRENT_VERSION,
      circuit: c,
    });
  });

  it('[unit] the v10 → v11 step changes nothing, and every v10 save opens as its v11 counterpart', () => {
    for (const { name, data } of fixturesForVersion(10)) {
      const { circuit: old } = data as { circuit: unknown };
      expect(migrateV10ToV11(old)).toEqual(old);
      const loaded = deserialise(data);
      expect(loaded.ok, name).toBe(true);
      const v11 = fixturesForVersion(11).find((f) => f.name === name)!.data as {
        circuit: Circuit;
      };
      if (loaded.ok) expect(loaded.value).toEqual(v11.circuit);
    }
  });

  it('rejects a channel the analyser doesn’t have, and two probes on one channel', () => {
    const saved = JSON.parse(JSON.stringify(serialise(withLogic.circuit))) as {
      circuit: { probes: { channel: string }[] };
    };
    saved.circuit.probes[2]!.channel = 'd8';
    expect(deserialise(saved).ok).toBe(false);
    saved.circuit.probes[2]!.channel = 'd7';
    expect(deserialise(saved).ok).toBe(false);
  });
});
