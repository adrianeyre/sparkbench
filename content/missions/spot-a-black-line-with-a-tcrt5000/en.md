<!-- Mission 240. Words only: the circuit and checks are in spot-a-black-line-with-a-tcrt5000.json. -->

## title

Spot a black line with a TCRT5000

## summary

A TCRT5000 shines infrared at the ground and watches what bounces back. A black line sends less back.

## complete

Your line detector works. The TCRT5000 has an infrared LED and a phototransistor side by side. White ground bounces a lot of light back, so the phototransistor conducts and the LED stays off. A black line bounces little back, the phototransistor stops, and the NPN transistor lights the LED.

## step:add-sensor

Add a **TCRT5000 reflective sensor**. Its A leg goes to the 220 Ω resistor and its K leg by the black wire. Its C leg goes to the 10 kΩ pull-up resistor and its E leg by the black wire. Press **Run**. The ground is white, so the LED stays dark.

## step:cross-the-line

Select the sensor and slide **Surface below** down to 5, almost black. Little light bounces back, and the LED comes on.

## tip:cross-the-line

Select the sensor, then slide **Surface below** down while the Circuit runs.

## hint:needs-sensor

Drag a **TCRT5000 reflective sensor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:k-not-to-minus

The sensor’s K leg must share a column with the black wire.

## hint:e-not-to-minus

The sensor’s E leg must share a column with the black wire.

## hint:sensor-not-in-loop

The sensor’s legs must meet the resistors: A goes to the 220 Ω resistor and C to the 10 kΩ one.

## hint:led-dark

The LED is lit, but the ground is white. Check the sensor’s legs.

## hint:led-lit-early

The LED is lit, but the ground is white. Check the sensor’s legs.

## hint:led-lit

The LED current is not right yet.

## hint:surface-still-white

The LED is still dark. Select the sensor and slide **Surface below** down towards black.

## deeper:distance-matters

The sensor works best about 2 or 3 mm from the surface. Lift it higher and less light comes back, even from white paper. That is why line-following robots fix the sensors low, just above the ground.
