<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **INA226** is een monitor voor stroom en vermogen. Stroom loopt van IN+ naar IN− door een shuntweerstand van 0,1 Ω op het printje, en de chip meet de piepkleine spanning daarover (2,5 µV per tel). Hij meet ook de spanning op VBUS, tot 36 V (1,25 mV per tel), en vermenigvuldigt ze om het vermogen te geven.

Het printje heeft acht pinnen: VCC, GND, SCL, SDA, ALE (alarm), VBS, IN+ en IN−. Het werkt op 2,7 V tot 5,5 V en antwoordt standaard op I2C-adres 0x40; met de soldeerpads A0 en A1 kies je andere. Verbind VBS met IN− om de eigen voeding van de belasting te volgen. ALE wordt laag als een meting een grens passeert die het board instelt.

Hij past bij batterijmonitors, zonneladers en het meten van hoeveel vermogen een project gebruikt.
