## title

Display and meter faults

## summary

Digits that stay dark, a nixie that burns out and an ammeter in the wrong place. Find the one mistake in each.

## question:anode-as-cathode

This is a common-anode display. Segment a of its first digit should light. Which wire is wrong?

## hint:anode-as-cathode

Common anode: which way do all the LEDs inside face?

## explain:anode-as-cathode

The digit’s common Pin goes to −, as it would on a common-cathode display. On a common-anode one every LED faces the other way: the common Pin must go to +, and the segment to − through its resistor.

## question:cathode-as-anode

This is a common-cathode display. Segment a of its first digit should light. Which wire is wrong?

## hint:cathode-as-anode

Common cathode: where must the digit’s common Pin go?

## explain:cathode-as-anode

The digit’s common Pin goes to +, as on a common-anode display. A common-cathode display shares its cathodes: the common Pin must go to −.

## question:sixteen-com-loose

The 16-segment display should light its top-left bar. Which wire is the problem?

## hint:sixteen-com-loose

Every segment’s current leaves through one Pin.

## explain:sixteen-com-loose

The COM wire joins nothing, so the current has no way back to −. Every segment shares that one common cathode.

## question:nixie-no-resistor

The nixie glows brightly, then fails. Which wire caused it?

## hint:nixie-no-resistor

What limits the current once the neon has struck?

## explain:nixie-no-resistor

This wire joins the 170 V straight to the anode, skipping the 10 kΩ resistor. Once a neon glow strikes, it takes all the current it can get: nothing limits it, and the cathode burns out.

## question:ammeter-across

The ammeter should read the current through the resistor. Which wire burns it out?

## hint:ammeter-across

An ammeter goes in series. What happens if it is across the supply?

## explain:ammeter-across

This wire puts the ammeter straight across the battery. Its shunt has almost no resistance, so a huge current flows through it and burns it out.
