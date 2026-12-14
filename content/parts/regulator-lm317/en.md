<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **LM317** is a regulator you can set. It keeps 1.25 V between its OUT and ADJ legs. Two resistors set the voltage you get.

Put R1, about 240 Ω, from OUT to ADJ. Put R2 from ADJ to ground. Then OUT is 1.25 V times (1 + R2 / R1). With R2 at 720 Ω you get 5 V.

The input must be about 2 V higher than the output. If it is not, the output sags. The chip also limits its current to about 2 A. If it gets too hot, it turns itself down until it cools.

Its legs are ADJ, OUT and IN, which is not the order of a 7805. You will use it for a bench supply you can turn up and down.
