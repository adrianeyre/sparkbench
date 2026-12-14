import type { TemplateSpec } from '../layout';
import { ledWithResistor, part, res } from './parts';

/**
 * Templates for the wired and network comms modules (#286): RS-485 with
 * Modbus, CAN with the MCP2515, Ethernet with the W5500, the SIM800L texting
 * the pretend phone, the PN532 NFC and RDM6300 RFID readers and the TEA5767
 * FM radio. Each has a sample Program in C (ModbusMaster/ModbusRTUSlave,
 * mcp_can, Ethernet, Adafruit_PN532, rdm6300, TEA5767N) and in MicroPython
 * (umodbus, mcp2515, wiznet5k with urequests, pn532, rdm6300, TEA5767).
 */

// ---- RS-485 and Modbus ----------------------------------------------------------------------

const MODBUS_MASTER_C = `#include <ModbusMaster.h>
#include <SoftwareSerial.h>

// The master: it asks the other board for its registers over RS-485.
// The MAX485's RO goes to D8, DI to D9, and DE and RE together to D4.
#define DE_RE 4

SoftwareSerial rs485(8, 9);
ModbusMaster node;

// The library calls these around each message: the driver is on only while sending.
void preTransmission() { digitalWrite(DE_RE, HIGH); }
void postTransmission() { digitalWrite(DE_RE, LOW); }

int count = 0;

void setup() {
  pinMode(DE_RE, OUTPUT);
  digitalWrite(DE_RE, LOW);
  Serial.begin(9600);
  rs485.begin(9600);
  node.begin(1, rs485);  // slave address 1
  node.preTransmission(preTransmission);
  node.postTransmission(postTransmission);
}

void loop() {
  // Register 1 on the slave lights its LED when it isn't 0.
  count++;
  uint8_t result = node.writeSingleRegister(1, count % 2);
  if (result != node.ku8MBSuccess) {
    Serial.print("No answer, error 0x");
    Serial.println(result, HEX);
  }
  // Register 0 is the slave's light reading.
  result = node.readHoldingRegisters(0, 1);
  if (result == node.ku8MBSuccess) {
    Serial.print("Light on the other board: ");
    Serial.println(node.getResponseBuffer(0));
  }
  delay(1000);
}
`;

const MODBUS_SLAVE_C = `#include <ModbusRTUSlave.h>

// The slave, address 1: it answers the master on Serial through its own MAX485.
#define DE_RE 4

ModbusRTUSlave modbus(Serial, DE_RE);
uint16_t registers[2] = {0, 0};

void setup() {
  pinMode(13, OUTPUT);
  modbus.configureHoldingRegisters(registers, 2);
  modbus.begin(1, 9600);
}

void loop() {
  registers[0] = analogRead(A0);
  modbus.poll();
  digitalWrite(13, registers[1] != 0);
}
`;

const MODBUS_SLAVE_COUNT_C = `#include <ModbusRTUSlave.h>

// Slave 1 counts the seconds since it started in register 0; register 1 is its LED.
#define DE_RE 4

ModbusRTUSlave modbus(Serial, DE_RE);
uint16_t registers[2] = {0, 0};

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  modbus.configureHoldingRegisters(registers, 2);
  modbus.begin(1, 9600);
}

void loop() {
  registers[0] = millis() / 1000;
  modbus.poll();
  digitalWrite(LED_BUILTIN, registers[1] != 0);
}
`;

const MODBUS_MASTER_PY = `from umodbus.serial import Serial as ModbusRTUMaster
from machine import Pin
import time

# The master on UART0 (TX GP0 to DI, RX GP1 from RO); GP6 switches DE and RE.
host = ModbusRTUMaster(pins=(Pin(0), Pin(1)), baudrate=9600, uart_id=0, ctrl_pin=6)

on = False
while True:
    on = not on
    try:
        host.write_single_register(slave_addr=1, register_address=1, register_value=int(on))
        light = host.read_holding_registers(slave_addr=1, starting_addr=0, register_qty=1)
        print('Seconds on the other board:', light[0])
    except OSError:
        print('No answer from slave 1')
    time.sleep(1)
`;

