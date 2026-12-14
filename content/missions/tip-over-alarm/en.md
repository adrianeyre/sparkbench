<!-- Mission 44. Words only: the circuit and checks are in tip-over-alarm.json. -->

## title

Tip-over alarm

## summary

A tilt switch keeps a buzzer quiet while it stands up. Tip it over and it sounds.

## complete

Your alarm works. Upright, the tilt switch holds the transistor’s base at 0 V, so the buzzer is off. Tipped over, the switch opens. The 10 kΩ resistor pulls the base up and the transistor turns the buzzer on.

## step:add-tilt

Add a **tilt switch** from the transistor’s base to the black wire. Press **Run**. While it stands up, the switch is closed. It holds the base near 0 V.

## step:add-buzzer

Add the **active buzzer**: its + leg to the red wire, its − leg to the transistor’s collector. Press **Run**. Then select the tilt switch and raise **Tilt** to 60°.

## hint:needs-tilt

Drag a tilt switch from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:tilt-not-to-base

One leg of the tilt switch must share a column with the transistor’s base.

## hint:tilt-not-to-minus

The other leg of the tilt switch must reach the − rail.

## hint:base-high

The base is not held low. Is the tilt switch upright? Set **Tilt** back to 0°.

## hint:buzzer-not-on-collector

The buzzer’s + leg goes to the + rail and its − leg to the transistor’s collector.

## hint:buzzer-current

The buzzer is not sounding yet.

## hint:buzzer-quiet

The buzzer is quiet. Select the tilt switch and raise **Tilt** past 45°.

## deeper:pull-up

The 10 kΩ resistor is a **pull-up**. It gently pulls the base towards +. The closed switch is much stronger and wins, holding the base at 0 V. When the switch opens, the pull-up wins and the transistor turns on.
