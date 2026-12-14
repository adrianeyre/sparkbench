<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **4-pin pc-blæser** er en 12 V-computerblæser, du kan styre.

Den blå ledning er PWM. Send den et PWM-signal for at indstille farten. Uden signal kører den for fuld kraft.

Den grønne ledning er omdrejningstælleren. Den giver to pulser for hver omgang. Den er open drain, så giv den en pull-up. Tæl pulserne for at regne farten ud.

Forbind blæserens GND til boardets GND.
