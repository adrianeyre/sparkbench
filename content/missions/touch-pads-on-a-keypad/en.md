<!-- Mission 233. Words only: the circuit and checks are in touch-pads-on-a-keypad.json. -->

## title

Touch pads on a keypad

## summary

An MPR121 senses a finger near any of twelve pads with no moving parts. A board lists the pads you touch.

## complete

Your touch keypad works. The MPR121 chip senses the tiny change in each pad when a finger comes near. The board asks it over I2C which pads are touched, prints each pad’s number and lights the LED while any pad is touched.

## step:add-led

The **touch keypad (MPR121)** is already on the Bench, wired to the board: VCC to **3V3**, SDA to **A4** and SCL to **A5**. Add a red **LED** and a 220 Ω resistor to show a touch. The resistor goes from the board’s **D13** Pin to the LED’s long leg. The short leg goes by the black wire.

## step:touch-a-pad

Press **Run**. Select the keypad and press **Touch pad 5**. The board prints that the pad was touched, and the LED lights.

## tip:touch-a-pad

Press **Run**, then select the keypad and press **Touch pad 5**.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:keypad-sda-not-on-a4

The keypad’s SDA Wire must reach the board’s **A4** Pin. It is already wired: do not move it.

## hint:led-not-on-d13

The resistor and the LED must make a chain from the board’s **D13** Pin to the black wire. The LED’s long leg faces the resistor.

## hint:no-touch

The board has not seen a touch. Press **Run**, then press **Touch pad 5**.

## hint:led-lit

The LED current is not right yet.

## hint:no-touch-seen

The LED is dark. Press **Run**, select the keypad and press **Touch pad 5**.

## deeper:capacitive-touch

A finger near a pad adds a tiny bit of capacitance to it. The MPR121 charges and discharges each pad many times a second and notices the change. Nothing needs to press down, and the pad can sit behind a thin layer of plastic.
