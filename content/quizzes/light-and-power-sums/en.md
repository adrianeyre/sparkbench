## title

Lasers, bulbs and MOSFET modules

## summary

Work out the currents in a laser, a bulb and an IRF520 module.

## question:laser-current

A laser diode is fed from 9 V through 220 Ω. It drops about 2.3 V. What current flows through it?

## explain:laser-current

The resistor gets 9 − 2.3 = 6.7 V, so 6.7 V ÷ 220 Ω is about 30 mA: past the 20 mA threshold, so it lases.

## question:bulb-current

A 12 V grain-of-wheat bulb is lit from a 12 V battery. Hot, its filament is about 200 Ω. What current flows once it glows?

## explain:bulb-current

Once the filament is hot, 12 V ÷ 200 Ω is about 60 mA. For a moment at switch-on, the cold filament takes several times that.

## question:irf520-five-volts

An IRF520 module’s SIG is on 5 V, and it switches a 100 Ω load from the same 5 V. What current flows through the load?

## explain:irf520-five-volts

At 5 V the MOSFET is on and drops only a little. The load gets nearly all 5 V: 5 V ÷ 100 Ω is about 50 mA.

## question:irf520-three-volts

Now SIG and the load are both on 3.3 V, as from a 3.3 V board. What current flows through the 100 Ω load?

## explain:irf520-three-volts

The IRF520 needs about 4 V to turn on well. At 3.3 V it barely conducts, so only a few milliamps flow. A 3.3 V board needs a logic-level MOSFET.
