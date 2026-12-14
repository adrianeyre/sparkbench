<!-- Mission 254. Words only: the circuit and checks are in a-steady-rail.json. -->

## title

A steady rail

## summary

A regulator turns a high, wobbly voltage into a steady lower one. Build a rail from an 18 V supply.

## complete

The regulator dropped 18 V to a steady lower voltage, and the LED lit from it. A 7805 gives 5 V, a 7812 gives 12 V and an AMS1117 gives 3.3 V. The extra voltage turns into heat in the regulator. The two capacitors smooth out the bumps.

## step:add-regulator

The supply gives 18 V. Add a **regulator**. Any of them will do, such as the **7805**, the **7812** or the **AMS1117**. Wire its **IN** leg to the + rail and its **GND** leg to the − rail. Leave **OUT** free.

## step:add-lamp

Add a **resistor** and a **red LED** after the **OUT** leg. Set the resistor to 1 kΩ. Put the LED’s short leg on the − rail. Press **Run**. The LED lights, and the output sits well below 18 V.

## step:add-capacitors

Add two **63 V electrolytic capacitors** to smooth the rail. The 18 V would be too much for a small 16 V one. Put one across **IN** and **GND**, and one across **OUT** and **GND**. Their long legs go to the higher voltage. Set the one on **IN** to 100 µF and the one on **OUT** to 1 µF. Press **Run**.

## hint:needs-regulator

Drag a **regulator** from the **Parts** drawer onto the board.

## hint:input-not-wired

The regulator’s **IN** leg must go to the + rail.

## hint:ground-not-wired

The regulator’s **GND** leg must go to the − rail.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-led

Add an **LED** after the regulator’s **OUT** leg.

## hint:output-voltage

The regulator’s output isn’t right. Check its three legs are wired.

## hint:output-low

Hardly any voltage comes out. Check **IN** is on the + rail and **GND** is on the − rail.

## hint:output-high

The output is as high as the supply. Check **OUT** is the leg that feeds the LED.

## hint:led-current

The LED’s current isn’t right. Is the resistor set to 1 kΩ?

## hint:led-dark

The LED is dark. Is it the right way round, and wired to the **OUT** leg?

## hint:needs-capacitors

Add two **capacitors**, one on each side of the regulator.

## hint:cap-not-wired

Each capacitor’s short leg goes to the − rail.

## deeper:wasted-heat

A linear regulator burns off what it does not use. A 7805 on 18 V drops 13 V. With 100 mA flowing, that is 13 × 0.1 = 1.3 W of heat. That is why a big drop wastes energy and gets hot.

## deeper:dropout

A regulator needs its input a little above its output to work. A 7805 needs about 7 V in. Low-dropout regulators such as the LM2940, LP2950 and AMS1117 manage with much less.
