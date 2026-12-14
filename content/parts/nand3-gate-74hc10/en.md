<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC10** holds three NAND gates, each with three inputs. A NAND gate gives a low output only when all of its inputs are high. Otherwise its output is high.

It is a 14-pin chip with a notch at the pin 1 end. Pin 14 goes to the positive supply and pin 7 to ground. HC chips are CMOS, so any unused inputs should be tied high or low, never left floating.

Use it to check that three things are all true at once, with an output that goes low when they are.
