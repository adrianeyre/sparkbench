<!-- Mission 57. Words only: the circuit and checks are in heat-alarm-buzzer.json. -->

## title

Too hot!

## summary

A thermistor and a transistor sound a buzzer and light an LED when it gets hot.

## complete

Your heat alarm works. As the thermistor warms up, its resistance falls. The middle of the divider rises, the transistor turns on, and the buzzer and LED come on together.

## step:add-thermistor

A **thermistor** changes its resistance with heat. Add one from the red wire to the column with the two resistors. Press **Run**. The room is cool, so the LED stays dark.

## step:add-buzzer

Add an **active buzzer**. Its + leg goes to the red wire and its − leg to the transistor’s collector. Press **Run**. Then select the thermistor and raise **Temperature** to 70 °C.

## hint:needs-thermistor

Drag a thermistor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:thermistor-not-to-plus

One leg of the thermistor must share a column with the red wire.

## hint:thermistor-not-to-divider

The thermistor’s other leg must share a column with the 470 Ω resistor, so the two make a divider from + to −.

## hint:led-on-when-cool

The LED is lit, but the room is cool. Check that the thermistor is not joined straight to the transistor’s base.

## hint:needs-buzzer

Drag an active buzzer from the **Parts** drawer.

## hint:buzzer-not-to-plus

The buzzer’s + leg must share a column with the red wire.

## hint:buzzer-not-to-collector

The buzzer’s − leg must share a column with the transistor’s collector (the leg marked C).

## hint:buzzer-current

The buzzer is not doing what it should yet.

## hint:still-cool

Nothing sounds yet. Select the thermistor and raise **Temperature** while the Circuit runs.

## hint:led-current

The LED is not doing what it should yet.

## deeper:ntc

This thermistor is **NTC**: negative temperature coefficient. Its resistance falls as it warms. It is 10 kΩ at 25 °C, so the divider’s middle is only about 0.4 V. At 70 °C it is under 2 kΩ, and the middle climbs past 1.8 V. That is plenty to turn the transistor on through the 1 kΩ base resistor.
