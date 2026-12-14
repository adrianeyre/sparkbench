<!-- Mission 399. Words only: the circuit and checks are in loud-speakers.json. -->

## title

Two speaker amplifiers

## summary

A PAM8403 module and a TDA2030 chip both drive speakers, in different ways. Build both from a 5 V and a 12 V supply.

## complete

Both amplifiers play the note. The PAM8403 drives both ends of its speaker, so neither speaker wire goes to ground. The TDA2030 is like a strong op-amp: its two resistors set the gain, and a capacitor joins its speaker.

## step:add-pam-speaker

A 7805 makes 5 V for the stereo amplifier module (PAM8403) on the Bench, and the generator feeds its L input. Add a **speaker** between L+ and L−: neither wire goes to ground. Press **Run** and turn on sound.

## step:add-tda2030

Now add the **power amplifier (TDA2030)**. +IN goes to the middle of the two 10 kΩ resistors, −IN to the 22 kΩ resistor, OUT to the 100 µF capacitor, +VS to + and −VS to −. Its 4 Ω speaker is ready. Press **Run**.

## hint:needs-pam8403

The stereo amplifier module (PAM8403) must stay on the Bench.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:pam-not-on-five

The module’s +5V pin must go to the 7805’s OUT, not straight to 12 V.

## hint:speaker-not-on-pam

The speaker’s + must go to the module’s L+, and its − to L−.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:pam-silent

The speaker gets no current. Check L goes to the generator and the speaker sits between L+ and L−.

## hint:pam-stuck

The speaker current never changes. Check that L gets the generator’s signal.

## hint:needs-tda2030

Drag a power amplifier (TDA2030) from the **Parts** drawer.

## hint:tda-not-on-bias

The TDA2030’s +IN (left leg) must go to the middle of the two 10 kΩ resistors.

## hint:tda-silent

Its speaker stays quiet. Check OUT goes to the 100 µF capacitor and the supply legs to + and −.

## hint:tda-stuck

Its speaker voltage never changes. Check +IN gets the signal through the 10 µF capacitor.

## deeper:bridge

The PAM8403 swings both speaker wires in opposite ways. That doubles the voltage across the speaker, so it gets four times the power from the same 5 V. The TDA2030 drives one wire, so it needs a capacitor to keep the steady half-supply voltage out of the speaker.
