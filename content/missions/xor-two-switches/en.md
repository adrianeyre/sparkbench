<!-- Mission 80. Words only: the circuit and checks are in xor-two-switches.json. -->

## title

Different or the same

## summary

An XOR gate lights its LED when two switches are different, and not when they match.

## complete

Your XOR gate spots a difference. One switch on: the LED lights. Both on: they match, so it goes out. Two-way light switches on stairs work the same way.

## step:add-switch-a

Add a **toggle switch** from the + side to input A of the XOR gate. Select it and tick **Switch on**. Press **Run**. The inputs differ, so the LED lights.

## step:add-switch-b

Add a second **toggle switch** from the + side to input B. Tick **Switch on** for it too. Press **Run**. Now the inputs match, so the LED goes out.

## hint:needs-switch

Drag a toggle switch from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:switch-a-not-on-input

The switch must join the + side to input A (Pin 1), by the first 10 kΩ resistor.

## hint:led-off-when-different

The LED should be on. Is the switch ticked **Switch on**? Does it go to input A?

## hint:needs-second-switch

Add a second toggle switch for input B.

## hint:switch-b-not-on-input

The second switch must join the + side to input B (Pin 2), by the second 10 kΩ resistor.

## hint:led-on-when-same

The LED is still on. Tick **Switch on** for the second switch, so both inputs are high.

## deeper:adding

XOR means **exclusive OR**: A or B, but not both. It is also how a computer adds two bits. 0 + 1 = 1 and 1 + 0 = 1, but 1 + 1 = 10 in binary: the units bit is 0 again, and a carry goes on to the next column.
