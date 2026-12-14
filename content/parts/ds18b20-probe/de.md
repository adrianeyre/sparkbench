<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **DS18B20** ist ein digitaler Thermometerchip, hier in einem Edelstahlröhrchen an einem wasserdichten Kabel eingeschlossen, damit er in Wasser, Erde oder einem Gefrierfach liegen kann. Er misst von −55 bis 125 °C auf ±0,5 °C genau, je nach gewählter Auflösung in Schritten von 0,5 °C bis hinunter zu 0,0625 °C.

Er spricht über den **1-Wire**-Bus: eine Datenleitung, **DQ** (gelb), dazu **VDD** (rot) und **GND** (schwarz). Die Platine beginnt jede Nachricht mit einem Reset-Impuls, und jede Sonde hat ihren eigenen 64-Bit-ROM-Code, sodass sich viele Sonden einen Pin teilen können. DQ braucht einen **4,7-kΩ**-Pull-up-Widerstand zur Versorgung: Die Sonde und die Platine ziehen die Leitung immer nur nach unten.

Eine volle 12-Bit-Messung dauert 750 ms. Liest du, bevor du eine Wandlung angefordert hast, bekommst du 85 °C, den Wert, mit dem er startet.
