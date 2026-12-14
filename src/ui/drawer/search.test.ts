import { describe, expect, it } from 'vitest';

import { definitions, libraryComponents } from '../../model';
import { text } from '../componentText';
import { aliasesFor, aliasNameKeys } from './componentAliases';
import {
  FAVOURITES_KEY,
  parseFavourites,
  serialiseFavourites,
  toggleFavourite,
} from './favourites';
import {
  filterSearch,
  matchesSearch,
  normaliseForSearch,
  queryWords,
  splitAliases,
  type Searchable,
} from './search';

const ldr: Searchable = {
  name: 'Light-dependent resistor',
  category: 'Passives',
  aliases: splitAliases('LDR, photoresistor, light dependent resistor'),
};

/** The built-in Components as the drawer searches them. */
const drawerEntries = definitions.components().map((d) => ({
  id: d.id,
  name: text(d.nameKey),
  category: d.group,
  aliases: aliasesFor(d.nameKey),
}));
/** Library parts (ADR-0059) are left out of the exact lists below; they have their own test. */
const LIBRARY = new Set(libraryComponents.map((d) => d.id));
const searchAll = (query: string) => filterSearch(drawerEntries, query, (e) => e).map((e) => e.id);
const search = (query: string) => searchAll(query).filter((id) => !LIBRARY.has(id));

describe('parts drawer search (#80)', () => {
  it('matches names and aliases case-insensitively', () => {
    for (const query of ['LDR', 'ldr', 'Ldr', 'PHOTORESISTOR', 'Photo', 'light DEPENDENT'])
      expect(matchesSearch(ldr, query), query).toBe(true);
    expect(matchesSearch(ldr, 'light-dependent resistor')).toBe(true);
    expect(matchesSearch(ldr, 'capacitor')).toBe(false);
    expect(search('POTENTIOMETER')).toEqual([
      'potentiometer',
      'trimmer-potentiometer',
      'slide-potentiometer',
      // A digital potentiometer's name says it too.
      'mcp4131',
    ]);
    expect(search('variable resistor')).toEqual([
      'potentiometer',
      'trimmer-potentiometer',
      'mcp4131',
    ]);
    expect(search('Light Emitting')).toEqual(['led']);
    expect(search('cap')).toContain('capacitor');
    expect(search('Op-Amp')).toEqual([
      'op-amp',
      'dual-op-amp',
      'quad-op-amp',
      // Microphone modules built round an op-amp say so.
      'max4466-mic',
      'max9814-mic',
    ]);
    expect(search('operational amplifier')).toEqual(['op-amp', 'dual-op-amp', 'quad-op-amp']);
  });

  it('matches the category', () => {
    expect(matchesSearch(ldr, 'passives')).toBe(true);
    expect(search('switches')).toEqual([
      'toggle-switch',
      'push-button',
      'relay',
      'slide-switch',
      'dip-switch',
      'tilt-switch',
      'limit-switch',
      'relay-12v',
      'ir-remote',
      'keypad-4x4',
      'keypad-3x4',
      'keypad-1x4',
      'rotary-encoder',
      'joystick-module',
      'nav-switch',
      'ad-keypad',
      'relay-module-4ch',
      'solid-state-relay',
      'irf520-module',
      // The DIP reed relay (#274).
      'reed-relay',
      'rotary-selector-switch',
      'bcd-thumbwheel',
      'pressure-mat',
      'emergency-stop',
      'footswitch',
    ]);
    // The household switches are in their own drawer group (#193–#200).
    expect(search('household')).toEqual(expect.arrayContaining(['thermostat', 'time-switch']));
  });

  it('finds library parts by part number and alias (ADR-0059)', () => {
    expect(searchAll('TL072')).toEqual(['tl072-op-amp']);
    expect(searchAll('Op-Amp')).toContain('ne5532-op-amp');
    expect(searchAll('MQ-2')).toEqual(['gas-sensor', 'mq-2', 'mq-8']);
    expect(searchAll('switches')).toContain('dip-switch-8');
  });

  it('ignores accents, hyphens and extra spaces', () => {
    expect(normaliseForSearch('  Résistance   Variable ')).toBe('resistance variable');
    expect(normaliseForSearch('7‑segment')).toBe('7 segment');
    expect(matchesSearch({ name: 'Résistance', category: '', aliases: [] }, 'resistance')).toBe(
      true,
    );
    expect(matchesSearch({ name: 'Resistance', category: '', aliases: [] }, 'RÉSIST')).toBe(true);
  });

  it('needs every word of the query, in any order; an empty query matches everything', () => {
    expect(matchesSearch(ldr, 'resistor light')).toBe(true);
    expect(matchesSearch(ldr, 'resistor zener')).toBe(false);
    expect(queryWords('   ')).toEqual([]);
    expect(searchAll('')).toHaveLength(drawerEntries.length);
  });

  it('every built-in Component and Board has aliases', () => {
    for (const def of [...definitions.components(), ...definitions.boards()]) {
      expect(aliasNameKeys, def.id).toContain(def.nameKey);
      expect(aliasesFor(def.nameKey).length, def.id).toBeGreaterThan(0);
    }
    expect(aliasesFor('component.ldr.name')).toEqual(
      expect.arrayContaining(['LDR', 'photoresistor', 'light dependent resistor']),
    );
    expect(aliasesFor('component.unknown.name')).toEqual([]);
  });
});

describe('favourites (#80)', () => {
  const known = new Set(['led', 'resistor', 'battery']);

  it('round-trips and drops malformed or unknown entries', () => {
    expect(FAVOURITES_KEY).toBe('sparkbench.drawer.favourites');
    expect(parseFavourites(serialiseFavourites(['led', 'resistor']), known)).toEqual([
      'led',
      'resistor',
    ]);
    expect(parseFavourites(null, known)).toEqual([]);
    expect(parseFavourites('not json', known)).toEqual([]);
    expect(parseFavourites('{"led":true}', known)).toEqual([]);
    expect(parseFavourites('["led", 3, "gone", "led"]', known)).toEqual(['led']);
  });

  it('toggles', () => {
    expect(toggleFavourite([], 'led')).toEqual(['led']);
    expect(toggleFavourite(['led', 'battery'], 'led')).toEqual(['battery']);
  });
});
