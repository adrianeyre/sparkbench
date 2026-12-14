<!-- Mission 21. Words only: the circuit and checks are in fader-divider.json. -->

## title

Slide the voltage

## summary

A slide potentiometer splits the battery voltage. Slide it to pick any voltage you like.

## complete

A potentiometer with both ends on the rails is a voltage divider. Its wiper can sit anywhere from 0 V to the full battery voltage. Mixing desks use faders like this.

## step:add-fader

Add a **Slide potentiometer**. One end leg goes to the red wire and the other to the black wire. Press **Run** and measure its middle leg (the wiper). It sits at about half the battery voltage.

## step:add-led

Add an **LED** from the 220 Ω resistor’s free leg to the black wire. Set its **Colour** to blue. Press **Run** and slide **Knob position** to 0.8. The blue LED glows softly.

## hint:needs-fader

Drag a **Slide potentiometer** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:fader-ends

The two end legs go to the rails: one to the red wire (+), the other to the black wire (−). The middle leg is the wiper.

## hint:wiper-voltage

The wiper isn’t near half the battery voltage. Set **Knob position** back to 0.5, and check the end legs are on + and −.

## hint:needs-blue-led

Add an LED, select it and set its **Colour** to blue.

## hint:led-not-on-wiper

The chain must go wiper, 220 Ω resistor, LED, − rail. The LED’s long leg goes by the resistor.

## hint:led-current

The LED current isn’t right yet.

## hint:led-dark

The LED is dark. A blue LED needs about 3 V. Slide **Knob position** higher to give it more.

## deeper:divider-sum

With the wiper at a fraction k of the way along, the wiper voltage is about k × 9 V. At 0.5 that is 4.5 V. Once the LED draws current, the wiper voltage sags a little, because the LED’s current also flows through the top part of the track.
