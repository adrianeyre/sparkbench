<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **optischer Fingerabdruckleser** fotografiert einen Finger durch ein Glasprisma und macht aus den Rillen eine Vorlage, die er vergleichen kann. Er speichert bis zu 127 Vorlagen in seinem eigenen Speicher und spricht mit einem Board seriell mit 57600 Baud, in den Paketen, die die Adafruit-Fingerprint-Bibliothek sendet.

Seine Drähte sind V+ (3,6–6 V), TX, RX, GND, WAKEUP und 3.3VT. Kreuze die seriellen Leitungen: TX des Boards an RX des Lesers und TX des Lesers an RX des Boards. WAKEUP geht auf high, solange ein Finger auf dem Glas liegt. In diesem Simulator sind zu Beginn zwei Finger gespeichert: A als #1 und B als #2.

Wähle während eines Starts den **Finger auf dem Glas**: kein Finger, A, B oder C, ein Fremder, bis ein Programm ihn speichert, indem es ihn zweimal liest und das Modell ablegt.
