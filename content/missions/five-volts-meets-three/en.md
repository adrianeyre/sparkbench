<!-- Mission 112. Words only: the circuit and checks are in five-volts-meets-three.json. -->

## title

5 V meets 3.3 V

## summary

Let a 5 V board talk to a 3.3 V board safely, through a level shifter.

## complete

The message got through, and the 3.3 V board is unharmed. Whenever 5 V and 3.3 V parts meet, a level shifter keeps the peace.

## step:add-shifter

The **Uno-style board** sends 1 and 0 at 5 V. The **ESP32 DevKit-style board** listens, but its pins only take 3.3 V: 5 V would damage them.

Add a **level shifter** across the middle of the breadboard. On its **HV** side, wire **HV** to the Uno's **5V**, **GND** to its **GND**, and **HV1** to its **D1** (TX).

## step:low-side

Now the **LV** side. Wire **LV** to the ESP32's **3V3**, the shifter's other **GND** to the ESP32's **GND**, and **LV1** to its **RX0**.

## step:add-led

Give the listener an LED: a **resistor** and an **LED** from the ESP32's **D4** to **GND**.

## step:run-it

Press **Run**. The messages cross from 5 V to 3.3 V, and the LED blinks in time.

## tip:run-it

Press **Run** and watch the LED.

## hint:high-side

On the **HV** side: **HV** to **5V**, **GND** to **GND**, and **HV1** to **D1** of the Uno-style board.

## hint:low-side

On the **LV** side: **LV** to **3V3**, the other **GND** to **GND**, and **LV1** to **RX0** of the ESP32 DevKit-style board.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:keep-running

Keep it running for a little longer.

## hint:led-never-on

The LED never lit. Check the wires go to the pins the Program uses.

## hint:led-never-off

The LED never went dark. Is it joined straight to a power pin instead?

## hint:board-damaged

A 3.3 V pin was damaged. Make sure the Uno-style board's TX only reaches the ESP32 through the level shifter. Press **Reset** to try again.

## deeper:one-transistor

Each channel is one small MOSFET with a pull-up resistor on each side. When the 5 V side pulls low, the MOSFET pulls the 3.3 V side low too. When it lets go, each pull-up lifts its own side to its own voltage. So 5 V never reaches the 3.3 V pin.