// ---- CAN ------------------------------------------------------------------------------------

const CAN_SEND_C = `#include <mcp_can.h>
#include <SPI.h>

// A CAN node: an MCP2515 on SPI (CS D10) with an 8 MHz crystal.
MCP_CAN CAN0(10);
byte data[2];

void setup() {
  Serial.begin(9600);
  if (CAN0.begin(MCP_ANY, CAN_500KBPS, MCP_8MHZ) == CAN_OK) Serial.println("MCP2515 ready");
  else Serial.println("MCP2515 not found: check the SPI wiring");
  CAN0.setMode(MCP_NORMAL);  // begin leaves it in loopback
}

void loop() {
  int level = analogRead(A0);
  data[0] = level >> 8;
  data[1] = level & 0xFF;
  if (CAN0.sendMsgBuf(0x100, 0, 2, data) == CAN_OK) Serial.println("Sent the dial");
  else Serial.println("Not acknowledged: is the other node on the bus?");
  delay(200);
}
`;

const CAN_RECEIVE_C = `#include <mcp_can.h>
#include <SPI.h>

// The other CAN node: its MCP2515's INT pulls D2 LOW when a frame is in.
MCP_CAN CAN0(10);
long unsigned int rxId;
unsigned char len = 0;
unsigned char rxBuf[8];

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  pinMode(5, OUTPUT);
  CAN0.begin(MCP_ANY, CAN_500KBPS, MCP_8MHZ);
  CAN0.setMode(MCP_NORMAL);
}

void loop() {
  if (!digitalRead(2)) {
    CAN0.readMsgBuf(&rxId, &len, rxBuf);
    if (rxId == 0x100 && len == 2) {
      int level = (rxBuf[0] << 8) | rxBuf[1];
      Serial.print("Dial: ");
      Serial.println(level);
      analogWrite(5, level / 4);
    }
  }
}
`;

const CAN_SEND_PY = `from machine import SPI, Pin, ADC
from mcp2515 import CAN, CAN_SPEED, CAN_CLOCK, ERROR, CANFrame
import time

# An MCP2515 on SPI0 (SCK GP18, MOSI GP19, MISO GP16) with CS on GP17.
can = CAN(SPI(0), Pin(17, Pin.OUT))
can.reset()
can.setBitrate(CAN_SPEED.CAN_500KBPS, CAN_CLOCK.MCP_8MHZ)
can.setNormalMode()
dial = ADC(26)

while True:
    level = dial.read_u16() >> 6
    frame = CANFrame(can_id=0x100, data=bytes([level >> 8, level & 0xFF]))
    if can.sendMessage(frame) == ERROR.ERROR_OK:
        print('Sent', level)
    else:
        print('Not acknowledged')
    time.sleep(0.2)
`;

// ---- Ethernet -------------------------------------------------------------------------------

const ETHERNET_C = `#include <SPI.h>
#include <Ethernet.h>

// A W5500 on SPI (CS D10), on the pretend network through its cable.
byte mac[] = {0xDE, 0xAD, 0xBE, 0xEF, 0xFE, 0xED};
EthernetClient client;

void setup() {
  Serial.begin(9600);
  Ethernet.init(10);
  Serial.println("Asking for an address (DHCP)...");
  if (Ethernet.begin(mac, 10000) == 0) {
    if (Ethernet.hardwareStatus() == EthernetNoHardware) Serial.println("No Ethernet module found");
    else if (Ethernet.linkStatus() == LinkOFF) Serial.println("The cable is unplugged");
    else Serial.println("No address");
    while (true) delay(1);
  }
  Serial.print("My address: ");
  Serial.println(Ethernet.localIP());
}

void loop() {
  // Post the dial's reading to the pretend server every 5 s.
  if (client.connect("192.168.4.1", 80)) {
    String reading = String(analogRead(A0));
    client.println("POST /dial HTTP/1.1");
    client.println("Host: 192.168.4.1");
    client.print("Content-Length: ");
    client.println(reading.length());
    client.println();
    client.print(reading);
    delay(100);
    Serial.println(client.readStringUntil('\\n'));
    client.stop();
  }
  delay(5000);
}
`;

