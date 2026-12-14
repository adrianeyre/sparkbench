## title

Drivers and motors gone wrong

## summary

Each Circuit should work, but one thing is wrong. Find it.

## question:kicker-flyback

A transistor should fire this 5 V solenoid when it switches on, but the Circuit shorts out. What is wrong?

## hint:kicker-flyback

Look at the diode across the solenoid. Which way should its stripe face?

## explain:kicker-flyback

The diode is the wrong way round. Its stripe must face +, so it only conducts when the coil kicks back. Turned round, it joins + to the transistor and shorts the supply.

## question:sn754410-enable

This SN754410 should turn the motor, but the motor stays still. The switch is on. What is wrong?

## hint:sn754410-enable

A bridge needs its enable Pin held high before it drives the motor.

## explain:sn754410-enable

Pin 1, the enable Pin, is not joined to +. With enable low, the chip’s outputs stay off, whatever the inputs say.

## question:tb6612-standby

This TB6612FNG should turn the motor, but the motor stays still. What is wrong?

## hint:tb6612-standby

The TB6612FNG has a Pin that switches the whole chip on or off.

## explain:tb6612-standby

STBY, the standby Pin, is not joined to +. The chip stays asleep until STBY goes high, so the motor gets nothing.

## question:l298n-ground

This L298N module should turn the motor, but nothing happens. What is wrong?

## hint:l298n-ground

A driver module needs a way back to the − side of the supply.

## explain:l298n-ground

The module’s GND Pin is not joined to the − rail. Without a ground, no current can flow through the module, so the motor does not turn.

## question:uln2803-ground

A ULN2803 should light the LED and pull in the solenoid, but both stay off. What is wrong?

## hint:uln2803-ground

The chip pulls its outputs low. Where does that current go?

## explain:uln2803-ground

Pin 9, the chip’s ground, is not joined to −. Every output switch ends at that Pin, so nothing can sink current.

## question:uln2003-led-backwards

A ULN2003 array should light this red LED, but the LED stays dark. What is wrong?

## hint:uln2003-led-backwards

Look at the LED’s legs. Which way does current flow through it?

## explain:uln2003-led-backwards

The LED is the wrong way round. Its long leg (the anode) must face the + side and its short leg the chip’s output.
