<!-- Mission 290. Words only: the circuit and checks are in menu-with-two-pads.json. -->

## title

Menu with two pads

## summary

A 5-way switch uses a Pin for each way. An AD keypad puts five buttons on a single analog Pin.

## complete

The board named each button you pressed. The 5-way switch needed five Pins and a common wire. The AD keypad needed only one Pin: each button makes its own voltage, and the board tells them apart by the reading.

## step:add-ad

A **microcontroller** board with a yellow LED is on the board. Add an **AD keypad**. Wire its OUT Pin to the board’s A0 Pin, its **+** Pin to the 5V Pin, and its GND Pin to the black wire. Press **Run**, select the keypad and press **Button 3**.

## step:add-nav

Add a **5-way switch**. Wire its COM Pin to the black wire. Wire its UP, DWN, LFT, RHT and MID Pins to the board’s pins 2, 3, 4, 5 and 6. Press **Run**, select the switch and push **Up**.

## hint:needs-ad

Drag an **AD keypad** from the **Parts** drawer onto the bench.

## hint:out-not-on-a0

The keypad’s OUT Pin must join the board’s A0 Pin.

## hint:vcc-not-on-5v

The keypad’s + Pin must join the board’s 5V Pin.

## hint:ad-gnd-not-to-minus

The keypad’s GND Pin must join the black wire.

## hint:button-not-seen

The board has not seen “Button 3”. Press **Run**, then select the keypad and press **Button 3**.

## hint:needs-nav

Drag a **5-way switch** from the **Parts** drawer onto the bench.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:com-not-to-minus

The switch’s COM Pin must join the black wire.

## hint:up-not-on-pin

The switch’s UP Pin must join the board’s pin 2.

## hint:mid-not-on-pin

The switch’s MID Pin must join the board’s pin 6.

## hint:up-not-seen

The board has not seen “Up”. Press **Run**, then select the switch and push **Up**.

## deeper:ladder-of-voltages

Inside the AD keypad, a string of resistors sits between the supply and the OUT Pin. Each button taps the string at a different place, so each makes its own voltage. One analog Pin can tell five buttons apart. The cost is that two buttons pressed together give a muddled reading.
