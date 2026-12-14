---
status: accepted
---

# Force and electrical sensors measure the solved Circuit; the HX711 is a device on the bus hub

Issue #240 adds an HX711 and a bar load cell, an INA219, an ACS712, a voltage sensor module, a capacitive soil-moisture sensor, a YF-S201 water-flow sensor and a MAX30102. Each could have faked its reading from its Stimulus. Instead, wherever a real reading comes from a voltage or a current, it comes from the solved Circuit, built from the closed primitive set ([ADR-0005](0005-components-from-closed-primitive-set.md)), so a wrong wire gives a wrong reading for the real reason.

- **The load cell is a bridge of four resistors.** Each strain gauge is a resistor whose `response` follows the `weight` Stimulus on a new `linear` curve, R = r0 · (1 + slope · x). Two stretch and two squash, so A+ − A− is about 1 mV per volt at 5 kg. Swap E+ and A+ and the bridge reads nonsense because the Circuit does.
- **The HX711 reads its pins' voltages.** Its digital block takes E+, A+, A−, B+ and B− as inputs and codes (A+ − A−) × gain against its supply as a signed 24-bit number, 10 times a second. The bits go out on DT as SCK pulses, so the C `HX711` and Python `hx711` libraries talk to it the way the real libraries do. It has its own two-wire protocol, not I2C, so it registers with the board's `BusHub` in a small registry of its own (`hx711Devices(bus)`), found by its DT and SCK Nets; a board that can't find it (DT and SCK swapped, no common ground) reports why, and **Why isn't it working?** says so (`hx711NotFound`, `hx711Swapped`, `hx711NoCommonGround`, `loadCellMiswired`).
- **The INA219 and the ACS712 measure real current.** The INA219 module has a 0.1 Ω shunt resistor between VIN+ and VIN−; its I2C device reads the two node voltages from the solve and fills its registers as the chip does (10 µV shunt LSB, 4 mV bus LSB, calibration, current and power). The ACS712's conductor is a 1.2 mΩ resistor, and a voltage-controlled current source driven by the drop across it moves the output 185 mV per amp around VCC/2: a current source with a `control`, not a new primitive.
- **The voltage sensor and the soil sensor are passives.** A 30 kΩ / 7.5 kΩ divider, and a 10 kΩ pull-up over a probe resistance that falls with the `moisture` Stimulus (so the output falls as the soil gets wetter, as on the real v1.2).
- **Flow is pulses.** The YF-S201's logic toggles an open-drain output at 7.5 Hz per L/min, rescheduling when the `flow` Stimulus changes, so boards count it with `attachInterrupt` or `Pin.irq` ([ADR-0087](0087-interrupt-handlers-run-between-statements-at-the-edge.md)).
- **The MAX30102's samples are made when read.** Its FIFO is filled lazily, at its sample rate and averaging, from the `finger` and `heartRate` Stimuli: a pulse shape with a fast rise, a slower fall and a dicrotic notch, red and IR at their real levels for the LED current and ADC range, plus a slow breathing drift. Nothing is generated while no Program reads it, and the readings are a pure function of time and the Stimuli (no `Math.random`).
- **C headers can declare plain functions.** `heartRate.h`'s `checkForBeat` is a free function, so `LibraryHeader` gains `functions`, compiled as a host call on the header with no object. It is a port of SparkFun's beat finder, 16-bit quirks included.

The ACS712 and the voltage sensor module lie on the Bench, wired with jumpers to their header and screw terminal: at 31 mm and 25 mm long they would cover a breadboard's strips, and 5 A is more than breadboard contacts carry.

Considered: reading each sensor's value straight from its Stimulus (simpler, but a miswired bridge or a shunt left out of the circuit would still read correctly); an I2C-like registry entry for the HX711 (it would have needed a fake address, and its wiring mistakes are not I2C ones).

## Consequences

- The HX711, INA219 and ACS712 readings change with the supply and the wiring, as on the bench; tests check them against the solved Circuit.
- Python on the Pico-style board gets `hx711`, `ina219` and `max30102` over the same simulated chips as C's `HX711`, `Adafruit_INA219` and `MAX30105`. Boards whose Python has no I2C yet (the Pi-style computer, #227; ESP32 MicroPython, #226) get them when they do.
