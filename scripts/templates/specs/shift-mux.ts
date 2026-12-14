import type { PartSpec, TemplateSpec } from '../layout';
import { button, ledWithResistor, part, pot, res } from './parts';

/**
 * Templates for the shift registers, the analog multiplexers and the level
 * shifter (#245, ADR-0104): more outputs, more inputs and more analog
 * inputs from a few Pins, and a 3.3 V board talking to a 5 V sensor. Each
 * has a Program in C and in Python.
 */

const NANO_POWER = { VIN: '+', GND: '-', GND2: '-' };

/** The 74HC595's Q0..Q7 Pins. */
const Q595 = ['15', '1', '2', '3', '4', '5', '6', '7'] as const;
/** The 74HC165's A..H Pins. */
const D165 = ['11', '12', '13', '14', '3', '4', '5', '6'] as const;
/** The CD4051's channel 0..7 Pins. */
const CH4051 = ['13', '14', '15', '12', '1', '5', '2', '4'] as const;
const COLOURS = ['red', 'red', 'yellow', 'yellow', 'green', 'green', 'blue', 'blue'] as const;

/** Eight LEDs, one on each of a 74HC595's outputs. */
function eightLeds(chip: string, resistance: number): PartSpec[] {
  return Q595.flatMap((_, i) =>
    ledWithResistor(`led${i}`, `${chip}-q${i}`, '-', COLOURS[i], resistance),
  );
}

/** A 74HC595 with SER, SRCLK and RCLK on the given nets, its outputs on `<id>-q<n>`. */
function chip595(id: string, vcc: string, ser: string, srclk: string, rclk: string): PartSpec {
  const pins: Record<string, string> = {
    '16': vcc,
    '8': '-',
    '10': vcc,
    '13': '-',
    '14': ser,
    '11': srclk,
    '12': rclk,
  };
  Q595.forEach((pin, i) => (pins[pin] = `${id}-q${i}`));
  return part(id, 'shift-register-74hc595', pins);
}

const KNIGHT_RIDER = `// A 74HC595 gives the board 8 outputs from 3 Pins:
// data (SER), clock (SRCLK) and latch (RCLK).
const int DATA = 11;
const int CLOCK = 12;
const int LATCH = 8;

void show(byte pattern) {
  digitalWrite(LATCH, LOW);
  shiftOut(DATA, CLOCK, MSBFIRST, pattern);
  // The rising edge on the latch copies the 8 bits to the outputs at once.
  digitalWrite(LATCH, HIGH);
}

void setup() {
  pinMode(DATA, OUTPUT);
  pinMode(CLOCK, OUTPUT);
  pinMode(LATCH, OUTPUT);
}

void loop() {
  for (int i = 0; i < 8; i++) {
    show(1 << i);
    delay(80);
  }
  for (int i = 6; i > 0; i--) {
    show(1 << i);
    delay(80);
  }
}
`;

const PICO_595 = `# The sr_74hc595_bitbang driver shifts bits into a 74HC595
# with three machine.Pin objects, then latches them onto the outputs.
from machine import Pin
from sr_74hc595_bitbang import SR
import time

sr = SR(Pin(16, Pin.OUT), Pin(17, Pin.OUT), Pin(18, Pin.OUT))

count = 0
while True:
    # The 8 LEDs count up in binary.
    sr.bits(count, 8, latch=True)
    print("Showing", count)
    count = (count + 1) % 256
    time.sleep_ms(200)
`;

export const SHIFT_IN_BUTTONS = `// A 74HC165 reads 8 inputs into the board with 3 Pins.
const int LOAD = 8;   // SH/LD: LOW copies the inputs into the chip
const int CLOCK = 12;
const int DATA = 11;  // QH
byte last = 255;

void setup() {
  Serial.begin(9600);
  pinMode(LOAD, OUTPUT);
  pinMode(CLOCK, OUTPUT);
  pinMode(DATA, INPUT);
  pinMode(13, OUTPUT);
  digitalWrite(LOAD, HIGH);
}

byte readButtons() {
  // The clock rests HIGH, so shiftIn's first rising edge comes after
  // it has read H: no bit is lost.
  digitalWrite(CLOCK, HIGH);
  digitalWrite(LOAD, LOW);
  delayMicroseconds(5);
  digitalWrite(LOAD, HIGH);
  return shiftIn(DATA, CLOCK, MSBFIRST);
}

void loop() {
  byte buttons = readButtons();
  if (buttons != last) {
    last = buttons;
    Serial.print("Buttons: ");
    Serial.println(buttons, BIN);
  }
  digitalWrite(13, buttons != 0 ? HIGH : LOW);
  delay(20);
}
`;

