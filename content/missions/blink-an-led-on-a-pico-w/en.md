<!-- Mission 316. Words only: the circuit and checks are in blink-an-led-on-a-pico-w.json. -->

## title

Blink an LED on a Pico W

## summary

A Pico W-style board has Wi-Fi, and its own little LED hangs off the Wi-Fi chip. Wire a second LED to pin GP15 and watch the two take turns.

## complete

The two LEDs take turns. The Program on the Pico W sets its own LED and pin GP15 in opposite ways every half second. The own LED has no pin number: it sits on the Wi-Fi chip, so MicroPython calls it Pin("LED"). Your LED needs a resistor, because a pin has no way to limit its own current.

## step:add-led

The **Pico W-style board** is on the Bench with its Program loaded. Select it and read the Program. Add a **resistor** from pin **GP15** to an **LED**’s long leg. Put the LED’s short leg in the column of the board’s **GND** pin. Press **Hint** to see where they go.

## step:run

Press **Run**. Watch your LED and the little one on the board. They take turns.

## tip:run

Press **Run** and watch the two LEDs take turns.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:needs-resistor

Drag a **resistor** from the **Parts** drawer.

## hint:led-not-wired

The resistor and LED must make one path from the board’s **GP15** pin to its **GND** pin. The LED’s long leg (the anode) must face the resistor.

## hint:led-dark

Press **Run** and wait a second. The LED glows while the board holds GP15 high.

## deeper:why-resistor

A pin on the board gives 3.3 V. A red LED drops about 2 V, so the resistor takes the rest:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

That is bright enough and safe. A pin cannot give much more than 12 mA, so the resistor also keeps the board happy.
