<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd tymheredd a lleithder rhad yw'r **AHT20**. Mae'n darllen tymheredd i tua ±0.3 °C a lleithder i tua ±2 %, sy'n ddigon ar gyfer ystafell, cwpwrdd neu bot planhigyn.

Mae ganddo bedwar pin: VIN, GND, SCL ac SDA. Mae'n rhedeg ar 2.2 V i 5.5 V ac yn ateb bob amser ar gyfeiriad I2C 0x38, felly dim ond un all eistedd ar fws. Mae bwrdd yn gofyn iddo fesur, yn aros tua 80 ms tra bod fflag prysur wedi'i osod, ac yna'n darllen y tymheredd a'r lleithder gyda'i gilydd.

Mae'n cymryd lle'r AHT10 hŷn, ac mae llyfrgelloedd ar gyfer un fel arfer yn gweithio gyda'r llall.