const PICO_165 = `# Reads a 74HC165 by bit-banging: load, then read QH and clock 8 times.
from machine import Pin
import time

load = Pin(16, Pin.OUT, value=1)
clock = Pin(17, Pin.OUT, value=0)
data = Pin(18, Pin.IN)
led = Pin(25, Pin.OUT)

def read_165():
    load.value(0)
    load.value(1)
    value = 0
    for i in range(8):
        # QH already shows the next bit: read it, then clock.
        value = (value << 1) | data.value()
        clock.value(1)
        clock.value(0)
    return value

last = -1
while True:
    buttons = read_165()
    if buttons != last:
        print("Buttons:", bin(buttons))
        last = buttons
    led.value(1 if buttons else 0)
    time.sleep_ms(20)
`;

export const MUX_4051 = `// A CD4051 connects one of 8 channels to COM. A, B and C pick it.
const int SELECT[3] = {2, 3, 4};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 3; i++) pinMode(SELECT[i], OUTPUT);
  pinMode(9, OUTPUT);
}

int readChannel(int channel) {
  for (int i = 0; i < 3; i++) digitalWrite(SELECT[i], (channel >> i) & 1);
  return analogRead(A0);
}

void loop() {
  int brightest = 0;
  for (int channel = 0; channel < 4; channel++) {
    int value = readChannel(channel);
    Serial.print(value);
    Serial.print(channel < 3 ? "  " : "\\n");
    if (value > brightest) brightest = value;
  }
  // The LED shows the highest knob.
  analogWrite(9, brightest / 4);
  delay(200);
}
`;

const PICO_4051 = `# A CD4051 puts 8 analog channels on one ADC Pin.
from machine import Pin, ADC, PWM
import time

select = [Pin(2, Pin.OUT), Pin(3, Pin.OUT), Pin(4, Pin.OUT)]
com = ADC(26)
led = PWM(Pin(15))
led.freq(1000)

def read_channel(channel):
    for i, pin in enumerate(select):
        pin.value((channel >> i) & 1)
    return com.read_u16()

while True:
    values = []
    for channel in range(4):
        values.append(read_channel(channel))
    print(values)
    led.duty_u16(max(values))
    time.sleep_ms(200)
`;

export const MUX_4067 = `// A 74HC4067 breakout: 16 channels on SIG, picked by S0 to S3.
const int SELECT[4] = {2, 3, 4, 5};

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 4; i++) pinMode(SELECT[i], OUTPUT);
}

int readChannel(int channel) {
  for (int i = 0; i < 4; i++) digitalWrite(SELECT[i], (channel >> i) & 1);
  return analogRead(A0);
}

void loop() {
  // Channels 0 to 3 have knobs; the other 12 are free for more.
  for (int i = 0; i < 4; i++) {
    Serial.print("C");
    Serial.print(i);
    Serial.print("=");
    Serial.print(readChannel(i));
    Serial.print(i < 3 ? "  " : "\\n");
  }
  delay(300);
}
`;

const PICO_4067 = `# A 74HC4067 breakout: 16 analog channels on one ADC Pin.
from machine import Pin, ADC
import time

select = []
for n in (2, 3, 4, 5):
    select.append(Pin(n, Pin.OUT))
sig = ADC(26)

def read_channel(channel):
    for i, pin in enumerate(select):
        pin.value((channel >> i) & 1)
    return sig.read_u16()

while True:
    # The knobs are on channels 0, 5, 10 and 15.
    values = []
    for channel in (0, 5, 10, 15):
        values.append(read_channel(channel))
    print(values)
    time.sleep_ms(300)
`;

