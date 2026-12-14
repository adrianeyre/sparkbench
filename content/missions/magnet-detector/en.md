<!-- Mission 55. Words only: the circuit and checks are in magnet-detector.json. -->

## title

Magnet detector

## summary

A Hall-effect sensor feels a magnet with no moving parts. Use it to light an LED.

## complete

Your magnet detector works. The Hall-effect sensor switches its output high when a magnet is close. It has no contacts to wear out, so it is used in bikes, phones and doors.

## step:add-sensor

Add a **Hall-effect sensor**. Its VCC leg goes to the red wire, GND to the black wire, and OUT to the resistor. Press **Run**. No magnet is near, so OUT stays low.

## step:add-led

Add an **LED** from the resistor to the black wire. Press **Run**. Then select the sensor and slide **Magnet distance** down to 5 mm. The LED lights.

## hint:needs-sensor

Drag a Hall-effect sensor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-plus

The sensor’s VCC leg must share a column with the red wire.

## hint:gnd-not-to-minus

The sensor’s GND leg must share a column with the black wire.

## hint:out-high

OUT is high, but no magnet is near. Check that OUT is not joined to the + side, and that **Magnet distance** is large.

## hint:led-not-on-out

The resistor and the LED must make a chain from the sensor’s OUT leg to the − side. The LED’s long leg faces the resistor.

## hint:led-current

The LED current is not right yet.

## hint:magnet-far

The LED is dark. Bring the magnet close: slide **Magnet distance** below 10 mm while the Circuit runs.

## deeper:hall-effect

A magnetic field pushes the moving charges in a thin slice of metal to one side. That makes a tiny voltage across the slice: the **Hall voltage**. The module amplifies it and compares it with a set level. It switches on at 10 mm and only switches off again past 15 mm. That gap stops the output flickering when the magnet sits right at the edge.
