<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC283** addiert zwei 4-Bit-Zahlen. Lege die eine an A0 bis A3 und die andere an B0 bis B3.

Die Summe kommt binär an S0 bis S3 heraus. Ist die Summe größer als 15, geht COUT auf high. Das ist der Übertrag, und er ist 16 wert.

CIN zählt noch eins dazu. Verbinde COUT eines Chips mit CIN des nächsten, um größere Zahlen zu addieren.

Er läuft mit 2 V bis 6 V. Lege CIN an −, wenn du ihn nicht nutzt.
