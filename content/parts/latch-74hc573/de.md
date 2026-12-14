<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC573** enthält acht Latches. Jedes merkt sich ein Bit.

Solange LE high ist, kopieren Q0 bis Q7 die Werte von D0 bis D7. Geht LE auf low, halten die Q-Ausgänge, was sie hatten. So kannst du eine Zahl von belebten Leitungen schnappen und festhalten.

Ist OĒ high, lassen die Ausgänge los, aber die Latches merken sich die Werte trotzdem.

Er läuft mit 2 V bis 6 V und hat 20 Pins. Die Eingänge liegen auf der einen Seite und die Ausgänge auf der anderen.
