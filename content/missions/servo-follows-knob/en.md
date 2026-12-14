<!-- Mission 108. Words only: the circuit and checks are in servo-follows-knob.json. -->

## title

Servo follows the knob

## summary

Make a servo arm point wherever a knob points, with the Pico-style board.

## complete

The arm follows your hand on the knob. Robot arms and camera mounts work just like this.

## step:add-knob

The **Pico-style board** runs at 3.3 V. Its Program reads the knob on **GP26** and turns a servo on **GP15** to match.

Add a **potentiometer**. Wire its ends to **3V3** and **GND**, and its middle pin to **GP26**.

## step:add-servo

Add a **servo** on the lower half. Wire its **V+** to **VBUS** (5 V from USB), its **GND** to a **GND** pin, and its signal wire to **GP15**.

## step:run-it

Press **Run**. Then select the potentiometer and change **Wiper**. The servo arm swings to follow it.

## tip:run-it

Press **Run**, then turn the knob and watch the arm.

## hint:knob-not-wired

The potentiometer's middle pin must join **GP26**. Its two ends join **3V3** and **GND**, either way round.

## hint:servo-not-wired

The servo has three wires: **V+** to **VBUS**, **GND** to a **GND** pin, and its signal to **GP15**.

## hint:keep-running

Keep it running for a little longer.

## hint:no-pulses

No pulses reach the servo. Check its signal wire goes to GP15.

## deeper:pulses

A servo listens for a pulse every 20 ms. A 1 ms pulse turns it to one end, 2 ms to the other, and 1.5 ms to the middle. The `Servo` library makes these pulses for you. `map` turns the knob's 0 to 4095 into 0 to 180 degrees.