export const PICO_LEVEL_SHIFTED_SONAR = `# The HC-SR04 runs on 5 V and its echo is 5 V: too much for a 3.3 V Pin.
# The TXS0108 between them turns 3.3 V into 5 V one way and back the other.
from machine import Pin, time_pulse_us
import time

trig = Pin(14, Pin.OUT, value=0)
echo = Pin(15, Pin.IN)
led = Pin(16, Pin.OUT)
# OE HIGH turns the level shifter on. Make it 0 and no echo gets through.
oe = Pin(17, Pin.OUT, value=1)

while True:
    trig.value(1)
    time.sleep_us(10)
    trig.value(0)
    us = time_pulse_us(echo, 1, 30000)
    if us < 0:
        print("No echo")
    else:
        cm = us / 58
        print("Distance:", round(cm), "cm")
        led.value(1 if cm < 20 else 0)
    time.sleep_ms(200)
`;

const LEVEL_SHIFTED_SONAR = `// The same sonar in C on the 3.3 V board, through the TXS0108.
const int TRIG = 14;
const int ECHO = 15;
const int LED = 16;
const int OE = 17;

void setup() {
  Serial.begin(9600);
  // OE HIGH turns the level shifter on. Make it LOW and no echo gets through.
  pinMode(OE, OUTPUT);
  digitalWrite(OE, HIGH);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 30000);
  if (us == 0) {
    Serial.println("No echo");
  } else {
    long cm = us / 58;
    Serial.print("Distance: ");
    Serial.print(cm);
    Serial.println(" cm");
    digitalWrite(LED, cm < 20 ? HIGH : LOW);
  }
  delay(200);
}
`;

/** Knobs from `vcc` to GND (`flip`: GND to `vcc`, as suits the layout), their wipers on the given nets. */
const knobs = (vcc: string, wipers: readonly string[], flip = false): PartSpec[] =>
  wipers.map((w, i) => (flip ? pot(`knob${i}`, vcc, w, '-') : pot(`knob${i}`, '-', w, vcc)));

function sonar(language: 'c' | 'python'): TemplateSpec {
  const python = language === 'python';
  return {
    id: python ? 'pico-level-shifted-sonar' : 'level-shifted-sonar',
    topic: 'sensors',
    title: python ? 'A 5 V sensor on a 3.3 V board' : 'A 5 V sensor on a 3.3 V board in C',
    summary: python
      ? 'A TXS0108 level shifter sits between a 3.3 V Pico-style board and a 5 V ultrasonic sensor, so the 5 V echo never reaches a 3.3 V Pin.'
      : 'The same level-shifted sonar with a C Program: the TXS0108 turns the 3.3 V trigger into 5 V and the 5 V echo into 3.3 V.',
    run: 'Press **Run** and open the **Serial monitor**: the distance is printed. Change the sensor\'s **Distance** to under 20 cm and the LED lights. Change the Program so it sets OE (GP17) low and the board hears "No echo".',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'p3v3',
          VBUS: 'v5',
          GP14: 'trig-a',
          GP15: 'echo-a',
          GP16: 'gp16',
          GP17: 'oe',
        }),
        program: python ? PICO_LEVEL_SHIFTED_SONAR : LEVEL_SHIFTED_SONAR,
        programLanguage: language,
      },
      part('shifter', 'level-shifter-txs0108', {
        va: 'p3v3',
        oe: 'oe',
        a1: 'trig-a',
        a2: 'echo-a',
        vb: 'v5',
        b1: 'trig-b',
        b2: 'echo-b',
        gnd: '-',
      }),
      part('sonar', 'ultrasonic-sensor', { vcc: 'v5', trig: 'trig-b', echo: 'echo-b', gnd: '-' }),
      ...ledWithResistor('led', 'gp16', '-', 'red', 100),
    ],
  };
}

