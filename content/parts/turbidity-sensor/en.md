<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **turbidity sensor** tells how cloudy water is. Inside its clear probe an infrared LED shines across a gap at a phototransistor: mud and particles in the water block the light, so less gets across.

Its three Pins are OUT, VCC (5 V) and GND. OUT is about 4.2 V in clear water (0 NTU) and falls to about 2.6 V at 3000 NTU, along the curve NTU = −1120.4 V² + 5742.3 V − 4352.9. Wire OUT to an analog Pin. On a lower supply the voltages scale down with it.

Set the **Cloudiness (turbidity)** in NTU during a Run: dishwasher rinse water and muddy ponds read hundreds to thousands.
