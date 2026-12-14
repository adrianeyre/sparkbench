<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **GP2Y1010** is a cheap optical dust sensor in a black box with a hole through it. Inside, an infrared LED shines across the hole and a light sensor at an angle catches the light that dust scatters towards it: the more dust, the higher the Vo voltage.

The LED must be flashed: drive LED low, wait 0.28 ms, read Vo with analogRead, then let LED go high again, about every 10 ms. Vo is about 0.9 V in clean air and rises about 0.5 V for every 0.1 mg/m³ of dust. It needs a 150 Ω resistor and a 220 µF capacitor on its LED supply (V-LED), which the usual adapter boards have.

It suits dust alarms and air purifier controls.
