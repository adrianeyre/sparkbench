## title

Voltage dividers

## summary

Two resistors in series split a voltage into a smaller one.

## overview

Put two resistors in series across a battery. The battery's voltage is shared between them. The bigger resistor gets the bigger share.

The point where the two resistors meet has a voltage somewhere between + and −. This is a **voltage divider**. It is one of the most useful ideas in electronics. Sensors, volume knobs and many other circuits use it.

A **potentiometer** is a voltage divider with a knob. Inside, it is one long resistor. A sliding contact called the **wiper** touches it somewhere along its length. Moving the wiper changes how the resistance is split, and so changes the voltage on the wiper.

## components

- **Battery**: 9 V across the potentiometer's two ends.
- **Potentiometer**: 10 kΩ, with its wiper feeding the LED.
- **Resistor**: 470 Ω, to protect the LED.
- **LED**: shows the voltage on the wiper. A higher voltage makes it brighter.

## circuit

Press **Run**, then slide the potentiometer's **Knob position**. Towards 0 %, the wiper is close to the + end and the LED is bright. Towards 100 %, the wiper gets close to the − end and the LED goes out.

## maths

With the knob at {{ pot.wiper * 100 }} %, the potentiometer is split into {{ pot.resistance * pot.wiper : Ω }} on the + side and {{ pot.resistance * (1 - pot.wiper) : Ω }} on the − side. Call them R_1 and R_2. The wiper voltage is:

$$ V_out = V_in × R_2 / (R_1 + R_2) $$

$$ V_out = {{ battery.voltage }} × {{ pot.resistance * (1 - pot.wiper) : Ω }} / ({{ pot.resistance * pot.wiper : Ω }} + {{ pot.resistance * (1 - pot.wiper) : Ω }}) = {{ battery.voltage * (1 - pot.wiper) : V }} $$

So the wiper sits at about {{ battery.voltage * (1 - pot.wiper) : V }}, before the LED draws any current. Turn the knob on the Circuit tab and these numbers follow it.

## deeper:loading

The formula assumes nothing draws current from the middle. Here the LED does, which pulls the wiper voltage down a little. Engineers call this **loading**. To keep a divider steady, make the divider's resistors much smaller than whatever it feeds, or add a buffer such as a transistor or an op-amp.
