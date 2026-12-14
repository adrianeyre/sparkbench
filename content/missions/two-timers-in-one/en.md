<!-- Mission 74. Words only: the circuit and checks are in two-timers-in-one.json. -->

## title

Two timers in one

## summary

A 556 chip holds two 555 timers. Give each one a capacitor and they flash at their own speeds.

## complete

Both halves of the 556 are flashing. They share power, but each has its own resistors and capacitor, so each keeps its own time.

## step:first-capacitor

The first timer needs a capacitor. Add a **capacitor** from the end of its 22 kΩ resistor to the − side. Its + leg goes by the resistor. Select it and set its **Capacitance** to 22 µF.

## step:second-capacitor

Do the same for the second timer, at the end of its 47 kΩ resistor. Set it to 22 µF too. Press **Run** and watch both LEDs flash.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:first-cap-plus

The capacitor’s + leg must join the end of the 22 kΩ resistor, at the first timer’s threshold Pin.

## hint:cap-minus

The capacitor’s − leg must join the − side.

## hint:needs-two-capacitors

Add a second capacitor, for the second timer.

## hint:second-cap-plus

The second capacitor’s + leg must join the end of the 47 kΩ resistor, at the second timer’s threshold Pin.

## hint:keep-running

Keep it running for a few seconds so you can see both LEDs flash.

## hint:green-never-on

The green LED hasn’t come on. Check the first capacitor.

## hint:green-never-off

The green LED stays on. Is the first capacitor set to 22 µF, with its + leg by the resistor?

## hint:red-never-on

The red LED hasn’t come on. Check the second capacitor.

## hint:red-never-off

The red LED stays on. Is the second capacitor set to 22 µF, with its + leg by the resistor?

## deeper:two-rates

Each half flashes at about 1.44 / ((R₁ + 2R₂) × C). The green side has R₂ = 22 kΩ, so it flashes about twice as fast as the red side with 47 kΩ. A 556 is just two 555s in one 14-Pin package, sharing the power Pins.
