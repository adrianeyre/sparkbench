<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **4×4 membrane keypad** is a thin, bendy sheet with 16 keys: the digits 0 to 9, the letters A to D, * and #. A ribbon tail ends in an 8-way plug, R1 to R4 then C1 to C4.

The keys sit where 4 row lines cross 4 column lines. Pressing a key joins its row to its column. There is no chip inside, so a Program finds the key by **scanning**. It pulls one column LOW at a time and reads which row goes LOW with it. The Keypad library does this for you.

Press three keys that make three corners of a square, and the fourth corner can look pressed too. This is called **ghosting**. Real keypads do it, and so does this one.

On the Bench, press a key during a Run to hold it down.
