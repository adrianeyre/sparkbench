<!-- Mission 239. Words only: the circuit and checks are in sense-ir-light-with-a-phototransistor.json. -->

## title

Sense IR light with a phototransistor

## summary

An IR phototransistor lets current flow when infrared light hits it. Use one to light an LED when the IR goes dark.

## complete

Your IR detector works. Infrared light on the phototransistor lets current pass from its C leg to its E leg, so C stays low. Cut the infrared and it stops conducting. C rises, and the NPN transistor turns on the LED.

## step:add-photo

Add an **IR phototransistor**. Its C leg goes to the column where the two 10 kΩ resistors meet. Its E leg goes by the black wire. Press **Run**. The IR light is bright, so the LED stays dark.

## step:cut-the-ir

Select the phototransistor and slide **IR light** down to 0.01 mW/cm². The LED comes on.

## tip:cut-the-ir

Select the phototransistor, then slide **IR light** down while the Circuit runs.

## hint:needs-photo

Drag an **IR phototransistor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:photo-not-in-loop

No current flows through the phototransistor. Its C leg must share a column with the two 10 kΩ resistors, and its E leg with the black wire.

## hint:e-not-to-minus

The phototransistor’s E leg must share a column with the black wire.

## hint:led-dark

The LED is lit, but the IR light is bright. Check the phototransistor’s legs.

## hint:led-lit-early

The LED is lit, but the IR light is bright. Check the phototransistor’s legs.

## hint:led-lit

The LED current is not right yet.

## hint:ir-still-bright

The LED is still dark. Select the phototransistor and slide **IR light** down to 0.01 mW/cm².

## deeper:invisible-light

Your eyes cannot see infrared light, but a phototransistor can. Light on its base region makes a current, which is amplified like the current into a transistor’s base. It is used in remote controls, line sensors and break-beam alarms.
