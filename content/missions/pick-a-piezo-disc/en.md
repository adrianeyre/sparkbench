<!-- Mission 245. Words only: the circuit and checks are in pick-a-piezo-disc.json. -->

## title

Pick a piezo disc

## summary

A piezo disc needs almost no current. A 555 timer can drive a piezo tweeter or a large piezo disc with no transistor at all.

## complete

Both discs sound from the timer’s output. A piezo disc is a crystal that bends when the voltage changes, so it takes almost no current. The large disc has more crystal and gives a deeper, louder note than the tweeter.

## step:add-piezo

The 555 timer is ready. Add a **piezo disc** from the timer’s output (pin 3) to the − rail. A **piezo tweeter** is a good start. Press **Run**.

## step:add-second

Add a **large piezo disc** beside the first, with its legs in the same two columns. Both discs share the timer’s signal. Press **Run**.

## hint:needs-piezo

Drag a **piezo disc**, such as a piezo tweeter, from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:piezo-not-on-output

The disc’s + leg must share a column with the timer’s pin 3.

## hint:piezo-not-to-minus

The disc’s − leg must go to the − rail.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

The disc never gets a high voltage. Check that it is on pin 3.

## hint:stuck-on

The disc’s voltage never drops. Check the timer’s capacitor.

## hint:needs-second

Drag a second **piezo disc** from the **Parts** drawer.

## hint:discs-not-parallel

The two discs must share the same two columns.

## hint:second-not-to-minus

The second disc’s − leg must reach the − rail too.

## deeper:a-tiny-capacitor

A piezo disc acts like a small capacitor that also bends. The large disc has about 60 nF and the tweeter less. The 555 charges and empties that capacitance, so only a tiny current flows. That is why no transistor is needed.
