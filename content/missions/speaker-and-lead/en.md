<!-- Mission 378. Words only: the circuit and checks are in speaker-and-lead.json. -->

## title

Speaker and lead

## summary

A speaker needs a big current at a low voltage. Match it with an audio transformer, then guard its lead with a common-mode choke.

## complete

The transformer steps the voltage down about 11 times and the current up as much, to suit the 8 Ω speaker. The choke passes the speaker’s current, out on one wire and back on the other, but would block noise on both at once.

## step:add-transformer

The generator plays 440 Hz. Add the **Audio output transformer** with its primary, P1 and P2, across the generator.

## step:add-choke

Add the **Common-mode choke** between the transformer’s secondary, S1 and S2, and the speaker’s wires. Press **Run** to hear the tone.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-transformer

Drag an **Audio output transformer** from the **Parts** drawer.

## hint:primary-not-on-generator

The transformer’s P1 must reach the generator’s red + lead.

## hint:needs-choke

Drag a **Common-mode choke** from the **Parts** drawer.

## hint:choke-not-on-s1

The choke’s Pin 1 goes to the transformer’s S1.

## hint:choke-not-on-speaker

The choke’s Pin 2 goes to the speaker’s + terminal.

## deeper:matching

A source gives the most power to a load that matches it. The transformer makes the 8 Ω speaker look like about 1000 Ω to whatever drives its primary.
