---
status: accepted
---

# The radio air matches what Programs set, and modules with a UART are serial links

ADR-0084 says radio messages reach receivers by matching settings, not by geometry. Building the nRF24L01, the HC-05 and the DFPlayer Mini (#223, #245, #247) needed four more decisions.

- **One radio air for each Run.** `RadioAir` (`src/sim/radio.ts`) lives in the Run's bus hub (`BusHub.radio`), next to the IR air. So it starts again at Reset, and an Arena Run uses the same rules. Every message is recorded, whether it was delivered or not. A lost message records why: `noReceiver`, `unpowered`, `channel`, `address`, `dataRate`, `payloadSize`, `notListening`, `rxFull`, `pairName`, `role`, `atMode` or `pairedElsewhere`. The digital engine passes the records on as `radio` messages, so the Network monitor's radio list and the pretend phone's terminal can show them. Each module also reports its last loss as a number (`radioLost`, `RADIO_LOSS_CODES` in the model), and the Diagnoses (`radio-diagnose.ts`) explain it.
- **nRF24: the Program sets the match.** On a real nRF24L01 the channel, data rate, address, payload size and listening mode are registers that the Program writes. So in the sim they are registers too, not Component Settings. The module is a register-level model on the SPI bus (`Nrf24Chip`, ADR-0082). `RF24` in C and the MicroPython `nrf24l01` driver send it the real SPI commands, so a wiring mistake breaks the radio the way it would on a real one. When CE goes HIGH in transmit mode the module transmits. The air delivers the payload to every matching receiver's RX FIFO, and the sender's TX_DS or MAX_RT flag says whether it got through. The HC-05's pair name and role are Settings, because a learner sets them once with AT commands. `AT+NAME` and `AT+ROLE` still change them for the Run.
- **A module with a UART is a serial link.** A digital block primitive can list `serial` ports (`tx` and `rx` terminals). For a C board, a module's UART joins the hub as a `UartPort`. For a Python board, it joins the engine's `serial` links. So `Serial`, `SoftwareSerial` and `machine.UART` all reach the HC-05 and the DFPlayer, and the same checks apply: TX to TX, baud rate, voltage. A TX that reaches an RX through a series resistor of 1 kΩ or less still counts as a link, because the DFPlayer needs a resistor there.
- **`&variable` is a one-element buffer.** `radio.write(&count, sizeof(count))` is how every RF24 example is written. A library argument that takes an array can now be given `&` on a plain number variable. The host gets a one-element array with the element's C type (`HostArray.elem`), so the library packs and unpacks the bytes little-endian, as an AVR does.

The DFPlayer plays the app's built-in tunes (ADR-0058) as its card's tracks. It drives SPK_1 with a square wave at each note's pitch, so the speaker Component and the shared audio context (ADR-0042) sound it, muted by default like every other sound.

Considered:

- **nRF24 channel and address as Settings.** This is simpler to show. But then `setChannel` and `openReadingPipe` would do nothing, and they are what learners get wrong.
- **Modules sending bytes as edges on TX.** This is faithful, but it is slow at 9600 baud over long Runs. The message-level path is what boards already use (ADR-0063).

## Consequences

- No range, interference or packet loss beyond the rules. The air is instant apart from a 0.5 ms air time for nRF24 and 20 ms latency for Bluetooth.
- An `available()` that finds nothing takes 0.1 ms. Otherwise a Program polling the radio in `loop()` would toggle CSN every few simulated microseconds, which makes the Run very slow.
- New `LogicMessage` type `radio`. New `DigitalBlockPrimitive.serial`. The bus hub's UART now also matches receivers through a series resistor.
