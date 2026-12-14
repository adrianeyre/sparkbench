## title

Plant alarm faults

## summary

The soil is dry, so the alarm should sound. Find what keeps it quiet.

## question:pull-up-loose

The soil is dry, but the buzzer stays quiet. Which part is in the wrong place?

## hint:pull-up-loose

The 47 kΩ resistor should feed the transistor’s base.

## explain:pull-up-loose

One leg of the 47 kΩ resistor is in a row of its own. No current reaches the base, so the transistor never turns on.

## question:pull-up-huge

The soil is dry, but the buzzer stays quiet. Which part has the wrong value?

## hint:pull-up-huge

Read the value of the resistor above the probe.

## explain:pull-up-huge

The resistor is 10 MΩ. The probe now takes nearly all the voltage, so the base never gets enough to turn on.

## question:emitter-wrong-rail

The buzzer stays quiet. Which wire goes to the wrong rail?

## hint:emitter-wrong-rail

The transistor’s emitter must go to −.

## explain:emitter-wrong-rail

The emitter’s wire goes to the + rail, so the transistor cannot turn on.

## question:buzzer-unplugged

The buzzer stays quiet. Which wire is in the wrong place?

## hint:buzzer-unplugged

Follow the buzzer back to the + rail.

## explain:buzzer-unplugged

The buzzer’s wire is one column away from its leg. It has no supply.
