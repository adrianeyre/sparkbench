<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **RGB LED ring** has 12 colour LEDs in a circle. Each LED has a tiny chip inside (WS2812B style), so you can set every LED to its own colour.

The board sends all the colours down one data wire to DIN. Each LED keeps its own colour and passes the rest on through DOUT, so rings and strips can be chained.

Each LED takes up to 60 mA at full white. A small resistor (300 to 500 Ω) in the data wire and a large capacitor across the power help it work reliably. It runs on 5 V.
