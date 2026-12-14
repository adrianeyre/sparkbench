<!-- Mission 145. Words only: the circuit and checks are in eight-leds-from-three-pins.json. -->

## title

Eight LEDs from three pins

## summary

A shop wants eight lights in its window, but the board has only three Pins to spare. A 74HC595 shift register turns those three into eight outputs.

## complete

The window lights up. Three Pins carry all eight: the board sends the bits one at a time on SER, clocks each one in on SRCLK, then pulses RCLK so all eight outputs change at once.

## step:add-chip

The eight LEDs and the wires are ready. The board’s **Python** Program uses **sr_74hc595_bitbang** to drive the chip. Select the board to read it.

Add the **74HC595 shift register** across the middle of the breadboard, where its Ghost shows. Its wires then give it power on **pin 16** (VCC, **3V3**) and **pin 8** (**GND**), hold **pin 10** (SRCLR) HIGH so it never clears, and hold **pin 13** (OE) LOW so its outputs are on. The three Pins go to **pin 14** (SER, the data) from **GP16**, **pin 11** (SRCLK, the clock) from **GP17** and **pin 12** (RCLK, the latch) from **GP18**.

## step:run-it

Press **Run**. The lights fill up one by one, red to blue. To try **C**, choose it for the board above the code: the C Program uses **shiftOut** and does the same.

## tip:run-it

Press **Run** and watch the eight LEDs.

## hint:needs-chip

Drag a **74HC595 shift register** from the **Parts** drawer and push it across the middle gap.

## hint:chip-not-powered

The chip needs power: **pin 16** (VCC) to **3V3** and **pin 8** (GND) to **GND**.

## hint:chip-held-clear

**Pin 10** (SRCLR) clears the chip while it is LOW. Wire it to **3V3** so it stays HIGH.

## hint:outputs-off

**Pin 13** (OE) turns the outputs off while it is HIGH. Wire it to **GND** so they stay on.

## hint:three-pins-not-wired

Wire **pin 14** (SER) to **GP16**, **pin 11** (SRCLK) to **GP17** and **pin 12** (RCLK) to **GP18**.

## hint:not-lit

No LED lights yet. Check the three Pins are not swapped: a clock on the data Pin shifts in nothing. **Why isn’t it working?** can tell you more.

## hint:not-all-lit

The first lights work, but not the last ones. Check the wires from **pins 6** and **7** to the blue LEDs.

## deeper:latch

The 74HC595 has two sets of 8 bits. Each rising edge on SRCLK pushes the bits along one place and takes a new one from SER. The outputs don’t change while that happens. Only a rising edge on RCLK copies all 8 to the outputs at once, so you never see the bits slide past.

## deeper:chain

Need more than 8? **Pin 9** (QH′) gives out each bit as it falls off the end. Wire it to the next 74HC595’s SER, share the clock and latch, and send 16 bits instead of 8. Three Pins can drive as many chips as you like.

## deeper:current

Each output can give about 6 mA and keep its voltage, and the whole chip about 70 mA. Eight LEDs at full brightness would be too much, so each has a resistor that keeps its current small.
