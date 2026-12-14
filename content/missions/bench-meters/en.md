<!-- Mission 157. Words only: the circuit and checks are in bench-meters.json. -->

## title

Bench meters

## summary

Fit a test bench with meters: a moving-coil voltmeter across the supply, a digital meter for volts and amps, and a moving-coil ammeter in series with a load.

## complete

Every meter reads. The voltmeter takes a tiny current through its coil; the ammeters let the whole current through a shunt and read the small voltage across it. And the needles swing over and settle, while the digits update a few times a second.

## step:add-voltmeter

Add the **moving-coil panel voltmeter** across the battery: **+** to the **+** rail and **−** to the **−** rail. Press **Run** and watch the needle swing to 9 V, overshoot a little and settle.

## step:add-digital

Add the **digital panel meter**. Its electronics run from **VCC** to **GND**: wire them to the **+** and **−** rails. **V+** measures: wire it to **+** as well.

## step:add-load

Now a load to measure: the **moving-coil panel ammeter** from the **+** rail, then a **27 Ω power resistor**, then into the digital meter’s **LOAD** Pin, whose shunt takes the current to **GND**. Press **Run**: both meters read about a third of an amp.

## hint:needs-voltmeter

Drag the **panel voltmeter** from the **Parts** drawer.

## hint:voltmeter-not-across

A voltmeter goes across what it measures: **+** to the **+** rail, **−** to the **−** rail.

## hint:voltmeter-still

The needle doesn’t move. Press **Run**, and check its wires.

## hint:needs-digital

Drag the **digital panel meter** from the **Parts** drawer.

## hint:digital-not-powered

Wire **VCC** and **V+** to the **+** rail, and **GND** to the **−** rail.

## hint:digital-blank

The digits are dark. Press **Run**: the meter needs at least 4 V on **VCC**.

## hint:needs-ammeter

Drag the **panel ammeter** from the **Parts** drawer.

## hint:ammeter-not-in-series

An ammeter goes in series: the current flows in at its **+** from the **+** rail.

## hint:load-not-wired

The **27 Ω power resistor** goes from the ammeter’s **−** to the digital meter’s **LOAD**.

## hint:ammeter-still

No current flows. Check the path: **+** rail, ammeter, resistor, **LOAD**.

## deeper:never-across

Never put an ammeter straight across a supply. Its shunt is a tiny resistance, so a huge current would flow and burn it out.

## deeper:needle-lag

A moving-coil needle is a coil on a spring, slowed by a damper so it doesn’t swing back and forth for long. It takes about a second to settle, so it shows a steady reading, not every flicker.
