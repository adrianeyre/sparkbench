/** New Lessons: communication and wireless (#265). */
import { ledWithResistor, part, res } from '../templates/specs/parts';
import type { LessonSpec } from './types';

/** Sends the keys 1, 2 and 3 in turn, once a second, through the infrared LED on pin 3. */
const SENDER = `#include <IRremote.hpp>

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

/** Prints every message the receiver on pin 2 hears, and toggles the LED on pin 7. */
const RECEIVER = `#include <IRremote.hpp>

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

export const COMMUNICATION_AND_WIRELESS: LessonSpec[] = [
  {
    id: 'sending-signals',
    topic: 'communication-and-wireless',
    parts: [
      { ...part('sender', 'microcontroller', { VIN: '+', GND: '-', D3: 'd3' }), program: SENDER },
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
        program: RECEIVER,
      },
      part('receiver', 'ir-receiver', { out: 'ir', gnd: '-', vcc: 'v5' }),
      ...ledWithResistor('led', 'd7', '-', 'yellow', 330),
    ],
    related: ['missions/tv-remote-lamp', 'missions/remote-volume-bar'],
    check(p) {
      let on = 0;
      let off = 0;
      for (let t = 0.5; t <= 5; t += 0.5) {
        p.at(t);
        if (p.lit()) on++;
        else off++;
      }
      p.expect(on > 0 && off > 0, 'the LED changes as each message arrives');
    },
    words: `
## title

Sending signals

## summary

One board sends a message in flashes of infrared light, and another reads it.

## overview

A TV remote has no wire to the TV. It sends its message as flashes of **infrared light**. You cannot see it, but the TV can.

The flashes are not random. They make a pattern of short and long gaps. It is a code. The sender makes the code, and the receiver reads it back. Both must agree on the code. Remotes often use one called **NEC**.

The receiver is a small part with a sensor and a chip in one. It ignores steady light and listens for the pattern. It sends the clean result to a pin on a board.

## components

- **Battery**: 9 V, for both boards.
- **Sender board**: a microcontroller with a Program. It sends the keys 1, 2 and 3, one a second.
- **Resistor**: 220 Ω, to keep the infrared LED safe.
- **Infrared LED**: sends the flashes.
- **IR receiver**: reads the flashes.
- **Receiver board**: a second microcontroller. Its Program reads each message and flips the LED.
- **LED and resistor**: yellow, with 330 Ω.

## circuit

Press **Run** and open the **Serial monitor** for the receiver board. Once a second it shows a new key, 12, 24 and 94.

Each time, the yellow LED flips. No Wire joins the two boards' signals. The message crosses the gap as light.

Select each board to read its Program. Turn the infrared LED the wrong way round and nothing gets through.

## maths

The infrared LED has about 1.2 V across it. The resistor takes the rest of the 5 V pin:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

The code is sent at about 38 000 flashes a second. That is the **carrier**. The receiver listens only for that rate. So a lamp or the sun does not fool it.

A NEC message has 32 bits. Each bit takes about 1.1 to 2.2 ms. So one message lasts about {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Light is only one way to send a signal. Two boards can also talk over wires. This is **serial**, with one wire for each direction. Radio does it with no wires and no line of sight. They all do the same job. A sender turns a message into a pattern, and a receiver turns the pattern back.
`,
  },
];
