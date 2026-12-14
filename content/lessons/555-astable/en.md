## title

The 555 timer: a blinker

## summary

The 555 timer chip makes an LED flash on and off by itself.

## overview

The **555 timer** is one of the most popular chips ever made. It is used to make timings: flashes, beeps and delays.

Inside, it watches the voltage on a capacitor. When the capacitor fills to two thirds of the battery voltage, the chip empties it. When it falls to one third, the chip lets it fill again. So the capacitor fills and empties, over and over, forever.

While the capacitor fills, the output is on. While it empties, the output is off. The LED on the output blinks. A circuit that keeps switching like this is called **astable**, which means it never settles.

## components

- **Battery**: 9 V.
- **555 timer**: sitting across the gap in the middle of the breadboard.
- **Resistor R1**: 1 kΩ.
- **Resistor R2**: 10 kΩ. R1 and R2 fill the capacitor; only R2 empties it.
- **Capacitor C1**: 47 µF. It sets the timing with R1 and R2.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the output.

## circuit

Press **Run**. The LED blinks about once a second, all by itself.

Try a bigger capacitor, such as 100 µF. It takes longer to fill and empty, so the LED blinks more slowly. A smaller one makes it blink faster.

Try changing R2. A bigger R2 makes both the on time and the off time longer.

## maths

The capacitor fills through R1 and R2, so the LED is on for:

$$ t_on = 0.693 × (R_1 + R_2) × C = {{ 0.693 * (r1.resistance + r2.resistance) * c1.capacitance : s }} $$

It empties through R2 only, so the LED is off for:

$$ t_off = 0.693 × R_2 × C = {{ 0.693 * r2.resistance * c1.capacitance : s }} $$

The number of flashes each second, the **frequency**, is:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) = {{ 1.44 / ((r1.resistance + 2 * r2.resistance) * c1.capacitance) : Hz }} $$

One flash per second is 1 hertz (Hz).

## deeper:inside

Inside the 555 are three 5 kΩ resistors (which gave the chip its name, by legend), two comparators, a flip-flop and a discharge transistor. The resistors set reference voltages at ⅓ and ⅔ of the supply. The threshold comparator resets the flip-flop when the capacitor reaches ⅔, turning the discharge transistor on; the trigger comparator sets it again when the capacitor falls to ⅓. The 0.693 is ln 2: the time for an RC circuit to move halfway from where it is to where it's heading.
