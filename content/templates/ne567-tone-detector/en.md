<!-- Template. Words only: the Circuit is in ne567-tone-detector.json. -->

## title

Tone detector

## summary

An NE567 lights an LED only when it hears a tone near 1 kHz, the frequency its resistor and capacitor set.

## run

Press **Run**: the generator plays 1 kHz and the LED lights. Select the generator and change **Frequency** to 1500 Hz: the LED goes out. The NE567 listens for about 1 / (1.1 × 9.1 kΩ × 100 nF), close to 1 kHz.
