<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **CD4013** holds two D flip-flops. Each one remembers one bit.

When CLK goes from low to high, Q copies D. At any other time Q keeps its value. Q̄ is always the opposite of Q.

SET and RST work at once, without the clock. A high on SET makes Q high, and a high on RST makes it low. Keep them at − when you don't use them.

Join Q̄ to D and each clock pulse flips Q. That divides the clock by 2, or makes a push-on, push-off switch. It is a CMOS chip that runs from 3 V to 15 V.
