<!-- Mission 303. Words only: the circuit and checks are in big-resistors-and-a-sense-resistor.json. -->

## title

Big resistors and a sense resistor

## summary

Two heavy-duty resistors take a lot of current. A 1 Ω resistor then tells you how much.

## complete

The big resistors took about half an amp between them and turned it into heat. The 1 Ω current-sense resistor showed it: each volt across it means one amp. That is Ohm’s law, V = I × R, with R = 1.

## step:add-wirewound

Add a **wirewound resistor** from the red wire to an empty column. Select it and set its **Resistance** to 22 Ω.

## step:add-power

Add a **power resistor 5 W** side by side with it: one leg in the red wire’s column and one in the wirewound resistor’s free column. Set its **Resistance** to 47 Ω.

## step:add-sense

Add a **current-sense resistor** from the two big resistors’ free column to −. Set its **Resistance** to 1 Ω. Press **Run**. About half a volt appears across it, so about half an amp flows.

## hint:needs-wirewound

Drag a **wirewound resistor** from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:wirewound-not-fed

One end of the wirewound resistor must share a column with the red wire.

## hint:needs-power

Drag a **power resistor 5 W** from the **Parts** drawer onto the board.

## hint:not-side-by-side

The two big resistors must sit side by side: both legs of one share columns with both legs of the other.

## hint:needs-sense

Drag a **current-sense resistor** from the **Parts** drawer onto the board.

## hint:sense-not-in-place

The current-sense resistor goes from the big resistors’ free column to the black wire (−).

## hint:sense-voltage

The reading isn’t right. Check the Resistance of all three: 22 Ω, 47 Ω and 1 Ω.

## deeper:sums

The two big resistors in parallel make about 15 Ω. Add the 1 Ω sense resistor and the total is about 16 Ω. So 9 V ÷ 16 Ω is about 0.56 A. The wirewound resistor turns about 3 W into heat. That is why it is so big.
