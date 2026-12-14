<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **cup anemometer** measures wind speed. Three cups on a spindle turn in the wind, and a magnet on the spindle closes a reed switch once a turn. The switch closes once a second for every 2.4 km/h of wind.

It has two wires, A and B: the two ends of the switch. Wire one to a board Pin set as INPUT_PULLUP and the other to GND; the Pin reads LOW while the switch is closed (here, for half of each turn). Count the falling edges, best with an interrupt, over a few seconds: km/h = closures per second × 2.4.

Set the **Wind speed** during a Run. It sits with the wind vane and rain gauge in a weather station.
