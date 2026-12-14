import type { TemplateSpec } from '../layout';
import { button, ledWithResistor, part, res } from './parts';

/**
 * Templates for the wireless modules (#285): a 433 MHz wireless doorbell
 * (RadioHead's RH_ASK), an HC-06 and an HM-10 that let the pretend phone
 * switch an LED, and a LoRa weather beacon. Each in C and in MicroPython on
 * the Pico-style board, mirroring the real libraries' examples.
 */

const DOORBELL_TX_C = `#include <RH_ASK.h>
#include <SPI.h>

// RadioHead's ASK driver at 2000 bit/s: it keys the 433 MHz transmitter's
// DATA from pin 12 (and listens on pin 11, unused here).
RH_ASK driver;
byte ding[4] = {'D', 'i', 'n', 'g'};

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);  // the bell button
  if (!driver.init()) Serial.println("init failed");
}

void loop() {
  if (digitalRead(2) == LOW) {
    driver.send(ding, 4);
    driver.waitPacketSent();
    Serial.println("Sent Ding");
    delay(300);
  }
}
`;

const DOORBELL_RX_C = `#include <RH_ASK.h>
#include <SPI.h>

// The receiver's DATA goes to pin 11. RH_ASK ignores the noise between
// messages: only a packet with a good check sum gets through.
RH_ASK driver;
byte buf[12];

void setup() {
  Serial.begin(9600);
  pinMode(4, OUTPUT);
  if (!driver.init()) Serial.println("init failed");
}

void loop() {
  byte len = 12;
  if (driver.recv(buf, &len)) {
    if (len == 4 && buf[0] == 'D') {
      Serial.println("Ding dong!");
      digitalWrite(4, HIGH);
      delay(500);
      digitalWrite(4, LOW);
    }
  }
}
`;

const DOORBELL_TX_PY = `from machine import Pin
from rh_ask import RH_ASK
import time

# RadioHead's ASK format at 2000 bit/s: GP14 keys the transmitter's DATA.
rf = RH_ASK(2000, rx_pin=15, tx_pin=14)
rf.init()
button = Pin(13, Pin.IN, Pin.PULL_UP)

while True:
    if button.value() == 0:
        rf.send(b"Ding")
        rf.wait_packet_sent()
        print("Sent Ding")
        time.sleep(0.3)
    time.sleep(0.01)
`;

const DOORBELL_RX_PY = `from machine import Pin
from rh_ask import RH_ASK
import time

# The receiver's 5 V DATA comes to GP15 through a 1 kΩ / 2 kΩ divider.
rf = RH_ASK(2000, rx_pin=15, tx_pin=14)
rf.init()
led = Pin(25, Pin.OUT)  # the board's own LED

while True:
    msg = rf.recv()
    if msg == b"Ding":
        print("Ding dong!")
        led.on()
        time.sleep(0.5)
        led.off()
`;

const PHONE_LED_C = (module: string) => `// An ${module} on the board's Serial port, at 9600 baud.
// Send 1 or 0 from the pretend phone to switch the LED.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  Serial.println("Send 1 for on, 0 for off");
}

void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == '1') {
      digitalWrite(13, HIGH);
      Serial.println("LED on");
    } else if (c == '0') {
      digitalWrite(13, LOW);
      Serial.println("LED off");
    }
  }
}
`;

const PHONE_LED_PY = (module: string) => `from machine import UART, Pin
import time

# An ${module} on UART0: GP0 to its RXD, GP1 from its TXD, at 9600 baud.
uart = UART(0, 9600)
led = Pin(15, Pin.OUT)
uart.write("Send 1 for on, 0 for off\\r\\n")

while True:
    if uart.any():
        c = uart.read(1)
        if c == b"1":
            led.on()
            uart.write("LED on\\r\\n")
        elif c == b"0":
            led.off()
            uart.write("LED off\\r\\n")
    time.sleep(0.01)
`;

