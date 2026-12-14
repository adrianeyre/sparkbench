<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **watch crystal** is a tiny quartz crystal in a thin metal tube. It rings at 32,768 times a second. That number is 2 multiplied by itself 15 times, so a counter that halves it 15 times ticks exactly once a second.

That is why clocks and watches use it. It is too slow to clock a microcontroller's main crystal oscillator, which needs 0.4 MHz or more.

With a NOT gate, a feedback resistor and two small capacitors it makes a **Pierce oscillator**: the gate's output becomes a square wave at the crystal's frequency.
