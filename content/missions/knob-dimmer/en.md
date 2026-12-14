<!-- Mission 107. Words only: the circuit and checks are in knob-dimmer.json. -->

## title

Knob dimmer

## summary

Turn a knob to set how bright an LED glows, with the NodeMCU-style board in charge.

## complete

The board read a voltage from the knob and turned it into a brightness. That is analog in, PWM out.

## step:add-knob

The **NodeMCU-style board** runs at 3.3 V. Its Program reads pin **A0** and sets how brightly pin **D5** glows.

Add a **potentiometer** (the knob). Wire one end to **3V3**, the other end to **GND**, and the middle pin to **A0**.

## step:add-led

Now add a **resistor** and an **LED** on the lower half. Wire them from **D5** to **GND**.

## step:turn-up

Press **Run**. Select the potentiometer and turn **Wiper** all the way up. The LED glows at full brightness.

## tip:turn-up

Press **Run**, then turn the knob all the way up.

## step:turn-down

Now turn it all the way down. The LED fades out.

## tip:turn-down

Turn the knob all the way down and watch the LED fade.

## hint:knob-not-wired

The potentiometer's middle pin (the wiper) must join **A0**. Its two ends join **3V3** and **GND**, either way round.

## hint:led-not-wired

The resistor and LED must make one path: from the board pin, through the resistor and the LED, to **GND**. The LED's long leg (the anode) must face the pin.

## hint:turn-it-up

Turn the knob all the way up while it runs.

## hint:turn-it-down

Turn the knob all the way down while it runs.

## deeper:pwm

A pin can only be on or off. To dim the LED, the board flicks pin D5 on and off hundreds of times a second. The more of each moment it is on, the brighter the LED looks. This is called PWM. `analogRead` gives 0 to 1023, and `analogWrite` takes 0 to 255, so the Program divides by 4.
