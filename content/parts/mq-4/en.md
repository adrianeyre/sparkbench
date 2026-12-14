<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MQ-4 gas sensor module** senses **methane** (natural gas, CH₄), from about 300 to 10000 ppm. It is a member of the MQ family: the same board and pins, but its element reacts much more to methane than to alcohol or smoke, so its curve is flatter than the MQ-2's.

Inside the mesh cap a heater warms a tin-oxide element; when methane touches it, its resistance falls and the AO voltage rises. The heater needs 5 V and about 30 seconds to warm up. DO goes low when AO passes the level set with the blue trimmer.

It is for learning only: never use it in place of a proper gas alarm.
