<!-- Mission 69. Words only: the circuit and checks are in fridge-door-alarm.json. -->

## title

Fridge door alarm

## summary

A comparator and a transistor sound a buzzer when light falls into the fridge.

## complete

Your fridge alarm works. Inside the closed fridge it is dark, and all is quiet. Open the door and light falls on the sensor. The comparator flips, the transistor turns on, and the buzzer sounds.

## step:add-ldr

Add a **light sensor (LDR)** from the red wire to the comparator’s + input. Select it and slide **Light level** down to 1 lux: the fridge door is shut. Press **Run**. The + input sits below the − input.

## step:add-buzzer

Add an **active buzzer** from the red wire to the transistor’s collector. Press **Run**. It is quiet. Now open the door: raise **Light level** to 300 lux.

## hint:needs-ldr

Drag a light sensor (LDR) from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:ldr-not-on-input

The light sensor must go from the red wire to the column with the comparator’s + input and the 10 kΩ resistor.

## hint:input-high-in-dark

The + input is high. Make it dark: select the light sensor and lower **Light level** to 1 lux.

## hint:needs-buzzer

Drag an active buzzer from the **Parts** drawer.

## hint:buzzer-not-to-plus

The buzzer’s + leg must share a column with the red wire.

## hint:buzzer-not-to-collector

The buzzer’s − leg must share a column with the transistor’s collector (the leg marked C).

## hint:buzzer-current

The buzzer is not doing what it should yet.

## hint:door-shut

The buzzer is quiet. Open the door: raise **Light level** while the Circuit runs.

## deeper:two-dividers

Two dividers meet at the comparator. The − input sits at 4.5 V from two 10 kΩ resistors. In the dark the LDR is about 50 kΩ, so + is only 1.5 V. At 300 lux it falls to about 1 kΩ, and + jumps to over 8 V. The comparator’s output lets go, the 4.7 kΩ pull-up lifts the base, and the transistor turns on.
