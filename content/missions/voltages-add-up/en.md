<!-- Mission 87. Words only: the circuit and checks are in voltages-add-up.json. -->

## title

Voltages add up

## summary

Build a chain of three resistors and see their voltages add up to the battery voltage.

## complete

You saw Kirchhoff’s voltage law. The three voltages add up to the 9 V of the battery. The biggest resistor gets the biggest share, because the same current flows through all three.

## step:add-middle

A 1 kΩ resistor hangs from the + rail. Add a **resistor** on from its free end and set it to 2.2 kΩ.

## step:add-last

Add a third **resistor** from the chain’s free end to the − rail, and set it to 4.7 kΩ. Press **Run**. Select each resistor and read its voltage.

## hint:needs-2k2

Add a resistor and set its **Resistance** to 2.2 kΩ.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:2k2-not-in-chain

The 2.2 kΩ resistor must share a column with the free end of the 1 kΩ resistor.

## hint:needs-4k7

Add a resistor and set its **Resistance** to 4.7 kΩ.

## hint:chain-not-complete

The three resistors must make one chain from + to −: 1 kΩ, then 2.2 kΩ, then 4.7 kΩ.

## hint:voltage-4k7

The 4.7 kΩ resistor should get about 5.4 V. Check the three values.

## hint:voltage-1k

The 1 kΩ resistor should get about 1.1 V. Check the three values.

## deeper:kirchhoffs-voltage-law

The chain adds up to 7.9 kΩ, so the current is 9 V ÷ 7900 Ω ≈ 1.14 mA. Each voltage is that current times its resistance:

$$ 1.14 + 2.51 + 5.35 = 9.0 V $$

Kirchhoff’s voltage law says the voltages round any closed loop add up to zero: the battery’s rise equals the drops in the resistors.
