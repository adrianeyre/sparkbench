<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Fotodiode BPW34** ist ein flacher Lichtsensor mit einem großen quadratischen Fenster. Licht, das auf sie fällt, erzeugt einen kleinen Strom.

Verdrahte sie falsch herum: die Kathode (K) an + und die Anode (A) über einen Widerstand an GND. Dann wächst ihr Strom mit dem Licht. In einem hellen Raum sind es etwa 70 µA. Mit 10 kΩ sind das etwa 0,7 V am Widerstand, die analogRead messen kann.

Allein, ohne etwas anderes in der Schaltung, erzeugt sie bei hellem Licht etwa 0,35 V, wie eine winzige Solarzelle.

Ziehe auf der Werkbank während eines Starts auf ihr nach oben oder unten, um das Licht zu ändern.
