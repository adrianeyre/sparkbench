## title

The 555 timer: one press, one pulse

## summary

Press a button once, and the 555 keeps an LED lit for a set time.

## overview

The 555 timer can also make a single timed pulse. Press a button, and the output switches on for a set time, then off again. This is called **monostable**, which means it has one steady state: off.

Pressing the button pulls the chip's **trigger** pin down. That switches the output on and lets the capacitor start to fill. When the capacitor reaches two thirds of the battery voltage, the chip switches the output off and empties the capacitor, ready for next time.

Timers on toasters, hand dryers and stair lights can work like this.

## components

- **Battery**: 9 V.
- **555 timer**: sitting across the gap in the middle of the breadboard.
- **Resistor R1**: 47 kΩ. It fills the capacitor slowly.
- **Capacitor C1**: 100 µF. It sets the timing with R1.
- **Pull-up resistor**: 10 kΩ. It holds the trigger pin high until you press the button.
- **Push button**: pulls the trigger pin down to −.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the output.

## circuit

Press **Run**. The LED is dark.

Press **Hold to press** under the push button, and let go. The LED lights, and stays lit for about five seconds, then goes out by itself. It doesn't matter how long you held the button.

Try a 10 kΩ resistor for R1. The pulse gets much shorter.

## maths

The pulse lasts for:

$$ t = 1.1 × R_1 × C = 1.1 × {{ r1.resistance }} × {{ c1.capacitance }} = {{ 1.1 * r1.resistance * c1.capacitance : s }} $$

That is how long the capacitor takes to fill to two thirds of the battery voltage through R1.

## deeper:retrigger

Pressing the button again during the pulse doesn't extend it in this circuit: the flip-flop is already set, so the output turns off on time. If you hold the button down past the end of the pulse, though, the trigger keeps the output on. Debouncing a switch, stretching a short pulse and detecting a missing pulse in a train are all classic monostable jobs.
