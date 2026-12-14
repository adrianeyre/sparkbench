<!-- Mission 63. Words only: the circuit and checks are in dark-detector.json. -->

## title

Dark detector

## summary

A comparator checks a light sensor against a knob. It switches an LED sharply on when it gets dark.

## complete

Your dark detector works. The comparator only asks one question: which input is higher? When the light sensor’s side rises above the knob’s side, its output snaps low and the LED lights. There is no dim in-between.

## step:add-ldr

The 10 kΩ resistor goes to the comparator’s − input. Add a **light sensor (LDR)** from that column to the black wire. Together they make a divider. Press **Run**. The room is bright, so the − input sits low.

## step:add-led

Add an **LED** from the 1 kΩ resistor to the comparator’s output. Its long leg faces the resistor. Press **Run**. Then select the light sensor and slide **Light level** down to 1 lux.

## hint:needs-ldr

Drag a light sensor (LDR) from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:ldr-not-to-minus

The light sensor must join the comparator’s − input to the − side. Put one leg by the 10 kΩ resistor and the other by the black wire.

## hint:minus-input-high

The − input is high, but the room is bright. Check that the light sensor goes to the black wire.

## hint:led-not-to-output

The resistor and the LED must make a chain from the + side to the comparator’s output, with the LED’s short leg at the output.

## hint:led-current

The LED is not doing what it should yet.

## hint:still-bright

The LED is dark. Make it dark: select the light sensor and lower **Light level** while the Circuit runs.

## deeper:open-collector

This comparator’s output can only pull down. When − is higher than +, it joins the output to 0 V and the LED lights. When + is higher, it lets go, and the LED has no path. The knob sets + to about 4.5 V. In bright light the LDR is about 1 kΩ, so − is under 1 V. At 1 lux it is about 50 kΩ, and − climbs to about 7.5 V.
