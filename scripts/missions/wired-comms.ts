/**
 * Missions for the wired and network comms modules (#286), each on the
 * Pico-style board with a MicroPython Program loaded and a C one for the
 * board's other language (`programs`): two boards over RS-485, a text when
 * the door opens, a CAN module's self-test, a reading posted over Ethernet,
 * an NFC card, a 125 kHz tag and an FM station.
 */
import { ledWithResistor, part, res } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import {
  exists,
  networkPosted,
  notSameNet,
  pin,
  sameNet,
  serialContains,
  type MissionSpec,
} from './types';

/** A Pico-style board on its own USB: GND on `-`. */
const pico = (id: string, program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part(id, 'pico-board', { GND: '-', ...pins }),
  program,
  programLanguage: 'python',
});

const P = (id: string) => pin('pico-board', id);

// ---- 1. Two boards over RS-485 ------------------------------------------------------------

const MASTER_PY = `from umodbus.serial import Serial as ModbusRTUMaster
from machine import Pin
import time

# The master asks slave 1 for its light level over RS-485.
# UART0: TX GP0 to DI, RX GP1 from RO; GP2 turns the driver on (DE and RE).
host = ModbusRTUMaster(pins=(Pin(0), Pin(1)), baudrate=9600, uart_id=0, ctrl_pin=2)

while True:
    try:
        light = host.read_holding_registers(slave_addr=1, starting_addr=0, register_qty=1)
        print('Light on the other board:', light[0])
    except OSError:
        print('No answer from slave 1')
    time.sleep(1)
`;

const MASTER_C = `#include <ModbusMaster.h>

// The master asks slave 1 for its light level over RS-485.
// Serial1: TX GP0 to DI, RX GP1 from RO; GP2 turns the driver on (DE and RE).
#define DE_RE 2
ModbusMaster node;

void preTransmission() { digitalWrite(DE_RE, HIGH); }
void postTransmission() { digitalWrite(DE_RE, LOW); }

void setup() {
  pinMode(DE_RE, OUTPUT);
  digitalWrite(DE_RE, LOW);
  Serial.begin(115200);
  Serial1.begin(9600);
  node.begin(1, Serial1);
  node.preTransmission(preTransmission);
  node.postTransmission(postTransmission);
}

void loop() {
  if (node.readHoldingRegisters(0, 1) == node.ku8MBSuccess) {
    Serial.print("Light on the other board: ");
    Serial.println(node.getResponseBuffer(0));
  } else {
    Serial.println("No answer from slave 1");
  }
  delay(1000);
}
`;

const SLAVE_PY = `from umodbus.serial import ModbusRTU
from machine import ADC, Pin
import time

# Slave 1: it answers the master with its light level in holding register 0.
client = ModbusRTU(addr=1, pins=(Pin(0), Pin(1)), baudrate=9600, uart_id=0, ctrl_pin=2)
client.add_hreg(0, 0)
light = ADC(26)

while True:
    client.set_hreg(0, light.read_u16() >> 6)
    client.process()
`;

const SLAVE_C = `#include <ModbusRTUSlave.h>

// Slave 1: it answers the master with its light level in holding register 0.
ModbusRTUSlave modbus(Serial1, 2);
uint16_t registers[1] = {0};

void setup() {
  modbus.configureHoldingRegisters(registers, 1);
  modbus.begin(1, 9600);
}

void loop() {
  registers[0] = analogRead(A0);
  modbus.poll();
}
`;

const max485 = (id: string, n: string) =>
  part(id, 'max485-module', {
    vcc: `${n}v3`,
    gnd: '-',
    di: `${n}tx`,
    ro: `${n}rx`,
    de: `${n}dere`,
    re: `${n}dere`,
    a: 'busa',
    b: 'busb',
  });

// ---- 2. Text me when the door opens -------------------------------------------------------

