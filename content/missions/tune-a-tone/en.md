<!-- Mission 377. Words only: the circuit and checks are in tune-a-tone.json. -->

## title

Tune a tone

## summary

Old radios were tuned by turning a capacitor. Use one to set the pitch of a tone from a Schmitt inverter.

## complete

More capacitance takes longer to charge through the resistor, so each beat is slower and the note is lower. A trimmer does the same in a smaller range, set once.

## step:add-tuner

A Schmitt inverter with a 10 MΩ resistor from its output back to its input drives a speaker. Add the **Air-spaced tuning capacitor** from the inverter’s input (Pin 1) to −. Press **Run** to hear a tone.

## step:add-trimmer

Add a **Trimmer capacitor** beside it, from Pin 1 to − as well. Its few picofarads add to the tuner’s, pulling the note a little lower.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-tuner

Drag an **Air-spaced tuning capacitor** from the **Parts** drawer.

## hint:tuner-not-on-input

One leg of the tuning capacitor must reach the chip’s Pin 1.

## hint:tuner-not-on-minus

The tuning capacitor’s other leg goes to −.

## hint:needs-trimmer

Drag a **Trimmer capacitor** from the **Parts** drawer.

## hint:trimmer-not-across

The trimmer goes from the chip’s Pin 1 to −, like the tuning capacitor.

## deeper:radio-tuning

In a radio, the tuning capacitor and a coil ring together at one frequency, picking out one station. Turning the plates further in adds capacitance and tunes to a lower frequency.