const ETHERNET_PY = `from machine import SPI, Pin
from wiznet5k import WIZNET5K
import urequests
import time

# A W5500 on SPI0 with CS on GP17 and RST on GP20.
nic = WIZNET5K(SPI(0), Pin(17), Pin(20))
nic.active(True)
nic.ifconfig('dhcp')
print('My address:', nic.ifconfig()[0])
count = 0

while True:
    count += 1
    reading = str(count)
    r = urequests.post('http://192.168.4.1/count', data=reading)
    print('Posted', reading, '->', r.status_code)
    r.close()
    time.sleep(5)
`;

// ---- SIM800L --------------------------------------------------------------------------------

const SIM800L_C = `// A SIM800L on Serial1 (GP0 to its RXD, GP1 from its TXD). A reed switch on
// the door holds GP15 LOW while the magnet is near (door shut).
const int DOOR = 15;
bool wasOpen = false;

void command(const char *text) {
  Serial1.println(text);
  delay(300);
  while (Serial1.available()) Serial.write(Serial1.read());
}

void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
  pinMode(DOOR, INPUT_PULLUP);
  Serial.println("Waiting for the network...");
  delay(5000);
  command("AT");
  command("AT+CSQ");         // signal strength
  command("AT+CREG?");       // registered?
  command("AT+CMGF=1");      // texts as plain text
  wasOpen = digitalRead(DOOR) == HIGH;
}

void loop() {
  bool open = digitalRead(DOOR) == HIGH;
  if (open && !wasOpen) {
    Serial.println("Door opened: texting");
    Serial1.println("AT+CMGS=\\"+447700900123\\"");
    delay(300);
    Serial1.print("The door just opened!");
    Serial1.write(26);  // Ctrl+Z sends it
    delay(2000);
    while (Serial1.available()) Serial.write(Serial1.read());
  }
  wasOpen = open;
  delay(50);
}
`;

const SIM800L_PY = `from machine import UART, Pin
import time

# A SIM800L on UART0 (GP0 TX to RXD, GP1 RX from TXD); the door's reed switch on GP15.
gsm = UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1))
door = Pin(15, Pin.IN, Pin.PULL_UP)

def command(text, wait=0.3):
    gsm.write(text + '\\r\\n')
    time.sleep(wait)
    if gsm.any():
        print(gsm.read().decode())

print('Waiting for the network...')
time.sleep(5)
command('AT')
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

// ---- PN532 ----------------------------------------------------------------------------------

const PN532_C = `#include <Wire.h>
#include <Adafruit_PN532.h>

// A PN532 on I2C (its switches set to I2C): IRQ and RESET Pins aren't wired.
Adafruit_PN532 nfc(2, 3);

void setup() {
  Serial.begin(115200);
  pinMode(5, OUTPUT);
  nfc.begin();
  uint32_t version = nfc.getFirmwareVersion();
  if (!version) {
    Serial.println("Didn't find the PN532: check the wiring and its switches");
    while (1) delay(10);
  }
  Serial.print("Found chip PN5");
  Serial.println((version >> 24) & 0xFF, HEX);
  nfc.SAMConfig();
  Serial.println("Hold a card near the reader...");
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
    digitalWrite(5, HIGH);
    delay(1000);
    digitalWrite(5, LOW);
  }
}
`;

const PN532_PY = `from machine import I2C, Pin
from pn532 import PN532_I2C
import time

