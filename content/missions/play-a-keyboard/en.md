<!-- Mission 250. Words only: the circuit and checks are in play-a-keyboard.json. -->

## title

Play a keyboard

## summary

A keyboard module has eight keys. Wire a button from + to a key pin, and that key plays its note.

## complete

Pressing a button joins its key pin to +, and the module plays that note. K1 plays C and K3 plays E. A weak resistor inside each key holds it at 0 V until you press. Wire up all eight keys and you have a small piano.

## step:add-keyboard

Add a **keyboard module**. Its VCC leg goes to the red wire and its GND leg to the black wire. Its key legs can go in columns of their own for now.

## step:add-c-key

Add a **push button** from the red wire to the keyboard’s **K1** leg. Press **Run**, then select the button and use **Press and hold**. The module plays C.

## step:add-e-key

Add a second **push button** from the red wire to the **K3** leg. Press **Run** and hold this button: the module plays E.

## hint:needs-keyboard

Drag a **keyboard module** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:keyboard-power

The module’s VCC leg must share a column with the red wire.

## hint:keyboard-ground

The module’s GND leg must share a column with the black wire.

## hint:needs-c-button

Drag a **push button** from the **Parts** drawer.

## hint:c-key-low

The K1 key is still low. Hold the button down with **Press and hold**, and check that it joins + to K1.

## hint:needs-e-button

Drag a second **push button** from the **Parts** drawer.

## hint:e-key-low

The K3 key is still low. Hold the second button down, and check that it joins + to K3.

## deeper:eight-keys

The eight keys play C, D, E, F, G, A, B and high C. Select the module and change **Octave** to play higher or lower. Press two keys at once and the module plays just one note, as a simple synth does.
