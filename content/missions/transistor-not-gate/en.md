<!-- Mission 52. Words only: the circuit and checks are in transistor-not-gate.json. -->

## title

Transistor NOT gate

## summary

A transistor can turn a signal upside down. The LED is on until you press the button.

## complete

You built a NOT gate. Button up means input low, so the transistor is off and the LED is lit. Button down means input high: the transistor pulls the output low, and the LED goes out.

## step:add-transistor

Add an **NPN transistor (2N2222)**. Its emitter goes to the black wire. Its base goes by the two resistors on the input side. Its collector goes by the 1 kΩ resistor and the LED’s resistor. Press **Run**. The LED is lit.

## step:add-button

Add a **push button** from the red wire to the 10 kΩ input resistor. Press **Run** and hold it with **Press and hold**. Input high, output low: the LED goes out.

## hint:needs-transistor

Drag an NPN transistor (2N2222) from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-minus

The emitter (E) must reach the − rail.

## hint:base-not-to-input

The base (B) must share a column with the 10 kΩ and 47 kΩ resistors on the input side.

## hint:collector-not-to-output

The collector (C) must share a column with the 1 kΩ resistor and the LED’s resistor.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LED is off, but the button is not pressed yet. Check the transistor’s legs, and that nothing holds the base high.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:output-high

The output is still high. Hold the button so the transistor turns on.

## hint:led-still-on

The LED is still lit. Hold the button with **Press and hold**.

## deeper:rtl

Early computers were built from gates just like this, called **resistor–transistor logic** (RTL). The Apollo guidance computer used thousands of them. The 47 kΩ **pull-down** keeps the base at 0 V when the button is up, so the input never floats.
