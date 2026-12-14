<!-- Mission 60. Words only: the circuit and checks are in clap-light.json. -->

## title

Clap light

## summary

A sound sensor switches its output high when it hears a loud noise.

## complete

Your clap light works. The sound sensor’s output goes high while it is loud. It can light two LEDs at once, each with its own resistor.

## step:add-sensor

Add a **sound sensor**. VCC goes to the red wire, GND to the black wire, and OUT to the column with the two resistors. Press **Run**. The room is quiet, so the LED stays dark.

## step:add-second-led

Add a red **LED** from the free resistor to the black wire. Press **Run**. Then select the sound sensor and lower **Quietness** to 20 %, like a loud clap. Both LEDs light.

## hint:needs-sensor

Drag a sound sensor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-plus

The sensor’s VCC leg must share a column with the red wire.

## hint:gnd-not-to-minus

The sensor’s GND leg must share a column with the black wire.

## hint:led-on-when-quiet

The LED is lit, but the room is quiet. Check that OUT is not joined to the + side.

## hint:needs-two-leds

You need a second LED. Drag one from the **Parts** drawer.

## hint:red-not-on-out

The new LED must make a chain with the free resistor from OUT to the − side. Its long leg faces the resistor.

## hint:led-current

The LEDs are not doing what they should yet.

## hint:still-quiet

The LEDs are dark. Make a noise: select the sensor and lower **Quietness** below 40 % while the Circuit runs.

## deeper:from-sound-to-switch

Inside the module a microphone turns sound into a small wobbling voltage. A comparator checks it against a level that a tiny knob sets. Loud enough, and the output switches high. It switches back once the room is quieter than 50 %, so it does not flicker.
