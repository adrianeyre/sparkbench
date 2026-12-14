<!-- Mission 98. Words only: the circuit and checks are in beep-with-a-piezo.json. -->

## title

Beep with a piezo

## summary

A 555 timer flips its output on and off very fast. A piezo disc turns that into a beep.

## complete

Your piezo beeps. The 555 timer turns its output on and off about 1900 times a second. Each flip makes the piezo disc bend a tiny bit, and that pushes the air. Your ear hears the pushes as a high note.

## step:add-capacitor

The 555 timer and its two resistors are ready. The timer still needs its timing part. Add a **ceramic capacitor** from the timer’s pins 2 and 6 to the − rail. Its 100 nF is just right.

## step:add-piezo

Now add a **piezo disc** from the timer’s output (pin 3) to the − rail. Press **Run**, and turn on sound if you like.

## hint:needs-capacitor

Drag a ceramic capacitor from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:capacitor-not-on-timer

One leg of the capacitor must share a column with the Wire from pins 2 and 6. The other leg goes to the − rail.

## hint:needs-piezo

Drag a piezo disc from the **Parts** drawer.

## hint:piezo-not-on-output

The piezo’s + leg must share a column with the timer’s output, pin 3.

## hint:piezo-not-to-minus

The piezo’s − leg must go to the − rail.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

The piezo never gets a high voltage. Check the capacitor, and that the piezo is on pin 3.

## hint:stuck-on

The piezo’s voltage never drops. The timer is not flipping. Check the capacitor on pins 2 and 6.

## deeper:the-note

The 555 makes a square wave. Its frequency is about

$$ f = 1.44 / ((R1 + 2 × R2) × C) $$

With 1 kΩ, 3.3 kΩ and 100 nF that is about 1900 Hz. A piezo disc is a thin crystal on a metal plate. A voltage makes the crystal bend, so it can turn a fast square wave into sound with almost no current.
