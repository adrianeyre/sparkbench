<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC138** ist ein 3-zu-8-Decoder. Er hat drei Adresseingänge, A0 bis A2, und acht Ausgänge, Ȳ0 bis Ȳ7.

Die Adresse ist eine Zahl von 0 bis 7. Der Ausgang mit dieser Nummer geht auf low, und alle anderen bleiben high. So können drei Pins eines von acht Dingen auswählen.

Er arbeitet nur, wenn Ē1 und Ē2 low sind und E3 high ist. Sonst ist jeder Ausgang high.

Eine LED von + über einen Widerstand an einen Ausgang leuchtet, wenn dieser Ausgang ausgewählt ist. Er läuft mit 2 V bis 6 V.
