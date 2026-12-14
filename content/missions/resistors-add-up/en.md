<!-- Mission 18. Words only: the circuit and checks are in resistors-add-up.json. -->

## title

Resistors add up

## summary

Join three resistors end to end and see how they share the job.

## complete

Three 470 Ω resistors in a row act like one 1410 Ω resistor. Resistors in series add up. More resistance means less current, so the LED is dimmer.

## step:second-resistor

One 470 Ω resistor hangs from the red wire. Add a second **resistor** that carries on from its free leg. Set its **Resistance** to 470 Ω too.

## step:third-resistor

Add a third **resistor** from the second one’s free leg to the LED’s long leg. Set it to 470 Ω. Press **Run**. The LED glows, but only dimly.

## hint:needs-second-resistor

Add a second resistor and set its **Resistance** to 470 Ω.

## hint:not-end-to-end

The new resistor must carry on from the first: one of its legs shares a column with the first resistor’s free leg.

## hint:needs-third-resistor

Add a third resistor and set its **Resistance** to 470 Ω.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:not-one-chain

The parts must make one chain: + rail, three resistors, LED, − rail, with no Wire jumping over any of them.

## hint:led-current

The LED current isn’t what three resistors should give.

## hint:led-dark

The LED is dark. Is its long leg on the resistor side?

## hint:too-much-current

Too much current is flowing. Check all three resistors are 470 Ω and none is bypassed by a Wire.

## deeper:series-sum

In series, resistances add: R = 470 + 470 + 470 = 1410 Ω. The LED takes about 1.8 V, so the current is about (9 − 1.8) / 1410 ≈ 5 mA. One resistor alone would give about 15 mA.
