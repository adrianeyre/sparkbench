<!-- Mission 310. Words only: the circuit and checks are in dark-light-on-a-dual-op-amp.json. -->

## title

Dark light on a dual op-amp

## summary

Any dual op-amp can act as a comparator. Use one to light an LED when a light sensor sees darkness.

## complete

Your dark light works. The op-amp has no feedback, so it only asks which input is higher. When the light sensor’s side rises above the knob’s side, the output jumps high and the LED lights. An LM358, TL072, NE5532, MCP6002 or LM2904 would all do this job.

## step:add-op-amp

This board runs on 5 V. Add a **dual op-amp**. An **LM358** is a good start. A **TL072**, **NE5532**, **MCP6002** or **LM2904** will do too. Count the Pins from the notch: pin 8 goes to the red wire and pin 4 to the black wire. Pin 3 (+) goes by the light sensor. Pin 2 (−) goes by the knob’s middle leg. Press **Run**.

## step:add-led

Add an **LED** from the 330 Ω resistor to the black wire. Its long leg faces the resistor. Press **Run**. The room is bright, so the LED is off. Select the light sensor and slide **Light level** down to 1 lux.

## hint:needs-op-amp

Drag a dual op-amp from the **Parts** drawer. An LM358 is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-power

Pin 8 must share a column with the red wire. Pin 4 must share a column with the black wire.

## hint:plus-not-on-sensor

Pin 3 (the + input of the first op-amp) must share a column with the light sensor.

## hint:minus-not-on-knob

Pin 2 (the − input of the first op-amp) must share a column with the knob’s middle leg.

## hint:led-not-on-output

The resistor and the LED must make a chain from pin 1, the output, to the black wire. The LED’s long leg faces the resistor.

## hint:led-current

The LED is not doing what it should yet.

## hint:still-bright

The LED is dark. Make it dark: select the light sensor and lower **Light level** while the Circuit runs.

## deeper:low-supply

Every dual op-amp here has the same eight legs, so they swap freely. Check the supply, though. The MCP6002 is a 5.5 V part. It would be damaged by 9 V. That is why this board runs on 5 V, which every one of them accepts. The MCP6002 can also swing its output almost all the way to each rail. An LM358 or LM2904 tops out about 1.5 V below the supply.
