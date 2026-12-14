<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Platine im Pico-W-Stil** ist die Platine im Pico-Stil mit zusätzlichem WLAN. Sie hat denselben Chip RP2040, dieselben 40 Pins in derselben Reihenfolge und dieselbe 3,3-V-Logik, dazu einen WLAN-Chip unter einer kleinen Metallkappe, mit der Antenne am Ende der Platine aufgedruckt.

Ihre eigene LED hängt am WLAN-Chip, nicht am RP2040. In MicroPython schaltest du sie mit `Pin("LED")` ein; `Pin(25)` bewirkt nichts Sichtbares. Halte 5-V-Signale von ihren Pins fern.

Nutze sie für MicroPython- oder C-Projekte, die per WLAN sprechen: Messwerte an einen Server schicken und auf einem anderen Board wieder auslesen. In Sparkbench ist das Netzwerk ein simuliertes in deinem Browser.
