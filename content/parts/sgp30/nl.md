<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **SGP30** vertelt je hoe fris de lucht is. Hij heeft een piepklein warm plaatje waarvan de weerstand verandert als gassen het aanraken. Daaruit schat hij twee getallen: eCO₂, een equivalent kooldioxideniveau in ppm (ongeveer 400 buiten, boven 1000 in een bedompte kamer), en TVOC, het totaal van andere gassen zoals geuren en oplosmiddelen, in ppb.

Hij heeft vier pinnen: VIN, GND, SCL en SDA, met een regelaar voor 3,3 V of 5 V. Hij antwoordt op I2C-adres 0x58. Het warme plaatje neemt ongeveer 48 mA op, veel meer dan de meeste sensoren.

Nadat een bord hem heeft gestart, leest de SGP30 de eerste 15 seconden een vaste 400 ppm en 0 ppb terwijl het plaatje opwarmt. Daarna moet hij één keer per seconde worden gelezen, zodat hij kan bijhouden hoe schone lucht eruitziet.