# A PN532 on I2C0 (SDA GP4, SCL GP5), its switches set to I2C.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
pn = PN532_I2C(i2c)
ic, ver, rev, support = pn.firmware_version
print('Found PN532 with firmware', ver, '.', rev)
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

// ---- RDM6300 --------------------------------------------------------------------------------

const RDM6300_C = `#include <rdm6300.h>

// An RDM6300 125 kHz reader: its TX into D4 at 9600 baud.
Rdm6300 rdm6300;

void setup() {
  Serial.begin(9600);
  pinMode(5, OUTPUT);
  rdm6300.begin(4);
  Serial.println("Hold a 125 kHz tag near the coil...");
}

void loop() {
  // A tag stays near for a while: get_new_tag_id gives it once.
  unsigned long id = rdm6300.get_new_tag_id();
  if (id) {
    Serial.print("Tag ");
    Serial.println(id, HEX);
  }
  digitalWrite(5, rdm6300.get_tag_id() ? HIGH : LOW);
  delay(10);
}
`;

const RDM6300_PY = `from machine import UART, Pin
from rdm6300 import Rdm6300
import time

# An RDM6300 on UART0: its TX into GP1 at 9600 baud.
reader = Rdm6300(UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1)))
led = Pin(15, Pin.OUT)
last = None

while True:
    card = reader.read_card()
    if card is not None and card != last:
        print('Tag', hex(card))
    last = card
    led.value(reader.tag_near())
    time.sleep(0.05)
`;

// ---- TEA5767 --------------------------------------------------------------------------------

const TEA5767_C = `#include <Wire.h>
#include <TEA5767N.h>

// A TEA5767 FM radio on I2C at 0x60. The button on D2 searches for the next station.
TEA5767N radio;

void show() {
  Serial.print(radio.readFrequencyInMHz(), 1);
  Serial.print(" MHz, signal ");
  Serial.print(radio.getSignalLevel());
  Serial.println(radio.isStereo() ? ", stereo" : ", mono");
}

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  radio.selectFrequency(88.6);
  delay(100);
  show();
}

void loop() {
  if (digitalRead(2) == LOW) {
    radio.setSearchUp();
    radio.setSearchMidStopLevel();
    if (radio.searchNext()) {
      Serial.println("End of the band: back to the start");
      radio.selectFrequency(87.5);
    }
    delay(100);
    show();
    while (digitalRead(2) == LOW) delay(10);
  }
}
`;

const TEA5767_PY = `from machine import I2C, Pin
from TEA5767 import Radio
import time

# A TEA5767 on I2C0 (SDA GP4, SCL GP5); the button on GP14 searches up.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
radio = Radio(i2c, freq=88.6)
button = Pin(14, Pin.IN, Pin.PULL_UP)

def show():
    radio.read()
    print(radio.frequency, 'MHz, signal', radio.signal_adc_level,
          'stereo' if radio.is_stereo else 'mono')

show()
while True:
    if button.value() == 0:
        radio.search(True, dir=1, adc=7)
        time.sleep(0.1)
        show()
        while button.value() == 0:
            time.sleep(0.01)
    time.sleep(0.02)
`;

const nano = (id: string, pins: Readonly<Record<string, string>>) =>
  part(id, 'microcontroller', { VIN: '+', GND: '-', ...pins });
const pico = (id: string, pins: Readonly<Record<string, string>>) =>
  part(id, 'pico-board', { GND: '-', ...pins });

/** A MAX485 module: RO, DI and DE/RE (tied) on the board's nets, A and B on the shared pair. */
const max485 = (id: string, n: string, vcc: string) =>
  part(id, 'max485-module', {
    vcc,
    gnd: '-',
    ro: `${n}ro`,
    di: `${n}di`,
    de: `${n}de`,
    re: `${n}de`,
    a: 'busa',
    b: 'busb',
  });

