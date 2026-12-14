<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **SW-420** is a vibration sensor module. Its sensor is a tiny can with a spring inside: when the module is still, the spring touches the contact and the switch is closed; when it shakes, the contact breaks again and again. A comparator on the board compares that against the blue sensitivity pot.

It has three pins: VCC, GND and DO. It runs from 3.3 V to 5 V. DO is low while the module is still and goes high while it is shaken harder than the pot is set for; the green light shows when DO is low. Turn the pot to make it more or less sensitive.

It tells a board that something shook, not how hard. It suits knock alarms, washing machine monitors and anti-theft alarms.
