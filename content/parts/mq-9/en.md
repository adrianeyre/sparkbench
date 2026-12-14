<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MQ-9 gas sensor module** senses **carbon monoxide** and flammable gases such as methane and LPG. It is a member of the MQ family: the same board and pins, with an element that reacts to CO from about 10 ppm, lower than the other members reach.

Inside the mesh cap a heater warms a tin-oxide element; when gas touches it, its resistance falls and the AO voltage rises. The heater needs 5 V and about 30 seconds to warm up. DO goes low when AO passes the level set with the blue trimmer.

It is for learning only: never use it in place of a proper carbon monoxide alarm.
