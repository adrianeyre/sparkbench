<!-- Mission 312. Words only: the circuit and checks are in rain-alarm-on-a-comparator.json. -->

## title

Rain alarm on a comparator

## summary

A comparator watches a rain sensor and lights an LED when the sensor gets wet. Two chips can do this job.

## complete

Your rain alarm works. The comparator only asks which input is higher. When the wet sensor lifts the − input above the 4.5 V reference, the output pulls low and the LED lights. An LM393 or an LM2903 would do this job.

## step:add-comparator

A reference of 4.5 V and a rain sensor are ready. Add a **dual comparator**. An **LM393** is a good start. An **LM2903** will do too. Its supply Pin (**vcc**) goes to the red wire and its **gnd** Pin to the black wire. Its + input goes by the reference. Its − input goes by the rain sensor.

## step:add-led

Add an **LED** from the 1 kΩ resistor to the comparator’s output. Its long leg faces the resistor. Press **Run**. It is dry, so the LED is off. Select the rain sensor and slide **Moisture** up to 80.

## hint:needs-comparator

Drag a dual comparator from the **Parts** drawer. An LM393 is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-power

The comparator’s **vcc** Pin must share a column with the red wire. Its **gnd** Pin goes to the black wire.

## hint:minus-not-on-sensor

The comparator’s − input must share a column with the rain sensor’s lower leg, where the 10 kΩ resistor goes.

## hint:reference-wrong

The + input should sit at about 4.5 V. Check that it shares a column with the two 10 kΩ resistors that make the reference.

## hint:led-not-to-output

The resistor and the LED must make a chain from the red wire to the comparator’s output, with the LED’s short leg at the output.

## hint:led-current

The LED is not doing what it should yet.

## hint:still-dry

The LED is dark. Make the sensor wet: select it and raise **Moisture** while the Circuit runs.

## deeper:open-collector

These comparators have an open-collector output. It can only pull down. When − is higher than +, it joins the output to 0 V and the LED lights. Otherwise it lets go and the LED has no path. Dry, the sensor is about 40 kΩ and − sits near 1.8 V. At 80 % moisture it drops to about 4 kΩ and − rises to about 6.4 V.
