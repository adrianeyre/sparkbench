<!-- Mission 395. Words only: the circuit and checks are in vu-meter-lm3914.json. -->

## title

VU meter with an LM3914

## summary

A VU meter shows how loud a sound is. An LM3914 lights a bar of 10 LEDs that grows with the signal.

## complete

Your VU meter works. The diode and capacitor hold the peak of the wave, and the LM3914 lights one more LED for every 125 mV of it. A louder signal gives a longer bar.

## step:add-driver

The generator plays a signal, and the diode and capacitor hold its peak. Add the **bar graph driver (LM3914)**. Pin 5 (SIG) goes to the capacitor, pin 3 to +, pins 2, 4 and 8 to −, and pin 9 to + for a bar. Press **Run**.

## step:louder

Make the sound louder. Select the generator and set its **Amplitude** to 2 V. Keep the Circuit running: the bar grows into the red LEDs.

## tip:louder

Select the function generator and set its **Amplitude** to 2 V.

## hint:needs-lm3914

Drag a bar graph driver (LM3914) from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:sig-not-on-peak

Pin 5 (SIG) must share a column with the capacitor’s + leg.

## hint:first-led-dark

No LED lights. Check pin 3 goes to +, pins 2, 4 and 8 to −, and pins 6 and 7 to the 1.2 kΩ resistor.

## hint:not-louder

The red LEDs stay dark. Set the generator’s **Amplitude** to 2 V and keep it running.

## deeper:decibels

A real VU meter uses an LM3915, whose steps are 3 dB apart, so each LED means the sound is about 1.4 times louder. The LM3914’s steps are equal: good for a battery gauge.
