---
status: accepted
---

# 1-Wire is a bus of time slots on the hub, and the DS18B20 answers bit by bit

The DS18B20 waterproof probe (#238) is the first part on the 1-Wire bus. One data wire, DQ, carries everything:
- a reset pulse and the probes' presence pulse
- the ROM commands that pick a probe: Search ROM, Match ROM and Skip ROM
- the function commands: Convert T and Read and Write Scratchpad

Several probes share the wire, and each one has its own 64-bit ROM code. ADR-0063 put I2C and UART on a message-level bus hub, and ADR-0082 added SPI. 1-Wire needs the same thing, but its unit of exchange is a single time slot, not a byte. The search algorithm reads two bits and writes one for each of the 64 ROM bits, and every probe takes part at the same time.

- **The hub carries 1-Wire time slots** (`src/sim/bus.ts`). A probe's logic model (`ds18b20Sensor` in `src/sim/temperature-sensors.ts`) registers a `OneWireDevice` on its DQ net, with three calls:
  - `reset(time)`, which returns presence
  - `writeBit(bit, time)`
  - `readBit(time)`

  The board's library drives the bus through `oneWireReset`, `oneWireWriteBit` and `oneWireReadBit`. A read slot is wired-AND across every powered device on the net, as on the real open-drain line. So Search ROM finds each probe by the standard algorithm, and Match ROM silences every probe but one.
- **The line has to be pulled up.** Before each slot, the hub checks the DQ net's voltage in the solved Circuit. With no pull-up resistor, DQ sits below the board's logic-high threshold and every read is 0. Presence is never seen, so the library finds no probes and reads −127 °C, as on a real bus. The board report says why (`oneWireNoPullup`, `oneWireNoDevice`, `oneWireNoGround`). The Diagnoses in `temperature-diagnose.ts` turn these into **Why isn't it working?** messages: no pull-up, no probe on the Program's Pin, and no common ground.
- **The probe is a state machine over bits, as the chip is.** It moves through ROM, search, function and scratchpad phases. Convert T takes 93.75 ms × 2^(bits − 9), during which read slots give 0 and then 1. A probe reports 85 °C until its first conversion. The scratchpad's TH, TL and configuration bytes are written and copied as on the chip, and every 64-bit ROM code and 9-byte scratchpad carries Maxim's CRC-8. Each probe's ROM code is family 0x28, a 48-bit serial hashed from its Component id, and the CRC. So a probe keeps its address across Runs, and two probes never share one.
- **One bus trace per transaction.** The hub collects every bit between one reset and the next (or the library's `depower`/end of a call) into bytes, least significant bit first. It emits them as one `BusTrace` of kind `'onewire'`, with `bitTime` 60 µs and `nets: { DQ }`. The ROM commands are included, so the logic analyser shows the whole conversation.
- **The libraries mirror the real ones** (`temperature-libraries.ts`, `mcu/temperature-classes.ts`, `python/temperature-modules.ts`):
  - C: Paul Stoffregen's OneWire, including `search`, `select`, `skip` and `crc8`, and Miles Burton's DallasTemperature
  - Python: MicroPython's `onewire` and `ds18x20`

  Both reach the same bus. `DeviceAddress` is an 8-byte array type in the C subset (`LIBRARY_ARRAY_TYPES`).
- **The MAX6675 is a read-only SPI device.** It has no data input. It joins the SPI hub by its SO net as a `readOnly` `SpiDevice`, so it answers whatever MOSI carries, and it restarts its 220 ms conversion at each read. Its open-thermocouple bit is a boolean Stimulus. `max6675.h` and micropython-hw-lib's `max6675` read it over the hub, and so does `spidev` on the Pi-style board.

Considered:
- **Byte-level 1-Wire messages, as I2C does.** Search ROM can't be done a byte at a time: every probe answers each bit, and the board picks a branch, so the exchange is per bit. Slots are as cheap as bytes here.
- **Timing every edge on the wire.** A real 1-Wire master times 480 µs resets and 60 µs slots with its own Pin. Simulating each edge in the transient solver would be thousands of steps per reading, for no extra lesson: the pull-up check gives the wiring mistake that matters.
- **Parasite power.** A real DS18B20 can run from DQ alone, with VDD tied to GND, and the master then holds DQ high during Convert T. This is not modelled: the probe needs VDD, and `isParasitePowerMode()` is false. A probe with no VDD doesn't answer.

## Consequences

- A new 1-Wire part follows the same pattern: a logic model that registers a `OneWireDevice`, with the same report keys and Diagnoses.
- The Pi-style board has no `onewire` or `ds18x20`, because on a real Pi the kernel reads the probes through `/sys/bus/w1`. Python 1-Wire is on the MicroPython boards only.
- The MQ gas sensors (MQ-7, MQ-135, MQ-3) need no bus. Each one is a power-law resistor that follows the `gas` Stimulus, in series with its module's load resistor, so AO is a real divider. A small `gasHeater` block holds AO high while the heater warms up: 30, 20 and 10 s, drawing about 150 mA. DO is the module's comparator, set by the sensitivity knob.