export const SHIFT_MUX: readonly TemplateSpec[] = [
  {
    id: 'shift-register-knight-rider',
    topic: 'logic-and-digital',
    title: 'Eight LEDs from three Pins',
    summary:
      'A 74HC595 shift register turns three Pins into eight outputs. shiftOut sends 8 bits, one per clock, and the latch shows them all at once.',
    run: "Press **Run**: one light runs to and fro along the 8 LEDs. Move the wire on the chip's pin 13 (OE) from GND to 5 V and they all go out.",
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          D11: 'ser',
          D12: 'srclk',
          D8: 'rclk',
        }),
        program: KNIGHT_RIDER,
      },
      chip595('sr', 'v5', 'ser', 'srclk', 'rclk'),
      ...eightLeds('sr', 330),
    ],
  },
  {
    id: 'pico-shift-register-counter',
    topic: 'logic-and-digital',
    title: 'Binary counter on a shift register',
    summary:
      'A Pico-style board drives a 74HC595 with the sr_74hc595_bitbang driver: the 8 LEDs count from 0 to 255 in binary.',
    run: 'Press **Run** and open the **Serial monitor**: the LEDs count up in binary, and the board prints each number.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'p3v3',
          GP16: 'ser',
          GP17: 'srclk',
          GP18: 'rclk',
        }),
        program: PICO_595,
        programLanguage: 'python',
      },
      chip595('sr', 'p3v3', 'ser', 'srclk', 'rclk'),
      ...eightLeds('sr', 100),
    ],
  },
  {
    id: 'shift-register-buttons',
    topic: 'logic-and-digital',
    title: 'Eight inputs from three Pins',
    summary:
      'A 74HC165 shift register copies 8 inputs at once, then shiftIn reads them one bit at a time. Four buttons are on A to D; E to H are tied to GND.',
    run: 'Press **Run** and open the **Serial monitor**. Press the buttons: each one sets its own bit in the number printed, and the LED lights while any is held.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          D8: 'load',
          D12: 'clk',
          D11: 'qh',
          D13: 'd13',
        }),
        program: SHIFT_IN_BUTTONS,
      },
      part('sr', 'shift-register-74hc165', {
        '16': 'v5',
        '8': '-',
        '1': 'load',
        '2': 'clk',
        '15': '-',
        '10': '-',
        '9': 'qh',
        ...Object.fromEntries(D165.map((pin, i) => [pin, i < 4 ? `in${i}` : '-'])),
      }),
      ...[0, 1, 2, 3].flatMap((i) => [
        button(`button${i}`, 'v5', `in${i}`),
        res(`pull${i}`, `in${i}`, '-', 10000),
      ]),
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-shift-register-buttons',
    topic: 'logic-and-digital',
    title: 'Eight inputs in Python',
    summary:
      'A Pico-style board reads a 74HC165 by bit-banging three Pins: load the inputs, then read QH and clock, 8 times.',
    run: 'Press **Run** and open the **Serial monitor**. Press the buttons: the board prints the 8 inputs as a binary number.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'p3v3',
          GP16: 'load',
          GP17: 'clk',
          GP18: 'qh',
        }),
        program: PICO_165,
        programLanguage: 'python',
      },
      part('sr', 'shift-register-74hc165', {
        '16': 'p3v3',
        '8': '-',
        '1': 'load',
        '2': 'clk',
        '15': '-',
        '10': '-',
        '9': 'qh',
        ...Object.fromEntries(D165.map((pin, i) => [pin, i < 4 ? `in${i}` : '-'])),
      }),
      ...[0, 1, 2, 3].flatMap((i) => [
        button(`button${i}`, 'p3v3', `in${i}`),
        res(`pull${i}`, `in${i}`, '-', 10000),
      ]),
    ],
  },
  {
    id: 'analog-mux-knobs',
    topic: 'sensors',
    title: 'Eight analog inputs on one Pin',
    summary:
      'A CD4051 analog multiplexer connects one of 8 channels to COM. The board picks each channel with A, B and C and reads it on A0.',
    run: 'Press **Run** and open the **Serial monitor**. Turn the knobs: each one changes its own column, and the LED shows the highest.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          D2: 'a',
          D3: 'b',
          D4: 'c',
          A0: 'com',
          D9: 'd9',
        }),
        program: MUX_4051,
      },
      part('mux', 'mux-cd4051', {
        '16': 'v5',
        '8': '-',
        '7': '-',
        '6': '-',
        '11': 'a',
        '10': 'b',
        '9': 'c',
        '3': 'com',
        ...Object.fromEntries(CH4051.slice(0, 4).map((pin, i) => [pin, `k${i}`])),
      }),
      ...knobs('v5', ['k0', 'k1', 'k2', 'k3'], true),
      ...ledWithResistor('led', 'd9', '-', 'yellow', 330),
    ],
  },
  {
    id: 'pico-analog-mux-knobs',
    topic: 'sensors',
    title: 'Eight analog inputs in Python',
    summary:
      'A Pico-style board picks a CD4051 channel with three Pins and reads it with ADC(26), so 8 knobs share one ADC Pin.',
    run: 'Press **Run** and open the **Serial monitor**. Turn the knobs: the four readings change, and the LED shows the highest.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'p3v3',
          GP2: 'a',
          GP3: 'b',
          GP4: 'c',
          GP26: 'com',
          GP15: 'gp15',
        }),
        program: PICO_4051,
        programLanguage: 'python',
      },
      part('mux', 'mux-cd4051', {
        '16': 'p3v3',
        '8': '-',
        '7': '-',
        '6': '-',
        '11': 'a',
        '10': 'b',
        '9': 'c',
        '3': 'com',
        ...Object.fromEntries(CH4051.slice(0, 4).map((pin, i) => [pin, `k${i}`])),
      }),
      ...knobs('p3v3', ['k0', 'k1', 'k2', 'k3']),
      ...ledWithResistor('led', 'gp15', '-', 'yellow', 100),
    ],
  },
  {
    id: 'analog-mux-16',
    topic: 'sensors',
    title: 'Sixteen analog inputs',
    summary:
      'A 74HC4067 breakout has 16 channels and four select Pins. The board reads four knobs on C0 to C3; the other 12 channels are free for more.',
    run: 'Press **Run** and open the **Serial monitor**. Turn the knobs: C0 to C3 follow them, from 0 to 1023.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          D2: 's0',
          D3: 's1',
          D4: 's2',
          D5: 's3',
          A0: 'sig',
        }),
        program: MUX_4067,
      },
      part('mux', 'mux-74hc4067', {
        vcc: 'v5',
        gnd: '-',
        en: '-',
        sig: 'sig',
        s0: 's0',
        s1: 's1',
        s2: 's2',
        s3: 's3',
        c0: 'k0',
        c1: 'k1',
        c2: 'k2',
        c3: 'k3',
      }),
      ...knobs('v5', ['k0', 'k1', 'k2', 'k3'], true),
    ],
  },
  {
    id: 'pico-analog-mux-16',
    topic: 'sensors',
    title: 'Sixteen analog inputs in Python',
    summary:
      'A Pico-style board reads a 74HC4067 breakout: four Pins pick one of 16 channels, and ADC(26) reads it. Knobs sit on channels 0, 5, 10 and 15.',
    run: 'Press **Run** and open the **Serial monitor**. Turn the knobs: the four readings follow them, from 0 to 65535.',
    // The Pico's 3V3 feeds the + rail, which has room for every Wire.
    supply: null,
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': '+',
          GP2: 's0',
          GP3: 's1',
          GP4: 's2',
          GP5: 's3',
          GP26: 'sig',
        }),
        program: PICO_4067,
        programLanguage: 'python',
      },
      part('mux', 'mux-74hc4067', {
        vcc: '+',
        gnd: '-',
        en: '-',
        sig: 'sig',
        s0: 's0',
        s1: 's1',
        s2: 's2',
        s3: 's3',
        c0: 'k0',
        c5: 'k1',
        c10: 'k2',
        c15: 'k3',
      }),
      ...knobs('+', ['k0', 'k1', 'k2', 'k3']),
    ],
  },
  sonar('python'),
  sonar('c'),
];
