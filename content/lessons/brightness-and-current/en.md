## title

Brightness and current

## summary

The more current flows through an LED, the brighter it shines.

## overview

An LED's brightness depends on the **current** through it. Double the current and the LED gives out about twice as much light.

Most small LEDs are designed for up to about 20 mA. Many are bright enough at just 2 to 5 mA, and use less power too.

To change the brightness, change the current. A **potentiometer** used as a variable resistor makes this easy.

## components

- **Battery**: 9 V.
- **Potentiometer**: 10 kΩ, used as a variable resistor. Only one end and the wiper are joined to the Circuit.
- **Resistor**: 390 Ω. It makes sure the current never gets too high, even with the knob turned all the way.
- **LED**: white.

## circuit

Press **Run**. Slide the potentiometer's **Knob position** towards 0 %. The resistance goes down, more current flows and the LED gets brighter. Slide it towards 100 % and the LED dims.

## maths

The potentiometer adds resistance in series with the 390 Ω resistor. With the knob at 50 %, that is 5000 Ω. A white LED takes about 3 V, so:

$$ I = (9 - 3) / (5000 + 390) ≈ 0.0011 $$

That's about 1.1 mA: a dim glow. With the knob at 0 %, the potentiometer adds nothing:

$$ I = 6 / 390 ≈ 0.015 $$

That's 15 mA, about 14 times as much.

## deeper:pwm

Real dimmers rarely waste power in a resistor. Instead they switch the LED fully on and off hundreds of times a second. This is **pulse-width modulation** (PWM). If the LED is on for a quarter of each cycle, it looks a quarter as bright. Your eyes average out the flicker. Our eyes also judge brightness on a curve, so a quarter of the light looks like more than a quarter.
