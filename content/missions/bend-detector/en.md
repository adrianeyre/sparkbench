<!-- Mission 58. Words only: the circuit and checks are in bend-detector.json. -->

## title

Bend detector

## summary

A flex sensor and a transistor keep an LED lit while the strip is straight.

## complete

Your bend detector works. Bending the flex sensor raises its resistance. The middle of the divider falls below 0.7 V, so the transistor turns off and the LED goes out. Robot hands and game gloves use flex sensors like this.

## step:add-flex

Add a **flex sensor** from the red wire to the column with the 4.7 kΩ and 1 kΩ resistors. With the 4.7 kΩ resistor it makes a voltage divider.

## step:add-transistor

Add an **NPN transistor**. Emitter to the black wire, base to the 1 kΩ resistor, collector to the LED’s short leg. Press **Run**: the strip is flat, and the LED lights. Now select the flex sensor and raise **Bend** to 90°.

## hint:needs-flex

Drag a flex sensor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:flex-not-to-plus

One leg of the flex sensor must share a column with the red wire.

## hint:needs-transistor

Drag an NPN transistor from the **Parts** drawer.

## hint:emitter-not-to-minus

The emitter (the leg marked E) must share a column with the black wire.

## hint:collector-not-to-led

The collector (the leg marked C) must share a column with the LED’s short leg.

## hint:led-on-when-bent

The LED is still lit. Bend the strip: select the flex sensor and raise **Bend** to 90° while the Circuit runs.

## hint:base-not-on-divider

The base (the middle leg, B) must share a column with the 1 kΩ resistor’s free end.

## deeper:how-much-bend

Flat, the flex sensor is about 25 kΩ. The divider’s middle sits near 1.4 V, so the transistor is on. Bent through 90° it rises to about 100 kΩ, and the middle drops to about 0.4 V. That is under the 0.7 V the transistor needs, so it turns off.
