<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **CD4017** ist ein Dezimalzähler. Er hat zehn Ausgänge, Q0 bis Q9, und immer nur einer ist high.

Jedes Mal, wenn CLK von low auf high geht, rückt der Ausgang, der high ist, um eins weiter. Nach Q9 geht es zurück zu Q0. Setze eine LED an jeden Ausgang, und das Licht läuft die Reihe entlang. Das ist ein LED-Lauflicht.

Halte CLK INH auf high, um ihn anzuhalten. Ein high an RST schickt ihn zurück zu Q0. Verbinde Q5 mit RST, und er zählt nur bis 4. CO ist bei den Zählerständen 0 bis 4 high, damit kann er einen zweiten Chip takten.

Er ist ein CMOS-Chip. Er läuft mit 3 V bis 15 V und ist langsam, etwa 300 ns. Lege Eingänge, die du nicht nutzt, an + oder −.
