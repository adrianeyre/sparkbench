<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Deze **snelheidssensor** is een optische sleufsensor met een encoderwiel met 20 sleuven. Een infraroodled schijnt over de sleuf naar een fototransistor, en een LM393-comparator maakt daar een net digitaal signaal van. Als het wiel draait, wordt **OUT** hoog zolang een schoepje het licht tegenhoudt en laag zolang een sleuf het doorlaat.

Het printje heeft drie pinnen: VCC, GND en OUT, en werkt op 4,5 V tot 5,5 V. Het wiel geeft **20 pulsen per omwenteling**, dus een board dat ze telt (het liefst met een interrupt) kan de snelheid uitrekenen: pulsen in één seconde ÷ 20 × 60 geeft omwentelingen per minuut.

Hij past bij het meten van de wielsnelheid en afstand van een robot, de snelheid van een ventilator en toerentellers.
