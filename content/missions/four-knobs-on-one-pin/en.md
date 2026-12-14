<!-- Mission 328. Words only: the circuit and checks are in four-knobs-on-one-pin.json. -->

## title

Four knobs on one Pin

## summary

A mixing desk has a knob for every sound. The board has few analog Pins, so a CD4051 multiplexer lets one Pin read many knobs in turn.

## complete

One analog Pin reads all four knobs. The board sets A, B and C to a channel number in binary. The CD4051 joins that channel to COM, and the board reads it on A0.

## step:add-mux

The four knobs and the board’s **C** Program are ready. Select the board to read it.

Add the **CD4051 multiplexer** across the middle of the breadboard. It gets power on **pin 16** (VDD, **5V**) and **pin 8** (**GND**). **Pins 6** (INH) and **7** (VEE) go to **GND** too. The select Pins **11** (A), **10** (B) and **9** (C) go to **D2**, **D3** and **D4**. **Pin 3** (COM) goes to **A0**.

## step:turn-a-knob

Press **Run** and open the **Serial monitor**. Each line shows the four knobs. Select the third knob and set **Knob position** to 0.1, near the 5 V end. Its column reads **921**, and the LED gets brighter.

## tip:turn-a-knob

Press **Run**, then set the third knob’s **Knob position** to 0.1.

## hint:needs-mux

Drag a **CD4051 multiplexer** from the **Parts** drawer and push it across the middle gap.

## hint:mux-not-powered

The chip needs **pin 16** on **5V**, and **pins 8**, **7** and **6** on **GND**.

## hint:select-not-wired

Wire **pin 11** to **D2**, **pin 10** to **D3** and **pin 9** to **D4**.

## hint:com-not-wired

Wire **pin 3** (COM) to **A0**.

## hint:knob-not-read

No knob reads 921 yet. Press **Run**, then set the third knob’s **Knob position** to 0.1. Check that the select wires are not swapped.

## deeper:both-ways

The CD4051 is a set of switches, not an amplifier. A signal can go either way through it, so it can also share one output Pin between eight things.

## deeper:binary-select

Three select Pins make 2 × 2 × 2 = 8 numbers, from 000 to 111. Each number picks one channel. That is why a CD4051 has eight channels.
