<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC245** reicht acht Signale zwischen zwei Seiten, A und B, weiter. Man nennt ihn einen Bustransceiver.

Ist DIR high, kopieren B0 bis B7 die Werte von A0 bis A7. Ist DIR low, kopiert A die Werte von B. Jeder Ausgang ist kräftig, er kann also schwache Signale verstärken.

Ist OĒ high, lässt er beide Seiten los. Dann können andere Chips dieselben Leitungen nutzen. So teilen sich viele Chips einen Datenbus.

Er läuft mit 2 V bis 6 V und hat 20 Pins.
