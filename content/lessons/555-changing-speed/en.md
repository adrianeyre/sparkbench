## title

The 555 timer: changing the speed

## summary

A knob changes how fast the 555 blinks, and how long it stays on.

## overview

In the blinker, R2 sets how fast the 555 flashes. Swap R2 for a **potentiometer** and you have a speed knob.

Here, R2 is a 1 kΩ resistor plus part of a 10 kΩ potentiometer. Turning the knob changes the resistance, so it changes how quickly the capacitor fills and empties.

There is a second thing to notice. The capacitor fills through R1 and R2, but empties through R2 only. So the LED is always on for a little longer than it is off. The share of the time it is on is called the **duty cycle**.

## components

- **Battery**: 9 V.
- **555 timer**: sitting across the gap in the middle of the breadboard.
- **Resistor R1**: 1 kΩ.
- **Resistor R2**: 1 kΩ, in series with the potentiometer.
- **Potentiometer**: 10 kΩ, used as a variable resistor.
- **Capacitor C1**: 47 µF.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the output.

## circuit

Press **Run**. The LED blinks a couple of times a second.

Slide the potentiometer's **Knob position** towards 0 %. The resistance gets smaller, and the LED blinks faster and faster. Towards 100 %, it slows down.

Watch the duty cycle on the Maths tab. When the knob is near 0 %, R1 and R2 are similar, so the LED is on for about two thirds of the time.

## maths

The knob adds part of the potentiometer to R2:

$$ R_2 = {{ r2.resistance }} + {{ pot.resistance * pot.wiper : Ω }} = {{ r2.resistance + pot.resistance * pot.wiper : Ω }} $$

The frequency is:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) = {{ 1.44 / ((r1.resistance + 2 * (r2.resistance + pot.resistance * pot.wiper)) * c1.capacitance) : Hz }} $$

The duty cycle, the share of the time the LED is on, is:

$$ duty = (R_1 + R_2) / (R_1 + 2 R_2) = {{ (r1.resistance + r2.resistance + pot.resistance * pot.wiper) / (r1.resistance + 2 * (r2.resistance + pot.resistance * pot.wiper)) }} $$

So the LED is on for {{ 100 * (r1.resistance + r2.resistance + pot.resistance * pot.wiper) / (r1.resistance + 2 * (r2.resistance + pot.resistance * pot.wiper)) }} % of each blink.

## deeper:duty-cycle

With this circuit the duty cycle is always over 50 %, because the capacitor charges through R1 + R2 but discharges through R2 alone. To get below 50 %, add a diode across R2 so the capacitor charges through R1 only. Then t_on = 0.693 R₁C and t_off = 0.693 R₂C, and the two can be set independently. Varying the duty cycle at a fixed frequency is pulse-width modulation (PWM), used to dim LEDs and control motor speed.
