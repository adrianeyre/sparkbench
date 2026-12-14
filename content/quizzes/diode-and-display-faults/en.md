## title

Diodes and displays gone wrong

## summary

Each Circuit should work, but one thing is wrong. Find it.

## question:guard-1n4007

A 1N4007 diode guards this LED, but the LED stays dark. What is wrong?

## hint:guard-1n4007

Look at the stripe on the diode. Which way should it face?

## explain:guard-1n4007

The 1N4007 is the wrong way round, so it blocks the current. The stripe (the cathode) must face the LED, away from the battery.

## question:guard-bat85

A BAT85 Schottky diode feeds this LED, but the LED stays dark. What is wrong?

## hint:guard-bat85

A Schottky diode is still a diode. Which way does its stripe face?

## explain:guard-bat85

The BAT85 is turned round, so it blocks the current. Turn it back and the LED lights.

## question:zener-backwards

A 5.1 V Zener diode should hold 5.1 V for the LED, but the LED stays dark. What is wrong?

## hint:zener-backwards

A Zener holds its voltage only when it is reversed: stripe towards +.

## explain:zener-backwards

The Zener is the wrong way round. Facing forward, it acts like an ordinary diode and holds only 0.7 V, which is too little for the LED. Reversed, it holds 5.1 V.

## question:anode-common-to-minus

A common-anode display’s segment a and an LED are in series, and both should glow, but they stay dark. What is wrong?

## hint:anode-common-to-minus

Where should the shared leg of a common-anode display go?

## explain:anode-common-to-minus

The shared leg is on −, but a common-anode display needs it on +. Then each segment lights when it is pulled down to − through its resistor.

## question:rgb-common-to-minus

A common-anode RGB LED’s red leg and an LED are in series, and both should glow, but they stay dark. What is wrong?

## hint:rgb-common-to-minus

Where should the shared leg of a common-anode RGB LED go?

## explain:rgb-common-to-minus

The shared leg is on −, but a common-anode LED needs it on +. With both ends on −, no current can flow.

## question:bar-loose

A bar graph segment and an LED are in series, and both should glow, but they stay dark. What is wrong?

## hint:bar-loose

Check each leg of the lit segment shares a column with a Wire.

## explain:bar-loose

The segment’s cathode leg is in a column of its own. Nothing joins it to the LED, so no current can flow through the segment.

## question:bridge-ac-open

A bridge rectifier should light the LED, but the LED stays dark. What is wrong?

## hint:bridge-ac-open

Look at the two ~ legs of the bridge.

## explain:bridge-ac-open

One ~ leg of the bridge is not joined to the supply. The bridge needs both ~ legs connected, or no current can flow through it.
