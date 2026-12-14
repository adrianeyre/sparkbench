<!-- Mission 85. Words only: the circuit and checks are in ohms-law-test.json. -->

## title

Test Ohm’s law

## summary

Put the same voltage across two resistors and see how resistance sets the current.

## complete

You tested Ohm’s law. Both resistors get the full 9 V. The 1 kΩ resistor lets 9 mA through. The 10 kΩ resistor is ten times bigger, so it lets ten times less through: 0.9 mA.

## step:add-1k

Add a **resistor** from the + rail to the − rail. Select it and set its **Resistance** to 1 kΩ. Press **Run** and select it to read its current.

## step:add-10k

Add a second **resistor** from + to −, and set it to 10 kΩ. Press **Run** again. What happens to the current when the resistance is ten times bigger?

## hint:needs-1k

Add a resistor and set its **Resistance** to 1 kΩ.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:1k-not-across

One leg of the 1 kΩ resistor must be joined to the + rail and the other to the − rail.

## hint:current-1k

The current is not 9 mA yet. Is the resistor 1 kΩ, right across the battery?

## hint:needs-10k

Add a second resistor and set its **Resistance** to 10 kΩ.

## hint:10k-not-across

One leg of the 10 kΩ resistor must be joined to the + rail and the other to the − rail.

## hint:current-10k

The current is not 0.9 mA yet. Is the resistor 10 kΩ, right across the battery?

## deeper:i-equals-v-over-r

Ohm’s law links voltage, current and resistance:

$$ I = V / R $$

9 V ÷ 1000 Ω = 0.009 A, which is 9 mA. 9 V ÷ 10 000 Ω = 0.0009 A, which is 0.9 mA. Each resistor only cares about the voltage across it, so adding the second one does not change the first.
