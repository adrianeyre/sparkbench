<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **BNO055** ist ein Sensor für die absolute Ausrichtung. Wie andere Neun-Achsen-Sensoren hat er einen Beschleunigungssensor, ein Gyroskop und einen Kompass, aber auch einen kleinen Prozessor, der ihre Messwerte zusammenführt. So liefert er Richtung, Rollen und Nicken sofort in Grad, ohne Rechnerei auf dem Board.

Die Platine hat neun Pins: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 und PS1. Dank ihres Spannungsreglers läuft sie mit 3 V bis 5 V. Sie antwortet unter I2C-Adresse 0x28, oder 0x29, wenn ADR auf HIGH ist. Sie braucht etwa zwei Drittel einer Sekunde zum Starten; hältst du RST auf LOW, wird sie zurückgesetzt.

Er passt zu Robotern, die wissen müssen, in welche Richtung sie schauen, zu Kamera-Gimbals und zu Bewegungs-Trackern. Auf einem Roboter in der Arena liest er die echte Lage des Roboters.
