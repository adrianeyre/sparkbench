import type { PartSpec, TemplateSpec } from '../layout';
import { ledWithResistor, part } from './parts';

/**
 * Templates for time, location and ID (#241, ADR-0109): the DS1307 and
 * DS3231 clocks, the NEO-6M GPS and the RC522 RFID reader, each with a C
 * Program on the Nano-style or ESP32-style board and one in MicroPython on
 * the Pico-style board, mirroring the real libraries' examples.
 */

const TOPIC = 'sensors';

/** The Nano-style board on the battery, its 5 V Pin on `v5`. */
const nano = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** The ESP32-style board (3.3 V Pins), its 3.3 V Pin on `v33`. */
const esp32 = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'esp32-board', { GND_2: '-', '3V3': 'v33', ...pins }),
  program,
});

/** A Pico-style board on its own USB running MicroPython: 3.3 V on `v33`, VBUS (5 V) on `v5`. */
const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v33', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python',
});

export const DS1307_CLOCK_C = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <RTClib.h>

// A DS1307 clock and a 128x64 OLED screen share the I2C bus (0x68 and 0x3C).
RTC_DS1307 rtc;
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(9600);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
  if (!rtc.begin()) {
    Serial.println("Couldn't find the RTC");
  }
  // A clock that has lost its time (no coin cell) starts stopped: set it to when the Program was built.
  if (!rtc.isrunning()) {
    Serial.println("RTC isn't running: setting the time");
    rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
  }
}

// Two digits, with a leading zero: 09, not 9.
void two(int n) {
  if (n < 10) display.print('0');
  display.print(n);
}

void loop() {
  DateTime now = rtc.now();
  display.clearDisplay();
  display.setTextSize(2);
  display.setCursor(16, 8);
  two(now.hour());
  display.print(':');
  two(now.minute());
  display.print(':');
  two(now.second());
  display.setTextSize(1);
  display.setCursor(34, 40);
  two(now.day());
  display.print('/');
  two(now.month());
  display.print('/');
  display.print(now.year());
  display.display();
  Serial.println(now.timestamp());
  delay(1000);
}
`;

export const CLOCK_PY = `from machine import I2C, SPI, Pin
import ds3231
import ssd1306
import time

# A DS3231 clock on I2C0 (SDA GP4, SCL GP5) and the 7-pin OLED screen on SPI0
# (SCK GP18, MOSI GP19; DC GP20, RES GP21, CS GP17). A DS1307 needs 5 V, and its
# pull-ups would put 5 V on the Pico's Pins, so this clock is a DS3231.
rtc = ds3231.DS3231(I2C(0, sda=Pin(4), scl=Pin(5)))
spi = SPI(0, baudrate=8000000, sck=Pin(18), mosi=Pin(19))
oled = ssd1306.SSD1306_SPI(128, 64, spi, Pin(20), Pin(21), Pin(17))

while True:
    year, month, day, weekday, hour, minute, second, _ = rtc.datetime()
    oled.fill(0)
    oled.text("{:02d}:{:02d}:{:02d}".format(hour, minute, second), 32, 20)
    oled.text("{:02d}/{:02d}/{}".format(day, month, year), 24, 40)
    oled.show()
    print(hour, minute, second)
    time.sleep(1)
`;

const DS3231_ALARM_C = `#include <Wire.h>
#include <RTClib.h>

// A DS3231 clock: the time, its temperature, and an alarm 10 seconds from the start.
RTC_DS3231 rtc;
const int LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  if (!rtc.begin()) {
    Serial.println("Couldn't find the RTC");
  }
  if (rtc.lostPower()) {
    Serial.println("The RTC lost power: setting the time");
    rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
  }
  // INT/SQW goes LOW when the alarm fires, instead of giving a square wave.
  rtc.writeSqwPinMode(DS3231_OFF);
  rtc.clearAlarm(1);
  rtc.setAlarm1(rtc.now() + TimeSpan(10), DS3231_A1_Second);
}

void loop() {
  DateTime now = rtc.now();
  Serial.print(now.timestamp(DateTime::TIMESTAMP_TIME));
  Serial.print("  ");
  Serial.print(rtc.getTemperature());
  Serial.println(" C");
  if (rtc.alarmFired(1)) {
    Serial.println("Alarm!");
    digitalWrite(LED, HIGH);
  }
  delay(1000);
}
`;

const DS1307_PY = `from machine import I2C, Pin
import ds1307
import time

# A 5 V DS1307 clock behind a TXS0108 level shifter: SDA on GP4, SCL on GP5.
# GP16 drives the shifter's OE high to join the two sides.
Pin(16, Pin.OUT).value(1)
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
rtc = ds1307.DS1307(i2c)

