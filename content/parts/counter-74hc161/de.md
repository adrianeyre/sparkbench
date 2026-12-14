<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC161** ist ein 4-Bit-Binärzähler. Q0 bis Q3 geben den Zählerstand aus, von 0 bis 15.

Er zählt, wenn CP von low auf high geht, aber nur, solange CEP und CET beide high sind. Alle vier Bits ändern sich im selben Moment.

Ein low an MR̄ setzt ihn sofort auf 0. Ein low an PĒ lädt beim nächsten Takt die Zahl an D0 bis D3. TC geht bei 15 auf high, bereit, den nächsten Chip zu takten.

Er läuft mit 2 V bis 6 V. Lege Eingänge, die du nicht nutzt, an + oder −.
