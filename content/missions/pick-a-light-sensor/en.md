<!-- Mission 219. Words only: the circuit and checks are in pick-a-light-sensor.json. -->

## title

Pick a light sensor

## summary

An LDR lets more current through the brighter the light. Use any LDR to make an LED glow in daylight.

## complete

Your LDR works as a light switch. In the dark it has a very high resistance, so hardly any current reaches the LED. In bright light its resistance drops to a few hundred ohms, and the LED glows. A GL5516 and a GL5539 do the same job, but the GL5539 starts at a higher resistance.

## step:add-ldr

Add an **LDR**. Any of them will do: the **Light sensor (LDR)**, the **LDR (GL5516)** or the **LDR (GL5539)**. One leg goes by the red wire and the other by the 330 Ω resistor. Press **Run**, then select the LDR and set its **Light level** to 1 lx, as if it were night. The LED stays dark.

## step:shine-light

Now it is day. Select the LDR and raise its **Light level** to 1000 lx. The LED glows.

## tip:shine-light

Select the LDR, then slide **Light level** up while the Circuit runs.

## hint:needs-ldr

Drag an **LDR** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:ldr-not-in-loop

The LDR, the resistor and the LED must make one loop from the red wire to the black wire. Put one LDR leg by the red wire and the other by the resistor.

## hint:led-dark

The LED is lit, but it should be dark. Select the LDR and set **Light level** to 1 lx.

## hint:too-bright

The LED is lit, but it should be dark. Select the LDR and set **Light level** to 1 lx.

## hint:led-lit

The LED current is not right yet.

## hint:still-dark

The LED is still dark. Select the LDR and raise **Light level** while the Circuit runs.

## deeper:ldr-curve

An LDR is a slice of material whose resistance falls as light frees more charge carriers. The fall is steep: ten times more light cuts the resistance by about three to four times. A GL5516 is about 7 kΩ at 10 lx. A GL5539 is about 50 kΩ at 10 lx, so it needs more light before the LED glows.