const DOOR_PY = `from machine import UART, Pin
import time

# A SIM800L on UART0 (GP0 TX to its RXD, GP1 RX from its TXD).
# The door's reed switch holds GP15 LOW while the door is shut.
gsm = UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1))
door = Pin(15, Pin.IN, Pin.PULL_UP)

def command(text, wait=0.3):
    gsm.write(text + '\\r\\n')
    time.sleep(wait)
    if gsm.any():
        print(gsm.read().decode())

print('Waiting for the network...')
time.sleep(5)
command('AT+CMGF=1')

was_open = door.value() == 1
while True:
    is_open = door.value() == 1
    if is_open and not was_open:
        print('Door opened: texting')
        gsm.write('AT+CMGS="+447700900123"\\r\\n')
        time.sleep(0.3)
        gsm.write('The door just opened!')
        gsm.write(bytes([26]))
        time.sleep(2)
        if gsm.any():
            print(gsm.read().decode())
    was_open = is_open
    time.sleep(0.05)
`;

const DOOR_C = `// A SIM800L on Serial1 (GP0 to its RXD, GP1 from its TXD).
// The door's reed switch holds GP15 LOW while the door is shut.
const int DOOR = 15;
bool wasOpen = false;

void setup() {
  Serial.begin(115200);
  Serial1.begin(9600);
  pinMode(DOOR, INPUT_PULLUP);
  Serial.println("Waiting for the network...");
  delay(5000);
  Serial1.println("AT+CMGF=1");
  delay(300);
  while (Serial1.available()) Serial.write(Serial1.read());
  wasOpen = digitalRead(DOOR) == HIGH;
}

void loop() {
  bool open = digitalRead(DOOR) == HIGH;
  if (open && !wasOpen) {
    Serial.println("Door opened: texting");
    Serial1.println("AT+CMGS=\\"+447700900123\\"");
    delay(300);
    Serial1.print("The door just opened!");
    Serial1.write(26);
    delay(2000);
    while (Serial1.available()) Serial.write(Serial1.read());
  }
  wasOpen = open;
  delay(50);
}
`;

// ---- 3. CAN self-test ---------------------------------------------------------------------

const CAN_PY = `from machine import SPI, Pin
from mcp2515 import CAN, CAN_SPEED, CAN_CLOCK, ERROR, CANFrame
import time

# An MCP2515 on SPI0 with CS on GP17. In loopback mode it hears its own
# frames, so it can be tested with nothing else on the bus.
can = CAN(SPI(0), Pin(17, Pin.OUT))
can.reset()
can.setBitrate(CAN_SPEED.CAN_125KBPS, CAN_CLOCK.MCP_8MHZ)
can.setLoopbackMode()

led = Pin(15, Pin.OUT)

can.sendMessage(CANFrame(can_id=0x7E0, data=b'\\x2a'))
time.sleep(0.01)
error, frame = can.readMessage()
if error == ERROR.ERROR_OK:
    print('Loopback OK: got', frame.data[0])
    led.on()
else:
    print('Nothing came back: check the SPI wires')
`;

const CAN_C = `#include <mcp_can.h>
#include <SPI.h>

// An MCP2515 on SPI with CS on GP17. In loopback mode it hears its own
// frames, so it can be tested with nothing else on the bus.
MCP_CAN CAN0(17);
byte data[1] = {42};
long unsigned int rxId;
unsigned char len = 0;
unsigned char rxBuf[8];

void setup() {
  Serial.begin(115200);
  pinMode(15, OUTPUT);
  CAN0.begin(MCP_ANY, CAN_125KBPS, MCP_8MHZ);
  CAN0.setMode(MCP_LOOPBACK);
  CAN0.sendMsgBuf(0x7E0, 0, 1, data);
  delay(10);
  if (CAN0.checkReceive() == CAN_MSGAVAIL) {
    CAN0.readMsgBuf(&rxId, &len, rxBuf);
    Serial.print("Loopback OK: got ");
    Serial.println(rxBuf[0]);
    digitalWrite(15, HIGH);
  } else {
    Serial.println("Nothing came back: check the SPI wires");
  }
}

void loop() {}
`;

// ---- 4. Post over Ethernet ----------------------------------------------------------------

const ETH_PY = `from machine import SPI, Pin, ADC
from wiznet5k import WIZNET5K
import urequests
import time

# A W5500 on SPI0 (CS GP17, RST GP20) gives a board with no Wi-Fi a network.
nic = WIZNET5K(SPI(0), Pin(17), Pin(20))
nic.active(True)
nic.ifconfig('dhcp')
print('My address:', nic.ifconfig()[0])
dial = ADC(26)

while True:
    r = urequests.post('http://192.168.4.1/dial', data=str(dial.read_u16()))
    print('Posted:', r.status_code)
    r.close()
    time.sleep(2)
`;

