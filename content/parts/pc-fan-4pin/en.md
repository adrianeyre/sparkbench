<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **4-pin PC fan** is a 12 V computer fan you can control.

The blue wire is PWM. Send it a PWM signal to set the speed. With no signal, it runs flat out.

The green wire is the tach. It pulses twice every turn. It is open drain, so give it a pull-up. Count the pulses to work out the speed.

Join the fan's GND to the board's GND.
