<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **TDS-Sensor** misst die gelösten Feststoffe insgesamt: wie viel Salz, Mineralien und andere Stoffe im Wasser gelöst sind, in Teilen pro Million (ppm). Leitungswasser hat oft 100–300 ppm, Regenwasser fast 0.

Eine Sonde mit zwei Stiften kommt ins Wasser, und ihr Kabel wird in eine kleine Platine mit drei Pins gesteckt: A (das Signal), + (3,3–5,5 V) und −. A geht für 0 bis 1000 ppm von 0 V bis etwa 2,3 V, entlang der kubischen Kurve der Platine: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. Warmes Wasser leitet besser, deshalb steigt der Messwert um etwa 2 % für jedes °C über 25 °C; ein Programm korrigiert das, indem es die Spannung durch 1 + 0,02 × (Temperatur − 25) teilt.

Stelle während eines Starts die **Gelösten Feststoffe (TDS)** und die **Temperatur** des Wassers ein.
