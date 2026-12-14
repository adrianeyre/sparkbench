## title

What does each input read at rest?

## summary

Keypads and input modules pull a wire one way when pressed. Say what each reads at rest.

## question:keypad-1x4-rest

A 1×4 keypad has its COM wire on −. Key 1 has a 10 kΩ pull-up to a 5 V supply. No key is pressed. What is the voltage at K1?

## explain:keypad-1x4-rest

With no key pressed, nothing joins K1 to −. The pull-up holds it at 5 V. A pressed key would pull it to 0 V.

## question:keypad-4x4-rest

A 4×4 keypad has row 1 pulled up to 5 V by a 10 kΩ resistor. Column 1 is on −. No key is pressed. What is the voltage at R1?

## explain:keypad-4x4-rest

Each key is a switch between a row and a column. With none pressed, row 1 is not joined to column 1. The pull-up holds R1 at 5 V.

## question:keypad-3x4-rest

A 3×4 keypad has row 2 pulled up to 5 V by a 10 kΩ resistor. Column 3 is on −. No key is pressed. What is the voltage at R2?

## explain:keypad-3x4-rest

A key joins its row to its column only while pressed. At rest, the pull-up holds R2 at 5 V. Pressing the 6 key would pull it to 0 V.

## question:nav-rest

A 5-way switch has COM on −. Its UP Pin has a 10 kΩ pull-up to 5 V. Nobody pushes it. What is the voltage at UP?

## explain:nav-rest

Pushing UP joins its Pin to COM, which is at 0 V. Nobody is pushing, so the pull-up holds the Pin at 5 V.

## question:joystick-centre

A joystick module is on a 5 V supply, with its stick in the middle. What is the voltage at VRx?

## explain:joystick-centre

Each axis is a potentiometer with the stick on its wiper. In the middle, the wiper is halfway, so VRx is half of 5 V: 2.5 V.

## question:ad-keypad-rest

An AD keypad is on a 5 V supply. No button is pressed. What is the voltage at OUT?

## explain:ad-keypad-rest

OUT is pulled up to the supply through 2 kΩ. With no button pressed, nothing pulls it down, so OUT sits at 5 V. Each button would pull it to a lower voltage of its own.

## question:encoder-rest

A rotary encoder is on a 5 V supply. Its knob is still. What is the voltage at its CLK Pin?

## explain:encoder-rest

The encoder has a 10 kΩ pull-up on CLK. While the knob is still, nothing pulls CLK down, so it reads 5 V.
