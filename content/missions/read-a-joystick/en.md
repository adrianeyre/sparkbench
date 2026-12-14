<!-- Mission 288. Words only: the circuit and checks are in read-a-joystick.json. -->

## title

Read a joystick

## summary

A thumb joystick is two potentiometers and a button. A board reads where the stick is.

## complete

The board read your stick. At rest each side sits near the middle, about 512. Pushed all the way to one end it reads about 1023. The stick is two potentiometers, one for left and right and one for up and down. Pressing the stick in is a button.

## step:add-stick

A **microcontroller** board with a red and a green LED is on the board. Add a **joystick**. Wire its VRx and VRy Pins to the board’s A0 and A1 Pins, and its SW Pin to pin 2. Wire its **+5V** Pin to the board’s 5V Pin, and its GND Pin to the black wire.

## step:press-stick

Press **Run** and open the **Serial monitor**. The board prints X and Y, both near 512. Select the joystick and use **Press and hold**. The board adds the word “pressed”.

## tip:press-stick

Press **Run**. Open the **Serial monitor**. Press the stick in.

## hint:needs-stick

Drag a **joystick** from the **Parts** drawer onto the bench.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:vrx-not-on-a0

The joystick’s VRx must join the board’s A0 Pin.

## hint:vry-not-on-a1

The joystick’s VRy must join the board’s A1 Pin.

## hint:sw-not-on-pin

The joystick’s SW must join the board’s pin 2.

## hint:vcc-not-on-5v

The joystick’s +5V Pin must join the board’s 5V Pin.

## hint:gnd-not-to-minus

The joystick’s GND Pin must join the black wire.

## hint:press-not-seen

The board has not seen the press. Press **Run**, then select the joystick and use **Press and hold**. Check the five wires.

## deeper:two-pots

Each axis is a 10 kΩ potentiometer with the stick on its wiper. Centred, the wiper sits at half the supply, so the board reads about 512 out of 1023. Push the stick one way and the voltage rises. Push it the other way and it falls.
