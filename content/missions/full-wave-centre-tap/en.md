<!-- Mission 372. Words only: the circuit and checks are in full-wave-centre-tap.json. -->

## title

Full-wave rectifier from a centre tap

## summary

Old radios made DC from the mains with a transformer and two diodes. Build their power supply from a centre-tapped transformer.

## complete

Each diode passes one half of the wave from its end of the secondary, and the centre tap brings both halves back. The capacitor is topped up twice every cycle, so the LED gets a steady supply.

## step:add-transformer

The generator makes 50 Hz AC, like the mains but safe. Add the **Centre-tapped transformer** with its primary, P1 and P2, across the generator, and its centre tap, CT, on −.

## step:add-diodes

Add a **Diode** from each end of the secondary, S1 and S2, to the capacitor’s + leg. Their stripes face the capacitor.

## step:run-it

Press **Run**: the LED glows steadily, and the capacitor holds about 7 V.

## tip:run-it

Press **Run** and select the capacitor to see its voltage.

## hint:needs-transformer

Drag a **Centre-tapped transformer** from the **Parts** drawer.

## hint:primary-not-on-generator

The transformer’s P1 must reach the generator’s red + lead.

## hint:centre-tap-not-on-minus

Join the transformer’s centre tap, CT, to −.

## hint:needs-diodes

Drag two **Diodes** from the **Parts** drawer.

## hint:diode-not-on-s1

One diode’s plain end goes to S1.

## hint:diode-not-on-s2

The other diode’s plain end goes to S2.

## hint:diodes-not-joined

Both diodes’ striped ends go to the capacitor’s + leg.

## hint:no-dc

The capacitor isn’t charged yet. Check the diodes face the right way, then **Run** for a moment.

## deeper:two-versus-four

A bridge rectifier uses four diodes and the whole secondary. A centre tap needs only two, but each half of the winding works only half the time, so it needs twice the turns.
