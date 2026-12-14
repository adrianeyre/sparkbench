<!-- Mission 124. Words only: the circuit and checks are in xiao-half-voltage.json. -->

## title

Half of 3.3 V from the XIAO-style board

## summary

The tiny XIAO-style board has a DAC on A0 that goes all the way from 0 V to 3.3 V.

## complete

A0 sat at half of 3.3 V. On most boards that would be a fast on-off pulse; on the XIAO-style board it is a true voltage.

## step:add-load

The **XIAO-style board** sits across the middle of the breadboard. Its Program sets **A0** (pin **D0**) to 128 out of 255.

Add a **resistor** as a load, wired from **D0** to **GND**. Select it and set its resistance to **10 kΩ**, so it draws only a little current.

## step:run

Press **Run**. Hover over the wire on **D0**: it sits at about 1.65 V, half of 3.3 V.

## tip:run

Press **Run** and look at the voltage on D0.

## hint:load-not-wired

The resistor must join **D0** at one end and **GND** at the other.

## hint:needs-10k

Select the resistor and set its resistance to **10 kΩ** (10000 Ω).

## hint:not-half

D0 should sit near 1.65 V. Check the resistor joins **D0**, not another pin.

## deeper:dac

DAC stands for digital-to-analog converter. 128 is about half of 255, so A0 gives about half of 3.3 V. PWM would give 3.3 V for half of each moment and 0 V for the other half instead.
