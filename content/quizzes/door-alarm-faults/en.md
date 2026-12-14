## title

Door alarm faults

## summary

The door is open, so the alarm should sound. Find what keeps it quiet.

## question:alarm-pull-up-loose

The door is open, but the alarm stays quiet. Which part is in the wrong place?

## hint:alarm-pull-up-loose

The 10 kΩ resistor should feed the transistor’s base.

## explain:alarm-pull-up-loose

One leg of the 10 kΩ resistor is in a row of its own. No current reaches the base, so the transistor stays off.

## question:alarm-sounder-unplugged

The alarm stays quiet. Which wire is in the wrong place?

## hint:alarm-sounder-unplugged

Follow the sounder’s VCC pin to the + rail.

## explain:alarm-sounder-unplugged

The sounder’s wire is one column away from its pin, so it has no supply.

## question:alarm-emitter

The alarm stays quiet. Which wire goes to the wrong rail?

## hint:alarm-emitter

Where must the transistor’s emitter go?

## explain:alarm-emitter

The emitter’s wire goes to the + rail, so the transistor cannot switch the sounder on.

## question:alarm-base-shorted

The door is open, but the alarm stays quiet. Which wire is the problem?

## hint:alarm-base-shorted

Is there a wire that acts like a closed reed switch?

## explain:alarm-base-shorted

This wire joins the base to −, just like a closed reed switch. The alarm thinks the door is shut.
