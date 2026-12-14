---
status: accepted
---

# IR messages and radio links reach receivers by Settings, not by geometry

The IR remote, IR LEDs a board drives, nRF24 radios and Bluetooth serial modules send data without Wires. Working out line of sight, range, angle and interference from where things sit on the Bench would be costly and would fail in ways a learner can't see or fix. Instead, delivery is decided inside the Run by simple rules:

- An **IR message** reaches every IR receiver on the Bench whose "covered" Setting is off and that is powered. The receiver's OUT pin carries the demodulated pulse train of the message (NEC and the other supported protocols), so `pulseIn`, the oscilloscope and the logic analyser see it as on a real receiver. An IR LED sends one only when a board drives it with a recognised protocol at about 38 kHz.
- A **Radio link** exists between two radio Components whose Settings match (nRF24: channel and address; Bluetooth serial: pair name, one end master). Messages pass between them like a Bus message. If the Settings don't match, a module is unpowered or a wire is wrong, the message is lost and a Fault or Diagnosis says why.

Considered: geometric line of sight and range (realistic, but invisible failure modes and costly); a single global "air" with no Settings (no way to teach addressing or pairing).

## How it is built (#223, #245, #247)

- **The radio hub.** Each Run's bus hub (`src/sim/bus.ts`) holds a `RadioAir` (`src/sim/radio.ts`), so it is new for every Run and gone at Reset. A radio module's logic model registers a `RadioStation` with its kind (`nrf24`, `bluetooth`), and a `listening()` that gives its tuning now (from its registers, AT settings or Settings) or nothing when it can't hear. `send` hands a message to every other powered, listening station of the same kind whose tuning the kind's rules (`RADIO_KINDS`) match, after the kind's air time, and wakes its block.
- **Lost messages.** When no station hears a message, the hub picks the likeliest reason (`RADIO_LOSSES`: no receiver, unpowered, not listening, another channel, address, data rate or payload size, another pair name, roles that can't pair) and keeps it for the sender, whose report carries it (`radioLoss`, with the values that differed). `learning/diagnostics/radio-diagnose.ts` turns that into a Diagnosis naming both modules. A miswired SPI or serial line never reaches the air: the bus Diagnoses (ADR-0082, ADR-0063) explain it.
- **nRF24L01.** A register-level model of the chip (`Nrf24Chip` in `src/sim/comms-modules.ts`) is an SPI device on the bus hub, so the C `RF24` library and MicroPython's `nrf24l01` driver (both in `src/sim/comms-libraries.ts`) program it byte by byte. A CE pulse sends the next payload; with auto-acknowledge on, the sender learns whether it was heard (TX_DS or MAX_RT, and IRQ). A missing 10 µF capacitor across its supply is a gentle Diagnosis.
- **HC-05.** A serial device on the hub (9600 baud, 38400 in AT mode with EN held HIGH) whose bytes go over the air to its peer: an HC-05 with the same pair name and the other role, or the **pretend phone** when it is a slave nobody has paired with. The phone is a station like any other (`RadioAir.phone`), so a BLE module can talk to it later by adding its logic to `PHONE_LOGICS`.
- **The page.** Every message, delivered or lost, goes to the page as a `radio` message (time, sender, receivers, bytes, reason). The **Radio monitor** lists them beside the Network monitor; the **pretend phone** panel shows the chat with a module and sends what is typed through the same path as the Serial monitor's input (`serialInput`). Both are offered only when the Circuit has such a module.
- **Arena Runs** use the same bus hub, so radio links work there unchanged.
- **Adding a radio kind** (433 MHz ASK by frequency, HC-06, HM-10 BLE, LoRa): add its match and air-time rules to `RADIO_KINDS`, register a station from its logic model, add its logic to `RADIO_LOGICS` (and `PHONE_LOGICS` if a phone talks to it), and name its Diagnoses. The doc comment at the top of `src/sim/radio.ts` walks through it.
- The DFPlayer Mini (#247) isn't a radio but shares the family file: it plays the sound library's tunes (ADR-0058) as a square wave on SPK_1 and SPK_2 (opposite phases), so a speaker across them sounds through the one shared, muted-by-default audio context (ADR-0042). BUSY is LOW while it plays.

## The wireless modules (#285)

- **Four more kinds** in `WIRELESS_RADIO_KINDS` (`src/sim/wireless-radio.ts`), spread into `RADIO_KINDS`: `ask433` (matched by the Frequency Setting, 433 or 315 MHz), `bluetooth` again for the **HC-06**, `ble` for the **HM-10** (the same pairing rules as `bluetooth`, but its own kind, so it never pairs with an HC-05 or HC-06), and `lora` (matched by frequency, spreading factor, bandwidth and sync word, each a new `RADIO_LOSSES` reason with its own Diagnosis). Range is still ignored.
- **433 MHz is waveform-faithful.** The C `RH_ASK` and Python `rh_ask` libraries key RadioHead's real packet (4b6b symbols, start symbol, header, CRC) onto the TX Pin as timed edges; the transmitter block decodes them at every RadioHead speed and puts a good packet on the air; the receiver block plays it back onto DATA, with random noise between packets, and only above 4.5 V; the receiving library decodes DATA's edges. So a wrong Pin, another speed or no common ground fail as on a bench, and `wireless-diagnose.ts` names the cause from the libraries' reports and the Wires.
- **The HC-06 and HM-10** reuse the HC-05's block (`hc05Module` with a `SerialRadioProfile`): their own pair names, AT replies whenever nothing is connected, and the HM-10's BRK Pin dropping the link. Both are in `PHONE_LOGICS`.
- **LoRa** is register-level like the nRF24 (`LoraChip` in `src/sim/wireless-modules.ts`), an SPI device programmed by the C `LoRa` library and micropython-lib's `lora` driver (`src/sim/wireless-libraries.ts`); a packet takes its real time on air.

## Consequences

- No range, walls, reflections or interference. In the Arena (ADR-0076) these rules apply unchanged.
- Like the Pretend network (ADR-0064), everything lives in the Run and is gone at Reset.
