import { describe, expect, it } from 'vitest';
import { esp32Board, microcontroller, oledScreen } from '../../model';
import { builtInDefinitions as definitions } from '../../model/definitions';
import { evaluateCheck } from '../../model/checks/evaluate';
import type { Check } from '../../model/checks/types';
import { circuit, onBench } from '../../model/testing/builders';
import { partsNetlist, type Part } from '../../sim/testing/parts';
import { TransientSimulation } from '../../sim/transient';
import { RunOutputLog, screenLit, typeInto } from './run-output';

/**
 * Step checks on what a Run's boards produced (#184): serial text, a screen
 * and a network request. Each Run's messages go through the page's
 * `RunOutputLog`, then the check reads it, exactly as a Mission does.
 */

/** Steps a Run, feeding its messages into a log, and evaluates `check` after each step. */
function steps(parts: readonly Part[], check: Check, times: readonly number[]) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  const log = new RunOutputLog();
  const c = circuit({
    components: parts.map((p) => onBench(p.id, p.definition.id)),
  });
  return times.map((t) => {
    sim.advance(t);
    log.append(sim.takeMessages().messages);
    return evaluateCheck(check, { circuit: c, definitions, output: log }).pass;
  });
}

const uno = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': `${id}:5v`, ...pins },
  program,
});

