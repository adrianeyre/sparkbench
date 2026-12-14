<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **modiwl cerdyn microSD** yn dal cerdyn microSD fel y gall bwrdd gadw ffeiliau arno, fel log o ddarlleniadau bob ychydig eiliadau. Mae'r bwrdd yn siarad â'r cerdyn dros SPI: SCK, MOSI, MISO a CS. Mae ffeiliau rydych yn eu hysgrifennu i'w gweld yn y panel **Cerdyn SD** tra bod y Rhediad yn parhau, lle gallwch eu darllen neu eu lawrlwytho.

Mae'n eistedd ar fwrdd bach glas ag ewin chwe phin: GND, VCC, MISO, MOSI, SCK a CS. Mae cerdyn angen 3.3 V, felly mae gan y bwrdd reolydd a symudwr lefel. Rhowch 5 V i VCC: ar 3.3 V ni all y rheolydd gadw i fyny ac mae'r cerdyn yn aros yn dawel. Mae'r pinnau mewnbwn yn cymryd signalau 5 V, ac mae MISO yn ateb ar 3.3 V, y mae byrddau 5 V yn dal i'w ddarllen fel uchel.

Mae'r cerdyn yma'n ffug: mae'n dal system ffeiliau tebyg i FAT sy'n byw yn y Rhediad. Pwyswch **Ailosod** ac mae'r cerdyn yn wag eto. Mae tynnu'r cerdyn allan neu dorri'r pŵer yn cadw ei ffeiliau. Mae cerdyn yn cael ei ysgrifennu mewn blociau o 512 beit, felly mae testun yn cyrraedd pan gaiff y ffeil ei fflysio neu ei chau.
