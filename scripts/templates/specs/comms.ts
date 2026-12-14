import type { TemplateSpec } from '../layout';
import { button, cap, ledWithResistor, part, res } from './parts';

/**
 * Templates for the radio and sound modules (#223, #245, #247, ADR-0084):
 * the nRF24L01 radio, the HC-05 Bluetooth module and the DFPlayer Mini, each
 * with a sample Program in C on the Nano-style board and in MicroPython on the
 * Pico-style board, mirroring the real libraries' examples.
 */

export const NRF24_SENDER_C = `#include <SPI.h>
#include <RF24.h>

// An nRF24L01 on SPI: CE on D9, CSN on D10. VCC is on 3V3, with 10 uF across it.
RF24 radio(9, 10);
byte address[5] = {'N', 'O', 'D', 'E', '1'};

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  if (!radio.begin()) {
    Serial.println("No radio: check the wiring");
  }
  radio.openWritingPipe(address);
  radio.stopListening();
}

void loop() {
  // Sends 1 while the button is pressed, 0 while it isn't.
  byte pressed = digitalRead(2) == LOW;
  bool ok = radio.write(&pressed, sizeof(pressed));
  if (ok) {
    Serial.print("Sent ");
    Serial.println(pressed);
  } else {
    Serial.println("Lost: no answer from the receiver");
  }
  delay(200);
}
`;

export const NRF24_RECEIVER_C = `#include <SPI.h>
#include <RF24.h>

// The same radio set-up as the sender: channel 76, 1 Mbps, address NODE1.
RF24 radio(9, 10);
byte address[5] = {'N', 'O', 'D', 'E', '1'};

void setup() {
  Serial.begin(9600);
  pinMode(4, OUTPUT);
  radio.begin();
  radio.openReadingPipe(1, address);
  radio.startListening();
}

void loop() {
  if (radio.available()) {
    byte pressed = 0;
    radio.read(&pressed, sizeof(pressed));
    Serial.print("Got ");
    Serial.println(pressed);
    // The LED follows the other board's button.
    digitalWrite(4, pressed);
  }
  // Looks for a message 100 times a second: plenty for a button.
  delay(10);
}
`;

export const NRF24_SENDER_PY = `from machine import Pin, SPI
from nrf24l01 import NRF24L01
import time

# An nRF24L01 on SPI0 (SCK GP18, MOSI GP19, MISO GP16), CSN on GP17, CE on GP20.
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
nrf = NRF24L01(spi, Pin(17), Pin(20), payload_size=4)
nrf.open_tx_pipe(b"NODE1")
button = Pin(15, Pin.IN, Pin.PULL_UP)

while True:
    # Sends 1 while the button is pressed, 0 while it isn't.
    pressed = 1 if button.value() == 0 else 0
    try:
        nrf.send(bytes([pressed, 0, 0, 0]))
        print("Sent", pressed)
    except OSError:
        print("Lost: no answer from the receiver")
    time.sleep(0.2)
`;

export const NRF24_RECEIVER_PY = `from machine import Pin, SPI
from nrf24l01 import NRF24L01
import time

# The same set-up as the sender: channel 46, 4-byte payloads, address NODE1.
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
nrf = NRF24L01(spi, Pin(17), Pin(20), payload_size=4)
nrf.open_rx_pipe(1, b"NODE1")
nrf.start_listening()
led = Pin(14, Pin.OUT)

while True:
    if nrf.any():
        data = nrf.recv()
        print("Got", data[0])
        # The LED follows the other board's button.
        led.value(data[0])
    time.sleep_ms(10)
`;

