<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MAX31865** liest einen **PT100**-Fühler: einen dünnen Platindraht, dessen Widerstand bei 0 °C 100 Ω beträgt und pro Grad um etwa 0,39 Ω steigt. Der Chip schickt einen kleinen Strom durch den Fühler, vergleicht ihn mit einem genauen 430-Ω-Referenzwiderstand und sendet das Verhältnis dann als 15-Bit-Zahl über SPI. Das ist von −200 bis 550 °C auf einen Bruchteil eines Grades genau.

Die Platine hat VIN, GND, 3V3 (den Ausgang ihres eigenen Spannungsreglers), CLK, SDO, SDI und CS, dazu DRDY, der auf low geht, wenn ein Messwert bereit ist. Der Fühler kommt mit zwei, drei oder vier Drähten in die grüne Schraubklemme: Sag der Bibliothek, mit wie vielen. Eine Umwandlung dauert etwa 60 ms. Wenn der Fühler abgesteckt ist, meldet das Fehlerregister es.

Er passt zu genauen Thermometern zum Bierbrauen, Kochen, für Öfen und naturwissenschaftliche Experimente.
