<!-- Mission 5. Words only: the circuit and checks are in charge-a-capacitor.json. -->

## title

Charge and discharge a capacitor

## summary

Fill a capacitor through a resistor, then empty it through another.

## complete

You filled a capacitor and emptied it again. It filled fast at first, then slower and slower. It emptied the same way. That curve is how every capacitor charges.

## step:add-capacitor

A capacitor stores charge, a bit like a tiny rechargeable battery. Put a **capacitor** where the two resistors' columns meet the black wire. Its − leg, marked with a stripe, goes in the black wire's column.

## step:charge

Press **Run**. Then turn on the **left switch**, the one joined to the red wire. Watch the capacitor's voltage climb. It takes a few seconds.

## tip:charge

Press **Run**. Click the switch on the left to turn it on. Keep the right switch off. Open the **Multimeter** and put its probes either side of the capacitor to watch it fill.

## step:discharge

The capacitor is charged. Now turn the left switch **off** and the **right switch** **on**. The capacitor empties through the right-hand resistor.

## tip:discharge

Click the left switch to turn it off. Then click the right switch to turn it on. Wait a few seconds.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:capacitor-minus

The capacitor's − leg must be in the black wire's column. Is it the wrong way round?

## hint:capacitor-plus

The capacitor's + leg must share a column with the end of the left resistor.

## hint:not-charged

The capacitor isn't charged yet.

## hint:still-charging

Still charging. Is the left switch on and the right switch off? Give it a few seconds.

## hint:discharge-switch-off

Turn on the right switch, so the capacitor can empty through the right-hand resistor.

## hint:not-discharged

The capacitor isn't empty yet.

## hint:still-discharging

Still emptying. Is the left switch off? Give it a few seconds.

## deeper:time-constant

How fast a capacitor fills depends on the resistor and the capacitor. Multiply them to get the **time constant**, written τ (the Greek letter tau):

$$ τ = R × C = 10000 × 0.0001 = 1 $$

So here τ is 1 second. After one τ, the capacitor is 63% full. After about 2.3 τ it is 90% full, and after 5 τ it is all but full. Emptying follows the same curve. A bigger resistor or capacitor makes everything slower.