const ETH_C = `#include <SPI.h>
#include <Ethernet.h>

// A W5500 on SPI (CS GP17) gives a board with no Wi-Fi a network.
byte mac[] = {0xDE, 0xAD, 0xBE, 0xEF, 0xFE, 0xED};
EthernetClient client;

void setup() {
  Serial.begin(115200);
  Ethernet.init(17);
  if (Ethernet.begin(mac, 10000) == 0) {
    Serial.println("No address: check the module and its cable");
    while (true) delay(1);
  }
  Serial.print("My address: ");
  Serial.println(Ethernet.localIP());
}

void loop() {
  if (client.connect("192.168.4.1", 80)) {
    String reading = String(analogRead(A0));
    client.println("POST /dial HTTP/1.1");
    client.print("Content-Length: ");
    client.println(reading.length());
    client.println();
    client.print(reading);
    delay(100);
    Serial.println("Posted: " + client.readStringUntil('\\n'));
    client.stop();
  }
  delay(2000);
}
`;

// ---- 5. NFC card ---------------------------------------------------------------------------

const NFC_PY = `from machine import I2C, Pin
from pn532 import PN532_I2C
import time

# A PN532 NFC reader on I2C0 (SDA GP4, SCL GP5), its switches set to I2C.
pn = PN532_I2C(I2C(0, sda=Pin(4), scl=Pin(5)))
pn.SAM_configuration()
led = Pin(15, Pin.OUT)

while True:
    uid = pn.read_passive_target(timeout=0.5)
    if uid is not None:
        text = 'Card UID:'
        for b in uid:
            text += ' ' + hex(b)
        print(text)
        led.on()
        time.sleep(1)
        led.off()
`;

const NFC_C = `#include <Wire.h>
#include <Adafruit_PN532.h>

// A PN532 NFC reader on I2C (SDA GP4, SCL GP5), its switches set to I2C.
Adafruit_PN532 nfc(2, 3);

void setup() {
  Serial.begin(115200);
  pinMode(15, OUTPUT);
  nfc.begin();
  nfc.SAMConfig();
}

void loop() {
  uint8_t uid[7];
  uint8_t uidLength;
  if (nfc.readPassiveTargetID(PN532_MIFARE_ISO14443A, uid, &uidLength)) {
    Serial.print("Card UID:");
    for (uint8_t i = 0; i < uidLength; i++) {
      Serial.print(" ");
      Serial.print(uid[i], HEX);
    }
    Serial.println();
    digitalWrite(15, HIGH);
    delay(1000);
    digitalWrite(15, LOW);
  }
}
`;

// ---- 6. 125 kHz tag ------------------------------------------------------------------------

const TAG_PY = `from machine import UART, Pin
from rdm6300 import Rdm6300
import time

# An RDM6300 sends each tag's ID over its TX at 9600 baud, into GP1.
reader = Rdm6300(UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1)))
last = None

while True:
    card = reader.read_card()
    if card is not None and card != last:
        print('Tag', hex(card))
    last = card
    time.sleep(0.05)
`;

const TAG_C = `#include <rdm6300.h>

// An RDM6300 sends each tag's ID over its TX at 9600 baud, into GP1.
Rdm6300 rdm6300;

void setup() {
  Serial.begin(115200);
  rdm6300.begin(1);
}

void loop() {
  unsigned long id = rdm6300.get_new_tag_id();
  if (id) {
    Serial.print("Tag 0x");
    Serial.println(id, HEX);
  }
  delay(10);
}
`;

// ---- 7. Tune the radio ---------------------------------------------------------------------

const RADIO_PY = `from machine import I2C, Pin
from TEA5767 import Radio
import time

# A TEA5767 FM radio on I2C0 (SDA GP4, SCL GP5), tuned to 88.6 MHz.
# The button on GP14 searches up the band.
radio = Radio(I2C(0, sda=Pin(4), scl=Pin(5)), freq=88.6)
button = Pin(14, Pin.IN, Pin.PULL_UP)

def show():
    time.sleep(0.1)
    radio.read()
    print(radio.frequency, 'MHz, signal', radio.signal_adc_level)

show()
while True:
    if button.value() == 0:
        radio.search(True, dir=1, adc=7)
        show()
        while button.value() == 0:
            time.sleep(0.01)
    time.sleep(0.02)
`;

