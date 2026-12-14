<!-- Mission 110. Words only: the circuit and checks are in blue-pill-night-light.json. -->

## title

Night light on the Blue Pill-style board

## summary

A 3.3 V board reads a light sensor and switches an LED on when it gets dark.

## complete

Your night light decides for itself when to come on. Street lights use the same idea.

## step:add-sensor

The **Blue Pill-style board** runs at 3.3 V. Its Program reads pin **PA0** and lights pin **PB0** when the reading is low.

Make a light sensor: put an **LDR** and a 10 kΩ **resistor** in a chain from **3V3** to **GND**, with the middle joined to **PA0**. Set the resistor to 10 kΩ.

## step:add-led

Add another **resistor** (220 Ω) and an **LED** on the lower half. Wire them from **PB0** to **GND**.

## step:make-it-dark

Press **Run**. Select the LDR and turn its **Light** right down, to 1 lux. The LED comes on.

## tip:make-it-dark

Press **Run**, then make it dark around the LDR.

## step:make-it-bright

Now make it bright again, 1000 lux or more. The LED goes out.

## tip:make-it-bright

Turn the light back up.

## hint:sensor-not-wired

The LDR and the 10 kΩ resistor make a chain from **3V3** to **GND**. The point between them joins **PA0**.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:make-it-dark

Turn the light on the LDR right down while it runs.

## hint:make-it-bright

Turn the light on the LDR back up.

## deeper:divider

In the dark, the LDR's resistance rises, so more of the 3.3 V is lost across it and PA0 falls. The board reads 0 to 4095 here, because its converter has 12 bits. Below 1500 counts as dark.
