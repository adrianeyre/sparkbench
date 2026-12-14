---
status: accepted
---

# The logic analyser decodes the bus messages, not the edges

Seeing what is really on a bus is how people debug them, and the oscilloscope shows only two analog traces (#249). A logic analyser needs eight channels of logic levels and decoders that turn UART, I2C, SPI, NEC IR and 1-Wire back into bytes. But the Run carries those buses message by message (ADR-0063, ADR-0082), and the solver samples at no faster than 5 µs, so a 100 kHz I2C clock or a 9600 baud byte never shows up as edges in the samples. Decoding sampled edges would decode nothing.

So the logic analyser decodes the messages themselves. Every bus message is sent to the page as a `BusTrace` (already done for SPI and LED lines, ADR-0082); its idealised waveform is drawn over the sampled level while the message is on the line, and its bytes are labelled over that waveform. The waveform and the labels come from the same timing, so a label sits over its own bits.

- **Probes** are eight channels, `d0`–`d7`, clipped to connection points with the same `setProbe` command as the oscilloscope's (ADR-0035), saved in the Circuit's `probes` list. That is save format version 11: an identity migration, because an app reading only version 10 would call a Circuit with a logic probe damaged instead of newer. The threshold, the view and the cursors belong to the Instrument, not the Circuit; the threshold is remembered with the layout (ADR-0060).
- **Traces.** `BusTrace.kind` gains `uart`, `i2c`, `nec` and `onewire`, each naming its Nets by role (`tx`; `sda`, `scl`; `out`, `out2` … and `pin`; `DQ`). The hub traces a serial send on TX whether or not anything receives it, as a real analyser on the wire would; an I2C write or read with its address byte (a missing device is a NACK), only when the lines are pulled up; and an NEC message when the IR air records it, on the OUT of every receiver that is powered and not covered and on a board sender's Pin. 1-Wire traces are one reset-delimited transaction each, every byte on the wire in order, from the 1-Wire lane (#238).
- **Decoders** (`src/ui/instruments/bus-decode.ts`, kept out of the solver so it loads with the page) are pure functions of a trace: UART bytes 10 bits each; I2C's 7-bit address with read or write and each byte's ACK; SPI's MOSI bytes; NEC's address, command and their check bytes, or a repeat code; 1-Wire's reset, ROM command and data. The oscilloscope uses the same waveforms.
- **The screen** shows logic levels over simulated time with zoom (1-2-5 widths), pan, show-all and follow-the-Run, and two cursors whose difference and its frequency are read out. Every control is a button or field, and the focused screen takes keys. The decoded bytes are also a table, and both the levels and the decoded bytes export as CSV. The panel loads lazily.
- **Step checks.** A new check, `decodedByte`, passes once the decoders have found a byte in the Run's messages: optionally on one bus, and optionally with its data on the Net a Pin touches. A byte is discrete, so it is matched exactly (ADR-0003's bands are for measurements). The page's `RunOutputLog` decodes the traces as they arrive, so Missions, Challenges and the Mission generator see the same bytes. The Mission "Read the remote's codes" uses it.

Considered: sampling fast enough to decode real edges (thousands of times more solver work for every Run with a bus, against ADR-0063); a decoder per protocol in each library, reporting decoded bytes directly (the bytes would not be tied to a Net, so a probe on the wrong line would still "see" them); keeping logic probes out of the Circuit like the multimeter's (a capture set-up is part of the experiment you share, as with the scope).

## Consequences

- Bus lines show idealised waveforms: correct bits and timing at the nominal rate, but no rise times, glitches or clock stretching. A message that is lost (wrong wiring, missing pull-up) still shows what the sender put on its own line, as on a real bus.
- The DHT sensors' reply, the TM1637 line and addressable LEDs are not decoded beyond their raw bytes (LED frames) or at all (DHT, TM1637).
- Only the latest 2000 messages are kept on the page; the decoded-byte check keeps the latest 4000 bytes of a Run.
