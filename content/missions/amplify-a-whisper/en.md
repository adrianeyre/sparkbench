<!-- Mission 100. Words only: the circuit and checks are in amplify-a-whisper.json. -->

## title

Amplify a whisper

## summary

An LM386 amplifier chip makes a tiny signal big enough to drive a speaker.

## complete

Your amplifier works. The divider makes the 555 signal tiny, about 0.1 V. The LM386 makes it about 20 times bigger. The capacitor lets the sound through but blocks the steady voltage, so the speaker only gets the note.

## step:add-amplifier

The 555 makes a note, and two resistors shrink it to a whisper. Add the **audio amplifier (LM386)**. Pin 3 is its input: it goes to the middle of the two resistors. Pin 6 goes to + and pins 2 and 4 to −.

## step:add-capacitor

Add a **capacitor** with its + leg on the amplifier’s output, pin 5. Select it and set its **Capacitance** to 220 µF.

## step:add-speaker

Add the **speaker** from the capacitor’s − leg to the − rail. Press **Run** and turn on sound.

## hint:needs-amplifier

Drag an audio amplifier (LM386) from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:amp-power

Pin 6 of the amplifier must go to the + rail.

## hint:amp-ground

Pin 4 of the amplifier must go to the − rail.

## hint:amp-input

Pin 3, the input, must share a column with the middle of the 47 kΩ and 1 kΩ resistors.

## hint:needs-capacitor

Add a capacitor and set its **Capacitance** to 220 µF. A small one would block the low notes.

## hint:capacitor-not-on-output

The capacitor’s + leg must share a column with pin 5, the output.

## hint:needs-speaker

Drag a speaker from the **Parts** drawer.

## hint:speaker-not-after-capacitor

The speaker goes from the capacitor’s − leg to the − rail, with its + leg on the capacitor.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

The speaker gets hardly any signal. Check the amplifier’s input and output pins.

## hint:stuck-on

The speaker’s voltage never falls. Check the timer and the capacitor.

## deeper:gain

The divider passes only 1 part in 48 of the 555 signal:

$$ 5 V × 1 / (47 + 1) ≈ 0.1 V $$

With pins 1 and 8 left open, the LM386 has a gain of 20, so about 2 V reaches the speaker. Its output sits at half the supply, about 4.5 V. The capacitor blocks that steady part, which would only heat the speaker.