const RADIO_C = `#include <Wire.h>
#include <TEA5767N.h>

// A TEA5767 FM radio on I2C (SDA GP4, SCL GP5), tuned to 88.6 MHz.
// The button on GP14 searches up the band.
TEA5767N radio;

void show() {
  delay(100);
  Serial.print(radio.readFrequencyInMHz(), 1);
  Serial.print(" MHz, signal ");
  Serial.println(radio.getSignalLevel());
}

void setup() {
  Serial.begin(115200);
  pinMode(14, INPUT_PULLUP);
  radio.selectFrequency(88.6);
  show();
}

void loop() {
  if (digitalRead(14) == LOW) {
    radio.setSearchUp();
    radio.searchNext();
    show();
    while (digitalRead(14) == LOW) delay(10);
  }
}
`;

export const WIRED_COMMS_MISSIONS: MissionSpec[] = [
  {
    id: 'two-boards-over-rs485',
    topic: 'logic-and-digital',
    title: 'Two boards over RS-485',
    summary:
      'Two boards share one twisted pair through their MAX485 modules. Give the slave a light sensor, and the master asks for its reading with Modbus.',
    complete:
      'The master asks, the slave answers, over two wires. RS-485 sends each bit as a difference between A and B, so noise that hits both wires cancels out. That is why it works over hundreds of metres.',
    parts: [
      pico('master', MASTER_PY, { '3V3': 'mv3', GP0: 'mtx', GP1: 'mrx', GP2: 'mde' }),
      // GP2 has room for one Wire: a 100 Ω link gives DE and RE a strip of their own.
      res('rde', 'mde', 'mdere', 100),
      max485('rs485m', 'm'),
      pico('slave', SLAVE_PY, { '3V3': 'sv3', GP0: 'stx', GP1: 'srx', GP2: 'sde', GP26: 'light' }),
      res('rdes', 'sde', 'sdere', 100),
      max485('rs485s', 's'),
      part('ldr', 'ldr', { '1': 'sv3', '2': 'light' }),
      res('rldr', 'light', '-', 10_000),
    ],
    programs: {
      master: { python: MASTER_PY, c: MASTER_C },
      slave: { python: SLAVE_PY, c: SLAVE_C },
    },
    steps: [
      {
        id: 'add-sensor',
        text: 'Both boards have **Python** Programs loaded, and each has a **MAX485 RS-485 module**: **DI** on **GP0**, **RO** on **GP1**, **DE** and **RE** on **GP2**, and **A** to **A**, **B** to **B** between them.\n\nGive the slave (the right-hand board) a light sensor: an **LDR** from its **3V3** to **GP26**, and a **10 kΩ resistor** from **GP26** to **GND**.',
        add: ['ldr', 'rldr'],
        play: [{ set: ['rldr', 'resistance', 10_000] }],
        check: [
          exists('needs-modules', 'max485-module', 2),
          notSameNet('a-on-b', pin('max485-module', 'a'), pin('max485-module', 'b')),
          exists('needs-ldr', 'ldr'),
          sameNet('ldr-not-wired', pin('ldr', '2'), P('GP26')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run** and open the **Serial monitor** for the master. The light level on the other board prints every second. Select the LDR and change its **Light**: the reading follows.',
        tip: 'Press **Run** and open the **Serial monitor**.',
        check: [serialContains('no-answer', 'Light on the other board')],
        play: [{ run: 2.5 }],
      },
    ],
    hints: {
      'needs-modules': 'Both boards need their **MAX485 RS-485 module**.',
      'a-on-b': 'A and B are the two wires of the pair: they must not be joined to each other.',
      'needs-ldr': 'Drag an **LDR** from the **Parts** drawer.',
      'ldr-not-wired':
        'The LDR goes from the slave’s **3V3** to **GP26**, and the 10 kΩ resistor from **GP26** to **GND**.',
      'no-answer':
        'No answer yet. Check that **A** goes to **A** and **B** to **B**: swapped, the bits come out upside down.',
    },
    deeper: {
      differential:
        'A is about 2 V above B for a 1, and below it for a 0. The receiver only looks at the difference, so it ignores noise that pushes both wires up or down together.',
      termination:
        'Each module has a 120 Ω resistor across A and B. One at each end of the pair stops the signal bouncing back from the ends of a long cable.',
      'driver-enable':
        'Only one module may drive the pair at a time. Each board sets DE HIGH just while it sends, then LOW to listen.',
    },
  },
  {
    id: 'text-me-when-the-door-opens',
    topic: 'logic-and-digital',
    title: 'Text me when the door opens',
    summary:
      'A SIM800L GSM modem is ready to text your phone. Add a reed switch to the door so the board knows when it opens.',
    complete:
      'The door texts you. The SIM800L joins the mobile network by itself; the board only sends it AT commands. It needs bursts of 2 A when it transmits, which is why it runs straight from the cell and not from the board.',
    supply: { def: 'lipo-battery', settings: { voltage: 3.8 } },
    parts: [
      pico('pico', DOOR_PY, { GP0: 'tx', GP1: 'rx', GP15: 'door' }),
      part('gsm', 'sim800l-gsm', { vcc: '+', gnd: '-', rxd: 'tx', txd: 'rx' }),
      part('reed', 'reed-switch', { '1': 'door', '2': '-' }),
    ],
    programs: { pico: { python: DOOR_PY, c: DOOR_C } },
    steps: [
      {
        id: 'add-switch',
        text: 'The board has a **Python** Program loaded. The **SIM800L GSM module** runs from the cell (its **VCC** on **+**), with **RXD** on **GP0** and **TXD** on **GP1**.\n\nAdd a **reed switch** from **GP15** to **GND**. The magnet on the door closes it while the door is shut.',
        add: ['reed'],
        check: [
          exists('needs-modem', 'sim800l-gsm'),
          sameNet('modem-not-powered', pin('sim800l-gsm', 'vcc'), { supply: '+' }),
          exists('needs-switch', 'reed-switch'),
          sameNet('switch-not-wired', pin('reed-switch', '1'), P('GP15')),
        ],
      },
      {
        id: 'open-the-door',
        text: 'Press **Run** and open the **Phone**. Wait for the network (about 5 seconds). Then select the reed switch, bring the magnet close (the door shuts), and take it away again (the door opens). The phone gets a text.',
        tip: 'Press **Run**, wait, then move the reed switch’s magnet close and away.',
        check: [serialContains('no-text', '+CMGS')],
        play: [
          { run: 6.5 },
          { stimulus: ['reed', 'magnetDistance', 5] },
          { run: 0.5 },
          { stimulus: ['reed', 'magnetDistance', 50] },
          { run: 3 },
        ],
      },
    ],
    hints: {
      'needs-modem': 'The **SIM800L GSM module** should be on the Bench beside the board.',
      'modem-not-powered':
        'The SIM800L runs from the cell: **VCC** to **+**. The board’s 3.3 V can’t give 2 A, and 5 V would damage it.',
      'needs-switch': 'Drag a **reed switch** from the **Parts** drawer.',
      'switch-not-wired': 'Wire the reed switch from **GP15** to **GND**.',
      'no-text':
        'No text yet. Wait until the network is found, then shut and open the door. If the Serial monitor says UNDER-VOLTAGE, the modem isn’t getting enough current.',
    },
    deeper: {
      'at-commands':
        'AT commands are plain text. `AT+CMGF=1` picks text mode, `AT+CMGS` starts a text to a number, and Ctrl+Z (byte 26) sends it.',
      'burst-current':
        'A GSM modem transmits in short bursts of up to 2 A. Thin wires or a weak supply let the voltage sag, and below 3.4 V the modem resets.',
    },
  },
  {
    id: 'can-module-self-test',
    topic: 'logic-and-digital',
    title: 'CAN module self-test',
    summary:
      'Cars use CAN to let dozens of parts share two wires. Test an MCP2515 CAN module on its own in loopback mode, with an LED to say it worked.',
    complete:
      'The MCP2515 heard its own frame. In loopback mode the module keeps its frames inside, so you can test the wiring before a second node joins the bus.',
    parts: [
      pico('pico', CAN_PY, {
        VBUS: 'v5',
        GP17: 'cs',
        GP18: 'sck',
        GP19: 'mosi',
        GP16: 'miso',
        GP15: 'led',
      }),
      part('can', 'mcp2515-can', {
        vcc: 'v5',
        gnd: '-',
        cs: 'cs',
        sck: 'sck',
        si: 'mosi',
        so: 'miso',
      }),
      ...ledWithResistor('led', 'led', '-'),
    ],
    programs: { pico: { python: CAN_PY, c: CAN_C } },
    steps: [
      {
        id: 'add-led',
        text: 'The board has a **Python** Program loaded. The **MCP2515 CAN bus module** is on SPI: **SCK** on **GP18**, **SI** on **GP19**, **SO** on **GP16** and **CS** on **GP17**.\n\nAdd an **LED** with a **470 Ω resistor** from **GP15** to **GND**. It lights when the test passes.',
        add: ['led-resistor', 'led'],
        play: [{ set: ['led-resistor', 'resistance', 470] }],
        check: [
          exists('needs-module', 'mcp2515-can'),
          sameNet('spi-not-wired', pin('mcp2515-can', 'si'), P('GP19')),
          sameNet('spi-not-wired', pin('mcp2515-can', 'so'), P('GP16')),
          exists('needs-led', 'led'),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run** and open the **Serial monitor**. The module sends a frame and gets it straight back, and the LED lights.',
        tip: 'Press **Run** and open the **Serial monitor**.',
        check: [serialContains('no-loopback', 'Loopback OK')],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-module': 'The **MCP2515 CAN bus module** should be on the Bench beside the board.',
      'spi-not-wired':
        'SI is the module’s data in (the board’s MOSI, **GP19**), SO its data out (MISO, **GP16**).',
      'needs-led': 'Drag an **LED** and a **resistor** from the **Parts** drawer.',
      'no-loopback':
        'Nothing came back. Check the four SPI wires: with SI and SO swapped the module never hears the board.',
    },
    deeper: {
      'two-wires':
        'CANH and CANL carry every frame as a difference, like RS-485. Every node checks each frame and acknowledges it, so a frame nobody hears is noticed at once.',
    },
  },
  {
    id: 'post-over-ethernet',
    topic: 'logic-and-digital',
    title: 'Post a reading over Ethernet',
    summary:
      'This board has no Wi-Fi, but it has a W5500 Ethernet module. Add a dial, and the board posts its reading to the pretend server.',
    complete:
      'The reading reached the server over a cable. The W5500 handles the network itself; the board just hands it the bytes over SPI.',
    parts: [
      pico('pico', ETH_PY, {
        VBUS: 'v5',
        '3V3': 'v3',
        GP17: 'cs',
        GP18: 'sck',
        GP19: 'mosi',
        GP16: 'miso',
        GP26: 'dial',
      }),
      part('eth', 'w5500-ethernet', {
        v5: 'v5',
        gnd: '-',
        cs: 'cs',
        sck: 'sck',
        mosi: 'mosi',
        miso: 'miso',
      }),
      part('pot', 'potentiometer', { '1': 'v3', wiper: 'dial', '2': '-' }),
    ],
    programs: { pico: { python: ETH_PY, c: ETH_C } },
    steps: [
      {
        id: 'add-dial',
        text: 'The board has a **Python** Program loaded. The **W5500 Ethernet module** runs on **VBUS** (5 V), is on SPI (**SCS** on **GP17**) and its cable is plugged in.\n\nAdd a **potentiometer**: one end to **3V3**, the other to **GND**, and its middle (the wiper) to **GP26**.',
        add: ['pot'],
        check: [
          exists('needs-module', 'w5500-ethernet'),
          sameNet('spi-not-wired', pin('w5500-ethernet', 'cs'), P('GP17')),
          exists('needs-dial', 'potentiometer'),
          sameNet('dial-not-wired', pin('potentiometer', 'wiper'), P('GP26')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run** and open the **Network monitor**. After a second the board has an address, then its reading is posted every two seconds.',
        tip: 'Press **Run** and open the **Network monitor**.',
        check: [networkPosted('no-post', '/dial')],
        play: [{ run: 2 }],
      },
    ],
    hints: {
      'needs-module': 'The **W5500 Ethernet module** should be on the Bench beside the board.',
      'spi-not-wired': 'The module’s **SCS** goes to **GP17**.',
      'needs-dial': 'Drag a **potentiometer** from the **Parts** drawer.',
      'dial-not-wired': 'The potentiometer’s middle Pin (the wiper) goes to **GP26**.',
      'no-post':
        'Nothing posted yet. Is **Ethernet cable plugged in** ticked on the module? Without a link it never gets an address.',
    },
    deeper: {
      dhcp: 'DHCP is how a new device gets its address: it asks the network, and a server hands one out. Here the pretend network does that.',
    },
  },
  {
    id: 'nfc-card-reader',
    topic: 'sensors',
    title: 'NFC card reader',
    summary:
      'Bank cards and phones talk NFC. A PN532 NFC reader is on the I2C lines: add an LED that lights when a card is read.',
    complete:
      'The reader found the card. It powers the card with its own radio field at 13.56 MHz and reads the card’s unique ID, the same way a door entry card works.',
    parts: [
      pico('pico', NFC_PY, { '3V3': 'v3', GP4: 'sda', GP5: 'scl', GP15: 'led' }),
      part('nfc', 'pn532-nfc', { vcc: 'v3', gnd: '-', sda: 'sda', scl: 'scl' }),
      ...ledWithResistor('led', 'led', '-'),
    ],
    programs: { pico: { python: NFC_PY, c: NFC_C } },
    steps: [
      {
        id: 'add-led',
        text: 'The board has a **Python** Program loaded. The **PN532 NFC module** has its switches on I2C, with **SDA** on **GP4** and **SCL** on **GP5**.\n\nAdd an **LED** with a **470 Ω resistor** from **GP15** to **GND**.',
        add: ['led-resistor', 'led'],
        play: [{ set: ['led-resistor', 'resistance', 470] }],
        check: [
          exists('needs-reader', 'pn532-nfc'),
          sameNet('reader-not-wired', pin('pn532-nfc', 'sda'), P('GP4')),
          sameNet('reader-not-wired', pin('pn532-nfc', 'scl'), P('GP5')),
          exists('needs-led', 'led'),
        ],
      },
      {
        id: 'show-a-card',
        text: 'Press **Run** and open the **Serial monitor**. Select the reader and set **Tag held to the reader** to **Card**: its UID prints and the LED lights.',
        tip: 'Press **Run**, then select the reader and pick a card for **Tag held to the reader**.',
        check: [serialContains('no-card', 'Card UID')],
        play: [{ run: 0.3 }, { stimulus: ['nfc', 'tag', 1] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-reader': 'The **PN532 NFC module** should be on the Bench beside the board.',
      'reader-not-wired': 'On I2C, **SDA** goes to **GP4** and **SCL** to **GP5**.',
      'needs-led': 'Drag an **LED** and a **resistor** from the **Parts** drawer.',
      'no-card':
        'No card yet. Choose a **Tag** on the reader. If the Serial monitor shows an error, check the switches are on I2C.',
    },
    deeper: {
      interfaces:
        'The PN532 can talk I2C, SPI or UART. Two small switches on the board pick which one: the wiring and the switches must agree.',
    },
  },
  {
    id: 'tag-reader-125khz',
    topic: 'sensors',
    title: 'Read a 125 kHz tag',
    summary:
      'Gym fobs and pet chips use 125 kHz tags. The RDM6300 reader sends 5 V signals, too much for the board: bring them down to 3.3 V with two resistors.',
    complete:
      'The tag’s ID came through. The RDM6300 does all the radio work and sends the ID as text. The two resistors keep its 5 V signal safe for the board.',
    parts: [
      pico('pico', TAG_PY, { VBUS: 'v5', GP1: 'rx' }),
      part('rfid', 'rdm6300-rfid', { vcc: 'v5', gnd: '-', tx: 'tag' }),
      res('rtop', 'tag', 'rx', 1_000),
      res('rbottom', 'rx', '-', 2_000),
    ],
    programs: { pico: { python: TAG_PY, c: TAG_C } },
    steps: [
      {
        id: 'add-divider',
        text: 'The board has a **Python** Program loaded. The **RDM6300 125 kHz RFID reader** runs on **VBUS** (5 V), and its **TX** wire ends on the breadboard.\n\nMake a divider: a **1 kΩ resistor** from the reader’s **TX** to **GP1**, and a **2 kΩ resistor** from **GP1** to **GND**.',
        add: ['rtop', 'rbottom'],
        play: [{ set: ['rtop', 'resistance', 1_000] }, { set: ['rbottom', 'resistance', 2_000] }],
        check: [
          exists('needs-reader', 'rdm6300-rfid'),
          sameNet('reader-not-powered', pin('rdm6300-rfid', 'vcc'), P('VBUS')),
          notSameNet('straight-to-pin', pin('rdm6300-rfid', 'tx'), P('GP1')),
          exists('needs-divider', 'resistor', 2),
        ],
      },
      {
        id: 'show-a-tag',
        text: 'Press **Run** and open the **Serial monitor**. Select the reader and set **Tag held to the reader** to a card: its ID prints.',
        tip: 'Press **Run**, then select the reader and pick a card for **Tag held to the reader**.',
        check: [serialContains('no-tag', 'Tag')],
        play: [{ run: 0.3 }, { stimulus: ['rfid', 'tag', 1] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-reader':
        'The **RDM6300 125 kHz RFID reader** should be on the Bench beside the board.',
      'reader-not-powered': 'The reader needs 5 V: **+5V** to **VBUS**.',
      'straight-to-pin':
        'The reader’s TX is 5 V, too much for **GP1**. It goes through the 1 kΩ resistor.',
      'needs-divider': 'Add both resistors: 1 kΩ from TX to **GP1**, 2 kΩ from **GP1** to **GND**.',
      'no-tag':
        'Press **Run** and select the reader and pick a card for **Tag held to the reader**.',
    },
    deeper: {
      divider:
        'The divider passes two thirds of the voltage on: 5 V × 2 kΩ ÷ 3 kΩ ≈ 3.3 V, just right for the board.',
    },
  },
  {
    id: 'tune-the-fm-radio',
    topic: 'sound-and-music',
    title: 'Tune the FM radio',
    summary:
      'A TEA5767 FM radio module is on the I2C lines, tuned to 88.6 MHz. Add a button that searches up the band for the next station.',
    complete:
      'The radio found the next station. The board only tells it to search; the module sweeps the band and stops where the signal is strong.',
    parts: [
      pico('pico', RADIO_PY, { '3V3': 'v3', GP4: 'sda', GP5: 'scl', GP14: 'btn' }),
      part('radio', 'tea5767-radio', { vcc: 'v3', gnd: '-', sda: 'sda', scl: 'scl' }),
      part('button', 'push-button', { '1': 'btn', '2': '-' }),
    ],
    programs: { pico: { python: RADIO_PY, c: RADIO_C } },
    steps: [
      {
        id: 'add-button',
        text: 'The board has a **Python** Program loaded. The **TEA5767 FM radio module** runs on **3V3**, with **SDA** on **GP4** and **SCL** on **GP5**.\n\nAdd a **push button** from **GP14** to **GND**.',
        add: ['button'],
        check: [
          exists('needs-radio', 'tea5767-radio'),
          sameNet('radio-not-wired', pin('tea5767-radio', 'sda'), P('GP4')),
          sameNet('radio-not-wired', pin('tea5767-radio', 'scl'), P('GP5')),
          exists('needs-button', 'push-button'),
          sameNet('button-not-wired', pin('push-button', '1'), P('GP14')),
        ],
      },
      {
        id: 'search',
        text: 'Press **Run** and open the **Serial monitor**: the radio says **88.6 MHz**. Press the button: it stops on the next station, **93.2 MHz**.',
        tip: 'Press **Run**, then press the button.',
        check: [serialContains('no-station', '93.2')],
        play: [{ run: 0.5 }, { stimulus: ['button', 'pressed', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-radio': 'The **TEA5767 FM radio module** should be on the Bench beside the board.',
      'radio-not-wired': 'On I2C, **SDA** goes to **GP4** and **SCL** to **GP5**.',
      'needs-button': 'Drag a **push button** from the **Parts** drawer.',
      'button-not-wired': 'Wire the button from **GP14** to **GND**.',
      'no-station': 'Press **Run**, then press the button and watch the **Serial monitor**.',
    },
    deeper: {
      fm: 'FM stations sit between 87.5 and 108 MHz. The radio counts in steps from a crystal, so the board tells it which step to go to.',
      search:
        'A search sweeps up in small steps and stops where the signal is stronger than the stop level. Set the level higher and it skips the weaker stations.',
    },
  },
];
