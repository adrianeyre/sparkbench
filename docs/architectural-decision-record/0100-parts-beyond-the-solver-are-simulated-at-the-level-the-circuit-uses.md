---
status: accepted
---

# Parts beyond the solver are simulated at the level the circuit uses them

Some Catalogue entries work at speeds or in domains the circuit solver can't reach. Each is modelled at the level a learner's circuit uses it, the same way SPI, IR and radio already are (ADR-0082, ADR-0084):

- **Crystals** set the clock of what they're wired to, and oscillate at their frequency Setting in a behavioural Pierce oscillator.
- **433 MHz, LoRa and Bluetooth modules** use the Radio link, matched by frequency, channel or name.
- **RS-485, CAN and I2S** are new bus kinds, simulated message by message.
- **GSM and Ethernet modules** use the Pretend network.
- **Cameras** see a picture chosen as a Stimulus.
- **A brushless motor with its ESC** is an averaged model driven by servo pulses.
- **High-voltage parts** such as nixie tubes use averaged supplies.

New primitives get SPICE reference fixtures where they're new (ADR-0019).

## How it is built

### RS-485, CAN and I2S (#270)

The three buses follow ADR-0063 and ADR-0082: each lives on the Run's bus hub (`src/sim/bus.ts`, as `bus.rs485`, `bus.can` and `bus.i2s`, each in its own file with its device-side API at the top), carries whole messages, and loses a message with a reason when the wiring or setup is wrong. Every message is also a `busTrace` (kinds `rs485`, `can` and `i2s`), which the oscilloscope draws as an idealised waveform (`src/ui/instruments/scope.ts`) and the logic analyser decodes (`src/sim/bus-decoders.ts`: pure functions from a trace to labelled, timed fields). Runs without these parts register nothing, so they cost nothing.

- **RS-485** (`src/sim/rs485.ts`). One differential pair, A and B, shared by every transceiver on it, half duplex. A message is the bytes one transceiver drives onto the pair while its driver is enabled (DE HIGH); it reaches every powered transceiver on the same A and B Nets with a common ground and its receiver enabled (/RE LOW), the sender's own included. Lost when the sender's DE is LOW (`driverOff`), another driver is enabled at the same time (`collision`), or a receiver's A and B are on the sender's B and A (`swapped`). A pair with less than 250 Ω across it (one 120 Ω terminator or two) is terminated; one with none still works on a short bench but is flagged (`noTermination`). The generic `rs485Transceiver` block (DI, RO, DE, /RE, A, B) is a MAX485-style chip: a board talks to it with its ordinary serial port (a UART relay, `UartPort.relay`) and a Pin for DE and /RE. DE is checked halfway through the message's last byte, so dropping DE before `Serial.flush()` has waited for the bytes loses them, as on the real chip; `Serial.flush()` in C and `UART.flush()` / `txdone()` in Python now wait for the bytes to go out.
- **CAN** (`src/sim/can.ts`). A CANH and CANL pair; frames with 11- or 29-bit identifiers, remote requests and up to 8 data bytes, timed by their real bit count with stuff bits and CRC-15. Frames waiting together go out by arbitration (lowest identifier, a standard frame before an extended one with the same base ID). Every other node at the same bit rate in normal mode acknowledges a good frame; a node alone gets no ACK, so its transmit error counter rises by 8 a try to error-passive (128) and stays there, as on real hardware. No terminator across CANH and CANL (`noTermination`), a node at another bit rate (`bitrate`) and swapped CANH and CANL (`swapped`) lose frames and raise the counters to bus-off. A `CanController` (bit rate, modes, acceptance filters, a small receive queue, error counters and states) is what an MCP2515 device or a board's own controller owns, and what the libraries call. The hub gives a failed frame up once its counter stops rising, where a real controller would keep retrying, so the Program sees it fail.
- **I2S** (`src/sim/i2s.ts`). BCLK, WS and one data line; the board drives the clocks. A write sends a block of samples to the amplifiers on the board's data-out Pin (each plays the left slot, the right one or their mix); a read takes a block from the microphones on its data-in Pin (each on the slot its L/R Pin picks, from its Stimulus, never the computer's microphone). Lost when BCLK and WS are swapped, a device is on the wrong data Pin for its direction, there's no common ground or the rate is out of range; a mono read of a microphone on the right slot reads silence. Each board's libraries have an I2S host (`libraries.i2s`) that the C and Python I2S libraries call; writes and reads take the time the samples take. Samples an amplifier played go to the page as `audio` messages, and the UI plays them through the one shared audio context, muted by default (ADR-0042).
- **Network monitor.** RS-485 and CAN frames are listed there (sender, identifier, data, and whether each got through or why not). The monitor is offered for a Circuit with a part on these buses (`src/ui/code/field-bus.ts`) as well as for a Wi-Fi board.
- **Diagnoses** (`src/learning/diagnostics/field-bus-diagnose.ts`) come from the parts' reports (`rs485Swapped`, `canNoAck`, `i2sClocksSwapped` …): DE left LOW, two drivers at once, swapped A and B, no RS-485 terminator, no ACK, no CAN terminator, swapped CANH and CANL, mismatched bit rates, swapped I2S clocks, I2S data the wrong way, and a microphone on the other channel.
- The Catalogue entries that use these buses (the MAX485, MCP2515, INMP441 and MAX98357 modules) build on these APIs.

### Consequences

- As with SPI, timing faults inside a frame (a bit-timing segment set wrong, clock jitter, reflections on a long cable) are out of reach; termination is checked by its resistance, not by its waveform.
- A CAN node keeps no automatic recovery from bus-off: it starts again when the Program begins it again.
