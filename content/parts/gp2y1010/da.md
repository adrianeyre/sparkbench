<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y1010** er en billig optisk støvsensor i en sort kasse med et hul igennem. Indeni lyser en infrarød LED hen over hullet, og en lyssensor på skrå fanger det lys, som støv spreder hen mod den: jo mere støv, jo højere Vo-spænding.

LED'en skal blinkes: træk LED lav, vent 0,28 ms, læs Vo med analogRead, og lad så LED gå høj igen, ca. hver 10 ms. Vo er ca. 0,9 V i ren luft og stiger ca. 0,5 V for hver 0,1 mg/m³ støv. Den skal have en modstand på 150 Ω og en kondensator på 220 µF på sin LED-forsyning (V-LED), som de almindelige adapterprint har.

Den passer til støvalarmer og styring af luftrensere.
