<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **step sequencer** plays a pattern of eight notes, one at a time. Each time its CLK (clock) pin goes high, it moves on to the next note. After the eighth note it starts again.

It has three pins: VCC and GND for power, and CLK. The speed of the pattern depends on how fast you pulse CLK. A 555 timer running as a pulse maker is a good way to clock it and play a steady loop.

Step sequencers are used in electronic music to play repeating loops, basslines and arpeggios, which are the notes of a chord played one after another.
