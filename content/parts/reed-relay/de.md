<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Reedrelais** ist ein Reedschalter in einer kleinen Spule, in einem Chipgehäuse mit 8 Pins.

Lege 5 V an die Spule, von COIL+ (Pin 1) nach COIL− (Pin 8), und ihr Magnetfeld zieht die Zungen zusammen und schließt den Schalter zwischen Pin 4 und 5. Die beiden Seiten sind voneinander getrennt, es kann also einen eigenen Stromkreis schalten.

Seine Spule braucht nur etwa 10 mA und hat eine Diode eingebaut, ein Mikrocontroller-Pin kann es also direkt ansteuern. Seine Kontakte vertragen bis zu 0,5 A.
