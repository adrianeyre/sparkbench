<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **nixie tube** is a glass tube filled with neon gas. Inside, ten thin metal cathodes, each bent into the shape of a digit from 0 to 9, are stacked one behind another, with a fine mesh anode around them. This one also has two tiny decimal points.

Put about **170 V** on the anode through a resistor (10 to 15 kΩ), and pull one cathode down to 0 V: the gas around that cathode glows orange, in the shape of its digit. The glow needs about 140 V across it, and the resistor sets a current of about 2.5 mA. Without the resistor the current runs away and burns the cathode.

A board can't switch 170 V with its own pins. Real clocks use a driver chip or high-voltage transistors to pull each cathode low.

**Safety:** 170 V can give a painful, dangerous shock. In real life never touch the anode or the tube's leads while it is powered.

It is used for warm-glowing retro clocks.
