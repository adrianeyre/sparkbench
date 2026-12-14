## title

LED polarity

## summary

An LED only lets current through one way round.

## overview

LED stands for **light-emitting diode**. A diode is a one-way street for current. It lets current flow from its **anode** to its **cathode**, but not back the other way.

So an LED has a right way round. The anode has the longer leg and goes towards +. The cathode has the shorter leg and a flat edge on the rim, and goes towards −.

Put an LED in backwards and it just stays dark, because no current can flow. But a real LED can only block a few volts the wrong way, so always get it the right way round.

## components

- **Battery**: one battery powers both loops.
- **Resistors**: 470 Ω each, one for each LED.
- **LEDs**: the left one faces the right way, the right one is backwards.

## circuit

Press **Run**. The left LED glows. The right LED stays dark, because it is the wrong way round and blocks the current.

To fix it, press **Open on the Bench** and turn the right-hand LED round, so its long leg is in the resistor's column.

## maths

A diode facing the right way lets current through once the push is big enough. A diode facing the wrong way lets almost none through:

$$ I ≈ 0 $$

With no current, Ohm's law says the resistor has no voltage across it. So the backwards LED gets the whole 9 V across it, the wrong way round.

## deeper:diodes

Ordinary diodes, such as the 1N4148, work the same way but don't light up. They are used to protect circuits if a battery goes in backwards, and to turn AC into DC.

Every diode has a limit to how much reverse voltage it can block. Most LEDs are only rated for about 5 V backwards, so the backwards LED here, with 9 V across it, would be outside its rating on a real bench. Sparkbench doesn't model that breakdown yet, which is why it just stays dark.