const NRF24_SENDER_PI = `from pyrf24 import RF24, RF24_PA_LOW, RF24_250KBPS
from gpiozero import Button
import time

# An nRF24L01 on SPI0 (SCLK GPIO 11, MOSI GPIO 10, MISO GPIO 9), CSN on CE0, CE on GPIO 22.
radio = RF24(22, 0)
if not radio.begin():
    raise RuntimeError("The radio isn't answering: check its wiring")
# The Pico's nrf24l01 driver: channel 46, 250 kbps, 4-byte payloads.
radio.channel = 46
radio.data_rate = RF24_250KBPS
radio.pa_level = RF24_PA_LOW
radio.payload_size = 4
radio.open_tx_pipe(b"NODE1")
radio.listen = False
button = Button(17)

while True:
    # Sends 1 while the button is pressed, 0 while it isn't.
    pressed = 1 if button.is_pressed else 0
    if radio.write(bytes([pressed, 0, 0, 0])):
        print("Sent", pressed)
    else:
        print("Lost: no answer from the receiver")
    time.sleep(0.2)
`;

const HC05_C = `// An HC-05 on the board's serial port: TX through a divider into RXD, TXD into RX.
// Its Pretend phone Setting is on: type in the Network monitor's phone.
void setup() {
  Serial.begin(9600);
  pinMode(4, OUTPUT);
  Serial.println("Send 1 to turn the lamp on, 0 to turn it off");
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == '1') {
      digitalWrite(4, HIGH);
      Serial.println("Lamp on");
    }
    if (c == '0') {
      digitalWrite(4, LOW);
      Serial.println("Lamp off");
    }
  }
}
`;

const HC05_PY = `from machine import Pin, UART
import time

# An HC-05 on UART0: GP0 (TX) into RXD, TXD into GP1 (RX), at 9600 baud.
# Its Pretend phone Setting is on: type in the Network monitor's phone.
uart = UART(0, baudrate=9600)
lamp = Pin(15, Pin.OUT)
uart.write("Send 1 to turn the lamp on, 0 to turn it off\\n")

while True:
    if uart.any():
        c = uart.read(1)
        if c == b"1":
            lamp.on()
            uart.write("Lamp on\\n")
        if c == b"0":
            lamp.off()
            uart.write("Lamp off\\n")
    time.sleep_ms(20)
`;

export const DFPLAYER_C = `#include <SoftwareSerial.h>
#include <DFRobotDFPlayerMini.h>

// The player's TX into D10, and D11 through 1 kOhm into its RX.
SoftwareSerial playerSerial(10, 11);
DFRobotDFPlayerMini player;

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  playerSerial.begin(9600);
  if (!player.begin(playerSerial)) {
    Serial.println("No player: check the wiring and the card");
    return;
  }
  player.volume(20);
  Serial.println("Press the doorbell");
}

void loop() {
  if (digitalRead(2) == LOW) {
    // Track 6 on the card is a ding-dong.
    player.play(6);
    Serial.println("Ding dong!");
    delay(1500);
  }
}
`;

export const DFPLAYER_PY = `from machine import Pin
from dfplayermini import Player
import time

# The player on UART1: GP4 (TX) into its RX, its TX into GP5 (RX).
music = Player(pin_TX=4, pin_RX=5)
time.sleep(1)
music.volume(20)
button = Pin(15, Pin.IN, Pin.PULL_UP)
print("Press the doorbell")

while True:
    if button.value() == 0:
        # Track 7 on the card is the Westminster chimes.
        music.play(7)
        print("Ding dong!")
        time.sleep(3)
    time.sleep_ms(20)
`;

const nano = (id: string, pins: Readonly<Record<string, string>>) =>
  part(id, 'microcontroller', { VIN: '+', GND: '-', ...pins });
const pico = (id: string, pins: Readonly<Record<string, string>>) =>
  part(id, 'pico-board', { GND: '-', ...pins });

