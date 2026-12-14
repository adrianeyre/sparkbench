<!-- Mission 249. Words only: the circuit and checks are in pick-a-melody-chip.json. -->

## title

Pick a melody chip

## summary

A melody chip stores a tune and plays it on its own. The UM66 plays Jingle Bells, and the UM3481 plays Ode to Joy.

## complete

Your chip plays its tune. It stores the song inside and sends each note to the piezo as a fast on and off signal. Both chips need only three legs, so they fit in a musical card. They run from 3 V: more than about 4.5 V would damage them.

## step:add-chip

The battery gives 3 V, like a coin cell in a card. Add a **melody chip**. The **melody IC (UM3481)** plays Ode to Joy. The **melody IC (UM66)** will do too. Its VDD leg goes to + and its VSS leg goes to −.

## step:add-piezo

Add a **piezo disc** from the chip’s OUT leg to the − rail. Press **Run** and turn on sound.

## hint:needs-chip

Drag a **melody IC** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:chip-power

The chip’s VDD leg must go to the + rail.

## hint:chip-ground

The chip’s VSS leg must go to the − rail.

## hint:needs-piezo

Drag a **piezo disc** from the **Parts** drawer.

## hint:piezo-not-on-out

The piezo’s + leg must share a column with the chip’s OUT leg.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

The piezo gets no signal. Check the chip’s legs and the piezo’s + leg.

## hint:stuck-on

The piezo’s voltage never drops. Check that its − leg goes to the − rail.

## deeper:same-chip-new-tune

The two chips are the same design with a different tune burned in. The UM3481 plays a little faster, at about 180 beats a minute. Each takes about 0.1 mA, so a coin cell can run them for days.
