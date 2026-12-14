<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **laser diode** makes a thin red beam. This one is 650 nm and 5 mW, in a small metal can with three leads.

Feed COM from + through a resistor, and join LD to −. Below about 20 mA it only glows. Above that it lases, and you see the beam. 30 mA is about right, so use 100 Ω from 5 V. Never use it without a resistor: above 40 mA it burns out.

PD is a tiny light sensor inside the can. Its current follows the laser, so a driver can keep the power steady.

Never look into the beam.
