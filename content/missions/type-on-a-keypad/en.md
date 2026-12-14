<!-- Mission 285. Words only: the circuit and checks are in type-on-a-keypad.json. -->

## title

Type on a keypad

## summary

A 4×4 keypad is sixteen keys in a grid. A board scans the rows and columns to find which key you pressed.

## complete

The board saw your key and printed its legend. A 4×4 keypad has 8 wires, not 16. Each key joins one row wire to one column wire. The board pulls the columns low one at a time and looks for the row that goes low with it.

## step:start-board

A **microcontroller** board, a **4×4 keypad** and a green LED are wired up. Press **Run** and open the **Serial monitor**. The board says “Press a key.”.

## step:press-key

Select the **keypad** and press the **5** key. The board prints “Key: 5”.

## tip:start-board

Press **Run** and open the **Serial monitor**.

## tip:press-key

Select the keypad and press the 5 key.

## hint:needs-keypad

The keypad is missing. Drag a **4×4 keypad** from the **Parts** drawer onto the bench and wire it to the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:program-silent

Press **Run** and wait a moment for the board to start its Program.

## hint:key-not-seen

The board has not seen the key. Press **Run**, then select the keypad and press the **5** key. Check the eight wires.

## deeper:scanning

Sixteen keys on sixteen Pins would use up a small board. A grid needs only rows plus columns: 4 + 4 = 8 Pins. The Keypad library sets one column low at a time. If a row reads low too, the key where they cross is pressed. A 3×4 keypad, like a phone’s, uses the same trick with 7 wires.
