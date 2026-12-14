<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **4×4-Folientastatur** ist eine dünne, biegsame Folie mit 16 Tasten: den Ziffern 0 bis 9, den Buchstaben A bis D, * und #. Ein Flachbandkabel endet in einem 8-poligen Stecker, R1 bis R4 und dann C1 bis C4.

Die Tasten sitzen dort, wo sich 4 Zeilenleitungen mit 4 Spaltenleitungen kreuzen. Ein Tastendruck verbindet seine Zeile mit seiner Spalte. Es gibt keinen Chip darin, ein Programm findet die Taste also durch **Abfragen**. Es zieht jeweils eine Spalte auf LOW und liest, welche Zeile mit ihr auf LOW geht. Die Keypad-Bibliothek erledigt das für dich.

Drückst du drei Tasten, die drei Ecken eines Quadrats bilden, kann auch die vierte Ecke gedrückt aussehen. Das heißt **Ghosting**. Echte Tastaturen tun das, und diese auch.

Drücke auf der Werkbank während eines Starts eine Taste, um sie gedrückt zu halten.
