import { describe, expect, it } from 'vitest';
import { microcontroller, microsdModule, picoBoard, type StimulusValue } from '../model';
import type { DigitalMessage } from './digital';
import { REPL_GREETING } from './python';
import { PretendFilesystem, SD_CMD, SD_STATUS, SdCardController, commandFrame } from './sd-card';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation } from './transient';

/**
 * The microSD card module (#248, ADR-0107): the card's SD commands and its
 * pretend filesystem, and Programs using it through the Arduino `SD` library
 * on the Nano-style board.
 */

const nano = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: {
    GND: '0',
    GND2: '0',
    '5V': '5v',
    '3V3': '3v3',
    D13: 'sck',
    D11: 'mosi',
    D12: 'miso',
    D4: 'cs',
    ...pins,
  },
  program,
});

const module = (
  pins: Readonly<Record<string, string>> = {},
  stimuli?: Readonly<Record<string, StimulusValue>>,
): Part => ({
  id: 'SD1',
  definition: microsdModule,
  pins: { gnd: '0', vcc: '5v', sck: 'sck', mosi: 'mosi', miso: 'miso', cs: 'cs', ...pins },
  ...(stimuli && { stimuli }),
});

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
    .split(REPL_GREETING)[0]!;

function run(parts: readonly Part[], seconds: number) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  const messages = sim.takeMessages().messages;
  const cards = messages.filter((m) => m.type === 'sdCard');
  const last = cards.at(-1);
  return {
    sim,
    text: serial(messages),
    errors: messages.filter((m) => m.type === 'error'),
    files: last?.type === 'sdCard' ? last.files : [],
    folders: last?.type === 'sdCard' ? last.folders : [],
  };
}

describe('the pretend filesystem (#248)', () => {
  it('makes, appends, lists and removes files and folders, matching names without case', () => {
    const fs = new PretendFilesystem();
    expect(fs.append('LOG.TXT', 'a')).toBe(SD_STATUS.ok);
    expect(fs.append('log.txt', 'b')).toBe(SD_STATUS.ok);
    expect(fs.read('Log.txt')).toBe('ab');
    expect(fs.append('data/x.csv', '1')).toBe(SD_STATUS.noFolder);
    expect(fs.mkdir('data/2026', true)).toBe(SD_STATUS.ok);
    expect(fs.append('data/2026/x.csv', '1,2')).toBe(SD_STATUS.ok);
    expect(fs.list('/')).toEqual(['data/', 'LOG.TXT']);
    expect(fs.list('data')).toEqual(['2026/']);
    expect(fs.rmdir('data/2026')).toBe(SD_STATUS.notEmpty);
    expect(fs.remove('data/2026/x.csv')).toBe(SD_STATUS.ok);
    expect(fs.rmdir('data/2026')).toBe(SD_STATUS.ok);
    expect(fs.create('log.txt', true)).toBe(SD_STATUS.ok);
    expect(fs.read('log.txt')).toBe('');
    expect(fs.kind('data')).toBe('folder');
    expect(fs.read('nothing.txt')).toBe(SD_STATUS.notFound);
    expect(fs.create('bad?.txt', false)).toBe(SD_STATUS.badName);
  });
});

describe('the card in SPI mode (#248)', () => {
  const reply = (card: SdCardController, cmd: number, arg = 0, room = 6) =>
    card.transfer([...commandFrame(cmd, arg), ...Array<number>(room).fill(0xff)]).slice(7);

  it('says nothing until CMD0, then starts with CMD8, ACMD41 and CMD58', () => {
    const card = new SdCardController();
    expect(reply(card, SD_CMD.sendIfCond, 0x1aa)[0]).toBe(0xff);
    expect(reply(card, SD_CMD.goIdle)[0]).toBe(0x01);
    expect(reply(card, SD_CMD.sendIfCond, 0x1aa).slice(0, 5)).toEqual([0x01, 0, 0, 0x01, 0xaa]);
    // CMD41 without CMD55 first is illegal.
    expect(reply(card, SD_CMD.appSendOpCond)[0]).toBe(0x05);
    expect(reply(card, SD_CMD.appCmd)[0]).toBe(0x01);
    expect(reply(card, SD_CMD.appSendOpCond, 0x4000_0000)[0]).toBe(0);
    expect(reply(card, SD_CMD.readOcr).slice(0, 2)).toEqual([0, 0xc0]);
    expect(card.state).toBe('ready');
  });

  it('forgets it was started when taken out, and answers nothing while out', () => {
    const card = new SdCardController();
    reply(card, SD_CMD.goIdle);
    card.absent();
    expect(reply(card, SD_CMD.goIdle)[0]).toBe(0xff);
    card.present();
    expect(reply(card, SD_CMD.genCmd)[0]).toBe(0xff);
    expect(reply(card, SD_CMD.goIdle)[0]).toBe(0x01);
  });
});

const LOGGER_C = `#include <SPI.h>
#include <SD.h>

int n = 0;

void setup() {
  Serial.begin(9600);
  if (!SD.begin(4)) {
    Serial.println("Card failed");
    return;
  }
  Serial.println("Card ready");
  SD.mkdir("logs");
  File f = SD.open("logs/temp.txt", FILE_WRITE);
  if (f) {
    f.print("t=");
    f.println(21.5);
    f.close();
  }
  File again = SD.open("logs/temp.txt", FILE_WRITE);
  again.println("t=22");
  again.close();
  File r = SD.open("logs/temp.txt");
  Serial.print("size ");
  Serial.println(r.size());
  while (r.available()) {
    Serial.write(r.read());
  }
  r.close();
  Serial.println(SD.exists("logs/temp.txt") ? "yes" : "no");
  SD.remove("logs/temp.txt");
  Serial.println(SD.exists("logs/temp.txt") ? "yes" : "no");
  File gone = SD.open("nothing.txt");
  if (!gone) Serial.println("no such file");
}

void loop() {}
`;

