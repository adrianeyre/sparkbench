<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ISD1820** ist ein Sprachrekorder auf einer kleinen Platine. Halte **REC** auf HIGH, dann nimmt er auf, was sein Mikrofon hört, bis zu 10 Sekunden lang. Danach spielt eine steigende Flanke an **PLAYE** die ganze Nachricht einmal ab, und **PLAYL** spielt sie, solange es auf HIGH gehalten wird. **FT** (Durchleitung) schickt das Mikrofon direkt an den Lautsprecher, wie eine winzige Lautsprecheranlage. Die Nachricht bleibt im Speicher des Chips, wenn der Strom ausgeht.

Die Platine hat eine sechspolige Stiftleiste (VCC, GND, REC, PLAYE, PLAYL und FT), das runde Mikrofon, drei Tasten, die dasselbe tun wie die Pins REC, PLAYE und PLAYL, eine rote LED, die während der Aufnahme leuchtet, und zwei Pins für ihren kleinen 8-Ω-Lautsprecher. Sie läuft mit 3 bis 5 V. Jeder Steuer-Pin ist innen nach unten gezogen, also bedient ihn eine Drucktaste nach VCC oder ein Ausgangs-Pin eines Boards.

Auf der Werkbank ist das, was das Mikrofon hört, sein Reiz **Ton am Mikrofon**: die Tonhöhe des Klangs vor ihm. Verschiebe ihn, während REC gehalten wird, und die Aufnahme folgt deinen Änderungen. Er passt zu sprechenden Türklingeln, Grußkarten, Spielzeug und gesprochenen Erinnerungen.
