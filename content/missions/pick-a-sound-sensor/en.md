<!-- Mission 226. Words only: the circuit and checks are in pick-a-sound-sensor.json. -->

## title

Pick a sound sensor

## summary

A sound sensor module raises its output when it hears a loud noise. Use it to flash an LED on a clap.

## complete

Your clap light works. The module’s microphone listens, and OUT goes high when the sound passes its level. The LED lights while OUT is high. A knock sensor is built to hear a knock on a surface and pulls its output low instead, so its LED would go the other way round.

## step:add-module

Add a **sound sensor** module. The **Sound sensor** or the **Big sound sensor module** will do. Its VCC goes by the red wire, its GND by the black wire and its OUT by the 330 Ω resistor. Press **Run**. The room is quiet, so the LED stays dark.

## step:clap

Select the module and lower **Quietness** to 10 %, as if someone clapped. The LED lights.

## tip:clap

Select the module, then slide **Quietness** down while the Circuit runs.

## hint:needs-module

Drag a **sound sensor** module from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-plus

The module’s VCC must share a column with the red wire.

## hint:gnd-not-to-minus

The module’s GND must share a column with the black wire.

## hint:out-not-to-led

The module’s OUT must share a column with the 330 Ω resistor.

## hint:led-dark

The LED is lit, but the room is quiet. Check that OUT is not joined to the red wire.

## hint:led-lit-early

The LED is lit, but the room is quiet. Check that OUT is not joined to the red wire.

## hint:led-lit

The LED current is not right yet.

## hint:too-quiet

The LED is still dark. Select the module and lower **Quietness** to 10 %.

## deeper:sensitivity-dial

A real sound module has a small dial that sets how loud a sound must be. Here the **Quietness** Stimulus stands for the sound level: low quietness means a loud noise. The sound sensor switches at 40 %, the big one at 60 %, and the knock sensor at 20 %.
