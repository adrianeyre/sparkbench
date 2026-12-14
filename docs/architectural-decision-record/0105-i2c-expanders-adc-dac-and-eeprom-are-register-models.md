---
status: accepted
---

# I2C expanders, ADC, DAC and EEPROM are register models whose Pins are real, and library calls take bus time

The PCF8574 and MCP23017 I/O expanders, the ADS1115 ADC, the MCP4725 DAC and the 24LC256 EEPROM (#245) all sit on the I2C bus, as the light sensors do (ADR-0092). They differ in two ways. Their Pins are outputs and inputs in the Circuit, not Stimuli: an expander's Pin lights an LED or reads a button, and the DAC's output drives a load. And the EEPROM refuses to answer while it writes. We kept the register-model pattern and added what these two needs called for.

- **Each chip is a register-level digital block** (`src/sim/expanders.ts`) on the `BusHub`:
  - The PCF8574 is a quasi-bidirectional port. A 1 is a weak pull-up (the `pullup` output level through `pullupResistance`), and a 0 sinks hard. A read gives the Pin voltages, and INT is open drain.
  - The MCP23017 has its whole BANK 0 register map: IODIR, IPOL, GPINTEN, DEFVAL, INTCON, IOCON, GPPU, INTF, INTCAP, GPIO and OLAT. INTA and INTB are push-pull or open drain, and can be mirrored. RESET held low resets the chip and takes it off the bus (`address()` gives -1).
  - The ADS1115 converts lazily, when a result is asked for or its ALERT/RDY Pin needs it. It reads single-ended or differential inputs at six gains and eight data rates, clipping at the full scale and at the rails. ALERT works as a comparator, latching or windowed, or as conversion-ready. Its address follows the datasheet: ADDR to SDA gives 0x4A and to SCL gives 0x4B.
  - The MCP4725 does fast writes, DAC writes and DAC-plus-EEPROM writes. Its EEPROM value is reloaded at power-up.
  - The 24LC256 holds 32 KB, filled with 0xFF and kept for the whole Run across power cycles. Writes wrap within a 64-byte page, WP ignores writes, and each write cycle takes 5 ms.
- **Pins are wired through resistors to block outputs.** For example, `#q0` connects to P0 through 20 Ω. So an LED's current, a button pulling against a pull-up and a short against a driven Pin are all solved by the analog solver, not by the model.
- **The DAC is an R-2R ladder and a follower.** Twelve digital outputs drive a 100 kΩ R-2R ladder. A voltage-controlled current source with 1 S gain and 1 Ω copies the ladder's voltage onto OUT, with the supply as its source. So OUT has a low output impedance, and it can never go above VDD.
- **A busy device NACKs without being "missing".** `I2cDevice` gains an optional `busy(time)`. While the EEPROM writes, the hub doesn't count it as answering. A transaction to it fails as a real NACK, but `i2cMissing` isn't recorded, so no wrong-address Diagnosis appears for the routine poll-until-ready loop. The hub also gains `wake(block, time, tag)`, so a read that clears an interrupt can wake the device and release INT at once.
- **Library calls take bus time.** Each C library call waits `bytes × 90 µs` (100 kHz), through its `{ wait }` result. Each Python driver call `settle()`s for the same time. Without this, a Program that configures a Pin and then reads it at once sees the old voltage, which a real board never does.
- **A short settle window after a write.** For 20 µs after power-up or after its own write, a Pin change on an expander is taken as part of that write and is not an interrupt. A real chip compares against its port as it is driven, and the solver needs a step to settle. Without the window, spurious INT pulses appeared.
- **Wiring mistakes reuse the bus Diagnoses** (wrong address, missing pull-ups, swapped SDA/SCL, no common ground), because every chip is an `i2cDevice`. One new rule, `expanderInReset`, finds an MCP23017 whose RESET is unwired, on ground, or reported in reset by the last Run.
- **`writeto_mem` and `readfrom_mem` take `addrsize`** (8 or 16). The EEPROM's Python sample needs this, and it is MicroPython's own API.

Considered:
- **Driving each expander Pin straight from a block output.** This is simpler, but a PCF8574 Pin couldn't then be both a weak 1 and an input, and two drivers fighting wouldn't show.
- **A DAC output as an ideal voltage source.** This is easy, but it would let OUT go above VDD and would ignore the supply.
- **Treating a busy EEPROM as absent.** That gives the right NACK, but every write would raise a false "wrong address" Diagnosis.
- **Instant library calls.** These are faster to simulate, but they gave stale reads and spurious interrupts that a real board doesn't have.

## Consequences

- The new `i2cDevice` kinds in `I2C_DEVICE_KINDS` are pcf8574 85740, mcp23017 23017, ads1115 1115, mcp4725 4725 and eeprom24lc256 24256. The PCF8574 isn't 8574, because the LCD backpack already uses that number in `I2C_PANEL_KINDS`.
- `BusHub.wake` and `I2cDevice.busy` are available to any later bus device that needs them.
- The Python drivers are on every MicroPython board and on the Pi-style board, where they take `None` for the bus.
