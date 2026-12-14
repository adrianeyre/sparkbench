---
status: accepted
---

# Weather sensors share one chip across their buses, with real calibration

The BMP280, BME280, SHT31, AHT20 and SGP30 (#238) follow the light sensors (ADR-0092): each is a register-level model on the bus, and the libraries talk to it in bytes. Four things are new.

- **The Bosch chips are one chip with two ways in.** A BMP280 or BME280 module has an I2C block and an SPI block (`i2cDevice` and `spiDevice`). Both reach one `Bmx280Chip` (`src/sim/environment-sensors.ts`), kept per bus hub and component. CSB is pulled up, so the chip starts on I2C, at 0x76 or 0x77 from SDO. The first time CSB goes low, the chip latches SPI until the power goes off, as the datasheet says, and stops answering on I2C. The Diagnoses work on either bus with no special code.
- **Real calibration, and the Stimulus found through it.** Each chip holds the datasheet's example trimming coefficients in its NVM registers (0x88–0xA1, 0xE1–0xE7). The libraries read them and use Bosch's own integer sums (32-bit temperature, 64-bit pressure, 32-bit humidity). The C library's sums mirror Adafruit's; robert-hh's MicroPython driver uses its floating-point ones. The chip turns the Temperature, Pressure and Humidity Stimuli into raw ADC values. It searches for the smallest raw value that compensates back to the Stimulus (`bmxRaw`), so the reading the learner sees is the Stimulus to the chip's resolution. Oversampling sets that resolution, and a skipped reading gives 0x80000 or 0x8000, as on the chip. Measurements take the datasheet's typical time; status bit 3 is set while one runs.
- **SPI transactions framed by their bytes, not by CS edges.** The board runs ahead of the circuit, so CS edges reach the block late. The SPI block keeps a small state machine instead: each transfer starts with a control byte unless it continues a read (dummy 0x00 or 0xFF bytes) or brings a pending write its value. A CS rise seen in `update` also ends a transaction.
- **Sensirion command sensors.** The SHT31, AHT20 and SGP30 take 16-bit (or 8-bit) commands and answer with words, each with its CRC-8 (polynomial 0x31, start 0xFF). The SHT31 and SGP30 do not acknowledge a read before a measurement finishes, and the AHT20 sets its busy bit, as the chips do. The SGP30 reads 400 ppm and 0 ppb for its first 15 s after `iaq_init` (`SGP30_WARM_UP`).

Two small changes to the C subset came with them:

- `sensors_event_t` is a library class with properties (`temperature`, `relative_humidity`, `pressure`), filled by `getEvent(&humidity, &temp)` through the `object` argument type.
- A library method with out-parameters now keeps its own result (ADR-0092 dropped it). So `if (sht31.readBoth(&t, &h))` and `if (sgp.getIAQBaseline(&a, &b))` work as in the real examples.

Considered:
- **Reading the Stimulus in the library.** This is simpler, but `begin()` would not check the chip ID, the calibration would be invisible, and a Program that reads the registers with `Wire` would see nothing.
- **One block that switches between I2C and SPI.** The bus hub keeps I2C and SPI devices apart, and the Diagnoses look for `i2cDevice` and `spiDevice` blocks. Two blocks over one shared chip keeps both working unchanged.
- **Max datasheet timings.** At ×16 oversampling the BME280's maximum time is longer than the Adafruit library's fixed delay after `begin()`, so its first reading would fail. Real chips meet the typical time, so we use that.

## Consequences

- The BMP280 and BME280 are 3.3 V parts (rated at 4.2 V): 5 V on VCC is a Fault. The SHT31, AHT20 and SGP30 breakouts have regulators and are rated at 7 V.
- New Stimuli: `pressure` (hPa), `eco2` (ppm) and `tvoc` (ppb).
- The Python modules run on the Pico-style and ESP32-style boards and, with no bus argument, on the Pi-style board's own I2C Pins.
- The Template generator's spanning tree avoids joining two strips that each have one Hole left while more strips wait. Before this, two parts on a board's bus Pin, such as the weather station's sensor and screen, could not be wired.
