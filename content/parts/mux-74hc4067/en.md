<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HC4067** is a sixteen-channel analog multiplexer, here on a small breakout board. Four address lines, S0 to S3, pick one of the channels C0 to C15 and join it to SIG, in either direction. One analog Pin can then read sixteen knobs, sliders or sensors, one at a time.

The board has the sixteen channel Pins along one edge and SIG, S3, S2, S1, S0, EN, VCC and GND along the other. It runs on 2 to 6 V. EN must be low for any channel to be on. Each switch is about 70 Ω when on at 5 V.

To read channel 5, set S0 high, S1 low, S2 high and S3 low (5 in binary), then read SIG.
