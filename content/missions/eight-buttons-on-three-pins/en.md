<!-- Mission 327. Words only: the circuit and checks are in eight-buttons-on-three-pins.json. -->

## title

Eight buttons on three Pins

## summary

A game pad needs lots of buttons, but the board has only a few Pins free. A 74HC165 shift register reads eight inputs through three Pins.

## complete

The board reads every button through three Pins. A LOW on SH/LD copies all eight inputs into the chip at once. Then each clock moves the next bit out on QH.

## step:add-chip

The buttons, their resistors and the board’s **C** Program are ready. Select the board to read it.

Add the **74HC165 shift register** across the middle of the breadboard. Its wires give it power on **pin 16** (VCC, **5V**) and **pin 8** (**GND**). **Pin 1** (SH/LD) goes to **D8**, **pin 2** (CLK) to **D12** and **pin 9** (QH) to **D11**. **Pin 15** (CLK INH) goes to **GND**, so the clock is always on.

## step:press-a-button

Press **Run** and open the **Serial monitor**. It says **Buttons: 0**. Hold the first button: its bit turns to 1, so it says **Buttons: 1**, and the green LED lights.

## tip:press-a-button

Press **Run**, then hold the first button.

## hint:needs-chip

Drag a **74HC165 shift register** from the **Parts** drawer and push it across the middle gap.

## hint:chip-not-powered

The chip needs power: **pin 16** (VCC) to **5V** and **pin 8** (GND) to **GND**.

## hint:three-pins-not-wired

Wire **pin 1** (SH/LD) to **D8**, **pin 2** (CLK) to **D12** and **pin 9** (QH) to **D11**.

## hint:clock-held-off

**Pin 15** (CLK INH) stops the clock while it is HIGH. Wire it to **GND**.

## hint:no-press-seen

The Serial monitor doesn’t show **Buttons: 1** yet. Press **Run**, then hold the first button. Check that **D11** and **D12** are not swapped.

## deeper:load-then-shift

The 74HC165 works the other way round from the 74HC595. A LOW on SH/LD takes a snapshot of all eight inputs. Then each rising clock edge moves the bits along, and the board reads one at a time on QH.

## deeper:chain

Need more than eight inputs? **Pin 10** (SER) takes in bits from another 74HC165’s QH. Share the load and clock wires, read 16 bits instead of 8, and you still use only three Pins.
