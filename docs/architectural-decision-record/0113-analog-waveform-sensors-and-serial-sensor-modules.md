---
status: accepted
---

# Analogue waveform sensors drive a resistor DAC, and serial sensor modules have their own port

The #281 sensors include two that give a **waveform** on an analogue pin (the pulse sensor's blood-volume pulse and the AD8232's ECG trace) and two that talk **serial** to a board (the PMS5003 particle sensor and the MH-Z19 CO₂ sensor). Neither fitted what the solver's parts already did. A digital block's outputs are only HIGH, LOW or floating, and a module's serial bytes only reached boards that talk C (the bus hub, ADR-0063), not a Python board's `UART`, which sends message by message.

- **A waveform is an 8-bit resistor DAC.** The sensor's digital block drives eight outputs into a binary-weighted ladder of resistors (10 kΩ × 2⁷⁻ⁱ) joined at the output Pin. With nothing else on the Pin its voltage is the supply × code ÷ 255 (Millman's theorem), with about 5 kΩ of output resistance, like a small op-amp's output through a resistor. The logic recomputes the code at the part's own sample rate (50 Hz for the pulse sensor, 200 Hz for the AD8232) from the Stimuli (heart rate, finger on or off, pads on or off). So `analogRead` reads the shape: the pulse's quick rise, slower fall and dicrotic notch; the ECG's P wave, tall R peak and T wave. The GP2Y1010 dust sensor uses the same ladder for its Vo, which is only valid 0.28 ms after its infrared LED is switched on, as on the real part.
- **A serial sensor module has its own serial port.** A digital block may declare `serial: { port, tx, rx }`, which becomes the block's `serial` link (as a board's UARTs are, ADR-0063). The PMS5003 and MH-Z19 send through both paths: through the bus hub's UART for C boards, which checks the line's level, ground and baud rate, and through the block's serial link for Python boards. They mark the second copy as `edges`, so a C board doesn't take the bytes twice. They take commands from either. An answer to a command goes out when the Circuit reaches its time (a wake), not at the moment the bytes are queued, so the line's level is read at that time.
- **Each sensor reads its Stimulus with the real part's behaviour:** the PMS5003 sends a frame each second and climbs to the true level over its fan's 30-second warm-up; the MH-Z19 reads 400 ppm until it has preheated (60 s) and gives its PWM output each 1004 ms; the SCD40 has a new reading every 5 s and refuses a read before it; the MLX90614 answers SMBus words with a PEC; the AMG8833 takes 10 pictures a second; the MAX31865 converts in 52 ms (62.5 ms at 50 Hz) and flags an open probe.
- **The C subset grew two things the real libraries need:** a nested class name (`PMS::DATA data;`), and library methods that fill variables passed without `&` (C++ references: Sensirion's `readMeasurement(co2, temperature, humidity)`). Methods are marked `byReference` in their signature; nothing else in the subset changes.

Considered:

- A PWM output with a filter capacitor for the waveforms: one output, but the ripple and settling time would distort an ECG's 20 ms R peak.
- A new solver element whose voltage a block sets directly: cleaner, but it is a change to the solver's core, for two parts.
- Wiring a Python board's `UART` into the bus hub: every board-to-board Python link would then be delivered twice.

## Consequences

- The waveform is quantised to 8 bits of the supply (about 20 mV at 5 V), finer than a board's 10-bit `analogRead` needs for a heartbeat.
- A Python board's serial bytes to and from these modules are not level-checked: only a common ground is needed, as for Python board-to-board links. Wiring mistakes that C boards catch (TX to TX, no common ground, the wrong port) still lose the messages, and the **Diagnosis** panel says why.
- Another serial module (a GPS, a fingerprint reader) needs only the `serial` declaration and the same two send paths.
