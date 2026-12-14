<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **AD-Tastatur** legt 5 Tasten auf einen analogen Pin. Hinter den Tasten sitzt eine Kette aus Widerständen, sodass jede Taste OUT auf ihre eigene Spannung herunterzieht.

Ohne gedrückte Taste liegt OUT auf der Versorgungsspannung, und analogRead liefert 1023. Taste 1 zieht ihn ganz nach unten auf etwa 0. Die anderen Tasten ergeben etwa 145, 330, 505 und 740. Das Programm liest OUT und prüft, in welchem Bereich der Wert liegt.

Werden zwei Tasten gleichzeitig gedrückt, gewinnt die, die am Anfang der Kette liegt.

Auf der Werkbank drückst du während eines Starts eine Taste, um sie gedrückt zu halten.
