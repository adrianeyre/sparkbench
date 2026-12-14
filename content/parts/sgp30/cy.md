<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **SGP30** yn dweud wrthych pa mor ffres yw'r aer. Mae ganddo blât poeth bach y mae ei wrthiant yn newid pan fydd nwyon yn ei gyffwrdd. O hynny mae'n amcangyfrif dau rif: eCO₂, lefel carbon deuocsid cyfatebol mewn ppm (tua 400 yn yr awyr agored, dros 1000 mewn ystafell fwll), a TVOC, cyfanswm nwyon eraill fel arogleuon a thoddyddion, mewn ppb.

Mae ganddo bedwar pin: VIN, GND, SCL ac SDA, â rheolydd ar gyfer 3.3 V neu 5 V. Mae'n ateb ar gyfeiriad I2C 0x58. Mae'r plât poeth yn tynnu tua 48 mA, llawer mwy na'r rhan fwyaf o synwyryddion.

Ar ôl i fwrdd ei gychwyn, mae'r SGP30 yn darllen 400 ppm a 0 ppb sefydlog am y 15 eiliad cyntaf tra bod y plât yn cynhesu. Wedi hynny dylid ei ddarllen unwaith yr eiliad, fel y gall gadw golwg ar sut mae aer glân yn edrych.
