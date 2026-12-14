<!-- Mission 225. Words only: the circuit and checks are in pick-a-motion-sensor.json. -->

## title

Pick a motion sensor

## summary

A PIR or a mini PIR module raises its output when something warm moves close by. Light an LED with it.

## complete

Your motion light works. When nothing moves, the module’s OUT pin stays low. When someone comes within range, OUT goes high and the LED lights. A PIR senses body heat as it moves.

## step:add-module

Add a **motion sensor** module. The **PIR motion sensor** or the **Mini PIR sensor** will do. Its VCC goes by the red wire, its GND by the black wire and its OUT by the 330 Ω resistor. Press **Run**. Nobody is near, so the LED stays dark.

## step:someone-comes

Select the module and bring **Obstacle distance** down to 100 cm, as if someone walked up. The LED lights.

## tip:someone-comes

Select the module, then slide **Obstacle distance** down while the Circuit runs.

## hint:needs-module

Drag a **motion sensor** module from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vcc-not-to-plus

The module’s VCC must share a column with the red wire.

## hint:gnd-not-to-minus

The module’s GND must share a column with the black wire.

## hint:out-not-to-led

The module’s OUT must share a column with the 330 Ω resistor.

## hint:led-dark

The LED is lit, but nobody is near. Check that OUT is not joined to the red wire.

## hint:led-lit-early

The LED is lit, but nobody is near. Check that OUT is not joined to the red wire.

## hint:led-lit

The LED current is not right yet.

## hint:nobody-near

The LED is still dark. Select the module and bring **Obstacle distance** down to 100 cm.

## deeper:three-kinds

A PIR (passive infrared) sensor watches for a warm body that moves across its view. The mini PIR does the same in a smaller case. The RCWL-0516 radar module is different: it sends out radio waves and listens for movement in what bounces back, so it sees through thin walls and plastic, which a PIR cannot.
