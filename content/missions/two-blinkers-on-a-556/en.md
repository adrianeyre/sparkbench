<!-- Mission 315. Words only: the circuit and checks are in two-blinkers-on-a-556.json. -->

## title

Two blinkers on a 556

## summary

A 556 holds two 555 timers. Two chips can do this job, and each half flashes its own LED.

## complete

Both halves are flashing. They share power, but each has its own resistors and capacitor, so each keeps its own time. A 556 or an ICM7556 would do this job.

## step:add-chip

Two sets of resistors are ready, one for each timer. Add a **dual timer**. A **556** is a good start. An **ICM7556** will do too. Pin 14 goes to the red wire and pin 7 to the black wire. Pins 4 and 10 go to the red wire too. Timer one uses pins 1, 2, 5 and 6. Timer two uses pins 8, 9, 12 and 13.

## step:add-capacitors

Add two **capacitors**, one at the end of each long resistor, to the black wire. Each + leg goes by its resistor. Select each and set its **Capacitance** to 22 µF. Add the two **LEDs** too, from each 470 Ω resistor to the black wire. Press **Run** and watch both flash.

## hint:needs-chip

Drag a dual timer from the **Parts** drawer. A 556 is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-power

Pin 14 must share a column with the red wire.

## hint:no-ground

Pin 7 must share a column with the black wire.

## hint:first-timer-wrong

Pin 1, the first timer’s discharge Pin, must share a column with the 1 kΩ resistor.

## hint:needs-two-capacitors

Add two capacitors, one for each timer.

## hint:needs-two-leds

Add two LEDs, one for each timer.

## hint:first-cap-plus

A capacitor’s + leg must join the end of the 22 kΩ resistor, at the first timer’s threshold Pin (pin 2).

## hint:second-cap-plus

A capacitor’s + leg must join the end of the 47 kΩ resistor, at the second timer’s threshold Pin (pin 12).

## hint:keep-running

Keep it running for a few seconds so you can see the LEDs flash.

## hint:never-on

The LED hasn’t come on. Check that its long leg is by the resistor.

## hint:never-off

The LED stays on. Check the capacitors are set to 22 µF.

## deeper:two-halves

A 556 is two 555 timers in one chip, with shared power. The first has a 22 kΩ resistor, so it flashes about twice as fast as the second, which has a 47 kΩ resistor. The ICM7556 is the low-power CMOS version, with the same legs.
