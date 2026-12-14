<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **AMG8833** (Grid-EYE) ist eine Wärmebildkamera mit 64 Pixeln: ein Raster aus 8 × 8 Infrarot-Thermometern hinter einer winzigen Linse. Er sieht die Wärme von Menschen, Haustieren, Tassen und Heizkörpern von 0 bis 80 °C, zehn Bilder pro Sekunde, sogar im Dunkeln.

Er sitzt auf einer Platine mit VIN, GND, SCL und SDA, dazu INT (ein Alarm, wenn ein Pixel einen eingestellten Wert überschreitet) und AD0. Ist AD0 auf HIGH (so lässt die Platine ihn), antwortet er unter I2C-Adresse 0x69; verbinde AD0 mit Masse für 0x68. Jedes Pixel wird in Viertelgrad gelesen; der eigene Thermistor des Chips liefert die Temperatur der Platine.

Er passt zu Wärmebildern auf einem kleinen Bildschirm, Personenzählern und zum Finden warmer Dinge.
