import { definitions as builtInDefinitions, type ProgramLanguage } from '../../../model';
import type { Circuit } from '../../../model/circuit';
import type { DefinitionRegistry } from '../../../model/definitions/types';
import { deriveNetlist, pinKey, type Net } from '../../../model/netlist';
import { m } from '../../../paraglide/messages.js';
import { componentName } from '../../labels';
import { formatSi } from '../../number-format';
import { pinName } from '../../pinText';
import { analyseC } from './analyse-c';
import type { PortabilityNote, ProgramAnalyser, ProgramAnalysis } from './types';

export { MAX_FILE_BASE, PROGRAM_FILE_EXTENSION, programFileName } from './file-name';

/**
 * A Program as a file for a real board (#190): `.ino` for C, `.py` for Python
 * (#177). A comment at the
 * top lists each Pin the Program uses and what it is wired to on the Bench,
 * from the Circuit's Nets, and a line the subset accepts that a real board's
 * tools would not gets a `Warning:` comment beside it.
 *
 * Each language plugs in by language: an extension, a comment marker and an
 * analyser. Python's (`analyse-python.ts`) brings the Python parser, so it
 * is loaded on its own and passed in as `analyse`.
 */

const COMMENT: Readonly<Record<ProgramLanguage, string>> = { c: '//', python: '#' };

/** Each language's analyser loaded with this file; without one there is no pin list or warnings. */
export const ANALYSERS: Partial<Readonly<Record<ProgramLanguage, ProgramAnalyser>>> = {
  c: analyseC,
};

/** Where a Pin's Net leads: a Component Pin, maybe through a resistor. */
export interface WiringTarget {
  readonly componentId: string;
  readonly pinId: string;
  /** The resistor in between, and its resistance (Ω). */
  readonly through?: { readonly componentId: string; readonly resistance: number };
}

export interface PinWiring {
  /** The board's Pin id, e.g. `D13`. */
  readonly pin: string;
  readonly number: number;
  readonly targets: readonly WiringTarget[];
}

/** Definitions joined straight through: a resistor's two leads. */
const SERIES_RESISTOR = 'resistor';

/** What each Pin is wired to, from the Circuit's Nets. */
export function pinWiring(
  circuit: Circuit,
  boardId: string,
  pins: ProgramAnalysis['pins'],
  definitions: DefinitionRegistry = builtInDefinitions,
): PinWiring[] {
  const netlist = deriveNetlist(circuit, definitions);
  const nets = new Map<string, Net>(netlist.nets.map((n) => [n.id, n]));
  const netOfPin = (componentId: string, pinId: string): Net | undefined => {
    const id = netlist.pinNet.get(pinKey(componentId, pinId));
    return id === undefined ? undefined : nets.get(id);
  };
  const components = new Map(circuit.components.map((c) => [c.id, c]));

  return pins.map((io) => {
    const targets: WiringTarget[] = [];
    const seen = new Set<string>();
    const add = (target: WiringTarget) => {
      const key = `${target.componentId}:${target.pinId}:${target.through?.componentId ?? ''}`;
      if (seen.has(key)) return;
      seen.add(key);
      targets.push(target);
    };
    for (const p of netOfPin(boardId, io.pin)?.pins ?? []) {
      if (p.componentId === boardId) continue;
      const component = components.get(p.componentId);
      if (!component) continue;
      const resistance = component.settings.resistance;
      if (component.definitionId === SERIES_RESISTOR && typeof resistance === 'number') {
        const other = p.pinId === '1' ? '2' : '1';
        const beyond = (netOfPin(component.id, other)?.pins ?? []).filter(
          (q) =>
            q.componentId !== component.id && !(q.componentId === boardId && q.pinId === io.pin),
        );
        if (beyond.length === 0) add({ componentId: component.id, pinId: p.pinId });
        for (const q of beyond) {
          add({ ...q, through: { componentId: component.id, resistance } });
        }
        continue;
      }
      add({ componentId: p.componentId, pinId: p.pinId });
    }
    return { pin: io.pin, number: io.number, targets };
  });
}

/** Text of one warning, after the comment marker. */
function noteText(note: PortabilityNote): string {
  switch (note.kind) {
    case 'reservedName':
      return m['code.export.warning.reservedName']({ name: String(note.data.name) });
    case 'memory':
      return m['code.export.warning.memory']({
        bytes: Number(note.data.bytes),
        max: Number(note.data.max),
      });
    case 'caseDeclaration':
      return m['code.export.warning.caseDeclaration']();
  }
}

export interface ProgramFileInput {
  readonly program: string;
  readonly language: ProgramLanguage;
  readonly circuit: Circuit;
  /** The Component running the Program. */
  readonly boardId: string;
  readonly definitions?: DefinitionRegistry;
  /** The language's analyser, when it isn't in `ANALYSERS` (Python's, loaded on its own). */
  readonly analyse?: ProgramAnalyser;
}

/** The file's text: the pin comment, then the Program with any warnings beside their lines. */
export function programFile({
  program,
  language,
  circuit,
  boardId,
  definitions = builtInDefinitions,
  analyse = ANALYSERS[language],
}: ProgramFileInput): string {
  const c = COMMENT[language];
  const component = circuit.components.find((x) => x.id === boardId);
  const definition = component && definitions.component(component.definitionId);
  const board = definition?.board;
  const analysis: ProgramAnalysis =
    board && analyse ? analyse(program, board) : { pins: [], notes: [] };

  const nameOf = (componentId: string): string => {
    const x = circuit.components.find((y) => y.id === componentId);
    return x ? (x.label ?? componentName(x.definitionId)) : componentId;
  };
  const targetText = (t: WiringTarget): string => {
    const x = circuit.components.find((y) => y.id === t.componentId);
    const target = m['code.export.target']({
      component: nameOf(t.componentId),
      pin: x ? pinName(x.definitionId, t.pinId) : t.pinId,
    });
    return t.through
      ? m['code.export.through']({ target, value: formatSi(t.through.resistance, 'Ω', 3) })
      : target;
  };

  const header: string[] = [
    m['code.export.header']({ board: component ? nameOf(component.id) : '' }),
  ];
  const wiring = component ? pinWiring(circuit, boardId, analysis.pins, definitions) : [];
  if (wiring.length === 0) header.push(m['code.export.noPins']());
  for (const w of wiring) {
    const pin = w.pin.startsWith('#') ? String(w.number) : w.pin;
    const targets = w.pin.startsWith('#')
      ? m['code.export.onBoard']()
      : w.targets.length > 0
        ? w.targets.map(targetText).join(', ')
        : m['code.export.notConnected']();
    header.push(`${pin} -> ${targets}`);
  }

  const notes = new Map<number, string[]>();
  for (const note of analysis.notes) {
    const list = notes.get(note.line) ?? [];
    list.push(noteText(note));
    notes.set(note.line, list);
  }
  const body = program
    .split('\n')
    .map((line, i) => {
      const extra = notes.get(i + 1);
      if (!extra) return line;
      const text = line.replace(/\r$/, '');
      return `${text}  ${extra.map((x) => `${c} ${x}`).join(' ')}`;
    })
    .join('\n');

  return `${header.map((l) => `${c} ${l}`).join('\n')}\n\n${body}`;
}
