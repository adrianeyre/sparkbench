<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MPU9250** ist ein Neun-Achsen-Bewegungssensor: ein Drei-Achsen-Beschleunigungssensor (Neigung und Schütteln), ein Drei-Achsen-Gyroskop (wie schnell er sich dreht) und ein Drei-Achsen-Kompass (ein AK8963 im selben Gehäuse), alles in einem Chip.

Die GY-9250-Platine hat zehn Pins: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS und FSYNC. Dank ihres Spannungsreglers läuft sie mit 3 V bis 5 V. Sie antwortet unter der I2C-Adresse 0x68, oder 0x69, wenn AD0 auf high liegt. Der Kompass antwortet unter 0x0C, sobald das Board den Bypass des Chips einschaltet, wie es die Bibliotheken tun. NCS ist für I2C auf high gezogen.

Er passt zu Drohnen, balancierenden Robotern und Kompassen, die auch schräg gehalten noch funktionieren. Auf einem Roboter in der Arena spürt er die echte Neigung, Drehung und Richtung des Roboters.
