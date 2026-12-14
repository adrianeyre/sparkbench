<!-- Mission 373. Words only: the circuit and checks are in build-an-uno.json. -->

## title

Build an Uno on a breadboard

## summary

An Uno board is mostly one chip. Pull the chip out, give it a reset pull-up and a 16 MHz clock, and it runs on its own.

## complete

Your bare ATmega328P runs just like an Uno: same Program, same Pin numbers. A finished project can now use a chip that costs much less than a board.

## step:add-pull-up

The chip has power on VCC and AVCC, and an LED on D13 (chip Pin 19). An Uno keeps its RESET Pin high with a resistor. Add a **10 kΩ resistor** from RESET (Pin 1) to +.

## step:add-clock

The chip’s **Clock** is set to **External crystal**. Add a **Quartz crystal** across XTAL1 and XTAL2 (Pins 9 and 10). A ceramic resonator or an oscillator can would work too.

## step:add-load-capacitors

A crystal needs a **22 pF ceramic capacitor** from each of its legs to −. Add both, then press **Run** and open the **Serial monitor**: the chip says hello and the LED blinks.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-chip

The ATmega328P chip should be on the breadboard. Undo back to it.

## hint:pull-up-not-on-reset

One end of the 10 kΩ resistor must share a strip with the chip’s Pin 1, RESET.

## hint:pull-up-not-on-plus

The resistor’s other end goes to the red + rail.

## hint:needs-clock

Drag a **Quartz crystal** from the **Parts** drawer.

## hint:clock-not-on-xtal1

The crystal’s legs go to the chip’s Pins 9 and 10, XTAL1 and XTAL2.

## hint:needs-load-capacitors

Add two **Ceramic capacitors**, one from each crystal leg to −.

## hint:chip-not-running

The chip hasn’t said hello. Check the crystal and both capacitors, and **Run** again. The Diagnosis panel says what the chip is missing.

## hint:keep-running

Keep it running for a second or two to see the LED flash.

## hint:never-on

The LED never comes on. Check its long leg goes to the resistor.

## hint:never-off

The LED stays on without flashing. The chip isn’t running its Program yet.

## deeper:what-else

An Uno board also has a voltage regulator, a USB-to-serial chip for loading Programs and a power LED. A finished project often needs none of them, so a bare chip on a small board is cheaper and smaller.

## deeper:internal-clock

Set the chip’s **Clock** to **Internal 8 MHz** and it runs with no crystal at all. The internal clock is less exact, which matters for things like Serial at high speeds.
