<!-- Mission 370. Words only: the circuit and checks are in scrapyard-crane.json. -->

## title

Scrapyard crane

## summary

A model crane lifts steel scrap with an electromagnet. Wire an electromagnet module to a board so it holds the steel puck, then drops it.

## complete

The crane lifts and drops. The module’s transistor gives the coil about 200 mA, far more than a board’s Pin. When the coil turns off, its flyback diode soaks up the kick of voltage, so the transistor and the board are safe.

## step:add-magnet

Add the **electromagnet module (5 V)**: **S** to **D8**, **VCC** to the board’s **5V** pin and **GND** to −. Press **Run**: it holds the steel puck.

## step:drop-it

Keep the Run going. After two seconds the Program turns D8 LOW and the puck drops.

## tip:drop-it

Leave the Run going for two more seconds and watch the puck.

## hint:needs-magnet

Drag an **Electromagnet module (5 V)** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:s-not-on-d8

The module’s **S** must reach **D8**, which the Program sets HIGH.

## hint:vcc-not-on-5v

The module’s **VCC** needs the board’s **5V** pin.

## hint:not-holding

The Serial monitor hasn’t said **Holding**. Press **Run** and open the Serial monitor.

## hint:not-dropped

Let the Run go on: the Program drops the puck after two seconds.

## deeper:flyback

A coil fights any change in its current. Switch it off and it makes a spike of voltage, many times the supply, that can kill a transistor. The diode across the coil gives that current a path to die away instead.
