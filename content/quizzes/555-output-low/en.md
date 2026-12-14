## title

555 in reset

## summary

Pull pin 4 low and the 555 stops, with its output low. Predict the currents.

## question:sink-led

A 555’s reset pin is held low, so its output is low. A red LED and 470 Ω hang from +9 V to the output. What current flows?

## explain:sink-led

A low output acts like a switch to −. The resistor gets about 9 − 1.8 = 7.2 V, so 7.2 V ÷ 470 Ω is about 15 mA.

## question:sink-resistor-voltage

In that circuit, what is the voltage across the 470 Ω resistor?

## explain:sink-resistor-voltage

The LED takes about 1.8 V and the low output almost none, so the resistor gets about 7.2 V.

## question:discharge-pin

In reset, pin 7 (discharge) is also joined to −. A green LED and 1 kΩ hang from +9 V to pin 7. What current flows?

## explain:discharge-pin

The resistor gets about 9 − 2 = 7 V, so 7 V ÷ 1000 Ω is about 7 mA.

## question:drive-a-transistor

A 555 on 9 V has its output held high, at about 8.8 V. It feeds a transistor’s base through 10 kΩ. What current flows into the base?

## explain:drive-a-transistor

The base takes about 0.7 V. The resistor gets 8.8 − 0.7 = 8.1 V, so 8.1 V ÷ 10 000 Ω is about 0.81 mA.
