<!-- Mission 50. Words only: the circuit and checks are in darlington-touch.json. -->

## title

Darlington touch switch

## summary

Two transistors, one feeding the other, multiply their gains. Even a 1 MΩ path lights an LED.

## complete

Your Darlington pair works. The first transistor boosts the tiny current through 1 MΩ. The second one boosts it again. Together the gain is tens of thousands, enough to work from a fingertip.

## step:add-second

One BC547 is on the board. Add a second **NPN transistor (BC547)**. Its base goes by the first one’s emitter. Its collector goes by the LED’s short leg. Its emitter goes to the black wire.

## step:add-touch

Add a **push button** from the red wire to the 1 MΩ resistor. It stands in for a fingertip. Press **Run** and hold it with **Press and hold**. The LED lights, through a million ohms!

## hint:needs-second

Drag an NPN transistor (BC547) from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:second-emitter

The second transistor’s emitter (E) must reach the − rail.

## hint:second-base

The second transistor’s base (B) must share a column with the first one’s emitter.

## hint:second-collector

The second transistor’s collector (C) must share a column with the LED’s short leg.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LED is off. Hold the button with **Press and hold**. Check both collectors meet at the LED.

## deeper:multiply

If each transistor has a gain of 200, the pair has a gain of about 200 × 200 = 40 000. The price is voltage: there are two base–emitter drops, so the pair needs about 1.4 V to turn on. The TIP120 is a Darlington pair in one package.