const BEACON_TX_C = `#include <SPI.h>
#include <LoRa.h>

// A LoRa module on the Pico's SPI (MISO GP16, SCK GP18, MOSI GP19), with
// NSS on GP17, RST on GP20 and DIO0 on GP21. An LM35 on GP26 gives 10 mV per °C.
int count = 0;

void setup() {
  Serial.begin(9600);
  LoRa.setPins(17, 20, 21);
  if (!LoRa.begin(433E6)) {
    Serial.println("Starting LoRa failed!");
    while (true) {}
  }
}

void loop() {
  float celsius = analogRead(26) * 330.0 / 4095;  // 12-bit, 0 to 3.3 V
  LoRa.beginPacket();
  LoRa.print("Beacon ");
  LoRa.print(count);
  LoRa.print(": ");
  LoRa.print(celsius, 1);
  LoRa.print(" C");
  LoRa.endPacket();
  Serial.print("Sent ");
  Serial.println(count);
  count++;
  delay(1000);
}
`;

const BEACON_RX_C = `#include <SPI.h>
#include <LoRa.h>

// The same pins and the same frequency, spreading factor (7), bandwidth
// (125 kHz) and sync word (0x12) as the beacon.
void setup() {
  Serial.begin(9600);
  LoRa.setPins(17, 20, 21);
  if (!LoRa.begin(433E6)) {
    Serial.println("Starting LoRa failed!");
    while (true) {}
  }
}

void loop() {
  if (LoRa.parsePacket()) {
    while (LoRa.available()) {
      Serial.print((char)LoRa.read());
    }
    Serial.print("  RSSI ");
    Serial.println(LoRa.packetRssi());
  }
}
`;

const BEACON_TX_PY = `from machine import Pin, SPI, ADC
from lora import SX1278
import time

# A LoRa module on SPI0 (SCK GP18, MOSI GP19, MISO GP16), NSS on GP17,
# RST on GP20 and DIO0 on GP21. An LM35 on GP26 gives 10 mV per °C.
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
modem = SX1278(spi, Pin(17), dio0=Pin(21), reset=Pin(20))
sensor = ADC(26)
count = 0

while True:
    celsius = sensor.read_u16() * 330 / 65535
    modem.send("Beacon {}: {:.1f} C".format(count, celsius).encode())
    print("Sent", count)
    count += 1
    time.sleep(1)
`;

const BEACON_RX_PY = `from machine import Pin, SPI
from lora import SX1278

# The same wiring and settings as the beacon.
spi = SPI(0, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
modem = SX1278(spi, Pin(17), dio0=Pin(21), reset=Pin(20))

while True:
    rx = modem.recv(timeout_ms=2000)
    if rx:
        print(rx.decode())
`;

const nano = (id: string, pins: Readonly<Record<string, string>>) =>
  part(id, 'microcontroller', { VIN: '+', GND: '-', ...pins });
const pico = (id: string, pins: Readonly<Record<string, string>>) =>
  part(id, 'pico-board', { GND: '-', ...pins });

const askTx = (vcc: string, data: string) =>
  part('transmitter', 'ask433-transmitter', { data, vcc, gnd: '-' });
const askRx = (vcc: string, data: string) =>
  part('receiver', 'ask433-receiver', { vcc, data, gnd: '-' });

/** A LoRa module on its own nets (`p` names them). */
const lora = (id: string, p: string) =>
  part(id, 'lora-module', {
    gnd: '-',
    vcc: `${p}-3v3`,
    miso: `${p}-miso`,
    mosi: `${p}-mosi`,
    sck: `${p}-sck`,
    nss: `${p}-nss`,
    rst: `${p}-rst`,
    dio0: `${p}-dio0`,
  });
const picoLora = (p: string) => ({
  '3V3': `${p}-3v3`,
  GP16: `${p}-miso`,
  GP17: `${p}-nss`,
  GP18: `${p}-sck`,
  GP19: `${p}-mosi`,
  GP20: `${p}-rst`,
  GP21: `${p}-dio0`,
});