describe('the Arduino SD library on the Nano-style board (#248)', () => {
  it('writes, appends, reads back, checks and removes files', () => {
    const { text, errors, folders } = run([nano(LOGGER_C), module()], 0.3);
    expect(errors).toEqual([]);
    expect(text).toContain('Card ready');
    expect(text).toContain('size 15');
    expect(text).toContain('t=21.50\r\nt=22\r\n');
    expect(text).toContain('yes\r\nno\r\nno such file');
    expect(folders).toEqual(['logs']);
  });

  it("keeps a file's bytes back until it is closed or flushed, as the real buffer does", () => {
    const program = `#include <SD.h>
File f;
void setup() {
  SD.begin(4);
  f = SD.open("a.txt", FILE_WRITE);
  f.print("kept");
}
void loop() {}
`;
    const { files } = run([nano(program), module()], 0.3);
    expect(files).toEqual([{ path: 'a.txt', data: '' }]);
    const closed = program.replace('f.print("kept");', 'f.print("kept");\n  f.close();');
    expect(run([nano(closed), module()], 0.3).files).toEqual([{ path: 'a.txt', data: 'kept' }]);
  });

  it('fails to begin with the card out, MISO unwired, MOSI and MISO swapped or the module on 3.3 V', () => {
    const begin = `#include <SD.h>
void setup() {
  Serial.begin(9600);
  Serial.println(SD.begin(4) ? "ok" : "failed");
}
void loop() {}
`;
    expect(run([nano(begin), module()], 0.2).text).toContain('ok');
    expect(run([nano(begin), module({}, { cardInserted: false })], 0.2).text).toContain('failed');
    expect(run([nano(begin), module({ miso: 'nc' })], 0.2).text).toContain('failed');
    expect(run([nano(begin), module({ mosi: 'miso', miso: 'mosi' })], 0.2).text).toContain(
      'failed',
    );
    const low = run([nano(begin), module({ vcc: '3v3' })], 0.2);
    expect(low.text).toContain('failed');
    expect(low.sim.blockReport('SD1/card')?.sdLowSupply).toBe(true);
  });

  it('starts every Run with an empty card', () => {
    const program = `#include <SD.h>
void setup() {
  Serial.begin(9600);
  SD.begin(4);
  Serial.println(SD.exists("x.txt") ? "there" : "empty");
  File f = SD.open("x.txt", FILE_WRITE);
  f.close();
}
void loop() {}
`;
    expect(run([nano(program), module()], 0.2).text).toContain('empty');
    expect(run([nano(program), module()], 0.2).text).toContain('empty');
  });
});

describe('the module’s supply (#248)', () => {
  it('works on 5 V; too much or a reversed supply is a Fault', () => {
    expect(supplyFaults(microsdModule, 'vcc', 5)).toEqual([]);
    expect(supplyFaults(microsdModule, 'vcc', 12)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(microsdModule, 'vcc', -5)).toContainEqual(REVERSED);
  });
});

const pico = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: picoBoard,
  pins: {
    GND: '0',
    '3V3': '3v3',
    VBUS: '5v',
    GP18: 'sck',
    GP19: 'mosi',
    GP16: 'miso',
    GP17: 'cs',
    ...pins,
  },
  program,
  programLanguage: 'python',
});

const LOGGER_PY = `from machine import Pin, SPI
import sdcard
import os

spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
sd = sdcard.SDCard(spi, Pin(17, Pin.OUT))
os.mount(sd, '/sd')
os.mkdir('/sd/logs')
with open('/sd/logs/temp.txt', 'w') as f:
    f.write('t=21.5\\n')
f = open('/sd/logs/temp.txt', 'a')
n = f.write('t=22\\n')
f.close()
print('wrote', n)
print(os.listdir('/sd'))
print(os.listdir('/sd/logs'))
with open('/sd/logs/temp.txt') as f:
    for line in f:
        print('line', line.strip())
print(os.stat('/sd/logs/temp.txt')[6])
os.remove('/sd/logs/temp.txt')
print(os.listdir('/sd/logs'))
try:
    open('/sd/nothing.txt')
except OSError as e:
    print('error', e.args[0])
`;

describe('MicroPython sdcard and os on the Pico-style board (#248)', () => {
  it('mounts the card, writes, appends, lists, reads by line, stats and removes', () => {
    const { text, errors, folders } = run([pico(LOGGER_PY), module()], 0.5);
    expect(errors).toEqual([]);
    expect(text).toContain('wrote 5');
    expect(text).toContain("['logs']");
    expect(text).toContain("['temp.txt']");
    expect(text).toContain('line t=21.5\nline t=22\n');
    expect(text).toContain('12\n[]\nerror 2');
    expect(folders).toEqual(['logs']);
  });

  it('raises OSError when no card answers, as the real driver does', () => {
    const program = `from machine import Pin, SPI
import sdcard
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
try:
    sd = sdcard.SDCard(spi, Pin(17))
    print('found')
except OSError as e:
    print('no card', e.args[0])
`;
    expect(run([pico(program), module()], 0.3).text).toContain('found');
    expect(run([pico(program), module({}, { cardInserted: false })], 0.3).text).toContain(
      'no card 19',
    );
    expect(run([pico(program), module({ vcc: '3v3' })], 0.3).text).toContain('no card');
  });
});
