<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **Pulssensor** ist eine kleine runde Scheibe mit einer grünen LED und einem Lichtsensor nebeneinander. Drücke eine Fingerkuppe darauf, und das grüne Licht scheint in die Haut; bei jedem Herzschlag schwillt das Blut im Finger ein wenig an und schluckt mehr Licht, sodass weniger zum Sensor zurückkommt.

Sein Signaldraht (S) liefert eine analoge Spannung, die ohne Finger bei der halben Versorgung liegt und mit Finger um etwa ein Drittel der Versorgung steigt und fällt: ein schneller Anstieg bei jedem Schlag, ein langsamerer Abfall und ein kleiner Buckel (die dikrote Welle), wenn sich die Herzklappe schließt. Er wird mit drei Leitungen angeschlossen: S, + (3 bis 5 V) und −. Lies S mit analogRead etwa 50-mal pro Sekunde und zähle die Spitzen, um die Schläge pro Minute auszurechnen.

Er passt zu Herzfrequenzmessern und Fitnessprojekten. Er ist nur zum Lernen da, nicht für medizinische Zwecke.
