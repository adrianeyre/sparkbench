<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **pH probe and board** measures how acid or alkaline water is. The probe is a glass electrode on a cable to a BNC socket; the board turns its tiny voltage into one a board can read on PO: about 2.5 V at pH 7 (neutral), 0.18 V more for each pH unit more acid and 0.18 V less for each unit more alkaline, on a 5 V supply.

Its six header Pins are TO, DO, PO, G, G and V+. Wire V+ to 5 V, a G to ground and PO to an analog Pin; work out the pH as 7 + (2.5 − volts) ÷ 0.18. TO gives a voltage from a thermistor that rises as the water warms, and DO goes high once the pH reaches the limit you set with the board's trimmer (the **pH limit** Setting).

Set the water's **pH** (0–14) and **Temperature** while a Run is going. Real probes need calibrating in buffer solutions; here the curve is exact.
