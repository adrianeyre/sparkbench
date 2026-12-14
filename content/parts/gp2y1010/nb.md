<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y1010** er en billig optisk støvsensor i en svart boks med et hull tvers gjennom. Inni lyser en infrarød LED over hullet, og en lyssensor på skrå fanger lyset som støvet sprer mot den: jo mer støv, jo høyere blir spenningen på Vo.

LED-en må blinkes: sett LED lav, vent 0,28 ms, les Vo med analogRead, og la så LED gå høy igjen, omtrent hvert 10. ms. Vo er omtrent 0,9 V i ren luft og stiger omtrent 0,5 V for hver 0,1 mg/m³ støv. Den trenger en motstand på 150 Ω og en kondensator på 220 µF på LED-forsyningen (V-LED), noe de vanlige adapterkortene har.

Den passer til støvalarmer og styring av luftrensere.