# A clock that has lost its time (no coin cell) is stopped: start it from noon.
if rtc.halt():
    rtc.datetime((2026, 1, 1, 4, 12, 0, 0, 0))
    rtc.halt(False)

while True:
    year, month, day, weekday, hour, minute, second, _ = rtc.datetime()
    print("{:02d}:{:02d}:{:02d}".format(hour, minute, second))
    time.sleep(1)
`;

const DS3231_PY = `from machine import I2C, Pin
import ds3231
import time

# A DS3231 clock on I2C0: SDA on GP4, SCL on GP5. The LED lights when it's warm.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
rtc = ds3231.DS3231(i2c)
led = Pin(15, Pin.OUT)

while True:
    year, month, day, weekday, hour, minute, second, _ = rtc.datetime()
    temp = rtc.temperature()
    print("{:02d}:{:02d}:{:02d}".format(hour, minute, second), temp, "C")
    led.value(temp > 25)
    time.sleep(1)
`;

export const GPS_C = `#include <TinyGPSPlus.h>

// A NEO-6M GPS on Serial2 (RX2 and TX2) at 9600 baud. TinyGPS++ reads its sentences.
TinyGPSPlus gps;
const int FIX_LED = 2;

void setup() {
  Serial.begin(115200);
  Serial2.begin(9600);
  pinMode(FIX_LED, OUTPUT);
  Serial.println("Waiting for the GPS...");
}

void loop() {
  while (Serial2.available() > 0) {
    if (gps.encode(Serial2.read())) {
      digitalWrite(FIX_LED, gps.location.isValid());
      if (gps.location.isValid()) {
        Serial.print("Lat ");
        Serial.print(gps.location.lat(), 6);
        Serial.print("  Lng ");
        Serial.print(gps.location.lng(), 6);
        Serial.print("  Satellites ");
        Serial.println(gps.satellites.value());
      } else {
        Serial.println("No fix yet");
      }
    }
  }
}
`;

const GPS_PY = `from machine import UART, Pin
from micropyGPS import MicropyGPS
import time

# A NEO-6M GPS on UART0 (its TX to GP1) at 9600 baud.
uart = UART(0, 9600)
gps = MicropyGPS(0, 'dd')
led = Pin(15, Pin.OUT)

while True:
    data = uart.read()
    if data:
        for c in data:
            if gps.update(chr(c)) == 'GPRMC':
                led.value(gps.valid)
                if gps.valid:
                    print(gps.latitude_string(), gps.longitude_string(), gps.timestamp)
                else:
                    print("No fix yet")
    time.sleep(0.05)
`;

export const RFID_C = `#include <SPI.h>
#include <MFRC522.h>

// An RC522 reader on the ESP32's SPI: SDA (chip select) on GPIO 5, RST on GPIO 22.
MFRC522 rfid(5, 22);
// The card that opens the door.
byte allowed[4] = {0x93, 0x4A, 0x2C, 0x1B};
const int GREEN = 2;
const int RED = 4;

void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  pinMode(GREEN, OUTPUT);
  pinMode(RED, OUTPUT);
  Serial.println("Hold a card to the reader");
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) {
    delay(50);
    return;
  }
  bool match = rfid.uid.size == 4;
  Serial.print("UID:");
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) {
      Serial.print(" 0");
    } else {
      Serial.print(" ");
    }
    Serial.print(rfid.uid.uidByte[i], HEX);
    if (i < 4 && rfid.uid.uidByte[i] != allowed[i]) match = false;
  }
  Serial.println();
  Serial.println(match ? "Door open" : "Access denied");
  digitalWrite(GREEN, match);
  digitalWrite(RED, !match);
  rfid.PICC_HaltA();
  delay(1000);
  digitalWrite(GREEN, LOW);
  digitalWrite(RED, LOW);
}
`;

export const RFID_PY = `from mfrc522 import MFRC522
from machine import Pin
import time

# An RC522 reader on SPI0: SCK GP18, MOSI GP19, MISO GP16, SDA (chip select) GP17, RST GP22.
reader = MFRC522(spi_id=0, sck=18, miso=16, mosi=19, cs=17, rst=22)
allowed = [0x93, 0x4A, 0x2C, 0x1B]
green = Pin(14, Pin.OUT)
red = Pin(15, Pin.OUT)
print("Hold a card to the reader")

while True:
    stat, bits = reader.request(reader.REQIDL)
    if stat == reader.OK:
        stat, uid = reader.SelectTagSN()
        if stat == reader.OK:
            print("UID:", reader.tohexstring(uid))
            match = uid == allowed
            print("Door open" if match else "Access denied")
            green.value(match)
            red.value(not match)
            time.sleep(1)
            green.off()
            red.off()
    time.sleep(0.05)
