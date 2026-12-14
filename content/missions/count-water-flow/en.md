<!-- Mission 237. Words only: the circuit and checks are in count-water-flow.json. -->

## title

Count water flow

## summary

A water-flow sensor’s little wheel makes a pulse for each turn. A board counts the pulses to find the flow.

## complete

Your flow meter works. Water spins a wheel in the YF-S201, and a sensor inside makes one pulse for each turn. The board counts the pulses with an interrupt on pin 2. It makes 7.5 pulses a second for each litre a minute, so the board divides to print the flow.

## step:add-led

The **water-flow sensor (YF-S201)** is already on the Bench, wired to the board: OUT to **D2**. Add a red **LED** and a 220 Ω resistor to show flowing water. The resistor goes from the board’s **D13** Pin to the LED’s long leg. The short leg goes by the black wire.

## step:turn-on-the-tap

Press **Run** and open the **Serial monitor**. Select the sensor and raise **Water flow** to 6 L/min. The board prints the flow and the LED lights while water runs.

## tip:turn-on-the-tap

Press **Run**, then select the sensor and raise **Water flow**.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:out-not-on-d2

The sensor’s OUT Wire must reach the board’s **D2** Pin. It is already wired: do not move it.

## hint:led-not-on-d13

The resistor and the LED must make a chain from the board’s **D13** Pin to the black wire. The LED’s long leg faces the resistor.

## hint:no-flow

The board has not counted 6 L/min yet. Press **Run** and wait a few seconds.

## hint:led-lit

The LED current is not right yet.

## hint:tap-closed

The LED is dark. Select the sensor and raise **Water flow** while the Circuit runs.

## deeper:hall-wheel

A magnet sits on the wheel inside the sensor. A Hall-effect chip feels it pass once for each turn and makes a pulse. Counting pulses is a job for an interrupt: the board stops what it is doing for a moment to add one.
