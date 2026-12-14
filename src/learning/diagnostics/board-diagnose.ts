import type { BoardProfile, Component, ComponentDefinition, PinRef } from '../../model';
import { filesOf } from '../../model/definitions/program-files';

/**
 * Board Diagnoses (#279, ADR-0063): wiring mistakes that stop a bare board
 * from running at all, found from the Circuit alone.
 */
export type BoardDiagnosisRule =
  /**
   * A module's chip-enable Pin (the ESP-01's CH_PD) is joined to nothing. It
   * has no pull-up of its own, so the chip stays switched off.
   */
  | 'chipEnableFloating'
  /**
   * A Program on a board that wakes from deep sleep by a pulse on one GPIO
   * (the ESP8266's GPIO 16, D0) calls deep sleep, but that Pin isn't wired to
   * the board's RST: it sleeps and never wakes.
   */
  | 'deepSleepNoWake';

export interface BoardDiagnosis {
  readonly id: string;
  readonly rule: BoardDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

/** Boards whose chip runs only with this Pin pulled HIGH, and which don't pull it up themselves. */
const CHIP_ENABLE: Readonly<Record<string, string>> = { 'esp01-board': 'CH_PD' };

/** A Program that calls deep sleep, in C or MicroPython. */
const DEEP_SLEEP = /\b(?:ESP\.deepSleep|deepsleep)\s*\(/;

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

export function boardDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
): BoardDiagnosis[] {
  const out: BoardDiagnosis[] = [];
  // How many Pins (of every part) are on each net.
  const pinsOnNet = new Map<string, number>();
  for (const { component, definition } of known)
    for (const p of definition.pins) {
      const net = netOf(component.id, p.id);
      if (net !== undefined) pinsOnNet.set(net, (pinsOnNet.get(net) ?? 0) + 1);
    }

  for (const { component, definition } of known) {
    const enable = CHIP_ENABLE[definition.id];
    if (enable === undefined) continue;
    const net = netOf(component.id, enable);
    if (net !== undefined && (pinsOnNet.get(net) ?? 0) > 1) continue;
    out.push({
      id: `chipEnableFloating:${component.id}`,
      rule: 'chipEnableFloating',
      components: [component.id],
      pins: [pin(component.id, enable)],
      wires: [],
    });
  }

  for (const { component, definition } of known) {
    const profile: BoardProfile | undefined = definition.board;
    if (profile?.deepSleepWake === undefined || !profile.resetPins?.includes('RST')) continue;
    const wake = profile.io.find((io) => io.number === profile.deepSleepWake)?.pin;
    if (wake === undefined) continue;
    const language = component.programLanguage ?? profile.languages[0] ?? 'c';
    const source =
      component.program ??
      (language === profile.languages[0]
        ? definition.program?.default
        : definition.program?.defaults?.[language]);
    if (source === undefined) continue;
    const text = filesOf(source, language)
      .map((f) => f.text)
      .join('\n');
    if (!DEEP_SLEEP.test(text)) continue;
    const a = netOf(component.id, wake);
    if (a !== undefined && a === netOf(component.id, 'RST')) continue;
    out.push({
      id: `deepSleepNoWake:${component.id}`,
      rule: 'deepSleepNoWake',
      components: [component.id],
      pins: [pin(component.id, wake), pin(component.id, 'RST')],
      wires: [],
    });
  }
  return out;
}
