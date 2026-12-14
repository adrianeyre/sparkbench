<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cloc amser real manwl yw'r **DS3231**. Fel y DS1307, mae'n cadw'r dyddiad a'r amser ac yn dweud wrth fwrdd dros I2C ar gyfeiriad 0x68, ac mae cell arian CR2032 yn ei gadw i gyfrif tra bod y pŵer i ffwrdd. Mae ei risial y tu mewn i'r sglodyn ac yn cael ei gadw'n gywir wrth i'r tymheredd newid, felly dim ond tua munud y flwyddyn y mae'n drifftio.

Mae ganddo thermomedr hefyd, a ddarllenir mewn chwarter graddau, a dau larwm. Pan ddaw amser larwm, mae ei Bin INT/SQW yn mynd yn ISEL nes bod y Rhaglen yn ei glirio, a all ddeffro bwrdd neu gychwyn swnyn. Wedi'i osod y ffordd arall, mae'r un Pin yn rhoi ton sgwâr yn lle hynny. Mae'r Pin 32K yn rhoi 32.768 kHz cyson.

Mae'n rhedeg ar 3.3 V neu 5 V. Heb ei gell mae'n anghofio'r amser ar doriad pŵer ac yn dweud hynny: mae `lostPower()` yn wir nes bod Rhaglen yn gosod yr amser eto.

Mae'n addas ar gyfer clociau cywir, clociau larwm a logwyr sy'n stampio pob darlleniad â'r amser.
