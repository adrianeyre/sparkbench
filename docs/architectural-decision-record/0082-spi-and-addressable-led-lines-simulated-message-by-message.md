---
status: accepted
---

# SPI and addressable-LED lines are simulated message by message

Colour TFTs, e-paper, the Nokia-style screen, the MAX7219 matrix, the SD card module, the RFID reader, the thermocouple amplifier and the nRF24 radio all talk SPI, and NeoPixel-style LEDs take a timed one-wire stream. ADR-0063 left SPI out until a Component needed it. Simulating SPI clock edges (up to tens of MHz) or the WS2812's 800 kHz bit timing would swamp the solver's event queue, so both follow ADR-0063: a bus carries whole messages, and gets them through only when the wiring and levels are right.

- **SPI.** One transaction is the bytes sent between chip select going LOW and going HIGH (or one `transfer` when a library leaves CS to the user). Every powered device whose CS is LOW at that moment and whose SCK, MOSI and ground share Nets with the board takes it; its reply comes back on MISO when MISO is wired. Mode and bit order are checked against the device and a mismatch loses the message with a reason, just as a wrong I2C address does.
- **Addressable-LED line.** One `show()` / `write()` sends a whole frame of colours down DIN. Each LED takes its colour and passes the rest on through DOUT, so chained strips and rings work. The frame is lost, with a reason, if DIN is not on the board's data Net, there is no common ground, or the data level is too low for the LEDs' supply.

Considered: bit-level simulation (exact, too slow, and teaches nothing a learner can act on); leaving these Components to fake their input from the Program text (breaks wiring faults, which is the point of the Bench).

## How it is built (#221, #229–#233, #254)

- **SPI.** Boards list their hardware SPI Pins (`board.spi`: Uno and Nano D10–D13, Mega 50–53, ESP32 VSPI 18/19/23/5, the Pico's SPI0 and SPI1, the Blue Pill PA5–PA7) and their datasheets show them. A device is a digital block (`spiDevice`) with its modes and pins; the bus hub (`src/sim/bus.ts`) delivers a transaction to every powered device whose CS Net is held LOW by a board Pin and whose SCK, MOSI and ground match, and the reply comes back when MISO is wired. A MAX7219-style device passes the bytes it doesn't keep on through DOUT, so chains work.
- **C**: `SPI.begin`, `beginTransaction(SPISettings(…))`, `transfer` (byte and buffer), `transfer16`, `endTransaction` and `end`, and the screen libraries, call the board's SPI host (`src/sim/board-libraries.ts`). **Python**: `machine.SPI(id, baudrate, polarity, phase, sck, mosi, miso)` and `machine.SoftSPI` (`write`, `read`, `readinto`, `write_readinto`) do the same through a `MachineSPI` host class.
- **Addressable LEDs.** `show()` / `write()` sends one frame (`BusHub.ledWrite`): each chain (`ledChain`) takes as many colours as it has LEDs and passes the rest on through DOUT. The data passes through a series resistor of up to 1 kΩ, as guides wire it. Data below half the chain's supply is lost; below 70 % works but is flagged as marginal. The chain's current is drawn from its supply by brightness, so a long white strip off a board's 5 V Pin is an over-current Fault.
- **TM1637** uses the same idea on its two-wire line (`twoWireWrite`).
- Boards report why messages were lost (`spiCsNotDriven`, `spiSwapped`, `spiNoSck`, `spiMode`, `spiNoGround`, `ledLevel`, `ledMarginal`, `ledNoGround`, `twoWireSwapped` …). Diagnoses use those and the Circuit alone (CS not on a board Pin, the device's MOSI on the board's MISO, SCK off the board's SCK, no common ground, and two gentle tips for an LED line: a series resistor on DIN and a capacitor across the supply).
- Each delivered message is also sent as a `busTrace`; the oscilloscope draws the idealised waveform from it (`busLevels` in `src/ui/instruments/scope.ts`) when a probe is on one of the message's Nets and the sweep covers it.
- Runs without SPI or LED parts register nothing with these lines, so they cost nothing.

## Consequences

- The oscilloscope shows an idealised waveform drawn from the messages, not real edges.
- Timing faults that depend on single bits (clock too fast for a device, WS2812 reset gap too short) are out of reach.
