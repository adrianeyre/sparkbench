---
status: accepted
---

# Clocks, GPS and RFID run from an injected Run clock and real protocols

Issue #241 adds four parts that tell a Program the time, where it is and who is at the door: the DS1307 and DS3231 real-time clocks, the NEO-6M GPS and the RC522 RFID reader with a card and a key fob. A learner's Program should read them through the libraries real Programs use (`RTClib`, `TinyGPS++`, `MFRC522`; MicroPython's `machine.RTC`, `ds1307`, `ds3231`, `micropyGPS` and `mfrc522`), and the same wiring mistakes should fail as they do on a desk. Every Run must still be deterministic, so tests can say what a clock reads.

We decided:

- **The Run has a wall clock, injected.** `RunClock` (`src/sim/run-clock.ts`) is the UTC time the Run starts at and the local offset. `TransientSimulation` takes it as an option; without one it uses the fixed `DEFAULT_RUN_CLOCK`, so tests and Missions are deterministic. The solver worker gives each Run the computer's time and offset when it starts. Everything that tells the time reads it plus simulated time: a clock counts at the Run's Time scale, not the computer's.
- **Clocks are register models on the I2C bus** (as ADR-0092), so `RTClib` and the Python drivers read real BCD registers at 0x68. They tell local time and the GPS tells UTC, as the real parts are usually set. The **Coin cell fitted** Setting decides what power loss does: with the cell the time carries on; without it, the first power-up and every power cut start the chip at 1 January 2000, the DS1307 halted (CH set) and the DS3231 with OSF set. A DS1307's VCC below 1.25 × its 3 V cell puts it on the cell, where it doesn't answer, which is the real reason a DS1307 fails on a 3.3 V board; the last Run's report gives the `rtcOnBattery` Diagnosis. SQW and INT/SQW are driven edge by edge at 1 Hz to 8 kHz in step with the seconds; the 32 kHz outputs are shown but not driven, as no simulated part could follow them cheaply. The DS3231's temperature is a Stimulus in quarter degrees, and its two alarms pull INT/SQW low.
- **The GPS sends real NMEA** (RMC, VTG, GGA, GSA, GSV, GLL with checksums) at 9600 baud once a second from the Run clock, through its TX like any serial device (ADR-0063), so baud, crossed lines and ground mistakes fail as they would. A board's receive buffer holds 64 bytes, as on the real one, so the sentences go out in 16-character chunks over the second rather than all at once. A Python board doesn't read the bus's character stream, so the GPS also sends through the digital engine's serial link, which C boards ignore. With **Satellite fix** off, the sentences have no fix. The location, satellites and fix are Stimuli.
- **The RC522 is a register-level model on SPI**: its registers, FIFO, CRC coprocessor and the ISO 14443A commands (REQA, WUPA, anticollision, select, HLTA, MIFARE authenticate, read and write). The libraries are register drivers above it, so the reader fails if its SPI wiring does. Its **Tag** Stimulus is a **choice** (a new Stimulus type: one of a list, shown as buttons) of none, the card, the key fob and an unknown card, each with its own UID and a MIFARE Classic 1K memory, as new (keys six `0xFF` bytes). What a Program writes stays on that tag for the rest of the Run. Authentication checks the key against the sector trailer (not its access bits) and doesn't simulate Crypto1: nothing on the Bench can listen to the radio, so encrypting it teaches nothing.
- **The C interpreter gains small, general features**: value classes (`DateTime` and `TimeSpan` are numbers of seconds, with methods as host calls taking the value first), library array fields (`rfid.uid.uidByte[i]`), `__DATE__` and `__TIME__` from the Run clock, and casts to a library's scoped type (`(MFRC522::StatusCode) x`). Methods on a call's result (`rtc.now().hour()`) are still not supported; the docs say to use a variable.

Considered: reading the computer's clock directly (not deterministic, and a clock wouldn't follow the Time scale); a clock as a counter the library reads without I2C (it couldn't fail on a wrong wire or a 3.3 V supply); sending each GPS sentence whole (the C board drops most of it, as a real board would with a 64-byte buffer and no reading); a `number` Stimulus for the tag (the panel would show an index, not names); simulating Crypto1 (no learner-visible effect).

## Consequences

- A Run started at 09:30 tells 09:30 on every clock, and tests pin the time with the `clock` option.
- The Python clock Templates use a DS3231 on 3.3 V boards; the DS1307 sample is in the Python docs, with the warning about its 5 V pull-ups.
- The `choice` Stimulus is available to any later part. Its value is the option's index, so saved Circuits keep a number.
- No save-format change: the new Setting (`coinCell`) has a default.