/** An nRF24L01 with its 10 µF capacitor, on a board's nets prefixed `p`. */
const radio = (id: string, p: string) => [
  part(id, 'nrf24l01', {
    vcc: `${p}-3v3`,
    gnd: '-',
    ce: `${p}-ce`,
    csn: `${p}-csn`,
    sck: `${p}-sck`,
    mosi: `${p}-mosi`,
    miso: `${p}-miso`,
  }),
  cap(`${id}-capacitor`, `${p}-3v3`, '-', 10e-6),
];
const nanoRadio = (p: string) => ({
  '3V3': `${p}-3v3`,
  D9: `${p}-ce`,
  D10: `${p}-csn`,
  D11: `${p}-mosi`,
  D12: `${p}-miso`,
  D13: `${p}-sck`,
});
const piRadio = (p: string) => ({
  '3V3': `${p}-3v3`,
  GPIO22: `${p}-ce`,
  GPIO8: `${p}-csn`,
  GPIO10: `${p}-mosi`,
  GPIO9: `${p}-miso`,
  GPIO11: `${p}-sck`,
});
const picoRadio = (p: string) => ({
  '3V3': `${p}-3v3`,
  GP20: `${p}-ce`,
  GP17: `${p}-csn`,
  GP19: `${p}-mosi`,
  GP16: `${p}-miso`,
  GP18: `${p}-sck`,
});

