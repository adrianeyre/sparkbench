<!-- Mission 117. Words only: the circuit and checks are in keypad-lock.json. -->

## title

Keypad lock with a servo latch

## summary

Build a door lock: type a secret code on a keypad, and a servo slides the latch open.

## complete

The right code opened the latch, and the wrong one did not. Door locks, safes and alarm panels all work like this.

## step:add-keypad

The **Nano-style board** sits across the middle of the breadboard. Its Program is a lock: the secret code is **2580**.

Put a **3×4 membrane keypad** on the Bench in front of the breadboard. Wire its rows **R1** to **R4** to pins **D9**, **D8**, **D7** and **D6**. Wire its columns **C1** to **C3** to pins **D5**, **D4** and **D3**.

## step:add-servo

The latch is a **servo**. Add one on the right of the breadboard. Wire its **GND** to **GND**, its **V+** to **5V**, and its signal to pin **D10**.

## step:wrong-code

Press **Run** and open the **Serial monitor**. Try a wrong code first: press **1**, then **#**. The lock says no, and the latch stays shut.

## tip:wrong-code

Press **Run**, then press 1 and # on the keypad.

## step:right-code

Now type the secret code, **2580**, and press **#**. The servo swings round to open the latch.

## tip:right-code

Press 2, 5, 8, 0 and then #.

## hint:keypad-rows

The keypad's first four lines are its rows: **R1** to **D9**, **R2** to **D8**, **R3** to **D7** and **R4** to **D6**.

## hint:keypad-columns

The last three lines are its columns: **C1** to **D5**, **C2** to **D4** and **C3** to **D3**.

## hint:servo-not-wired

The servo has three wires: **GND** to **GND**, **V+** to **5V**, and its signal to **D10**.

## hint:no-answer

Press **1** and then **#**, one key at a time. If nothing is printed, check the keypad wires go to the right pins, in order.

## hint:not-open

Type **2**, **5**, **8**, **0** and then **#**. Press **\*** first to start again.

## deeper:scanning

A keypad has no chip inside. Each key joins a row line to a column line. The Keypad library pulls one column LOW at a time, then looks for a row that reads LOW too. Where they meet is the pressed key. It checks every column many times a second.

## deeper:ghosting

Hold three keys at three corners of a square, and the fourth corner looks pressed too. The current finds a path round the other three keys. That is called ghosting. Better keypads put a diode on each key to stop it.
