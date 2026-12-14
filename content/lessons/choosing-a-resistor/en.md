## title

Choosing an LED resistor

## summary

Why an LED needs a resistor, and how to work out which one.

## overview

An LED has almost no resistance once it is lit. Without a resistor, nothing holds the current back. It shoots up until the LED overheats and burns out. You can see this happen in the **Why resistors matter** Mission.

A resistor in series sets the current. Most small LEDs are happy with about 15 to 20 mA.

To pick the resistor, you need three numbers: the supply voltage, the LED's forward voltage and the current you want.

## components

- **Battery**: 9 V.
- **Resistor**: 470 Ω, the value we work out in the Maths tab.
- **LED**: red, with a forward voltage of about 1.8 V.

## circuit

Press **Run**. The LED glows brightly but safely.

Try 220 Ω. The LED gets brighter, but now it is above its 20 mA comfort zone. Try 1 kΩ: safe, but dimmer. Change the battery's **Voltage** and think about what resistor you would need then.

## maths

Take the LED's forward voltage away from the supply. That is the voltage the resistor must take:

$$ V_R = 9 - 1.8 = 7.2 $$

Then use Ohm's law with the current you want, 15 mA (0.015 A):

$$ R = V_R / I = 7.2 / 0.015 = 480 $$

There is no 480 Ω resistor in the standard range. The nearest is 470 Ω, which gives about 15.3 mA. That's close enough.

## deeper:nearest-value

When the answer falls between two standard values, picking the next one up is the safe choice: the current ends up a little lower. Picking the one below is fine too if the current stays within the LED's rating. Also check the resistor's power: here it is about 7.2 V × 0.015 A ≈ 0.11 W, well inside a 0.25 W or 0.5 W rating.