describe('Step checks on Run output (#184)', () => {
  it('serialContains "OK" passes once a board prints OK, not before', () => {
    const program = `void setup() {
  Serial.begin(9600);
  Serial.println("starting");
  delay(500);
  Serial.println("OK");
}
void loop() {}
`;
    const any: Check = { type: 'serialContains', reason: 'no-ok', text: 'OK' };
    expect(steps([uno('B', program)], any, [0.2, 0.6])).toEqual([false, true]);
    // Only the named kind of board counts.
    const onEsp: Check = { ...any, part: { kind: 'esp32-board' } };
    expect(steps([uno('B', program)], onEsp, [0.6])).toEqual([false]);
  });

  it('the screen check passes once the OLED shows the text', () => {
    const program = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &Wire, -1);
void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.display();
  delay(500);
  display.setTextColor(SSD1306_WHITE);
  display.print("Ready");
  display.display();
}
void loop() {}
`;
    const parts: Part[] = [
      uno('B', program, { A4: 'sda', A5: 'scl' }),
      { id: 'S', definition: oledScreen, pins: { gnd: '0', vcc: 'B:5v', sda: 'sda', scl: 'scl' } },
    ];
    const shows: Check = {
      type: 'screenShows',
      reason: 'blank',
      text: 'Ready',
      part: { kind: 'oled-screen' },
    };
    expect(steps(parts, shows, [0.2, 0.7])).toEqual([false, true]);
    const notBlank: Check = { type: 'screenShows', reason: 'blank' };
    expect(steps(parts, notBlank, [0.2, 0.7])).toEqual([false, true]);
  });

  it('the network check passes once a POST reaches its path', () => {
    const program = `#include <WiFi.h>
#include <HTTPClient.h>
HTTPClient http;
void setup() {
  WiFi.begin("Bench", "secret");
  while (WiFi.status() != WL_CONNECTED) delay(100);
  http.begin("http://sparkbench.local/weather");
  http.POST("t=21");
}
void loop() {}
`;
    const parts: Part[] = [
      { id: 'E', definition: esp32Board, pins: { GND: '0', '3V3': 'E:3v3' }, program },
    ];
    const posted: Check = { type: 'networkPosted', reason: 'no-post', path: '/weather' };
    expect(steps(parts, posted, [1, 3])).toEqual([false, true]);
    const withBody: Check = { ...posted, body: 't=21' };
    expect(steps(parts, withBody, [3])).toEqual([true]);
    const elsewhere: Check = { ...posted, path: '/other' };
    expect(steps(parts, elsewhere, [3])).toEqual([false]);
  });

  it('before a Run the checks ask for one', () => {
    const result = evaluateCheck(
      { type: 'serialContains', reason: 'no-ok', text: 'OK' },
      { circuit: circuit({}), definitions },
    );
    expect(result).toMatchObject({ pass: false, needsRun: true });
  });

  it('the LED check counts the lit LEDs of a chain (#253)', () => {
    const output = (colours: number[]) => ({
      serial: new Map(),
      screens: new Map(),
      leds: new Map([['ring', colours]]),
      requests: [],
    });
    const lit: Check = { type: 'ledsLit', reason: 'dark' };
    const context = { circuit: circuit({}), definitions };
    expect(evaluateCheck(lit, { ...context, output: output([0, 0, 0]) }).pass).toBe(false);
    expect(evaluateCheck(lit, { ...context, output: output([0, 0xff0000, 0]) }).pass).toBe(true);
    const three: Check = { ...lit, count: 3 };
    expect(evaluateCheck(three, { ...context, output: output([0, 0xff0000, 1]) }).pass).toBe(false);
    expect(evaluateCheck(three, { ...context, output: output([2, 0xff0000, 1]) }).pass).toBe(true);
    expect(evaluateCheck(lit, context)).toMatchObject({ pass: false, needsRun: true });
  });
});

describe('RunOutputLog', () => {
  it('keeps the latest frame per screen, the requests in order, and clears for a new Run', () => {
    const log = new RunOutputLog(2);
    const frame = btoa(String.fromCharCode(...new Uint8Array(1024)));
    log.append([
      {
        type: 'screen',
        component: 'S',
        time: 0,
        frame,
        width: 128,
        height: 64,
        on: true,
        inverted: false,
        text: '',
      },
      {
        type: 'network',
        component: 'E',
        time: 1,
        method: 'POST',
        path: '/a',
        body: '1',
        status: 200,
      },
      {
        type: 'network',
        component: 'E',
        time: 2,
        method: 'POST',
        path: '/b',
        body: '2',
        status: 200,
      },
      {
        type: 'network',
        component: 'E',
        time: 3,
        method: 'GET',
        path: '/a',
        body: '',
        status: 200,
      },
    ]);
    expect(log.screens.get('S')?.lit).toBe(false);
    expect(log.requests.map((r) => r.path)).toEqual(['/b', '/a']);
    log.clear();
    expect(log.requests).toEqual([]);
    expect(log.screens.size).toBe(0);
  });

  it('an inverted screen that is on counts as showing something', () => {
    const frame = btoa(String.fromCharCode(...new Uint8Array(1024)));
    expect(screenLit({ on: true, inverted: true, frame })).toBe(true);
    expect(screenLit({ on: false, inverted: true, frame })).toBe(false);
  });
});

describe('RS-485 and CAN frames for the Network monitor (#270)', () => {
  it('keeps each frame with an id, and Clear empties them', () => {
    const log = new RunOutputLog();
    const changed = log.append([
      {
        type: 'busFrame',
        frame: {
          bus: 'can',
          time: 0.1,
          component: 'c1',
          bytes: [1, 2],
          id: 0x123,
          extended: false,
          remote: false,
          receivers: 1,
          lost: null,
        },
        time: 0.1,
        component: 'c1',
      },
      {
        type: 'busFrame',
        frame: {
          bus: 'rs485',
          time: 0.2,
          component: 't1',
          bytes: [65],
          receivers: 0,
          lost: 'driverOff',
        },
        time: 0.2,
        component: 't1',
      },
    ]);
    expect(changed).toBe(true);
    expect(log.frames.map((f) => [f.bus, f.canId, f.lost])).toEqual([
      ['can', 0x123, null],
      ['rs485', undefined, 'driverOff'],
    ]);
    expect(log.frames[1]!.id).toBeGreaterThan(log.frames[0]!.id);
    log.clearRequests();
    expect(log.frames).toEqual([]);
  });
});

describe('the pretend computer (#279)', () => {
  it('types characters, a new line and backspace into the text box', () => {
    expect(typeInto('', 'Hi\nAb\b')).toBe('Hi\nA');
    expect(typeInto('abc', '\b\b\b\b')).toBe('');
  });

  it('keeps each native-USB board’s typing and pointer, and a typedContains check reads it', () => {
    const log = new RunOutputLog();
    log.append([
      { type: 'keyboard', text: 'Hello', time: 0, component: 'micro' },
      { type: 'mouse', dx: 5, dy: -2, wheel: 0, clicks: 1, time: 0, component: 'micro' },
    ]);
    expect(log.typed.get('micro')).toBe('Hello');
    expect(log.pointers.get('micro')).toEqual({ x: 5, y: -2, clicks: 1, wheel: 0 });
    const check: Check = { type: 'typedContains', reason: 'nothing-typed', text: 'Hell' };
    const result = evaluateCheck(check, {
      circuit: circuit({ components: [] }),
      definitions,
      output: log,
    });
    expect(result.pass).toBe(true);
    log.clear();
    expect(log.typed.size).toBe(0);
  });
});
