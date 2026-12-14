<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ADXL335** ist ein Drei-Achsen-Beschleunigungssensor mit analogen Ausgängen. X, Y und Z sind jeweils eine Spannung: **1,65 V** ohne Zug entlang dieser Achse und **0,33 V mehr für jedes g** (bis ±3 g). Liegt er flach, spürt Z die Schwerkraft (1 g, also etwa 1,98 V), und X und Y zeigen 1,65 V.

Die GY-61-Platine hat fünf Pins: VCC, X, Y, Z und GND. Dank ihres Spannungsreglers läuft sie mit 3 V bis 5 V. Ein Board liest jede Achse mit `analogRead`, also brauchst du keine Bibliothek. Hinter jedem Ausgang steckt der eigene Widerstand des Chips von 32 kΩ.

Er passt zu Neigungsmessern, Schüttel-Detektoren und einfachen Spiel-Controllern. Auf einem Roboter in der Arena spürt er die Schwerkraft, wenn sich der Roboter neigt.
