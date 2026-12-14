<!-- Mission 286. Words only: the circuit and checks are in four-keys-four-lamps.json. -->

## title

Four keys, four lamps

## summary

A 1×4 keypad has one common wire and a wire for each key. Each key lights the lamp beside it.

## complete

Each key lit its own LED. The common wire goes to ground, and each key wire goes to a Pin with a pull-up. Pressing a key joins its Pin to ground, so the Pin reads low.

## step:start-board

A **microcontroller** board, a **1×4 keypad** and four LEDs are wired up. Press **Run**. The LEDs stay dark.

## step:press-key

Select the **keypad** and press the **3** key. The board prints “Key 3” and the third LED lights.

## tip:start-board

Press **Run**.

## tip:press-key

Select the keypad and press the 3 key.

## hint:needs-keys

The keypad is missing. Drag a **1×4 keypad** from the **Parts** drawer onto the bench and wire it to the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:led-lit-early

An LED is lit before any key is pressed. Check the keypad wires.

## hint:key-not-seen

The board has not seen the key. Press **Run**, then select the keypad and press the **3** key. Check the five wires.

## deeper:pull-up

The board’s Pins are set to INPUT_PULLUP, which pulls each one up to 5 V with a big resistor inside the chip. A pressed key joins the Pin to ground, and ground wins. So the Pin reads **low** while the key is pressed.
