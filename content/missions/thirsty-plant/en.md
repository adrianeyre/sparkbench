<!-- Mission 56. Words only: the circuit and checks are in thirsty-plant.json. -->

## title

Thirsty plant

## summary

A soil probe and a transistor sound a buzzer when a plant needs water.

## complete

Your plant alarm works. Wet soil conducts, so the probe pulls the transistor’s base low and the buzzer stops. Dry soil hardly conducts, so the 47 kΩ resistor turns the transistor on.

## step:add-transistor

Add an **NPN transistor**. Its emitter goes to the black wire. Its base goes to the 47 kΩ resistor. Its collector goes to the buzzer. Press **Run**. With no probe, the buzzer sounds.

## step:add-probe

Now add the **soil moisture probe** from the transistor’s base to the black wire. Press **Run**. The soil is dry, so the buzzer still sounds. Select the probe and raise **Moisture** to 80 %, as if you watered the plant.

## hint:needs-transistor

Drag an NPN transistor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-minus

The emitter (the leg marked E) must share a column with the black wire.

## hint:collector-not-to-buzzer

The collector (the leg marked C) must share a column with the buzzer’s − leg.

## hint:base-not-to-resistor

The base (the middle leg, B) must share a column with the 47 kΩ resistor’s free end.

## hint:buzzer-current

The buzzer is not doing what it should yet.

## hint:buzzer-quiet

The buzzer is quiet. Check the three legs of the transistor: E to the black wire, B to the resistor, C to the buzzer.

## hint:needs-probe

Drag a soil moisture probe from the **Parts** drawer.

## hint:probe-not-base-to-minus

The probe must join the transistor’s base to the − side. Put one leg by the base and the other by the black wire.

## hint:buzzer-still-on

The buzzer still sounds. Water the plant: select the probe and raise **Moisture** while the Circuit runs.

## deeper:divider-on-the-base

The 47 kΩ resistor and the probe make a voltage divider. Dry soil at 10 % is about 10 kΩ, so the base sits near 1.6 V and the transistor is on. Wet soil at 80 % is about 1.3 kΩ, so the base falls to about 0.2 V. That is well under the 0.7 V a silicon transistor needs, so it turns off.
