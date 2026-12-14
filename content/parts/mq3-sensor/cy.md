<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae gan y modiwl **MQ-3** synhwyrydd nwy sy'n arogli **anwedd alcohol**. Y tu mewn i'r cap rhwyll mae gleiniau tun deuocsid yn cael ei gynhesu i rai cannoedd o raddau; po fwyaf o'r nwy sydd yn yr aer, isaf yw ei wrthiant. Mae'n synhwyro o tua 0.05 i 10 mg/L o alcohol yn yr aer.

Mae gan y modiwl bedwar pin: **VCC** (5 V), **GND**, **AO** a **DO**. **AO** yw'r foltedd ar draws gwrthydd llwyth mewn cyfres â'r synhwyrydd, felly mae'n codi wrth i'r nwy godi: darllenwch ef gydag `analogRead`. Mae **DO** yn mynd yn isel pan fydd AO yn pasio'r lefel a osodir gan y bwlyn glas, ar gyfer larwm syml heb raglen.

Mae'r gwresogydd yn tynnu tua 150 mA, gormod ar gyfer pin 3.3 V bwrdd, ac mae angen tua 10 eiliad i gynhesu: tan hynny mae AO yn darllen yn uchel. Mae profwyr alcohol anadl yn defnyddio'r un synhwyrydd, gyda graddnodi yn erbyn samplau hysbys. Defnyddiwch ef ar gyfer prosiectau anadlydd ac i synhwyro gwirodydd wedi'u colli.
