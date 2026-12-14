import { describe, expect, it } from 'vitest';

import type { Circuit, Component, ProgramFile } from '../circuit';
import { applyCommand } from '../commands';
import { microcontroller, picoBoard } from '../definitions';
import {
  compactProgram,
  entryFileName,
  fileNameProblem,
  newFileName,
  programFiles,
  withFileAdded,
  withFileRemoved,
  withFileRenamed,
  withFileText,
} from '../definitions/program-files';
import { fixturesForVersion } from './fixtures/fixtures';
import { CURRENT_VERSION, migrateV7ToV8 } from './migrations';
import { deserialise, serialise } from './serialise';
import { decodeSharePayload, encodeSharePayload } from './share';
import { validateCircuit } from './schema';

/**
 * A Program holds several files (#224, #255, ADR-0083, save format version 8):
 * every older save, share link and Template opens unchanged, a Program of
 * one file keeps the old compact shape, and one of several round-trips.
 */

const v7 = fixturesForVersion(7);
const v8 = fixturesForVersion(8);
const programs = v8.find((f) => f.name === 'program-files')!.data as { circuit: Circuit };
const blink = v7.find((f) => f.name === 'microcontroller-blink')!.data as { circuit: Circuit };
const component = (circuit: Circuit, id: string) => circuit.components.find((c) => c.id === id)!;

describe('save format version 8: Programs of several files (#224)', () => {
  it('[unit] is a version every later one reads', () => {
    // Version 9 added Floor markings (#236), 10 Track cuts (#268), 11 logic probes (#249),
    // 12 Shields (#267) and 13 retired the old radar module (#317), and changed nothing here.
    expect(CURRENT_VERSION).toBe(13);
    expect(serialise(blink.circuit).version).toBe(CURRENT_VERSION);
  });

  it.each(v7.map((f) => [f.name, f.data] as const))(
    '[unit] opens the v7 %s fixture unchanged, as its v8 counterpart',
    (name, data) => {
      const loaded = deserialise(data);
      expect(loaded.ok).toBe(true);
      if (!loaded.ok) return;
      expect(loaded.value).toEqual((data as { circuit: Circuit }).circuit);
      const counterpart = v8.find((f) => f.name === name)!.data as { circuit: Circuit };
      expect(loaded.value).toEqual(counterpart.circuit);
    },
  );

  it('[unit] the v7 → v8 migration changes nothing: a Program’s text is its entry file', () => {
    const before = JSON.parse(JSON.stringify(blink.circuit)) as unknown;
    expect(migrateV7ToV8(before)).toEqual(blink.circuit);
    const mcu = component(blink.circuit, 'mcu');
    expect(programFiles(mcu, microcontroller)).toEqual([
      { name: 'main.cpp', text: mcu.program as string },
    ]);
  });

  it('[unit] round-trips a Program of several files through a save and a share link', async () => {
    const saved = deserialise(JSON.parse(JSON.stringify(serialise(programs.circuit))));
    expect(saved.ok && saved.value).toEqual(programs.circuit);
    const linked = await decodeSharePayload(await encodeSharePayload(programs.circuit));
    expect(linked.ok && linked.value).toEqual(programs.circuit);
  });

  it('[unit] keeps a one-file Program in the compact shape, so a share link is as short as before', async () => {
    const mcu = component(blink.circuit, 'mcu');
    const files = programFiles(mcu, microcontroller);
    // Editing a one-file Program as files gives back plain text.
    const edited = withFileText(files, 'main.cpp', `${files[0]!.text}// edited\n`);
    const result = applyCommand(blink.circuit, {
      type: 'setProgram',
      componentId: 'mcu',
      program: edited,
    });
    const program = component(result.circuit, 'mcu').program;
    expect(typeof program).toBe('string');
    expect(program).toBe(`${files[0]!.text}// edited\n`);
    // Same payload as the plain text would give, character for character.
    const asText = {
      ...blink.circuit,
      components: blink.circuit.components.map((c) =>
        c.id === 'mcu' ? { ...c, program: `${files[0]!.text}// edited\n` } : c,
      ),
    };
    expect(await encodeSharePayload(result.circuit)).toBe(await encodeSharePayload(asText));
    // Adding a file and deleting it again goes back to the compact shape.
    const added = withFileAdded(files, 'util.cpp');
    const removed = withFileRemoved(added, 'util.cpp');
    expect(compactProgram(added)).toEqual(added);
    expect(compactProgram(removed)).toBe(files[0]!.text);
  });

  it('[unit] rejects files whose first is not the entry file, or with a repeated or bad name', () => {
    const pico = component(programs.circuit, 'pico');
    const withFiles = (files: readonly ProgramFile[]): Circuit => ({
      ...programs.circuit,
      components: programs.circuit.components.map((c) =>
        c.id === 'pico' ? ({ ...c, program: files } as Component) : c,
      ),
    });
    const files = pico.program as readonly ProgramFile[];
    expect(validateCircuit(withFiles(files)).ok).toBe(true);
    expect(validateCircuit(withFiles([...files].reverse())).ok).toBe(false);
    expect(validateCircuit(withFiles([...files, files[1]!])).ok).toBe(false);
    expect(validateCircuit(withFiles([...files, { name: '../x.py', text: '' }])).ok).toBe(false);
    expect(validateCircuit(withFiles([...files, { name: 'x.cpp', text: '' }])).ok).toBe(false);
  });
});

describe('Program file helpers (ADR-0083)', () => {
  it('[unit] names the entry file by language', () => {
    expect(entryFileName('python')).toBe('main.py');
    expect(entryFileName('c')).toBe('main.cpp');
  });

  it('[unit] gives a placed board’s default Program as its entry file alone', () => {
    const files = programFiles({ programLanguage: 'python' }, picoBoard);
    expect(files).toHaveLength(1);
    expect(files[0]!.name).toBe('main.py');
  });

  it('[unit] checks a new file name', () => {
    const files = [
      { name: 'main.py', text: '' },
      { name: 'mylib.py', text: '' },
    ];
    const problem = (name: string, except?: string) =>
      fileNameProblem(name, 'python', files, {
        reserved: ['machine', 'time'],
        ...(except && { except }),
      });
    expect(problem('helpers.py')).toBeNull();
    expect(problem('')).toBe('empty');
    expect(problem('2fast.py')).toBe('invalid');
    expect(problem('my lib.py')).toBe('invalid');
    expect(problem('mylib.txt')).toBe('extension');
    expect(problem('mylib.py')).toBe('taken');
    expect(problem('mylib.py', 'mylib.py')).toBeNull();
    expect(problem('main.py')).toBe('taken');
    expect(problem('time.py')).toBe('reserved');
    expect(fileNameProblem('pins.h', 'c', [])).toBeNull();
    expect(fileNameProblem('pins.py', 'c', [])).toBe('extension');
  });

  it('[unit] adds, renames and removes files, but never the entry file', () => {
    const files = [{ name: 'main.cpp', text: 'a' }];
    const name = newFileName(files, 'c');
    expect(name).toBe('file1.cpp');
    const added = withFileAdded(files, name);
    expect(newFileName(added, 'c')).toBe('file2.cpp');
    expect(withFileRenamed(added, 'file1.cpp', 'motor.cpp').map((f) => f.name)).toEqual([
      'main.cpp',
      'motor.cpp',
    ]);
    expect(withFileRenamed(added, 'main.cpp', 'x.cpp')[0]!.name).toBe('main.cpp');
    expect(withFileRemoved(added, 'main.cpp')).toHaveLength(2);
    expect(newFileName([{ name: 'main.py', text: '' }], 'python')).toBe('module1.py');
  });
});
