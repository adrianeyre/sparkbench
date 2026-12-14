<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **PAJ7620** ist ein Gestensensor. Eine Infrarot-LED beleuchtet deine Hand, und eine winzige Kamera mit eigenem Prozessor beobachtet sie, in etwa 5 bis 15 cm Abstand. Er erkennt neun Gesten: hoch, runter, links, rechts, hin, weg, einen Kreis im Uhrzeigersinn, einen Kreis gegen den Uhrzeigersinn und ein Winken.

Die Platine hat fünf Pins: VCC, GND, SCL, SDA und INT. Dank ihres Spannungsreglers läuft sie mit 3,3 V oder 5 V. Er antwortet unter der I2C-Adresse 0x73, und INT geht jedes Mal auf low, wenn er eine Geste sieht, sodass das Board fragen kann, welche es war.

Er passt zu berührungslosen Schaltern, Lampen und Musikplayern, die du mit einer Handbewegung steuerst.
