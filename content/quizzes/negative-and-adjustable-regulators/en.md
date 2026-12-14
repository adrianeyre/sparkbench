## title

Which regulator is which?

## summary

Regulators that look the same can give very different voltages. Predict what each one gives.

## question:lm317-divider

An LM317 has 240 Ω from OUT to ADJ and 720 Ω from ADJ to −. What voltage does it give across the 720 Ω and 240 Ω together?

## explain:lm317-divider

An LM317 keeps 1.25 V across the 240 Ω, so about 5.2 mA flows through both resistors. Its output is 1.25 V × (1 + 720 / 240) = 5 V, a little more for its ADJ current.

## question:lm337-divider

An LM337 is the LM317’s negative twin. Here the + rail is ground, and it has the same 240 Ω and 720 Ω. How far below the + rail is its output?

## explain:lm337-divider

It keeps OUT 1.25 V below ADJ instead of above it. The same resistors give 1.25 V × 4 = 5 V, so its output is 5 V below the + rail: across both resistors.

## question:seventy-nine-oh-five

A 7905 has its GND on the + rail of a 15 V supply and its IN on the − rail. What voltage is across the 1 kΩ from the + rail to its OUT?

## explain:seventy-nine-oh-five

A 7905 holds its OUT 5 V below its GND, so the 1 kΩ has 5 V across it.

## question:seventy-nine-twelve

Now the same circuit with a 7912, which looks just like a 7905. What voltage is across the 1 kΩ now?

## explain:seventy-nine-twelve

The last two digits give the voltage: a 7912 holds its OUT 12 V below its GND, so the 1 kΩ has 12 V across it.

## question:mcp1700-from-a-cell

An MCP1700 set to 3.3 V runs from a LiPo cell at 3.7 V. What voltage is across the 100 Ω on its output?

## explain:mcp1700-from-a-cell

It needs only about 0.2 V more at its input than it gives out, so 3.7 V is enough to hold 3.3 V.
