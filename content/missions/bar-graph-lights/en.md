<!-- Mission 261. Words only: the circuit and checks are in bar-graph-lights.json. -->

## title

Light a bar graph

## summary

An LED bar graph is ten LEDs in one case. Light some to make a level meter.

## complete

Four of the ten segments glow like a meter at 40%. Each segment is its own LED with its own resistor. A microcontroller or a comparator chain can light more or fewer as a signal rises.

## step:add-bar

Add the **LED bar graph** across the middle of the board. Join all ten legs on the **−** side (pins 11 to 20) to the black wire. These are the cathodes. Nothing lights yet.

## step:light-two

Add two **resistors** from the red wire to the legs for segments **1** and **2** (pins 1 and 2). Press **Run**. Two segments light.

## step:light-four

Add two more **resistors** for segments **3** and **4**. Press **Run**. Four segments light, like a meter at 40%.

## hint:needs-bar

Drag the LED bar graph from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:cathode-not-to-minus

Wire the cathode legs on the − side (pins 11 to 20) to the black wire.

## hint:needs-resistors

You need two resistors. Drag them from the **Parts** drawer.

## hint:one-not-joined

A resistor must share a column with the leg for segment 1.

## hint:two-not-joined

A resistor must share a column with the leg for segment 2.

## hint:segment-current

The segments aren’t getting a safe current yet.

## hint:dark

No current flows. Does each resistor join + to a segment leg?

## hint:needs-four

You need four resistors in all.

## hint:three-not-joined

A resistor must share a column with the leg for segment 3.

## hint:four-not-joined

A resistor must share a column with the leg for segment 4.

## hint:more-current

The new segments aren’t getting a safe current.

## hint:more-dark

A new segment is dark. Does each resistor join + to its leg?

## deeper:ten-leds

Segment n has its anode on pin n and its cathode on pin 21 − n, so the pins run in a ring. Each segment is a separate LED, so each needs its own resistor. 5 V minus about 2 V leaves 3 V, and 3 V ÷ 220 Ω is about 14 mA per segment.
