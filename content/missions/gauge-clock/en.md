<!-- Mission 135. Words only: the circuit and checks are in gauge-clock.json. -->

## title

Gauge clock

## summary

Step an X27 gauge pointer straight from four board Pins, so it sweeps round its dial once a minute like a seconds hand.

## complete

You built a gauge clock. Each second the board steps the X27 ten half-degree steps, so the pointer goes round 300° in a minute. Car dashboards used these little steppers for their speed and fuel gauges, driven straight from a chip just like this.

## step:add-gauge

Add the **X27 gauge stepper**. Its four legs go to the board’s pins 4, 5, 6 and 7: its coils take so little current that the board can drive them with no driver chip. Press **Run**: each second the pointer steps on 5°.

## step:add-tick

A clock needs a tick. Add a red **LED** and its resistor from the board’s pin 8 to the − rail. Press **Run**: the LED flashes each time the pointer steps on.

## hint:needs-gauge

Drag the X27 gauge stepper from the **Parts** drawer.

## hint:coil-a-not-on-pins

The gauge’s first leg must share a column with the board’s pin 4.

## hint:coil-b-not-on-pins

The gauge’s third leg must share a column with the board’s pin 6.

## hint:gauge-current

The gauge’s coils aren’t getting current yet.

## hint:gauge-still

No current reaches the gauge’s coils. Check its four legs go to pins 4, 5, 6 and 7.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:tick-current

The LED isn’t lighting brightly enough yet.

## hint:tick-dark

The LED never lit. Its long leg goes after the resistor from pin 8, its short leg to the − rail.

## deeper:two-coils

Inside the X27 are two coils and a tiny magnet rotor, geared down 180 to 1. Each pattern on the four Pins points the magnet a new way; step through 1010, 0110, 0101, 1001 and it turns. Step too fast and the gears can’t follow, so the pointer stops.
