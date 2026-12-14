<!-- Mission 99. Words only: the circuit and checks are in drive-a-speaker.json. -->

## title

Drive a speaker

## summary

A speaker needs far more current than a 555 timer should give. Let a transistor do the heavy lifting.

## complete

Your speaker plays a note. The 555 timer only sends a small current into the transistor’s base. The transistor switches a much bigger current through the speaker, hundreds of times a second.

## step:add-transistor

The 555 timer is already set up to make a note. Add an **NPN transistor**. Its base goes to the 1 kΩ resistor from the timer’s output. Its emitter goes to the − rail.

## step:add-speaker

Add the **speaker** between the 47 Ω resistor and the transistor’s collector. Its + leg goes to the resistor. Press **Run** and turn on sound.

## hint:needs-transistor

Drag an NPN transistor from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:base-not-to-timer

The transistor’s base (the middle leg) must share a column with the free end of the 1 kΩ resistor from pin 3.

## hint:emitter-not-to-minus

The transistor’s emitter (E) must go to the − rail.

## hint:needs-speaker

Drag a speaker from the **Parts** drawer.

## hint:speaker-not-in-chain

The chain must go: + rail, 47 Ω resistor, speaker + leg, speaker − leg, transistor collector. Check the speaker is the right way round.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

Hardly any current flows in the speaker. Check the transistor’s legs: emitter to −, collector to the speaker.

## hint:stuck-on

Current flows all the time, so the speaker only clicks. Check that the base gets its signal from the timer.

## deeper:why-a-transistor

An 8 Ω speaker on 5 V would want over half an amp. A 555 output can give about 200 mA at most, and it gets hot doing it. Here the timer gives only about 4 mA into the base:

$$ I_B ≈ (5 − 0.7) / 1000 ≈ 4 mA $$

The transistor multiplies that, and the 47 Ω resistor caps the speaker current at about 90 mA.
