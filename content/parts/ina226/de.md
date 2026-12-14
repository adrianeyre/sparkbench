<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **INA226** ist ein Strom- und Leistungsmesser. Strom fließt von IN+ nach IN− durch einen 0,1-Ω-Shunt-Widerstand auf der Platine, und der Chip misst die winzige Spannung daran (2,5 µV pro Schritt). Er misst auch die Spannung an VBUS, bis 36 V (1,25 mV pro Schritt), und multipliziert beides zur Leistung.

Die Platine hat acht Pins: VCC, GND, SCL, SDA, ALE (Alarm), VBS, IN+ und IN−. Sie läuft mit 2,7 V bis 5,5 V und antwortet ab Werk unter der I2C-Adresse 0x40; die Lötpads A0 und A1 wählen andere. Verbinde VBS mit IN−, um die Versorgung der Last selbst zu beobachten. ALE geht auf low, wenn ein Messwert eine Grenze überschreitet, die das Board festlegt.

Er passt zu Batteriewächtern, Solarladegeräten und zum Messen, wie viel Leistung ein Projekt braucht.
