<!-- Mission 400. Words only: the circuit and checks are in tones-and-oscillators.json. -->

## title

Make a tone and hear it

## summary

An XR2206 makes a 1 kHz tone, an NE567 lights an LED when it hears it, and a CD4046 makes a tone you can tune.

## complete

Your chips talk in tones. The XR2206 sets its pitch with one resistor and one capacitor. The NE567 only lights its LED for a tone near the one its own resistor and capacitor pick. The CD4046’s VCO changes pitch with a voltage.

## step:add-xr2206

Add the **function generator chip (XR2206)**, and a 100 nF capacitor across its pins 5 and 6. Pin 7 goes to the 10 kΩ resistor: together they set 1 kHz. Pin 4 goes to + and pin 12 to −. Press **Run**.

## step:add-ne567

Add the **tone decoder (NE567)**. Pin 3 takes the tone through the 1 µF capacitor, pin 4 goes to 5 V and pin 7 to −. Add an **LED** from the 470 Ω resistor to pin 8. The chip’s 9.1 kΩ and 100 nF listen for about 1 kHz. Press **Run**: the LED lights.

## step:add-cd4046

Last, add the **phase-locked loop (CD4046)**, and a 100 nF capacitor across its pins 6 and 7. Its VCO plays through the piezo. Pin 16 goes to 5 V, pin 8 to −, pin 9 to the potentiometer, and pin 4 to the piezo’s resistor. Press **Run**.

## hint:needs-xr2206

Drag a function generator chip (XR2206) from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:xr-timing

Pin 7 must share a column with the 10 kΩ timing resistor.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:xr-silent

The square wave on pin 11 never pulls low. Check pin 4 goes to + and pin 12 to −.

## hint:xr-stuck

Pin 11 stays low. Check the 100 nF capacitor joins pins 5 and 6.

## hint:needs-ne567

Drag a tone decoder (NE567) from the **Parts** drawer.

## hint:ne567-input

Pin 3 must share a column with the 1 µF capacitor that carries the tone.

## hint:ne567-dark

The LED stays dark. Check pin 5 and 6 get the 9.1 kΩ resistor and 100 nF capacitor, and pin 8 goes to the LED.

## hint:needs-cd4046

Drag a phase-locked loop (CD4046) from the **Parts** drawer.

## hint:vco-control

Pin 9 (VCO IN) must share a column with the potentiometer’s middle leg.

## hint:vco-silent

Pin 4 never goes high. Check pin 16 goes to 5 V and pin 8 to −.

## hint:vco-stuck

Pin 4 never changes. Check the 100 nF capacitor joins pins 6 and 7.

## deeper:phase-locked-loop

Join the CD4046’s VCO output back to its comparator input, and feed a signal into its other input. The comparator then nudges the VCO until the two match: the loop has locked. An NE567 has a loop like this inside.
