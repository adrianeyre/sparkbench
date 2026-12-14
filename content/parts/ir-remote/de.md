<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **IR-Fernbedienung** ist eine kleine Handfernbedienung mit 21 Tasten. Eine Knopfzelle im Inneren versorgt sie, und eine Infrarot-LED an der Spitze sendet das Licht. Sie liegt auf der Werkbank neben der Steckplatine, es gibt nichts zu verdrahten.

Halte während eines Starts eine Taste gedrückt, und die Fernbedienung sendet die **IR-Nachricht** dieser Taste im NEC-Code. Die Nachricht enthält die Einstellung **Adresse** der Fernbedienung (0, wenn du sie nicht änderst) und den Befehl der Taste. Hältst du weiter, sendet sie alle 108 ms einen kurzen Wiederholcode, bis du loslässt. Jeder IR-Empfänger, der nicht abgedeckt ist, hört sie.

Du kannst die Tasten anklicken oder antippen oder die Tastatur benutzen, während die Fernbedienung ausgewählt ist. Die Ziffern sind 0 bis 9, und die anderen Tasten haben Buchstaben: Fahre über eine Taste, um ihr Kürzel zu sehen.

Jede Taste sendet ihre eigene Befehlsnummer, wie bei einer gängigen Kit-Fernbedienung. Power ist 0x45, Mode 0x46 und Mute 0x47. Leiser ist 0x44, Hoch 0x40 und Lauter 0x43. Links ist 0x07, OK 0x15 und Rechts 0x09. Unten ist 0x19 und Zurück 0x0D. Die Ziffern sind 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 und 9 = 0x4A.

Nutze sie, um Farben an einer Lampe zu wählen, einen Roboter zu lenken oder durch ein Menü auf einem Bildschirm zu navigieren.
