import { describe, expect, it } from 'vitest';

import { WIRED_COMMS } from '../../scripts/templates/specs/wired-comms.ts';
import { builtInComponents, type StimulusValue } from '../../src/model';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The #286 Templates run their sample Programs, in C and in Python, and do
 * what their words say: Modbus over RS-485, CAN, Ethernet, the SIM800L's text,
 * the PN532 and RDM6300 readers and the TEA5767 radio.
 */

const net = (n: string) => (n === '-' ? '0' : n);

function sim(id: string) {
  const spec = WIRED_COMMS.find((s) => s.id === id)!;
  const parts = spec.parts.map((p) => ({
    id: p.id,
    definition: builtInComponents.find((d) => d.id === p.def)!,
    pins: Object.fromEntries(Object.entries(p.pins).map(([k, v]) => [k, net(v)])),
    ...(p.settings && { settings: p.settings }),
    ...(p.program && { program: p.program }),
    ...(p.programLanguage && { programLanguage: p.programLanguage }),
  })) as Part[];
  const volts = Number(spec.supply?.settings?.voltage ?? 9);
  const s = new TransientSimulation(partsNetlist(parts, [V('Vsupply', '+', '0', volts)]), {
    sampleInterval: 1e-3,
  });
  let t = 0;
  const text: Record<string, string> = {};
  const posted: string[] = [];
  const phone: string[] = [];
  return {
    run(dt: number, board?: string) {
      t += dt;
      s.advance(t);
      for (const m of s.takeMessages().messages) {
        const c = m.component ?? '';
        if (m.type === 'serial') text[c] = (text[c] ?? '') + m.text;
        if (m.type === 'error') text[c] = `${text[c] ?? ''}ERROR ${JSON.stringify(m)}\n`;
        if (m.type === 'network' && m.method === 'POST') posted.push(m.path);
        if (m.type === 'radio' && m.to.includes('phone'))
          phone.push(String.fromCharCode(...m.bytes));
      }
      return board === undefined ? Object.values(text).join('') : (text[board] ?? '');
    },
    set(c: string, st: string, v: StimulusValue) {
      s.apply({ type: 'stimulus', component: c, stimulus: st, value: v });
    },
    posted,
    phone,
    status: () => s.result.status,
  };
}

describe('RS-485 Templates (#286)', () => {
  it('max485-modbus-link: the master reads the slave and gets answers', () => {
    const out = sim('max485-modbus-link').run(2.5, 'master');
    expect(out).toContain('Light on the other board');
    expect(out).not.toContain('No answer');
  });
  it('pico-max485-modbus: a Python master and a C slave', () => {
    const x = sim('pico-max485-modbus');
    const out = x.run(3, 'master');
    expect(out).not.toContain('ERROR');
    expect(out).toContain('Seconds on the other board');
  });
});

describe('CAN Templates (#286)', () => {
  it('mcp2515-can-link: the dial reaches the other board', () => {
    const x = sim('mcp2515-can-link');
    const out = x.run(0.6);
    expect(out).toContain('MCP2515 ready');
    expect(out).toContain('Sent the dial');
    expect(out).toMatch(/Dial: \d+/);
  });
  it('pico-mcp2515-can: Python sends, C receives', () => {
    const out = sim('pico-mcp2515-can').run(0.8);
    expect(out).not.toContain('ERROR');
    expect(out).toContain('Sent');
    expect(out).toMatch(/Dial: \d+/);
  });
});

describe('Ethernet Templates (#286)', () => {
  it('w5500-ethernet-post gets an address and posts', () => {
    const x = sim('w5500-ethernet-post');
    const out = x.run(1.5);
    expect(out).toContain('My address: 192.168.4.');
    expect(x.posted).toContain('/dial');
  });
  it('pico-w5500-ethernet posts with urequests', () => {
    const x = sim('pico-w5500-ethernet');
    const out = x.run(1.5);
    expect(out).not.toContain('ERROR');
    expect(out).toContain('My address: 192.168.4.');
    expect(x.posted).toContain('/count');
  });
});

describe('SIM800L Templates (#286)', () => {
  for (const id of ['sim800l-door-text', 'pico-sim800l-text']) {
    it(`${id} texts the phone when the door opens`, () => {
      const x = sim(id);
      x.run(6.5);
      x.set('reed', 'magnetDistance', 5);
      x.run(0.5);
      x.set('reed', 'magnetDistance', 50);
      const out = x.run(3);
      expect(out).not.toContain('ERROR');
      expect(out).toContain('Door opened: texting');
      expect(out).toContain('+CMGS');
      expect(out).not.toContain('UNDER-VOLTAGE');
      expect(x.phone).toContain('The door just opened!');
    });
  }
});

describe('NFC and RFID Templates (#286)', () => {
  for (const id of ['pn532-nfc-reader', 'pico-pn532-nfc']) {
    it(`${id} reads a card`, () => {
      const x = sim(id);
      x.run(0.3);
      x.set('nfc', 'tag', 1);
      const out = x.run(1);
      expect(out).not.toContain('ERROR');
      expect(out).toMatch(/Card UID:( \S+){4}/);
    });
  }
  for (const id of ['rdm6300-tag-reader', 'pico-rdm6300-reader']) {
    it(`${id} reads a tag once`, () => {
      const x = sim(id);
      x.run(0.3);
      x.set('rfid', 'tag', 1);
      const out = x.run(0.8);
      expect(out).not.toContain('ERROR');
      expect(out.match(/Tag:? (0x)?[0-9a-fA-F]+/g)?.length).toBe(1); // the tag, printed once
    });
  }
});

describe('TEA5767 Templates (#286)', () => {
  for (const id of ['tea5767-fm-radio', 'pico-tea5767-radio']) {
    it(`${id} tunes, and the button searches to the next station`, () => {
      const x = sim(id);
      let out = x.run(0.5);
      expect(out).not.toContain('ERROR');
      expect(out).toContain('88.6');
      x.set('button', 'pressed', true);
      out = x.run(0.5);
      expect(out).toContain('93.2');
    });
  }
});
