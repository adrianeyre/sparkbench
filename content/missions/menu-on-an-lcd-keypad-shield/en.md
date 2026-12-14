<!-- Mission 175. Words only: the circuit and checks are in menu-on-an-lcd-keypad-shield.json. -->

## title

Menu on an LCD keypad shield

## summary

An LCD keypad shield gives the Uno-style board a screen and five buttons. Add a lamp, then use the menu to switch it on and off.

## complete

The menu works. Five buttons share one pin: each pulls A0 to its own voltage through a chain of resistors, and the Program tells them apart by the number analogRead gives.

## step:add-lamp

An **LCD keypad shield** is stacked on the **Uno-style board**. Select the board to read its Program.

Add the lamp: a **330 Ω resistor** from the strip wired to pin **2** to a **yellow LED**, its short leg to the **−** rail.

## step:run-menu

Press **Run**. The LCD shows the menu, with **Lamp ON** chosen.

## step:choose-off

Hold the shield’s **DOWN** button. The arrow moves to **Lamp OFF**: analogRead(A0) gave about 329, which the Program reads as DOWN.

## tip:run-menu

Press **Run** and look at the LCD.

## tip:choose-off

Hold **DOWN** on the shield while it Runs.

## hint:needs-lamp

Drag a **yellow LED** and a **resistor** from the **Parts** drawer.

## hint:lamp-not-wired

The resistor and the LED go in a row from the strip wired to pin **2** to the **−** rail, the LED’s short leg (the cathode) to −.

## hint:lcd-blank

The LCD shows nothing yet. Press **Run**: the Program writes the menu as it starts.

## hint:menu-stuck

The arrow hasn’t moved. Hold **DOWN** while the Program Runs: it reads A0 ten times a second.

## deeper:ladder

The buttons sit on a **resistor ladder**: 2 kΩ from 5 V to A0, then 330 Ω, 620 Ω, 1 kΩ and 3.3 kΩ in a chain. Each button joins a different point of the chain to ground, making a different voltage divider. RIGHT joins A0 itself to ground, so it reads 0; SELECT is at the far end, about 741.

## deeper:one-at-a-time

A ladder can only tell one button at a time: hold two and A0 shows the one nearer the start. That is fine for a menu, and it leaves the other pins free for the LCD and your own parts.
