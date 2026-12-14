<!-- Mission 143. Words only: the circuit and checks are in mood-ring.json. -->

## title

Mood ring with addressable LEDs

## summary

Build a mood lamp: a ring of 12 addressable LEDs glows from calm blue to fiery red as you turn a knob.

## complete

Your mood ring glows. One data wire sets every LED’s colour, and the resistor and capacitor keep the LEDs safe, as real guides advise.

## step:add-ring

A USB supply feeds 5 V to the red rail, and the board takes its power from there. The board’s **Python** Program sets the colour of every LED. Select the board to read it.

Add the **LED ring**, with a **330 Ω resistor** from **GP2** to its **DIN**. Add a **1000 µF capacitor** across the rails. Wire the ring’s **VCC** to **+** and **GND** to **−**.

## step:add-knob

Add a **potentiometer** as the mood knob. Wire one end to **3V3**, the other to **GND**, and its middle pin to **GP26**. Press **Run**: every LED glows.

## hint:needs-ring

Drag a **12-LED ring** from the **Parts** drawer.

## hint:ring-not-powered

The ring needs **VCC** on the red **+** rail and **GND** on the blue **−** rail.

## hint:needs-capacitor

Add a **1000 µF capacitor** across the rails: **+** to **+**, **−** to **−**. It gives the LEDs a quick burst of current when they change.

## hint:knob-not-wired

The knob’s middle pin goes to **GP26**. Its ends go to **3V3** and **GND**.

## hint:ring-dark

The ring stays dark. Check the **330 Ω resistor** goes from **GP2** to **DIN**, not to **DOUT**. Then press **Run**.

## deeper:power

Each LED has a red, a green and a blue part, each taking up to 20 mA at full brightness. Twelve LEDs at full white could take 12 × 3 × 20 = 720 mA: more than a board’s 5 V Pin should give. That’s why the ring has its own supply, and the Program keeps the colours low.

## deeper:data-chain

Each LED keeps the first 24 bits that reach it, its own colour, and passes the rest on through DOUT. So one wire reaches them all. The 330 Ω resistor softens the edges of the data pulses, and stops the line ringing.
