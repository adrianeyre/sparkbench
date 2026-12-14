<!-- Mission 119. Words only: the circuit and checks are in plant-asks-for-water.json. -->

## title

Plant that asks for water

## summary

Give a plant a voice: a soil sensor tells the Uno-style board when the soil is dry, and a red LED asks for water.

## complete

Your plant asks for water when it needs it, and stops asking once it has had a drink. Smart plant pots and garden waterers start with this idea.

## step:add-sensor

The **Uno-style board** has a Program loaded. Select the board to read it. It reads a soil sensor on **A0**. Dry soil gives a high reading, wet soil a low one.

Add a **capacitive soil-moisture sensor**. Wire **GND** to **GND**, **VCC** to **5V** and **AOUT** to **A0**.

## step:add-led

Add a **resistor** and a red **LED** on the lower half. Wire them from **D13** to **GND**.

## step:dry

Press **Run**. The soil starts dry, so the LED lights: the plant is asking for water. Open the **Serial monitor** to see the reading.

## tip:dry

Press **Run** and watch the LED.

## step:water

Now water the plant. Select the sensor and raise its **Moisture** to **60** %. The reading falls and the LED goes out.

## tip:water

Select the sensor and raise **Moisture** while it runs.

## hint:sensor-not-wired

The sensor needs three wires: **GND** to **GND**, **VCC** to **5V** and **AOUT** to **A0**.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:not-asking

The LED is dark, but the soil is dry. Check the LED wiring and that **AOUT** goes to **A0**.

## hint:still-thirsty

The LED is still lit. Raise the sensor **Moisture** above 30 % while it runs.

## deeper:capacitive

The probe has no bare metal in the soil. Its two copper areas sit under the coating, and the soil between them changes how much charge they hold. Wet soil holds more, so the output falls. A bare-metal probe would rust away within weeks.

## deeper:threshold

The Program compares the reading with 330. Real soils differ, so a gardener tries the sensor in dry soil and in just-watered soil, then picks a number between the two.
