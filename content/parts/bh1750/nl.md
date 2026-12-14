<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **BH1750** is een lichtmeter op een chip. Hij meet hoe helder het licht is in lux, van 1 lux in een donkere kamer tot 65535 lux in felle zon, en stuurt het getal via I2C naar een board. In hoge-resolutiemodus leest hij in stappen van 1 lux (of 0,5 lux in de fijnere modus); de snellere lage-resolutiemodus leest in stappen van 4 lux.

Hij zit op een klein blauw printje met een rij van vijf pinnen: VCC, GND, SCL, SDA en ADDR. De piepkleine zwarte sensor zit bij de verste rand. Laat ADDR open of laag en hij antwoordt op adres 0x23; zet ADDR hoog en hij antwoordt op 0x5C, zodat twee sensoren één bus kunnen delen.

Hij past bij automatische lampen, schermen die dimmen in het donker, en plant- of weerloggers die echte lux nodig hebben, niet alleen «licht» of «donker».
