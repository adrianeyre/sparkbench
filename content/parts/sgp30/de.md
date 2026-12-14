<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **SGP30** verrät dir, wie frisch die Luft ist. Er hat eine winzige heiße Platte, deren Widerstand sich ändert, wenn Gase sie berühren. Daraus schätzt er zwei Zahlen: eCO₂, einen äquivalenten Kohlendioxidwert in ppm (etwa 400 im Freien, über 1000 in einem stickigen Raum), und TVOC, die Summe anderer Gase wie Gerüche und Lösungsmittel, in ppb.

Er hat vier Pins: VIN, GND, SCL und SDA, mit einem Regler für 3,3 V oder 5 V. Er antwortet unter der I2C-Adresse 0x58. Die heiße Platte zieht etwa 48 mA, viel mehr als die meisten Sensoren.

Nachdem eine Platine ihn gestartet hat, liest der SGP30 in den ersten 15 Sekunden feste 400 ppm und 0 ppb, während sich die Platte aufwärmt. Danach sollte er einmal pro Sekunde gelesen werden, damit er verfolgen kann, wie saubere Luft aussieht.
