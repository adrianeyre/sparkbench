<!-- Mission 356. Words only: the circuit and checks are in 74hc157-pick-an-input.json. -->

## title

A switch made of logic

## summary

A 74HC157 multiplexer passes one of two inputs through to an LED. A third switch picks which one.

## complete

Your multiplexer works. With select low, the LED follows input 0. With select high, it follows input 1. The chip has four of these, all picked by the same select Pin.

## step:add-mux

Add the **74HC157** across the middle gap, notch to the left. Press **Run**: select (switch 3) is off, so the LED follows switch 1, which is on.

## step:flip-select

Select the DIP switch and tick **Switch 3**. Press **Run**: now the LED follows switch 2, which is off, so it goes out.

## tip:flip-select

Select the DIP switch and tick Switch 3, the select input.

## hint:needs-mux

Drag a 74HC157 multiplexer from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:select-not-joined

S (Pin 1) must join switch 3. Put the chip where its Ghost hint shows.

## hint:led-off

The LED should be on. Check Ē (Pin 15) is on the − side and the LED’s long leg is by the resistor.

## hint:select-off

Tick **Switch 3** to make select high.

## hint:led-on

The LED is still on. Check switch 3 joins S (Pin 1).

## deeper:mux

A **multiplexer** (or mux) is a switch you work with a logic signal. Here S picks between two inputs, I0 and I1.

With four of them on one select Pin, the chip can pick between two whole 4-bit numbers. Ē must be low, or every output stays low.
