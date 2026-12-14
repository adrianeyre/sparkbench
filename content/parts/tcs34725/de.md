<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **TCS34725** ist ein Farbsensor. Hinter seinem winzigen Fenster sitzen Fotodioden mit Rot-, Grün- und Blaufiltern und eine ohne Filter (klar). Er zählt das Licht, das jede bekommt, und schickt die vier Zählwerte über I2C an ein Board, unter der Adresse 0x29.

Er sitzt auf einer kleinen Platine mit einer weißen LED neben dem Sensor. Die LED beleuchtet das, was du davor hältst, sodass Farben in einer dunklen Box gleich gelesen werden; ziehe den LED-Pin nach unten, um sie auszuschalten. Du kannst die Verstärkung (1×, 4×, 16× oder 60×) und die Dauer des Lichtsammelns (2,4 ms bis 614 ms) einstellen. Sein Pin INT kann auf low gehen, wenn das Licht einen eingestellten Bereich verlässt.

Er passt zu Farbsortierern, Farbspielen und Lampen, die die Farbe einer Karte kopieren.
