import type { TemplateSpec } from '../layout';
import { ledWithResistor, part, res } from './parts';

/**
 * Templates for IR (#234, ADR-0084): an IR remote and IR receiver with a
 * board decoding NEC in C (`IRremote`) and in Python (`ir_rx`), and one
 * board sending IR to another through an infrared LED (`IrSender`, `ir_tx`).
 */

/** Lights an RGB LED by remote key: 1 red, 2 green, 3 blue, 0 white, power off. */
export const IR_RGB_LAMP = `#include <IRremote.hpp>

// The IR receiver's OUT is on pin 2; the RGB LED's legs on pins 9, 10 and 11.
// Keys: 1 red, 2 green, 3 blue, 0 white, power off.
const int RED = 9;
const int GREEN = 10;
const int BLUE = 11;

void show(int r, int g, int b) {
  digitalWrite(RED, r);
  digitalWrite(GREEN, g);
  digitalWrite(BLUE, b);
}

void setup() {
  Serial.begin(9600);
  pinMode(RED, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(BLUE, OUTPUT);
  IrReceiver.begin(2, ENABLE_LED_FEEDBACK);
  Serial.println("Ready for the remote");
}

void loop() {
  if (IrReceiver.decode()) {
    IrReceiver.printIRResultShort(&Serial);
    // A held key sends repeat codes: only a new press changes the colour.
    if (!(IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT)) {
      int key = IrReceiver.decodedIRData.command;
      if (key == 0x0C) show(HIGH, LOW, LOW);
      if (key == 0x18) show(LOW, HIGH, LOW);
      if (key == 0x5E) show(LOW, LOW, HIGH);
      if (key == 0x16) show(HIGH, HIGH, HIGH);
      if (key == 0x45) show(LOW, LOW, LOW);
    }
    IrReceiver.resume();
  }
}
`;

/** A bar of three LEDs that volume up and volume down move. */
export const IR_VOLUME_BAR = `#include <IRremote.hpp>

// Volume up and volume down on the remote move a bar of three LEDs (pins 4, 5, 6).
int level = 0;

void showLevel() {
  digitalWrite(4, level >= 1 ? HIGH : LOW);
  digitalWrite(5, level >= 2 ? HIGH : LOW);
  digitalWrite(6, level >= 3 ? HIGH : LOW);
}

void setup() {
  pinMode(4, OUTPUT);
  pinMode(5, OUTPUT);
  pinMode(6, OUTPUT);
  IrReceiver.begin(2, ENABLE_LED_FEEDBACK);
  showLevel();
}

void loop() {
  if (IrReceiver.decode()) {
    // Holding a key sends repeat codes with the same command, so the level keeps moving.
    int key = IrReceiver.decodedIRData.command;
    if (key == 0x43 && level < 3) level++;
    if (key == 0x44 && level > 0) level--;
    showLevel();
    IrReceiver.resume();
  }
}
`;

const PICO_RECEIVER = `from machine import Pin
from ir_rx.nec import NEC_8
from ir_rx.print_error import print_error
import time

# The IR receiver's OUT is on GP16; an LED on GP15.
led = Pin(15, Pin.OUT)

def key_pressed(data, addr, ctrl):
    # A held key sends repeat codes after its first message.
    if data == NEC_8.REPEAT:
        print("repeat")
        return
    print("key", hex(data), "from address", addr)
    led.toggle()

ir = NEC_8(Pin(16, Pin.IN), key_pressed)
ir.error_function(print_error)

while True:
    time.sleep(0.1)
`;

const C_SENDER = `#include <IRremote.hpp>

// Sends the keys 1, 2 and 3 in turn, once a second, through the infrared LED on pin 3.
const int KEYS[3] = {0x0C, 0x18, 0x5E};
int next = 0;

void setup() {
  IrSender.begin(3);
}

void loop() {
  IrSender.sendNEC(0x00, KEYS[next], 0);
  next = (next + 1) % 3;
  delay(1000);
}
`;

const PICO_SENDER = `from machine import Pin
from ir_tx.nec import NEC
import time

# An infrared LED on GP17 sends a count once a second, from address 1.
nec = NEC(Pin(17, Pin.OUT, value=0))
count = 0
while True:
    nec.transmit(0x01, count)
    print("sent", count)
    count = (count + 1) % 256
    time.sleep(1)
`;

const C_RECEIVER = `#include <IRremote.hpp>

// Prints every IR message the receiver on pin 2 hears, and toggles pin 7's LED for each one.
bool lit = false;

void setup() {
  Serial.begin(9600);
  pinMode(7, OUTPUT);
  IrReceiver.begin(2, ENABLE_LED_FEEDBACK);
}

void loop() {
  if (IrReceiver.decode()) {
    Serial.print("address ");
    Serial.print(IrReceiver.decodedIRData.address);
    Serial.print(" command ");
    Serial.println(IrReceiver.decodedIRData.command);
    lit = !lit;
    digitalWrite(7, lit ? HIGH : LOW);
    IrReceiver.resume();
  }
}
`;

