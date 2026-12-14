<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **DS18B20** is een digitale thermometerchip, hier ingesloten in een roestvrijstalen buisje aan een waterdichte kabel, zodat hij in water, grond of een vriezer kan zitten. Hij meet van −55 tot 125 °C, met ±0,5 °C, in stappen van 0,5 °C tot 0,0625 °C afhankelijk van de resolutie die je kiest.

Hij praat op de **1-Wire**-bus: één datadraad, **DQ** (geel), plus **VDD** (rood) en **GND** (zwart). Het bord begint elk bericht met een resetpuls, en elke sonde heeft zijn eigen ROM-code van 64 bit, dus veel sondes kunnen één pin delen. DQ heeft een pull-upweerstand van **4,7 kΩ** naar de voeding nodig: de sonde en het bord trekken de lijn alleen maar laag.

Een volledige meting van 12 bit duurt 750 ms. Als je leest voordat je om een conversie hebt gevraagd, krijg je 85 °C, de waarde waarmee hij opstart.