export const COMMS: readonly TemplateSpec[] = [
  {
    id: 'nrf24-radio-link',
    topic: 'logic-and-digital',
    title: 'Two boards over radio',
    summary:
      "Two boards, each with an nRF24L01 radio. Press the sender's button and the receiver's LED lights: the press goes over the radio on channel 76 to the address NODE1.",
    run: "Press **Run**, then hold the sender's button: the receiver's LED lights. Open the **Network monitor** to see each radio message. Change the receiver's channel with `radio.setChannel(90);` and the messages are lost: **Why isn't it working?** explains.",
    parts: [
      { ...nano('sender', { ...nanoRadio('a'), D2: 'press' }), program: NRF24_SENDER_C },
      ...radio('radio-a', 'a'),
      button('button', 'press', '-'),
      { ...nano('receiver', { ...nanoRadio('b'), D4: 'got' }), program: NRF24_RECEIVER_C },
      ...radio('radio-b', 'b'),
      ...ledWithResistor('led', 'got', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-nrf24-radio-link',
    topic: 'logic-and-digital',
    title: 'Pico radio link in Python',
    summary:
      "Two Pico-style boards with nRF24L01 radios and MicroPython's nrf24l01 driver: the sender's button lights the receiver's LED.",
    run: "Press **Run**, then hold the sender's button: the receiver's LED lights. The **Network monitor** lists the 4-byte messages.",
    parts: [
      {
        ...pico('sender', { ...picoRadio('a'), GP15: 'press' }),
        program: NRF24_SENDER_PY,
        programLanguage: 'python',
      },
      ...radio('radio-a', 'a'),
      button('button', 'press', '-'),
      {
        ...pico('receiver', { ...picoRadio('b'), GP14: 'got' }),
        program: NRF24_RECEIVER_PY,
        programLanguage: 'python',
      },
      ...radio('radio-b', 'b'),
      ...ledWithResistor('led', 'got', '-', 'green', 100),
    ],
  },
  {
    id: 'pi-pico-nrf24-radio-link',
    topic: 'logic-and-digital',
    title: 'Pi to Pico over radio',
    summary:
      "A Pi-style board sends with pyrf24, the RF24 library's Python binding, and a Pico-style board receives with MicroPython's nrf24l01 driver: the Pi's button lights the Pico's LED.",
    run: "Press **Run** and wait for the Pi-style board to start up, then hold its button: the Pico's LED lights. The **Network monitor** lists the 4-byte messages. Change `radio.channel` on the Pi and the messages are lost.",
    parts: [
      {
        ...part('pi', 'pi-board', { GND: '-', ...piRadio('a'), GPIO17: 'press' }),
        program: NRF24_SENDER_PI,
        programLanguage: 'python',
      },
      ...radio('radio-a', 'a'),
      button('button', 'press', '-'),
      {
        ...pico('receiver', { ...picoRadio('b'), GP14: 'got' }),
        program: NRF24_RECEIVER_PY,
        programLanguage: 'python',
      },
      ...radio('radio-b', 'b'),
      ...ledWithResistor('led', 'got', '-', 'green', 100),
    ],
  },
  {
    id: 'hc05-phone-lamp',
    topic: 'logic-and-digital',
    title: 'Bluetooth lamp from a phone',
    summary:
      "An HC-05 Bluetooth module paired with a pretend phone. Send 1 or 0 from the phone and the board turns its lamp on or off, and answers back. A divider keeps the board's 5 V TX safe for RXD.",
    run: 'Press **Run** and open the **Network monitor**. Type `1` in the pretend phone and press **Send**: the LED lights and the phone shows "Lamp on". Send `0` to turn it off.',
    parts: [
      { ...nano('board', { '5V': 'v5', D1: 'tx', D0: 'rx', D4: 'lamp' }), program: HC05_C },
      part('bluetooth', 'hc05', { vcc: 'v5', gnd: '-', rxd: 'rxd', txd: 'rx' }, { phone: true }),
      res('divider-top', 'tx', 'rxd', 1000),
      res('divider-bottom', 'rxd', '-', 2000),
      ...ledWithResistor('lamp', 'lamp', '-', 'yellow', 330),
    ],
  },
  {
    id: 'pico-hc05-phone-lamp',
    topic: 'logic-and-digital',
    title: 'Pico Bluetooth lamp in Python',
    summary:
      'A Pico-style board talks to an HC-05 through machine.UART. Send 1 or 0 from the pretend phone to turn its lamp on or off.',
    run: 'Press **Run** and open the **Network monitor**. Type `1` in the pretend phone and press **Send**: the LED lights. Send `0` to turn it off.',
    parts: [
      {
        ...pico('pico', { VBUS: 'v5', GP0: 'rxd', GP1: 'txd', GP15: 'lamp' }),
        program: HC05_PY,
        programLanguage: 'python',
      },
      part('bluetooth', 'hc05', { vcc: 'v5', gnd: '-', rxd: 'rxd', txd: 'txd' }, { phone: true }),
      ...ledWithResistor('lamp', 'lamp', '-', 'yellow', 100),
    ],
  },
  {
    id: 'dfplayer-doorbell',
    topic: 'sound-and-music',
    title: 'Doorbell that plays a tune',
    summary:
      'A board drives a DFPlayer Mini over SoftwareSerial with the DFRobotDFPlayerMini library. Press the button and the speaker plays the ding-dong on track 6; the LED on BUSY lights while it plays.',
    run: 'Press **Run**, wait for "Press the doorbell" in the **Serial monitor**, then press the button. Turn on sound to hear the ding-dong.',
    parts: [
      {
        ...nano('board', { '5V': 'v5', D10: 'player-tx', D11: 'board-tx', D2: 'press' }),
        program: DFPLAYER_C,
      },
      part('player', 'dfplayer-mini', {
        vcc: 'v5',
        gnd: '-',
        rx: 'player-rx',
        tx: 'player-tx',
        spk1: 'speaker-a',
        spk2: 'speaker-b',
        busy: 'busy',
      }),
      res('rx-resistor', 'board-tx', 'player-rx', 1000),
      part('speaker', 'speaker', { positive: 'speaker-a', negative: 'speaker-b' }),
      button('button', 'press', '-'),
      ...ledWithResistor('playing', 'v5', 'busy', 'green', 1000),
    ],
  },
  {
    id: 'pico-dfplayer-doorbell',
    topic: 'sound-and-music',
    title: 'Pico doorbell in Python',
    summary:
      "A Pico-style board plays the Westminster chimes on a DFPlayer Mini with the dfplayermini driver's Player, when the button is pressed.",
    run: 'Press **Run**, then press the button. Select the player to see the track it plays, and turn on sound to hear the chimes.',
    parts: [
      {
        ...pico('pico', { VBUS: 'v5', GP4: 'player-rx', GP5: 'player-tx', GP15: 'press' }),
        program: DFPLAYER_PY,
        programLanguage: 'python',
      },
      part('player', 'dfplayer-mini', {
        vcc: 'v5',
        gnd: '-',
        rx: 'player-rx',
        tx: 'player-tx',
        spk1: 'speaker-a',
        spk2: 'speaker-b',
      }),
      part('speaker', 'speaker', { positive: 'speaker-a', negative: 'speaker-b' }),
      button('button', 'press', '-'),
    ],
  },
];
