<!-- Mission 101. Words only: the circuit and checks are in musical-card.json. -->

## title

Musical card

## summary

A tiny melody chip and a piezo disc play a tune, like a birthday card.

## complete

Your card plays a tune. The chip stores the song. It sends each note to the piezo as a fast on and off signal, and changes the speed for each new note.

## step:add-chip

The battery gives 3 V, like a coin cell in a card. Add a **melody IC (UM66)**. Its VDD leg goes to + and its VSS leg goes to −.

## step:add-piezo

Add a **piezo disc** from the chip’s OUT leg to the − rail. Press **Run** and turn on sound.

## hint:needs-chip

Drag a melody IC (UM66) from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:chip-power

The chip’s VDD leg must go to the + rail.

## hint:chip-ground

The chip’s VSS leg must go to the − rail.

## hint:needs-piezo

Drag a piezo disc from the **Parts** drawer.

## hint:piezo-not-on-out

The piezo’s + leg must share a column with the chip’s OUT leg.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

The piezo gets no signal. Check the chip’s legs and the piezo’s + leg.

## hint:stuck-on

The piezo’s voltage never drops. Check the piezo’s − leg goes to the − rail.

## deeper:low-power

The UM66 draws only about 0.1 mA, so a coin cell can play it for days. It must run from about 1.5 V to 4.5 V: more than that would damage it. That is why this Circuit uses 3 V and no resistor at all.
