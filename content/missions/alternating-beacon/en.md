<!-- Mission 73. Words only: the circuit and checks are in alternating-beacon.json. -->

## title

Alternating beacon

## summary

One 555 output can flash two LEDs in turn, like the lights on a police car.

## complete

Your beacon flashes red, then blue, then red. When the output is high, it pushes current into the red LED. When it is low, it pulls current through the blue LED from the + side.

## step:add-red

The 555 is set up to flash. Add an **LED** from the 470 Ω resistor on its output to the − side. Its long leg goes by the resistor.

## step:add-blue

Now add a second **LED** the other way. Its long leg goes by the resistor from the + side. Its short leg goes to the 555’s output. Select it and set its **Colour** to blue. Press **Run** and watch the two LEDs take turns.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:red-not-on-output

The first LED must make a chain with the resistor on the 555’s output (Pin 3), down to −.

## hint:needs-blue

Add a second LED and set its **Colour** to blue.

## hint:blue-not-to-output

The blue LED goes from the resistor on the + side to the 555’s output. Its short leg (the cathode) must be on the output.

## hint:keep-running

Keep it running for a few seconds so you can see both LEDs flash.

## hint:never-on

The blue LED hasn’t come on. Check which way round it is.

## hint:never-off

The blue LED stays on. Check that its short leg joins the 555’s output.

## deeper:source-and-sink

A 555 output can **source** current (push it out when high) and **sink** current (pull it in when low), up to about 200 mA either way. Many logic chips can do the same. One output, two loads, opposite times: that’s a cheap way to make a two-colour flasher.
