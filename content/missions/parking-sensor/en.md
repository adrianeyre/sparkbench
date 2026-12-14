<!-- Mission 59. Words only: the circuit and checks are in parking-sensor.json. -->

## title

Parking sensor

## summary

An infrared sensor pulls its output low when something is close. Use it to warn a driver.

## complete

Your parking sensor works. The IR sensor’s output is **active low**: it drops to 0 V when something is near. The LED and the buzzer hang from the + side, so a low output turns them both on.

## step:add-led

Add a red **LED**. Its long leg goes to the resistor, and its short leg to the sensor’s OUT leg. Press **Run**. The wall is far away, so the LED stays dark.

## step:add-buzzer

Add an **active buzzer** from the red wire to the sensor’s OUT leg. Its + leg goes to the red wire. Press **Run**. Then select the sensor and slide **Obstacle distance** down to 5 cm.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:led-not-to-out

The resistor and the LED must make a chain from the + side to the sensor’s OUT leg, with the LED’s short leg at OUT.

## hint:led-on-when-far

The LED is lit, but nothing is near. Check that its short leg goes to OUT, not to the black wire.

## hint:needs-buzzer

Drag an active buzzer from the **Parts** drawer.

## hint:buzzer-not-to-out

The buzzer must go from the + side to the sensor’s OUT leg, with its + leg at the red wire.

## hint:led-current

The LED is not doing what it should yet.

## hint:wall-far

Nothing comes on yet. Select the sensor and slide **Obstacle distance** below 10 cm while the Circuit runs.

## hint:buzzer-current

The buzzer is not doing what it should yet.

## deeper:active-low

Far away, a 10 kΩ resistor inside the module holds OUT near 5 V. Both ends of the LED are then at about 5 V, so no current flows. Close up, a switch inside joins OUT to 0 V. Now the LED and the buzzer each have the full 5 V across them. Outputs that **sink** current like this are very common.
