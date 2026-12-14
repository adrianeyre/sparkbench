<!-- Mission 329. Words only: the circuit and checks are in sixteen-channels-on-one-pin.json. -->

## title

Sixteen channels on one Pin

## summary

A plant shelf has lots of soil sensors to read. A 74HC4067 breakout reads up to 16 analog inputs through one Pin. Try it with four knobs.

## complete

The board reads C0 to C3 on one Pin. Four select Pins make 16 numbers, so the 74HC4067 has 16 channels: twice as many as the CD4051, for one more Pin.

## step:add-mux

The four knobs and the board’s **C** Program are ready. Select the board to read it.

Add the **74HC4067 breakout**. Wire **VCC** to **5V** and **GND** to **GND**. **EN** goes to **GND** too, which turns the switches on. **S0** to **S3** go to **D2** to **D5**, and **SIG** goes to **A0**.

## step:turn-a-knob

Press **Run** and open the **Serial monitor**. Select the last knob and set **Knob position** to 0.1, near the 5 V end: **C3** reads **921**.

## tip:turn-a-knob

Press **Run**, then set the last knob’s **Knob position** to 0.1.

## hint:needs-mux

Drag a **74HC4067 breakout** from the **Parts** drawer onto the breadboard.

## hint:mux-not-powered

Wire the breakout’s **VCC** to **5V** and its **GND** to **GND**.

## hint:mux-off

**EN** turns every switch off while it is HIGH. Wire it to **GND**.

## hint:select-not-wired

Wire **S0** to **D2**, **S1** to **D3**, **S2** to **D4** and **S3** to **D5**.

## hint:sig-not-wired

Wire **SIG** to **A0**.

## hint:knob-not-read

**C3** doesn’t read 921 yet. Press **Run**, then set the last knob’s **Knob position** to 0.1. Check the order of the select wires.

## deeper:how-many

Each select Pin doubles the number of channels. Three Pins pick one of 8, four pick one of 16. Five would pick one of 32, but then you would chain two chips instead.

## deeper:settle

After the select Pins change, the voltage on SIG needs a moment to settle. A careful Program reads each channel twice and keeps the second reading.
