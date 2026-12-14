<!-- Mission 47. Words only: the circuit and checks are in door-sensor-override.json. -->

## title

Door sensor with override

## summary

A reed switch closes when a magnet comes near. Add a switch beside it to light the LED anyway.

## complete

Your light works two ways. The reed switch closes when the magnet is near. The toggle switch beside it is a second path. Either one can light the LED: that is an OR.

## step:add-reed

Add a **reed switch** from the red wire to the LED’s resistor. Press **Run**. Select it and slide **Magnet distance** down to 5 mm. The contacts snap shut and the LED lights.

## step:add-override

Add a **toggle switch** right beside the reed switch, joining the same two columns. Slide **Magnet distance** back up to 50 mm. Then tick **Switch on** for the toggle switch and press **Run**.

## hint:needs-reed

Drag a reed switch from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:reed-not-in-loop

The reed switch, resistor and LED must make one loop: + rail, reed switch, resistor, LED, − rail.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LED is off. Bring the magnet close: set **Magnet distance** to 5 mm, or switch on the override.

## hint:override-not-beside-reed

The toggle switch must join the same two columns as the reed switch, so it is in parallel.

## hint:override-off

Select the toggle switch and tick **Switch on**.

## deeper:reed

A reed switch is two thin iron strips sealed in glass. A magnet turns them into tiny magnets too, so they pull together. Burglar alarms put the magnet on the door and the reed switch on the frame.
