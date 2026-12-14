## title

FET family differences

## summary

Parts in one family do the same job in different amounts. Predict how much each one passes.

## question:j201-current

A J201 JFET has its gate joined to its source. It feeds an LED from 9 V. Its I_DSS is about 0.6 mA. What current flows through the LED?

## explain:j201-current

With its gate on its source, a JFET passes its I_DSS, whatever the voltage. For the J201 that is about 0.6 mA, a little more with a few volts across it.

## question:2n5457-current

Now a 2N5457 takes its place, again with its gate on its source. Its I_DSS is about 3 mA. What current flows through the LED?

## explain:2n5457-current

The 2N5457 has a wider channel than the J201, so it passes about five times as much: about 3 mA.

## question:irf540n-from-5v

An IRF540N switches a 60 Ω solenoid from 9 V, about 0.15 A. Its gate gets 4.5 V, so its resistance is about 0.13 Ω. What voltage is left across it (at its drain)?

## explain:irf540n-from-5v

V = I × R = 0.15 A × 0.13 Ω, about 0.02 V. That is twice what it would be with 9 V on its gate.

## question:irlz44n-from-5v

An IRLZ44N takes the IRF540N’s place. It is a logic-level MOSFET: from 4.5 V its resistance is about 0.027 Ω. What voltage is left across it now?

## explain:irlz44n-from-5v

V = I × R = 0.15 A × 0.027 Ω, about 0.004 V. A logic-level MOSFET is fully on from a 5 V pin, so it wastes far less as heat.

## question:2n7000-from-9v

A 2N7000 switches the same 60 Ω solenoid from 9 V, about 0.15 A. Its gate gets 9 V, so its resistance is about 1.3 Ω. What voltage is left across it (at its drain)?

## explain:2n7000-from-9v

V = I × R = 0.15 A × 1.3 Ω, about 0.19 V. The 2N7000 is a small MOSFET: it has far more resistance than the big ones, and it takes at most 200 mA.

## question:bs170-two-coils

Now a BS170 switches two of these solenoids side by side, about 0.3 A. That is too much for a 2N7000, but the BS170 takes 500 mA. Its resistance is the same, about 1.3 Ω. What voltage is left across it?

## explain:bs170-two-coils

V = I × R = 0.3 A × 1.3 Ω, about 0.39 V. The BS170 is the same inside as the 2N7000, but it takes more current. Its legs are the 2N7000’s the other way round, so turn it round if you swap one for the other.

## question:ao3400-from-2v5

An AO3400 on a breakout switches one solenoid, about 0.15 A. Its gate gets just 2.5 V. It is a logic-level MOSFET, so its resistance is about 0.05 Ω. What voltage is left across it?

## explain:ao3400-from-2v5

V = I × R = 0.15 A × 0.05 Ω, about 0.007 V. The AO3400 is fully on from 2.5 V, so a 3.3 V board can drive it. An IRF540N would stay off.

## question:irf9540-high-side

An IRF9540 is a P-channel MOSFET. Its source is on 9 V and the solenoid goes from its drain to −. Its gate is pulled down to 0 V, 9 V below its source, so it is on at about 0.22 Ω. What voltage is at its drain?

## explain:irf9540-high-side

It drops 0.15 A × 0.22 Ω, about 0.03 V, so its drain sits at about 8.97 V. A P-channel MOSFET switches the + side of a load: pull its gate below its source to turn it on.
