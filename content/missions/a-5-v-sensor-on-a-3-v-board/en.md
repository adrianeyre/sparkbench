<!-- Mission 334. Words only: the circuit and checks are in a-5-v-sensor-on-a-3-v-board.json. -->

## title

A 5 V sensor on a 3.3 V board

## summary

A parking sensor runs on 5 V, but the Pico-style board’s Pins take only 3.3 V. A TXS0108 level shifter lets them talk safely.

## complete

The board hears the sensor, and no Pin sees 5 V. The TXS0108 turns the 3.3 V trigger into 5 V on its B side, and turns the 5 V echo into 3.3 V on its A side.

## step:add-shifter

The sensor, the LED and the board’s **Python** Program are ready. Select the board to read it.

Add the **TXS0108 level shifter** between them. Its low side: **VA** to **3V3**, **A1** to **GP14** (trigger) and **A2** to **GP15** (echo). Its high side: **VB** to **VBUS** (5 V), **B1** to the sensor’s **Trig** and **B2** to its **Echo**. **GND** goes to **GND**, and **OE** to **GP17**.

## step:park

Press **Run** and open the **Serial monitor**: it says 100 cm. Now park closer: select the sensor and set its **Distance** to **10 cm**. The board prints **Distance: 10 cm** and the LED lights.

## tip:park

Press **Run**, then select the sensor and set **Distance** to 10 cm.

## hint:needs-shifter

Drag a **TXS0108 level shifter** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:shifter-not-powered

The shifter needs both supplies: **VA** to **3V3**, **VB** to **VBUS** and **GND** to **GND**.

## hint:low-side-not-wired

Wire **A1** to **GP14**, **A2** to **GP15** and **OE** to **GP17**.

## hint:high-side-not-wired

Wire **B1** to the sensor’s **Trig** and **B2** to its **Echo**.

## hint:not-closer

The board doesn’t print **Distance: 10 cm** yet. Keep it running and set the sensor’s **Distance** to 10. If it says “No echo”, check **OE** and the B side.

## deeper:two-sides

VA sets the low side’s voltage and VB the high side’s, so the TXS0108 can join 1.8 V to 3.3 V, or 3.3 V to 5 V. Each channel works both ways and finds out which side is talking by itself.

## deeper:output-enable

While OE is LOW, every channel is cut off. A board can hold OE LOW while it starts up, so nothing gets a half-made signal.
