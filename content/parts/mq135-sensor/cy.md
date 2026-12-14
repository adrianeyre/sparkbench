<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae gan y modiwl **MQ-135** synhwyrydd nwy sy'n arogli **amonia, bensen, mwg a charbon deuocsid (CO2)**. Y tu mewn i'r cap rhwyll mae gleiniau tun deuocsid yn cael ei gynhesu i rai cannoedd o raddau; po fwyaf o'r nwy sydd yn yr aer, isaf yw ei wrthiant. Mae'n synhwyro o tua 10 i 1000 ppm o amonia, ac mae awyr iach yn darllen fel tua 400 ppm o CO2.

Mae gan y modiwl bedwar pin: **VCC** (5 V), **GND**, **AO** a **DO**. **AO** yw'r foltedd ar draws gwrthydd llwyth mewn cyfres â'r synhwyrydd, felly mae'n codi wrth i'r nwy godi: darllenwch ef gydag `analogRead`. Mae **DO** yn mynd yn isel pan fydd AO yn pasio'r lefel a osodir gan y bwlyn glas, ar gyfer larwm syml heb raglen.

Mae'r gwresogydd yn tynnu tua 150 mA, gormod ar gyfer pin 3.3 V bwrdd, ac mae angen tua 20 eiliad i gynhesu: tan hynny mae AO yn darllen yn uchel. Mae llyfrgell MQ135 yn troi'r darlleniad yn amcangyfrif CO2: mae awyr iach yn yr awyr agored tua 400 ppm, ac uwchlaw tua 1000 ppm mae ystafell yn teimlo'n fwll. Defnyddiwch ef i ddweud pryd mae ystafell angen awyr iach.
