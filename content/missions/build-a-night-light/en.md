<!-- Mission 6. Words only: the circuit and checks are in build-a-night-light.json. -->

## title

Night light

## summary

Build a light that switches itself on when it gets dark, with a light sensor and a transistor.

## complete

You built a night light! The light sensor and the 47 kΩ resistor make a voltage divider. In the dark, the middle of the divider rises and turns the transistor on, and the transistor lets current flow through the LED.

## step:add-ldr

A light sensor (an **LDR**) changes its resistance with light. In bright light it's low. In the dark it's high.

The 47 kΩ resistor on the left is waiting for a partner. Add a **light sensor (LDR)** from its free end to the black wire's column. Together they make a voltage divider.

## step:add-transistor

A **transistor** works like a switch that a small current can turn on. It has three legs: the **emitter**, the **base** and the **collector**.

Add an **NPN transistor**. Its emitter goes in the black wire's column. Its base goes in the column with the 10 kΩ resistor. Its collector goes in the column with the LED's resistor.

## step:run-in-light

Press **Run**. The room is bright, so the light sensor's resistance is low. The middle of the divider stays near 0 V, the transistor stays off, and so does the LED.

## tip:run-in-light

Press **Run** and look at the LED. It should stay dark.

## step:make-dark

Now make it dark. Select the light sensor and slide **Light level** right down. Watch the LED switch on by itself.

## tip:make-dark

Keep the Circuit running. Select the light sensor in the Circuit list, then drag **Light level** all the way to the left.

## hint:needs-ldr

Drag a light sensor (LDR) from the **Parts** drawer.

## hint:ldr-not-in-divider

The light sensor must make a chain with the 47 kΩ resistor. Put one leg in the resistor's free column and the other in the black wire's column.

## hint:needs-transistor

Drag an NPN transistor from the **Parts** drawer.

## hint:emitter-not-to-minus

The transistor's emitter (the leg marked E) must be in the black wire's column, so it joins the − rail.

## hint:base-not-to-resistor

The transistor's base (the middle leg, B) must share a column with the 10 kΩ resistor's free end.

## hint:collector-not-to-led

The transistor's collector (the leg marked C) must share a column with the LED's resistor.

## hint:led-in-light

The LED isn't doing what it should yet.

## hint:led-on-in-light

The LED is on, but the room is bright. Slide the light sensor's **Light level** back up, or check the transistor's legs.

## hint:led-in-dark

The LED isn't bright yet.

## hint:still-light

The LED is still off. Is it dark enough? Slide **Light level** right down.

## deeper:how-it-switches

The divider's middle voltage is

$$ V_mid = V × R_LDR / (R_top + R_LDR) $$

In bright light the LDR is about 1 kΩ, so the middle is only about 0.2 V. In the dark it rises to 50 kΩ or more, and the middle climbs to a few volts.

A silicon transistor needs about 0.7 V between its base and emitter before it turns on. Above that, a tiny base current lets a current about 200 times bigger flow from collector to emitter. That's called **current gain**. The 10 kΩ resistor keeps the base current small and safe.
