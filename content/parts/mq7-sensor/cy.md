<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae gan y modiwl **MQ-7** synhwyrydd nwy sy'n arogli **carbon monocsid (CO)**. Y tu mewn i'r cap rhwyll mae gleiniau tun deuocsid yn cael ei gynhesu i rai cannoedd o raddau; po fwyaf o'r nwy sydd yn yr aer, isaf yw ei wrthiant. Mae'n synhwyro o tua 20 i 2000 ppm.

Mae gan y modiwl bedwar pin: **VCC** (5 V), **GND**, **AO** a **DO**. **AO** yw'r foltedd ar draws gwrthydd llwyth mewn cyfres â'r synhwyrydd, felly mae'n codi wrth i'r nwy godi: darllenwch ef gydag `analogRead`. Mae **DO** yn mynd yn isel pan fydd AO yn pasio'r lefel a osodir gan y bwlyn glas, ar gyfer larwm syml heb raglen.

Mae'r gwresogydd yn tynnu tua 150 mA, gormod ar gyfer pin 3.3 V bwrdd, ac mae angen tua 30 eiliad i gynhesu: tan hynny mae AO yn darllen yn uchel. Mae'r MQ-7 go iawn i fod i gylchredeg ei wresogydd rhwng 5 V ac 1.4 V; mae hwn yn ei gadw ymlaen, fel y defnyddir y rhan fwyaf o fodiwlau hobi. Defnyddiwch ef ar gyfer rhybudd carbon monocsid ger boeler neu wresogydd, byth fel yr unig larwm mewn cartref.
