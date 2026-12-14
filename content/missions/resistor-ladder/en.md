<!-- Mission 25. Words only: the circuit and checks are in resistor-ladder.json. -->

## title

Resistor ladder

## summary

Stack three equal resistors from + to − and find the voltages between them.

## complete

Three equal resistors split 9 V into three equal steps of 3 V. The point between the top two sits at 6 V, and the next one at 3 V. A ladder like this can give a circuit several voltages at once.

## step:middle-rung

A 1 kΩ resistor hangs from the red wire. Add a second **resistor** that carries on from its free leg. Set its **Resistance** to 1 kΩ.

## step:bottom-rung

Add a third 1 kΩ **resistor** from the second one’s free leg to the black wire. Press **Run**. Use the **Multimeter** to find 6 V and 3 V between the rungs.

## hint:needs-second-resistor

Add a second resistor and set its **Resistance** to 1 kΩ.

## hint:not-end-to-end

The new resistor must carry on from the first: one leg shares a column with the first resistor’s free leg.

## hint:needs-third-resistor

Add a third resistor and set its **Resistance** to 1 kΩ.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:not-one-ladder

The three resistors must make one chain from the + rail to the − rail, with nothing else joined in between.

## hint:no-six-volts

No point sits at 6 V. Check all three resistors are 1 kΩ and in one chain.

## hint:no-three-volts

No point sits at 3 V. Check all three resistors are 1 kΩ and in one chain.

## deeper:ladder-sum

The same current flows through all three: 9 / 3000 = 3 mA. Each resistor drops 3 mA × 1 kΩ = 3 V. Use unequal resistors and the steps are unequal: the bigger resistor always gets the bigger share.
