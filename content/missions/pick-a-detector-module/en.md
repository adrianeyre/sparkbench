<!-- Mission 227. Words only: the circuit and checks are in pick-a-detector-module.json. -->

## title

Pick a detector module

## summary

A flame, line, IR obstacle or reed module pulls its OUT pin low when it senses something. Light an LED with it.

## complete

Your detector works. The module keeps OUT high while it senses nothing, so the LED has no current. When it senses something, it pulls OUT low. That lets the current flow from the red wire through the resistor and the LED into the module. A flame sensor, a line tracking sensor, an IR obstacle sensor and a reed switch module all work this way. The gas, heat, water, light and touch modules work the other way up.

## step:add-module

Add a **detector module**. A **Flame sensor module** is a good choice. A **Line tracking sensor**, an **IR obstacle sensor** or a **Reed switch module** works the same way. Its VCC goes by the red wire, its GND by the black wire and its OUT by the LED’s short leg. Press **Run**. It senses nothing, so the LED stays dark.

## step:sense-something

Select the module and bring **Obstacle distance** down to 10 cm, as if a flame were close. The module pulls OUT low and the LED lights.

## tip:sense-something

Select the module, then change its Stimulus while the Circuit runs. For a flame sensor, slide **Obstacle distance** down.

## hint:needs-module

Drag a **detector module** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-plus

The module’s VCC must share a column with the red wire.

## hint:gnd-not-to-minus

The module’s GND must share a column with the black wire.

## hint:out-not-to-led

The module’s OUT must share a column with the LED’s short leg.

## hint:led-dark

The LED is lit, but the module senses nothing. Check that the LED’s short leg is on OUT, not on the black wire.

## hint:led-lit-early

The LED is lit, but the module senses nothing. Check that the LED’s short leg is on OUT, not on the black wire.

## hint:led-lit

The LED current is not right yet.

## hint:senses-nothing

The LED is still dark. Select the module and bring **Obstacle distance** down to 10 cm.

## deeper:open-collector-style

Each module has a small resistor that holds OUT high, and a switch that joins OUT to ground when it senses something. The LED sits between the red wire and OUT, so it lights only when the switch pulls OUT down. The gas, heat, water, light and touch modules do the opposite. They hold OUT low at rest and push it high when they sense something. For those, the LED goes between OUT and the black wire.