const REMOTE_RUN =
  'Select the **IR remote** and hold a key during the Run (or press its shortcut key, shown in each key’s tooltip).';

export const IR: TemplateSpec[] = [
  {
    id: 'ir-remote-decoder',
    topic: 'communication-and-wireless',
    title: 'IR remote decoder',
    summary:
      'A board decodes the IR remote’s NEC messages from an IR receiver on pin 2, prints each one and lights an RGB LED by key.',
    run: `Press **Run** and open the **Serial monitor**. ${REMOTE_RUN} Keys 1, 2 and 3 light red, green and blue, 0 lights white and power turns it off. Holding a key prints repeat codes.`,
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'ir',
          D9: 'd9',
          D10: 'd10',
          D11: 'd11',
        }),
        program: IR_RGB_LAMP,
      },
      part('receiver', 'ir-receiver', { out: 'ir', gnd: '-', vcc: 'v5' }),
      part('remote', 'ir-remote', {}),
      res('red-resistor', 'd9', 'red', 220),
      res('green-resistor', 'd10', 'green', 220),
      res('blue-resistor', 'd11', 'blue', 220),
      part('rgb', 'rgb-led-cc', { red: 'red', green: 'green', blue: 'blue', common: '-' }),
    ],
  },
  {
    id: 'ir-remote-pico',
    topic: 'communication-and-wireless',
    title: 'IR remote on a Pico',
    summary:
      'A Pico-style board decodes the IR remote in MicroPython with ir_rx: each key press prints its command and toggles an LED.',
    run: `Press **Run** and open the **Serial monitor**. ${REMOTE_RUN} Each new press toggles the LED on GP15; holding a key prints “repeat”. Tick the receiver’s **Covered** Setting and it hears nothing.`,
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', '3V3': 'p3v3', GP16: 'ir', GP15: 'gp15' }),
        program: PICO_RECEIVER,
        programLanguage: 'python',
      },
      part('receiver', 'ir-receiver', { out: 'ir', gnd: '-', vcc: 'p3v3' }),
      part('remote', 'ir-remote', {}),
      ...ledWithResistor('led', 'gp15', '-', 'green', 220),
    ],
  },
  {
    id: 'ir-board-to-board',
    topic: 'communication-and-wireless',
    title: 'Board-to-board IR',
    summary:
      'One board sends the remote’s keys 1, 2 and 3 with IrSender through an infrared LED; another hears them on an IR receiver, prints them and toggles an LED.',
    run: 'Press **Run** and open the **Serial monitor** for the receiving board. Once a second it prints the next command, 12, 24 or 94, and its LED changes. No Wire joins the two boards’ signals: the IR message crosses the Bench. Turn the infrared LED round and nothing gets through.',
    parts: [
      {
        ...part('sender', 'microcontroller', { VIN: '+', GND: '-', D3: 'd3' }),
        program: C_SENDER,
      },
      res('ir-resistor', 'd3', 'ir-a', 220),
      part('ir-led', 'infrared-led', { anode: 'ir-a', cathode: '-' }),
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'ir',
          D7: 'd7',
        }),
        program: C_RECEIVER,
      },
      part('receiver', 'ir-receiver', { out: 'ir', gnd: '-', vcc: 'v5' }),
      ...ledWithResistor('led', 'd7', '-', 'yellow', 330),
    ],
  },
  {
    id: 'ir-sender-python',
    topic: 'communication-and-wireless',
    title: 'IR sender in Python',
    summary:
      'A Pico-style board sends a count over IR with ir_tx through an infrared LED; a Mega-style board on the Bench hears it on an IR receiver and prints it.',
    run: 'Press **Run** and open the **Serial monitor** for each board. Once a second the Pico sends the next number from address 1; the Mega-style board prints it and toggles its LED. No Wire joins the two boards’ signals: the IR message crosses the Bench.',
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', GP17: 'gp17' }),
        program: PICO_SENDER,
        programLanguage: 'python',
      },
      res('ir-resistor', 'gp17', 'ir-a', 220),
      part('ir-led', 'infrared-led', { anode: 'ir-a', cathode: '-' }),
      {
        ...part('board', 'mega-board', { VIN: '+', GND: '-', '5V': 'v5', D2: 'ir', D7: 'd7' }),
        program: C_RECEIVER,
      },
      part('receiver', 'ir-receiver', { out: 'ir', gnd: '-', vcc: 'v5' }),
      ...ledWithResistor('led', 'd7', '-', 'yellow', 330),
    ],
  },
];
