import { describe, expect, it } from 'vitest';
import {
  esp32Board,
  isd1820 as isd1820Def,
  max98357 as max98357Def,
  microcontroller,
  vs1053 as vs1053Def,
  VS1053_TRACKS,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import { fieldBusDiagnoses } from '../../src/learning/diagnostics/field-bus-diagnose';
import {
  isd1820PitchAt,
  max98357Channel,
  max98357GainDb,
  max98357Volume,
  SdCardSpi,
  Vs1053,
  VS1053,
  vs1053FileHeader,
  vs1053SineHz,
  vs1053TrackSeconds,
} from '../../src/sim/audio-modules';
import { bytesFromSamples, samplesFromBytes } from '../../src/sim/audio-module-libraries';
import { makesSound, soundingVoice } from '../../src/ui/audio/sounding';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/** #287: the ISD1820 voice recorder, the MAX98357 I2S amplifier and the VS1053 MP3 decoder. */

const run = (parts: readonly Part[], t: number, extra: Parameters<typeof partsNetlist>[1] = []) => {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(t);
  const messages = sim.takeMessages().messages;
  const text = messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');
  const audio = messages.flatMap((m) => (m.type === 'audio' ? [m] : []));
  return { sim, text, audio };
};

const known = (parts: readonly Part[]) =>
  parts.map((p) => ({
    component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
    definition: p.definition,
  }));

describe('the audio modules make sounds the page plays (ADR-0042)', () => {
  it('the ISD1820 and VS1053 report a tone; the MAX98357 plays through the I2S bus instead', () => {
    expect(makesSound(isd1820Def)).toBe(true);
    expect(makesSound(vs1053Def)).toBe(true);
    expect(makesSound(max98357Def)).toBe(false);
  });
});

// ---- ISD1820 -----------------------------------------------------------------------------

describe('ISD1820 voice recorder', () => {
  it('plays back the pitch heard at each moment of the recording', () => {
    const points = [
      { at: 0, hz: 0 },
      { at: 0.5, hz: 440 },
      { at: 1, hz: 660 },
    ];
    expect(isd1820PitchAt(points, 0.2)).toBe(0);
    expect(isd1820PitchAt(points, 0.7)).toBe(440);
    expect(isd1820PitchAt(points, 1.5)).toBe(660);
  });

  const BUTTONS_C = `void setup() {
  pinMode(2, OUTPUT);
  pinMode(3, OUTPUT);
  digitalWrite(2, HIGH);   // REC
  delay(400);
  digitalWrite(2, LOW);
  delay(100);
  digitalWrite(3, HIGH);   // PLAYE: plays the message once
  delay(10);
  digitalWrite(3, LOW);
}
void loop() {}
`;
  const parts = (): Part[] => [
    {
      id: 'mcu',
      definition: microcontroller,
      pins: { GND: '0', GND2: '0', '5V': '5v', D2: 'rec', D3: 'playe' },
      program: BUTTONS_C,
    },
    {
      id: 'rec',
      definition: isd1820Def,
      pins: { vcc: '5v', gnd: '0', rec: 'rec', playe: 'playe' },
      stimuli: { sound: 523 },
    },
  ];

  it('REC records what the microphone hears; PLAYE plays it back once on the speaker', () => {
    const recording = new TransientSimulation(partsNetlist(parts()), { sampleInterval: 1e-3 });
    recording.advance(0.2);
    expect(recording.digitalState()?.rec?.recording).toBe(1);
    // While recording, nothing plays.
    expect(soundingVoice(recording.digitalState()?.rec)).toBeNull();
    const sim = new TransientSimulation(partsNetlist(parts()), { sampleInterval: 1e-3 });
    sim.advance(0.65);
    const playing = sim.digitalState()?.rec;
    expect(playing?.playing).toBe(1);
    expect(playing?.message).toBeCloseTo(0.4, 1);
    expect(soundingVoice(playing)?.frequency).toBe(523);
    // The 0.4 s message has ended.
    sim.advance(1.2);
    expect(sim.digitalState()?.rec?.playing).toBe(0);
    expect(soundingVoice(sim.digitalState()?.rec)).toBeNull();
  });

  it('FT passes the microphone straight to the speaker', () => {
    const sim = new TransientSimulation(
      partsNetlist([
        {
          id: 'rec',
          definition: isd1820Def,
          pins: { vcc: '5v', gnd: '0', ft: '5v' },
          stimuli: { sound: 300 },
        },
        { id: 'mcu', definition: microcontroller, pins: { GND: '0', '5V': '5v' } },
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.05);
    expect(soundingVoice(sim.digitalState()?.rec)?.frequency).toBe(300);
  });
});

// ---- MAX98357 ----------------------------------------------------------------------------

describe('MAX98357 I2S amplifier', () => {
  it('SD picks the channel by voltage, or shuts it down', () => {
    expect(max98357Channel(0)).toBeNull();
    expect(max98357Channel(0.45)).toBe('mix');
    expect(max98357Channel(1)).toBe('right');
    expect(max98357Channel(3.3)).toBe('left');
  });

  it('GAIN picks 3 to 15 dB by its voltage; 15 dB plays full scale', () => {
    expect(max98357GainDb(0)).toBe(12);
    expect(max98357GainDb(1 / 3)).toBe(15);
    expect(max98357GainDb(0.5)).toBe(9);
    expect(max98357GainDb(2 / 3)).toBe(3);
    expect(max98357GainDb(1)).toBe(6);
    expect(max98357Volume(15)).toBe(1);
    expect(max98357Volume(9)).toBeCloseTo(0.5, 1);
  });

  it('bytes become little-endian signed samples, and back', () => {
    expect(samplesFromBytes([0x00, 0x80, 0xff, 0x7f], 16)).toEqual([-32768, 32767]);
    expect(bytesFromSamples([-2, 1000], 16)).toEqual([0xfe, 0xff, 0xe8, 0x03]);
  });

  const TONE_C = `#include <ESP_I2S.h>
I2SClass i2s;
int count = 0;
int sample = 3000;
void setup() {
  Serial.begin(115200);
  i2s.setPins(26, 25, 22);
  if (!i2s.begin(I2S_MODE_STD, 8000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO)) {
    Serial.println("I2S failed");
  } else {
    Serial.println("I2S ready");
  }
}
void loop() {
  if (count % 9 == 0) sample = -sample;
  i2s.write(sample);
  i2s.write(sample >> 8);
  count++;
}
`;
  const TONE_PY = `from machine import I2S, Pin
amp = I2S(0, sck=Pin(26), ws=Pin(25), sd=Pin(22), mode=I2S.TX, bits=16, format=I2S.MONO, rate=8000, ibuf=4000)
buf = bytearray(400)
for i in range(200):
    v = 3000 if (i // 9) % 2 else -3000
    buf[2 * i] = v & 0xFF
    buf[2 * i + 1] = (v >> 8) & 0xFF
print('I2S ready')
while True:
    amp.write(buf)
`;
  const esp32 = (program: string, language: 'c' | 'python' = 'c'): Part => ({
    id: 'mcu',
    definition: esp32Board,
    pins: { GND: '0', GND_2: '0', VIN: '5v', D26: 'bclk', D25: 'ws', D22: 'din' },
    program,
    programLanguage: language,
  });
  const amp = (pins: Readonly<Record<string, string>> = {}): Part => ({
    id: 'amp',
    definition: max98357Def,
    pins: { lrc: 'ws', bclk: 'bclk', din: 'din', gnd: '0', vin: '5v', ...pins },
  });

  it('a C Program (ESP_I2S) plays a tone through it: the page gets the samples', () => {
    const { audio, text, sim } = run([esp32(TONE_C), amp()], 0.3);
    expect(text).toContain('I2S ready');
    expect(audio.length).toBeGreaterThan(5);
    expect(audio[0]!.component).toBe('amp');
    expect(audio[0]!.rate).toBe(8000);
    // SD open: (left + right) / 2 at 9 dB, half of full scale.
    const peak = Math.max(...audio.flatMap((a) => a.samples.map(Math.abs)));
    expect(peak).toBeCloseTo((3000 / 32767) * max98357Volume(9), 2);
    expect(sim.digitalState()?.amp?.playing).toBe(1);
  });

  it('a MicroPython Program (machine.I2S) plays through it too', () => {
    const { audio, text } = run([esp32(TONE_PY, 'python'), amp()], 1);
    expect(text).toContain('I2S ready');
    // It keeps playing: a write that waits for room is woken in time, and doesn't wait again.
    expect(audio.length).toBeGreaterThan(20);
  });

  it('SD to GND shuts it down: silence', () => {
    const { audio } = run([esp32(TONE_C), amp({ sd: '0' })], 0.2);
    expect(audio.every((a) => a.samples.every((x) => x === 0))).toBe(true);
  });

  it('BCLK and LRC swapped: nothing is played and a Diagnosis says why', () => {
    const parts = [esp32(TONE_C), amp({ lrc: 'bclk', bclk: 'ws' })];
    const { audio, sim } = run(parts, 0.2);
    expect(audio).toEqual([]);
    const d = fieldBusDiagnoses(known(parts), { digital: sim.digitalState() } as unknown as Sample);
    expect(d.map((x) => x.rule)).toContain('i2sClocksSwapped');
  });

  it('no common ground: nothing is played and a Diagnosis says why', () => {
    const parts: Part[] = [esp32(TONE_C), amp({ gnd: 'g2', vin: 'v2' })];
    const { audio, sim } = run(parts, 0.2, [V('sup', 'v2', 'g2', 5)]);
    expect(audio).toEqual([]);
    const d = fieldBusDiagnoses(known(parts), { digital: sim.digitalState() } as unknown as Sample);
    expect(d.map((x) => x.rule)).toContain('i2sNoCommonGround');
  });
});

// ---- VS1053 ------------------------------------------------------------------------------

describe('VS1053 decoder', () => {
  it('SCI: reads its version from SCI_STATUS, writes SCI_VOL', () => {
    const v = new Vs1053();
    const status = v.sci([VS1053.read, VS1053.regStatus, 0, 0], 0);
    expect(((status[2]! << 8) | status[3]!) >> 4).toBe(4);
    v.sci([VS1053.write, VS1053.regVolume, 0x14, 0x14], 0);
    expect(v.volume()).toBeCloseTo(10 ** (-10 / 20), 5);
    v.sci([VS1053.write, VS1053.regVolume, 0xfe, 0xfe], 0);
    expect(v.volume()).toBe(0);
  });

  it("SDI: a file's frame plays its track to the end; HDAT1 holds the sync word meanwhile", () => {
    const v = new Vs1053();
    v.sdi(vs1053FileHeader(0), 1);
    expect(v.busy(1.1)).toBe(true);
    expect(v.register(VS1053.regHdat1, 1.1)).toBe(VS1053.sync);
    expect(v.sounding(1.1).hz).toBeCloseTo(659.26, 1);
    const end = 1 + vs1053TrackSeconds(0);
    expect(v.busy(end + 0.01)).toBe(false);
    expect(v.register(VS1053.regHdat1, end + 0.01)).toBe(0);
  });

  it('the sine test plays Fs × S / 128 with SM_TESTS set, and stops on "Exit"', () => {
    expect(vs1053SineHz(0x44)).toBe(1000);
    const v = new Vs1053();
    v.sdi([0x53, 0xef, 0x6e, 0x44, 0, 0, 0, 0], 0);
    expect(v.playing).toBeNull();
    v.sci([VS1053.write, VS1053.regMode, 0x08, 0x20], 0);
    v.sdi([0x53, 0xef, 0x6e, 0x44, 0, 0, 0, 0], 0);
    expect(v.sounding(0.1).hz).toBe(1000);
    v.sdi([0x45, 0x78, 0x69, 0x74, 0, 0, 0, 0], 0.2);
    expect(v.sounding(0.3).hz).toBe(0);
  });

  it('the microSD card answers CMD0 with R1 = 0x01', () => {
    const card = new SdCardSpi();
    const back = card.transfer([0x40, 0, 0, 0, 0, 0x95, 0xff, 0xff]);
    expect(back.slice(6)).toContain(0x01);
  });

  const PLAYER_C = `#include <SPI.h>
#include <SD.h>
#include <Adafruit_VS1053.h>
// XRST D9, XCS D10, XDCS D8, DREQ D3, SDCS D4.
Adafruit_VS1053_FilePlayer player(9, 10, 8, 3, 4);
void setup() {
  Serial.begin(9600);
  if (!player.begin()) {
    Serial.println("No VS1053");
    while (1) {}
  }
  if (!SD.begin(4)) {
    Serial.println("No card");
    while (1) {}
  }
  player.setVolume(10, 10);
  Serial.println("Playing");
  player.startPlayingFile("/track001.mp3");
}
void loop() {
  if (player.stopped()) {
    Serial.println("Done");
    while (1) {}
  }
  delay(50);
}
`;
  const uno = (program: string): Part => ({
    id: 'mcu',
    definition: microcontroller,
    pins: {
      GND: '0',
      GND2: '0',
      '5V': '5v',
      D13: 'sck',
      D11: 'mosi',
      D12: 'miso',
      D10: 'xcs',
      D8: 'xdcs',
      D4: 'sdcs',
      D3: 'dreq',
      D9: 'xrst',
    },
    program,
  });
  const decoder = (pins: Readonly<Record<string, string>> = {}): Part => ({
    id: 'mp3',
    definition: vs1053Def,
    pins: {
      vcc: '5v',
      gnd: '0',
      sck: 'sck',
      mosi: 'mosi',
      miso: 'miso',
      xcs: 'xcs',
      xdcs: 'xdcs',
      sdcs: 'sdcs',
      dreq: 'dreq',
      xrst: 'xrst',
      ...pins,
    },
  });

  it('Adafruit_VS1053 plays a track from the card: the decoder sounds it, then stops', () => {
    const sim = new TransientSimulation(partsNetlist([uno(PLAYER_C), decoder()]), {
      sampleInterval: 1e-3,
    });
    sim.advance(0.3);
    expect(
      sim
        .takeMessages()
        .messages.map((m) => (m.type === 'serial' ? m.text : ''))
        .join(''),
    ).toContain('Playing');
    const state = sim.digitalState()?.mp3;
    expect(state?.track).toBe(1);
    expect(soundingVoice(state)?.frequency).toBeCloseTo(659.26, 1);
    sim.advance(0.3 + vs1053TrackSeconds(0));
    expect(
      sim
        .takeMessages()
        .messages.map((m) => (m.type === 'serial' ? m.text : ''))
        .join(''),
    ).toContain('Done');
  });

  it('MISO and MOSI swapped: begin() fails and a Diagnosis says why', () => {
    const parts = [uno(PLAYER_C), decoder({ mosi: 'miso', miso: 'mosi' })];
    const { text, sim } = run(parts, 0.2);
    expect(text).toContain('No VS1053');
    const netOf = (componentId: string, pinId: string) =>
      parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
    const d = busDiagnoses(known(parts), netOf, {
      digital: sim.digitalState(),
    } as unknown as Sample);
    expect(d.map((x) => x.rule)).toContain('spiMosiMisoSwapped');
  });

  it('SDCS not wired to the board: the card is not found', () => {
    const { text } = run([uno(PLAYER_C), decoder({ sdcs: 'nowhere' })], 0.2);
    expect(text).toContain('No card');
  });

  const PLAYER_PY = `from machine import SPI, Pin
from vs1053_syn import VS1053
spi = SPI(2, sck=Pin(18), mosi=Pin(23), miso=Pin(19))
player = VS1053(spi, Pin(32, Pin.OUT), Pin(35, Pin.IN), Pin(33, Pin.OUT), Pin(5, Pin.OUT), Pin(4, Pin.OUT))
player.volume(-10, -10)
print('version', player.version())
player.play('/fc/track001.mp3')
print('done')
`;
  it('the vs1053_syn driver plays a track on an ESP32', () => {
    const parts: Part[] = [
      {
        id: 'mcu',
        definition: esp32Board,
        pins: {
          GND: '0',
          GND_2: '0',
          VIN: '5v',
          '3V3': '3v3',
          D18: 'sck',
          D23: 'mosi',
          D19: 'miso',
          D5: 'xcs',
          D33: 'xdcs',
          D4: 'sdcs',
          D35: 'dreq',
          D32: 'xrst',
        },
        program: PLAYER_PY,
        programLanguage: 'python',
      },
      decoder({ vcc: '3v3' }),
    ];
    const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
    sim.advance(1.2);
    const first = sim
      .takeMessages()
      .messages.map((m) => (m.type === 'serial' ? m.text : ''))
      .join('');
    expect(first).toContain('version 4');
    expect(sim.digitalState()?.mp3?.track).toBe(1);
    sim.advance(1.2 + vs1053TrackSeconds(0));
    expect(
      sim
        .takeMessages()
        .messages.map((m) => (m.type === 'serial' ? m.text : ''))
        .join(''),
    ).toContain('done');
  });

  it('every track on the card has a length', () => {
    for (let i = 0; i < VS1053_TRACKS.length; i++) expect(vs1053TrackSeconds(i)).toBeGreaterThan(1);
  });
});