/** An MCP2515 module on a board's SPI nets, CANH and CANL on the shared bus. */
const mcp2515 = (id: string, n: string, vcc = 'v5') =>
  part(id, 'mcp2515-can', {
    vcc,
    gnd: '-',
    cs: `${n}cs`,
    sck: `${n}sck`,
    si: `${n}mosi`,
    so: `${n}miso`,
    int: `${n}int`,
    canh: 'canh',
    canl: 'canl',
  });

export const WIRED_COMMS: readonly TemplateSpec[] = [
  {
    id: 'max485-modbus-link',
    topic: 'logic-and-digital',
    title: 'Two boards over RS-485',
    summary:
      'Two boards talk Modbus RTU over a twisted pair, each through a MAX485 module. The master writes a register that lights the slave’s LED and reads back the slave’s light level. Each module drives the pair only while its DE Pin is HIGH, and the 120 Ω terminators on both modules stop reflections.',
    run: 'Press **Run** and open the **Serial monitor** for the master: the other board’s light level prints every second and its LED blinks. Move the light sensor’s **Light** to change the reading. Swap a module’s A and B wires and Run again: the master gets no answer.',
    parts: [
      {
        ...nano('master', { '5V': 'v5', D8: 'mro', D9: 'mdi', D4: 'mde' }),
        program: MODBUS_MASTER_C,
      },
      max485('rs485m', 'm', 'v5'),
      {
        ...nano('slave', { '5V': 'v5s', D0: 'sro', D1: 'sdi', D4: 'sde', A0: 'light', D13: 'led' }),
        program: MODBUS_SLAVE_C,
      },
      max485('rs485s', 's', 'v5s'),
      part('ldr', 'ldr', { '1': 'v5s', '2': 'light' }),
      res('rldr', 'light', '-', 10_000),
      ...ledWithResistor('led', 'led', '-'),
    ],
  },
  {
    id: 'pico-max485-modbus',
    topic: 'logic-and-digital',
    title: 'Pico Modbus over RS-485 in Python',
    summary:
      'A Pico-style board is a Modbus RTU master with the umodbus MicroPython library, asking a second board (the slave at address 1, in C) for a register over RS-485. The Pico’s MAX485 runs at 3.3 V and the other at 5 V: on the pair only the difference between A and B counts. GP6 switches the driver on while the Pico sends.',
    run: 'Press **Run** and open the **Serial monitor** for the master: the seconds counted on the slave print every second, and its own LED toggles.',
    parts: [
      {
        ...pico('master', { '3V3': 'v33m', GP0: 'mdi', GP1: 'mro', GP6: 'mde' }),
        program: MODBUS_MASTER_PY,
        programLanguage: 'python',
      },
      // Each board's DE/RE Pin has room for one Wire: a 100 Ω link takes DE and RE to their own strip.
      res('rde', 'mde', 'mdere', 100),
      {
        ...max485('rs485m', 'm', 'v33m'),
        pins: { ...max485('rs485m', 'm', 'v33m').pins, de: 'mdere', re: 'mdere' },
      },
      {
        ...nano('slave', { '5V': 'v5s', D0: 'sro', D1: 'sdi', D4: 'sde' }),
        program: MODBUS_SLAVE_COUNT_C,
      },
      res('rdes', 'sde', 'sdere', 100),
      {
        ...max485('rs485s', 's', 'v5s'),
        pins: { ...max485('rs485s', 's', 'v5s').pins, de: 'sdere', re: 'sdere' },
      },
    ],
  },
  {
    id: 'mcp2515-can-link',
    topic: 'logic-and-digital',
    title: 'Two boards on a CAN bus',
    summary:
      'Two boards each have an MCP2515 CAN module on SPI. One sends its dial’s position in a CAN frame with ID 0x100 five times a second; the other’s module pulls INT LOW when the frame is in, and the board sets its LED’s brightness from it. Every frame needs the other node to acknowledge it.',
    run: 'Press **Run** and open the **Serial monitor**, then turn the dial: the LED on the other board follows. Untick **120 Ω terminator fitted** on one module and Run again to see the Diagnosis.',
    parts: [
      {
        ...nano('sender', {
          '5V': 'v5',
          D10: 'acs',
          D13: 'asck',
          D11: 'amosi',
          D12: 'amiso',
          A0: 'dial',
        }),
        program: CAN_SEND_C,
      },
      mcp2515('cana', 'a'),
      part('pot', 'potentiometer', { '1': 'v5', wiper: 'dial', '2': '-' }),
      {
        ...nano('receiver', {
          D10: 'bcs',
          D13: 'bsck',
          D11: 'bmosi',
          D12: 'bmiso',
          D2: 'bint',
          D5: 'led',
        }),
        program: CAN_RECEIVE_C,
      },
      mcp2515('canb', 'b'),
      ...ledWithResistor('led', 'led', '-'),
    ],
  },
  {
    id: 'pico-mcp2515-can',
    topic: 'logic-and-digital',
    title: 'Pico CAN bus in Python',
    summary:
      'A Pico-style board sends its dial’s reading in CAN frame 0x100 with the mcp2515 MicroPython driver; a second board (in C) sets an LED’s brightness from it. The Pico’s MCP2515 runs from the 5 V VBUS line; its SPI lines are fine at 3.3 V.',
    run: 'Press **Run**, open the **Serial monitor** and turn the dial: the LED follows.',
    parts: [
      {
        ...pico('sender', {
          VBUS: 'v5',
          '3V3': 'v33',
          GP17: 'acs',
          GP18: 'asck',
          GP19: 'amosi',
          GP16: 'amiso',
          GP26: 'dial',
        }),
        program: CAN_SEND_PY,
        programLanguage: 'python',
      },
      mcp2515('cana', 'a'),
      part('pot', 'potentiometer', { '1': 'v33', wiper: 'dial', '2': '-' }),
      {
        ...nano('receiver', {
          '5V': 'v5b',
          D10: 'bcs',
          D13: 'bsck',
          D11: 'bmosi',
          D12: 'bmiso',
          D2: 'bint',
          D5: 'led',
        }),
        program: CAN_RECEIVE_C,
      },
      mcp2515('canb', 'b', 'v5b'),
      ...ledWithResistor('led', 'led', '-'),
    ],
  },
  {
    id: 'w5500-ethernet-post',
    topic: 'logic-and-digital',
    title: 'Ethernet with a W5500',
    summary:
      'A board joins the pretend network through a W5500 Ethernet module on SPI: it gets an address, then sends its dial’s reading to the pretend server every five seconds. It writes each web request itself.',
    run: 'Press **Run** and open the **Serial monitor** and the **Network monitor**: the address prints, then each POST appears. Select the module and untick **Ethernet cable plugged in**, then Run again.',
    parts: [
      {
        ...nano('board', {
          '5V': 'v5',
          D10: 'cs',
          D13: 'sck',
          D11: 'mosi',
          D12: 'miso',
          A0: 'dial',
        }),
        program: ETHERNET_C,
      },
      part('eth', 'w5500-ethernet', {
        v5: 'v5',
        gnd: '-',
        cs: 'cs',
        sck: 'sck',
        mosi: 'mosi',
        miso: 'miso',
      }),
      part('pot', 'potentiometer', { '1': 'v5', wiper: 'dial', '2': '-' }),
    ],
  },
  {
    id: 'pico-w5500-ethernet',
    topic: 'logic-and-digital',
    title: 'Pico Ethernet in Python',
    summary:
      'A Pico-style board with no Wi-Fi joins the pretend network through a W5500: the wiznet5k driver asks for an address by DHCP, then urequests posts a count to the pretend server every five seconds.',
    run: 'Press **Run** and open the **Serial monitor** and the **Network monitor**: each POST appears.',
    parts: [
      {
        ...pico('pico', {
          '3V3': 'v33',
          GP17: 'cs',
          GP18: 'sck',
          GP19: 'mosi',
          GP16: 'miso',
          GP20: 'rst',
        }),
        program: ETHERNET_PY,
        programLanguage: 'python',
      },
      part('eth', 'w5500-ethernet', {
        v33: 'v33',
        gnd: '-',
        cs: 'cs',
        sck: 'sck',
        mosi: 'mosi',
        miso: 'miso',
        rst: 'rst',
      }),
    ],
  },
  {
    id: 'sim800l-door-text',
    topic: 'logic-and-digital',
    title: 'Text me when the door opens',
    summary:
      'A Pico-style board watches a reed switch on a door and texts the pretend phone through a SIM800L GSM modem when the door opens. The modem draws bursts of 2 A when it transmits, so it runs straight from a lithium cell, not from the board.',
    run: 'Press **Run**, open the **Serial monitor** and the **Phone**, and wait for the network. Select the reed switch, bring the magnet close (the door shuts), then take it away: the phone gets the text. Turn the cell down to 3.3 V and Run again to see a brown-out.',
    supply: { def: 'lipo-battery', settings: { voltage: 3.8 } },
    parts: [
      {
        ...pico('pico', { GP0: 'tx', GP1: 'rx', GP15: 'door' }),
        program: SIM800L_C,
      },
      part('gsm', 'sim800l-gsm', { vcc: '+', gnd: '-', rxd: 'tx', txd: 'rx' }),
      part('reed', 'reed-switch', { '1': 'door', '2': '-' }),
    ],
  },
  {
    id: 'pico-sim800l-text',
    topic: 'logic-and-digital',
    title: 'Pico SIM800L text alert in Python',
    summary:
      'The door alarm in MicroPython: the Pico-style board sends AT commands to the SIM800L on UART0 and texts the pretend phone when the reed switch opens. The modem runs from the lithium cell, which can give its 2 A bursts.',
    run: 'Press **Run**, open the **Phone**, wait for the network, then move the reed switch’s magnet close and away again.',
    supply: { def: 'lipo-battery', settings: { voltage: 3.8 } },
    parts: [
      {
        ...pico('pico', { GP0: 'tx', GP1: 'rx', GP15: 'door' }),
        program: SIM800L_PY,
        programLanguage: 'python',
      },
      part('gsm', 'sim800l-gsm', { vcc: '+', gnd: '-', rxd: 'tx', txd: 'rx' }),
      part('reed', 'reed-switch', { '1': 'door', '2': '-' }),
    ],
  },
  {
    id: 'pn532-nfc-reader',
    topic: 'sensors',
    title: 'PN532 NFC reader',
    summary:
      'A board reads the UID of a 13.56 MHz card or fob with a PN532 NFC module on I2C and the Adafruit_PN532 library, lighting an LED for a second each time. The module’s two switches choose I2C, SPI or UART.',
    run: 'Press **Run** and open the **Serial monitor**. Select the reader and set **Tag held to the reader** to a card: its UID prints and the LED lights.',
    parts: [
      { ...nano('board', { '5V': 'v5', A4: 'sda', A5: 'scl', D5: 'led' }), program: PN532_C },
      part('nfc', 'pn532-nfc', { vcc: 'v5', gnd: '-', sda: 'sda', scl: 'scl' }),
      ...ledWithResistor('led', 'led', '-'),
    ],
  },
  {
    id: 'pico-pn532-nfc',
    topic: 'sensors',
    title: 'Pico PN532 NFC reader in Python',
    summary:
      'A Pico-style board reads cards with a PN532 on I2C, in Python. The module runs on 3.3 V here. It can take 5 V too.',
    run: 'Press **Run**, open the **Serial monitor**, then select the reader and set **Tag held to the reader** to a card.',
    parts: [
      {
        ...pico('pico', { '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'led' }),
        program: PN532_PY,
        programLanguage: 'python',
      },
      part('nfc', 'pn532-nfc', { vcc: 'v33', gnd: '-', sda: 'sda', scl: 'scl' }),
      ...ledWithResistor('led', 'led', '-'),
    ],
  },
  {
    id: 'rdm6300-tag-reader',
    topic: 'sensors',
    title: 'RDM6300 125 kHz tag reader',
    summary:
      'A board reads 125 kHz EM4100 tags with an RDM6300 module: the module sends each tag’s ID as text over its TX at 9600 baud, again and again while the tag stays near, and the rdm6300 library gives it once.',
    run: 'Press **Run** and open the **Serial monitor**. Select the reader and set **Tag held to the reader** to a card: its ID prints once, and the LED stays lit while it is near.',
    parts: [
      { ...nano('board', { '5V': 'v5', D4: 'tag', D5: 'led' }), program: RDM6300_C },
      part('rfid', 'rdm6300-rfid', { vcc: 'v5', gnd: '-', tx: 'tag' }),
      ...ledWithResistor('led', 'led', '-'),
    ],
  },
  {
    id: 'pico-rdm6300-reader',
    topic: 'sensors',
    title: 'Pico RDM6300 tag reader in Python',
    summary:
      'A Pico-style board reads an RDM6300 on UART0. The module needs 5 V from VBUS, and its TX is 5 V too, so a 1 kΩ and 2 kΩ divider brings it down to about 3.3 V for GP1.',
    run: 'Press **Run**, open the **Serial monitor**, then select the reader and set **Tag held to the reader** to a card.',
    parts: [
      {
        ...pico('pico', { VBUS: 'v5', GP1: 'rx', GP15: 'led' }),
        program: RDM6300_PY,
        programLanguage: 'python',
      },
      part('rfid', 'rdm6300-rfid', { vcc: 'v5', gnd: '-', tx: 'tag' }),
      res('rtop', 'tag', 'rx', 1_000),
      res('rbottom', 'rx', '-', 2_000),
      ...ledWithResistor('led', 'led', '-'),
    ],
  },
  {
    id: 'tea5767-fm-radio',
    topic: 'sound-and-music',
    title: 'TEA5767 FM radio',
    summary:
      'A board tunes a TEA5767 FM radio module over I2C with the TEA5767N library and prints the frequency, signal level and whether the station is in stereo. A button searches up the band to the next pretend station.',
    run: 'Press **Run** and open the **Serial monitor**, then press the button: the radio stops on the next station it hears clearly.',
    parts: [
      { ...nano('board', { '5V': 'v5', A4: 'sda', A5: 'scl', D2: 'btn' }), program: TEA5767_C },
      part('radio', 'tea5767-radio', { vcc: 'v5', gnd: '-', sda: 'sda', scl: 'scl' }),
      part('button', 'push-button', { '1': 'btn', '2': '-' }),
    ],
  },
  {
    id: 'pico-tea5767-radio',
    topic: 'sound-and-music',
    title: 'Pico FM radio in Python',
    summary:
      'A Pico-style board drives a TEA5767 with the TEA5767 MicroPython driver: it tunes to 88.6 MHz, and a button searches up the band. The module runs from 3.3 V here, so its pull-ups keep the I2C lines at 3.3 V too.',
    run: 'Press **Run**, open the **Serial monitor** and press the button to search.',
    parts: [
      {
        ...pico('pico', { '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP14: 'btn' }),
        program: TEA5767_PY,
        programLanguage: 'python',
      },
      part('radio', 'tea5767-radio', { vcc: 'v33', gnd: '-', sda: 'sda', scl: 'scl' }),
      part('button', 'push-button', { '1': 'btn', '2': '-' }),
    ],
  },
];
