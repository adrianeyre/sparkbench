<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu Pro Mini** to maleńka płytka zbudowana wokół ATmega328P, tego samego układu co w płytce typu Uno, ale bez gniazda USB i bez układu USB–UART. Dzięki temu jest mała i tania do projektów, w których płytka zostaje w środku.

Żeby wgrać Program albo użyć monitora portu szeregowego, podłącz **przejściówkę USB–UART** do jej sześciopinowego złącza programowania: TXD przejściówki do RXI płytki, jej RXD do TXO płytki, a GND do GND. Bez przejściówki tekst z portu szeregowego płytki nigdzie nie trafia.

Zasilaj ją stałym napięciem 5 V albo 3,3 V na VCC albo napięciem 6–12 V na RAW przez jej własny stabilizator. Jej Ustawienie wybiera 5 V albo 3,3 V. Ponad 5,5 V na VCC, ponad 12 V na RAW albo odwrotnie podłączone zasilanie ją uszkadza.
