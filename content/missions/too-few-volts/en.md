<!-- Mission 17. Words only: the circuit and checks are in too-few-volts.json. -->

## title

Too few volts

## summary

One AA battery runs a vibration motor. Will it light an LED too?

## complete

The motor buzzed but the LED stayed dark. A red LED needs about 1.8 V before any real current flows. One AA battery gives only 1.5 V. The motor is happy with less.

## step:add-motor

Add a **Vibration motor**. Its − leg goes in the black wire’s column. Its + leg goes in the empty column next to it.

## step:add-button

Add a **Push button** from the red wire to the motor’s + leg. Press **Run** and hold **Press and hold**. The motor buzzes.

## step:add-led

Add an **LED** next to the motor. Its long leg goes with the motor’s + leg. Its short leg goes to the − side. Press **Run** and hold the button again. Does the LED light?

## hint:needs-motor

Drag a **Vibration motor** from the **Parts** drawer.

## hint:motor-minus

One leg of the motor must share a column with the black wire.

## hint:needs-button

Drag a **Push button** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:button-not-in-series

The button and the motor must make one loop: + rail, button, motor, − rail.

## hint:motor-current

The motor isn’t getting the right current yet.

## hint:motor-still

The motor is still. Hold the button down with **Press and hold** while it runs.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:led-not-across-motor

The LED goes across the motor: its long leg in the motor’s + column, its short leg on the − side.

## hint:led-current

Current is flowing through the LED. Is the battery still a single AA at 1.5 V? Select it and check its **Voltage**.

## deeper:turn-on-voltage

An LED is a kind of diode. Below its turn-on voltage almost no current flows: about 1.8 V for red, 2.1 V for green and 3 V for blue or white. Two AA batteries in a row (3 V) would light the red LED, but then it would need a resistor.