`;

const RFID_MEMORY_C = `#include <SPI.h>
#include <MFRC522.h>

// Writes a visit count into block 4 of the card and reads it back each time.
MFRC522 rfid(5, 22);
MFRC522::MIFARE_Key key;

void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  // A new card's key A is six 0xFF bytes.
  for (byte i = 0; i < 6; i++) key.keyByte[i] = 0xFF;
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) {
    delay(50);
    return;
  }
  byte block = 4;
  MFRC522::StatusCode status = (MFRC522::StatusCode) rfid.PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, block, &key, &(rfid.uid));
  if (status != MFRC522::STATUS_OK) {
    Serial.println(rfid.GetStatusCodeName(status));
    return;
  }
  byte buffer[18];
  byte size = sizeof(buffer);
  rfid.MIFARE_Read(block, buffer, &size);
  byte visits = buffer[0] + 1;
  Serial.print("Visit number ");
  Serial.println(visits);
  byte data[16] = {0};
  data[0] = visits;
  rfid.MIFARE_Write(block, data, 16);
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
  delay(1000);
}
`;

const rc522 = (pins: Readonly<Record<string, string>>) =>
  part('reader', 'rfid-rc522', {
    vcc: 'v33',
    gnd: '-',
    sda: 'cs',
    sck: 'sck',
    mosi: 'mosi',
    miso: 'miso',
    rst: 'rst',
    ...pins,
  });

export const CLOCK_GPS_RFID: readonly TemplateSpec[] = [
  {
    id: 'ds1307-oled-clock',
    topic: TOPIC,
    title: 'DS1307 clock on a screen',
    summary:
      'A board reads the time from a DS1307 real-time clock with RTClib and draws it on an OLED screen. The coin cell keeps the time while the power is off.',
    run: "Press **Run**: the screen shows today's time, counting. Stop, untick the clock's **Coin cell fitted** and run again: the clock had stopped, so the Program sets it from when it was built.",
    parts: [
      nano(DS1307_CLOCK_C, { A4: 'sda', A5: 'scl' }),
      part('rtc', 'ds1307-rtc', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('screen', 'oled-screen', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'pico-oled-clock',
    topic: TOPIC,
    title: 'Pico clock on a screen in Python',
    summary:
      'A Pico-style board reads a DS3231 clock with the ds3231 MicroPython driver and shows the time and date on an OLED screen. The clock is on I2C and the screen on SPI, both on 3.3 V.',
    run: "Press **Run**: the screen shows the time and today's date, counting.",
    // The Pico runs from its own USB; its 3.3 V Pin feeds the top rail.
    supply: null,
    parts: [
      pico(CLOCK_PY, {
        '3V3': '+',
        GP4: 'sda',
        GP5: 'scl',
        GP18: 'sck',
        GP19: 'mosi',
        GP17: 'cs',
        GP20: 'dc',
        GP21: 'res',
      }),
      part('rtc', 'ds3231-rtc', { vcc: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('screen', 'oled-spi', {
        gnd: '-',
        vcc: '+',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ],
  },
  {
    id: 'pico-ds1307-clock',
    topic: TOPIC,
    title: 'Pico DS1307 clock in Python',
    summary:
      'A Pico-style board reads the time from a 5 V DS1307 with the ds1307 MicroPython driver. A TXS0108 level shifter joins the 3.3 V board to the 5 V clock, so its 5 V pull-ups never reach a 3.3 V Pin.',
    run: "Press **Run** and open the **Serial monitor**: the time is printed every second. Stop, untick the clock's **Coin cell fitted** and run again: the clock had stopped, so the Program starts it from noon.",
    parts: [
      pico(DS1307_PY, { GP4: 'sda', GP5: 'scl', GP16: 'oe' }),
      part('shifter', 'level-shifter-txs0108', {
        va: 'v33',
        oe: 'oe',
        a1: 'sda',
        a2: 'scl',
        vb: 'v5',
        b1: 'sda5',
        b2: 'scl5',
        gnd: '-',
      }),
      part('rtc', 'ds1307-rtc', { vcc: 'v5', gnd: '-', scl: 'scl5', sda: 'sda5' }),
    ],
  },
  {
    id: 'ds3231-alarm',
    topic: TOPIC,
    title: 'DS3231 alarm and thermometer',
    summary:
      'A board prints the time and temperature from a DS3231 every second and sets its alarm for 10 seconds later: when it fires, the LED lights.',
    run: "Press **Run** and open the **Serial monitor**. After 10 seconds it prints “Alarm!” and the LED lights. Change the clock's **Temperature** to see it in quarter degrees.",
    parts: [
      nano(DS3231_ALARM_C, { A4: 'sda', A5: 'scl', D13: 'alarm' }),
      part('rtc', 'ds3231-rtc', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'alarm', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-ds3231-clock',
    topic: TOPIC,
    title: 'Pico DS3231 clock in Python',
    summary:
      'A Pico-style board reads the time and temperature from a DS3231 with the ds3231 MicroPython driver; above 25 °C it lights an LED.',
    run: "Press **Run** and open the **Serial monitor**. Raise the clock's **Temperature** above 25 °C: the LED lights.",
    parts: [
      pico(DS3231_PY, { GP4: 'sda', GP5: 'scl', GP15: 'warm' }),
      part('rtc', 'ds3231-rtc', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'warm', '-', 'red', 100),
    ],
  },
  {
    id: 'gps-location',
    topic: TOPIC,
    title: 'NEO-6M GPS location',
    summary:
      "An ESP32-style board reads a NEO-6M GPS's NMEA sentences on Serial2 with TinyGPS++ and prints the latitude, longitude and satellites. Its LED lights with a fix.",
    run: 'Press **Run** and open the **Serial monitor**: “No fix yet”. Select the GPS and switch **Satellite fix** on: the location appears and the LED lights. Change its **Latitude** and **Longitude**.',
    parts: [
      esp32(GPS_C, { RX2: 'gpsTx', TX2: 'gpsRx', D2: 'fix' }),
      part('gps', 'gps-neo6m', { vcc: 'v33', gnd: '-', tx: 'gpsTx', rx: 'gpsRx' }),
      ...ledWithResistor('led', 'fix', '-', 'green', 100),
    ],
  },
  {
    id: 'pico-gps-location',
    topic: TOPIC,
    title: 'Pico GPS in Python',
    summary:
      'A Pico-style board feeds the characters from a NEO-6M GPS on UART0 to micropyGPS and prints where it is. Its LED lights with a fix.',
    run: 'Press **Run** and open the **Serial monitor**. Select the GPS and switch **Satellite fix** on: the location is printed and the LED lights.',
    parts: [
      pico(GPS_PY, { GP1: 'gpsTx', GP0: 'gpsRx', GP15: 'fix' }),
      part('gps', 'gps-neo6m', { vcc: 'v5', gnd: '-', tx: 'gpsTx', rx: 'gpsRx' }),
      ...ledWithResistor('led', 'fix', '-', 'green', 100),
    ],
  },
  {
    id: 'rfid-door',
    topic: TOPIC,
    title: 'RFID door lock',
    summary:
      "An ESP32-style board reads cards with an RC522 reader and the MFRC522 library. The right card's UID lights the green LED; any other lights the red one.",
    run: 'Press **Run** and open the **Serial monitor**. Select the reader and hold up the **Card**: green, door open. Try the **Key fob** or the **Unknown card**: red.',
    parts: [
      esp32(RFID_C, {
        D5: 'cs',
        D18: 'sck',
        D23: 'mosi',
        D19: 'miso',
        D22: 'rst',
        D2: 'open',
        D4: 'denied',
      }),
      rc522({}),
      ...ledWithResistor('green', 'open', '-', 'green', 100),
      ...ledWithResistor('red', 'denied', '-', 'red', 100),
    ],
  },
  {
    id: 'pico-rfid-door',
    topic: TOPIC,
    title: 'Pico RFID door lock in Python',
    summary:
      'A Pico-style board reads cards with an RC522 and the mfrc522 MicroPython driver: the right card lights the green LED, any other the red one.',
    run: 'Press **Run** and open the **Serial monitor**. Select the reader and hold up each tag in turn.',
    parts: [
      pico(RFID_PY, {
        GP17: 'cs',
        GP18: 'sck',
        GP19: 'mosi',
        GP16: 'miso',
        GP22: 'rst',
        GP14: 'open',
        GP15: 'denied',
      }),
      rc522({}),
      ...ledWithResistor('green', 'open', '-', 'green', 100),
      ...ledWithResistor('red', 'denied', '-', 'red', 100),
    ],
  },
  {
    id: 'rfid-visit-counter',
    topic: TOPIC,
    title: 'RFID card memory',
    summary:
      'An ESP32-style board keeps a count of visits on the card itself: it authenticates with key A, reads block 4, adds one and writes it back.',
    run: 'Press **Run** and open the **Serial monitor**. Hold up the **Card**, take it away (**None**) and hold it up again: the count goes up. The key fob keeps its own count.',
    parts: [
      esp32(RFID_MEMORY_C, { D5: 'cs', D18: 'sck', D23: 'mosi', D19: 'miso', D22: 'rst' }),
      rc522({}),
    ],
  },
];