export const WIRELESS: readonly TemplateSpec[] = [
  {
    id: 'ask433-wireless-doorbell',
    topic: 'logic-and-digital',
    title: '433 MHz wireless doorbell',
    summary:
      "A 433 MHz transmitter and receiver make a wireless doorbell. Press the button on the sending board: RadioHead's RH_ASK turns \"Ding\" into a burst of pulses on the transmitter's DATA, and the receiving board decodes them from the receiver's DATA and flashes its LED.",
    run: 'Press **Run**, then press the button: the LED flashes and the **Serial monitor** shows "Ding dong!". Open the **Radio monitor** to see each message. Set one module to 315 MHz and nothing arrives: **Why isn\'t it working?** explains.',
    parts: [
      { ...nano('sender', { '5V': 'tx-5v', D12: 'tx-data', D2: 'press' }), program: DOORBELL_TX_C },
      askTx('tx-5v', 'tx-data'),
      button('button', 'press', '-'),
      { ...nano('bell', { '5V': 'rx-5v', D11: 'rx-data', D4: 'light' }), program: DOORBELL_RX_C },
      askRx('rx-5v', 'rx-data'),
      ...ledWithResistor('led', 'light', '-', 'yellow', 330),
    ],
  },
  {
    id: 'pico-ask433-wireless-doorbell',
    topic: 'logic-and-digital',
    title: 'Pico wireless doorbell in Python',
    summary:
      'Two Pico-style boards make a 433 MHz wireless doorbell with the rh_ask module. The receiver needs 5 V, so its DATA comes to the 3.3 V board through a 1 kΩ / 2 kΩ divider.',
    run: 'Press **Run**, then press the button: the receiving board\'s own LED flashes and the **Serial monitor** shows "Ding dong!".',
    parts: [
      {
        ...pico('sender', { VBUS: 'tx-5v', GP14: 'tx-data', GP13: 'press' }),
        program: DOORBELL_TX_PY,
        programLanguage: 'python',
      },
      askTx('tx-5v', 'tx-data'),
      button('button', 'press', '-'),
      {
        ...pico('bell', { VBUS: 'rx-5v', GP15: 'rx-in' }),
        program: DOORBELL_RX_PY,
        programLanguage: 'python',
      },
      res('divider-top', 'rx-data', 'rx-in', 1000),
      res('divider-bottom', 'rx-in', '-', 2000),
      askRx('rx-5v', 'rx-data'),
    ],
  },
  {
    id: 'hc06-bluetooth-led',
    topic: 'logic-and-digital',
    title: 'HC-06 Bluetooth LED',
    summary:
      "An HC-06 joins the board's serial port to a pretend phone, just like an HC-05 but with four Pins and only the slave role. Send 1 or 0 from the phone to switch the LED. A divider brings the board's 5 V TX down to 3.3 V for the module's RXD.",
    run: 'Press **Run** and open the **Phone**. Send `1`: the LED lights and the phone shows "LED on". Send `0` to switch it off.',
    parts: [
      {
        ...nano('board', { '5V': 'v5', D0: 'bt-tx', D1: 'board-tx', D13: 'lamp' }),
        program: PHONE_LED_C('HC-06'),
      },
      res('divider-top', 'board-tx', 'bt-rx', 1000),
      res('divider-bottom', 'bt-rx', '-', 2000),
      part(
        'bluetooth',
        'hc06-bluetooth',
        { vcc: 'v5', gnd: '-', txd: 'bt-tx', rxd: 'bt-rx' },
        { phone: true },
      ),
      ...ledWithResistor('led', 'lamp', '-', 'blue', 330),
    ],
  },
  {
    id: 'pico-hc06-bluetooth',
    topic: 'logic-and-digital',
    title: 'Pico HC-06 LED in Python',
    summary:
      "A Pico-style board reads an HC-06 Bluetooth module with machine.UART: send 1 or 0 from the pretend phone to switch the LED. The Pico's 3.3 V TX needs no divider.",
    run: 'Press **Run** and open the **Phone**. Send `1`: the LED lights and the phone shows "LED on".',
    parts: [
      {
        ...pico('pico', { VBUS: 'v5', GP0: 'bt-rx', GP1: 'bt-tx', GP15: 'lamp' }),
        program: PHONE_LED_PY('HC-06'),
        programLanguage: 'python',
      },
      part(
        'bluetooth',
        'hc06-bluetooth',
        { vcc: 'v5', gnd: '-', txd: 'bt-tx', rxd: 'bt-rx' },
        { phone: true },
      ),
      ...ledWithResistor('led', 'lamp', '-', 'blue', 100),
    ],
  },
  {
    id: 'hm10-ble-led',
    topic: 'logic-and-digital',
    title: 'HM-10 Bluetooth Low Energy LED',
    summary:
      "An HM-10 passes the board's serial port to the pretend phone over Bluetooth Low Energy. The Program is the same as for an HC-05: only the radio differs. Its STATE Pin lights a second LED while the phone is connected.",
    run: 'Press **Run** and open the **Phone**: the STATE LED lights once it connects. Send `1`: the LED lights and the phone shows "LED on".',
    parts: [
      {
        ...nano('board', { '5V': 'v5', D0: 'bt-tx', D1: 'board-tx', D13: 'lamp' }),
        program: PHONE_LED_C('HM-10'),
      },
      res('divider-top', 'board-tx', 'bt-rx', 1000),
      res('divider-bottom', 'bt-rx', '-', 2000),
      part(
        'ble',
        'hm10-ble',
        { vcc: 'v5', gnd: '-', txd: 'bt-tx', rxd: 'bt-rx', state: 'linked' },
        { phone: true },
      ),
      ...ledWithResistor('led', 'lamp', '-', 'blue', 330),
      ...ledWithResistor('state-led', 'linked', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-hm10-ble',
    topic: 'logic-and-digital',
    title: 'Pico HM-10 LED in Python',
    summary:
      'A Pico-style board reads an HM-10 Bluetooth Low Energy module with machine.UART: send 1 or 0 from the pretend phone to switch the LED.',
    run: 'Press **Run** and open the **Phone**. Send `1`: the LED lights and the phone shows "LED on".',
    parts: [
      {
        ...pico('pico', { VBUS: 'v5', GP0: 'bt-rx', GP1: 'bt-tx', GP15: 'lamp' }),
        program: PHONE_LED_PY('HM-10'),
        programLanguage: 'python',
      },
      part('ble', 'hm10-ble', { vcc: 'v5', gnd: '-', txd: 'bt-tx', rxd: 'bt-rx' }, { phone: true }),
      ...ledWithResistor('led', 'lamp', '-', 'blue', 100),
    ],
  },
  {
    id: 'lora-weather-beacon',
    topic: 'logic-and-digital',
    title: 'LoRa weather beacon',
    summary:
      'A Pico-style board, programmed in C, reads an LM35 thermometer and sends the temperature every second over a LoRa radio; a second board with its own LoRa module prints each packet and how strong it was. Both use 433 MHz, spreading factor 7, 125 kHz and sync word 0x12.',
    run: "Press **Run**: the receiver's **Serial monitor** shows \"Beacon 0: 25.0 C\" and its RSSI. Change the LM35's temperature to see it travel. Give one Program `LoRa.setSpreadingFactor(9);` and nothing arrives: **Why isn't it working?** explains.",
    parts: [
      {
        ...pico('beacon', { ...picoLora('a'), VBUS: 'a-5v', GP26: 'temp' }),
        program: BEACON_TX_C,
        programLanguage: 'c',
      },
      lora('beacon-radio', 'a'),
      part('thermometer', 'lm35', { vs: 'a-5v', out: 'temp', gnd: '-' }),
      { ...pico('base', picoLora('b')), program: BEACON_RX_C, programLanguage: 'c' },
      lora('base-radio', 'b'),
    ],
  },
  {
    id: 'pico-lora-weather-beacon',
    topic: 'logic-and-digital',
    title: 'Pico LoRa weather beacon in Python',
    summary:
      "Two Pico-style boards with LoRa modules and micropython-lib's lora driver: one reads an LM35 and sends the temperature every second, the other prints each packet.",
    run: 'Press **Run**: the receiver prints "Beacon 0: 25.0 C". Change the LM35\'s temperature to see it travel.',
    parts: [
      {
        ...pico('beacon', { ...picoLora('a'), VBUS: 'a-5v', GP26: 'temp' }),
        program: BEACON_TX_PY,
        programLanguage: 'python',
      },
      lora('beacon-radio', 'a'),
      part('thermometer', 'lm35', { vs: 'a-5v', out: 'temp', gnd: '-' }),
      {
        ...pico('base', picoLora('b')),
        program: BEACON_RX_PY,
        programLanguage: 'python',
      },
      lora('base-radio', 'b'),
    ],
  },
];
