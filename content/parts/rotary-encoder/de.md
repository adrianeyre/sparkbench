<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Drehgeber** ist ein Knopf, der sich endlos im Kreis drehen lässt, ohne Endanschlag. Er rastet beim Drehen. Jede Raste ist ein **Detent**.

Innen sind zwei Schaltkontakte. Drehst du eine Raste weiter, gehen die Pins CLK und DT auf LOW und wieder auf HIGH, der eine kurz vor dem anderen. Welcher sich zuerst ändert, sagt dem Programm, in welche Richtung du gedreht hast. Das nennt man ein **Quadratursignal**. Die Platine hat 10-kΩ-Pull-ups an CLK und DT, verdrahte also auch + und GND.

Drückst du den Knopf, wird der Pin SW mit GND verbunden. SW hat keinen Pull-up, nutze also INPUT_PULLUP.

Ziehe auf der Werkbank während eines Starts am Knopf oder scrolle darüber, um ihn Raste für Raste zu drehen. Die Encoder-Bibliothek zählt vier Schritte pro Raste.
