<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **darllenydd RFID RC522** yn darllen cardiau a ffobiau allweddi a ddelir ychydig o gentimetrau i ffwrdd, trwy radio ar 13.56 MHz. Y ddolen gopr o amgylch y bwrdd yw ei antena. Mae gan bob cerdyn ID unigryw, ei UID, y mae bwrdd yn ei ddarllen dros SPI i wahaniaethu un cerdyn oddi wrth un arall.

Cardiau MIFARE Classic 1K yw'r cardiau: yn ogystal â'r UID, mae pob un yn dal 1 KB o gof mewn 64 bloc o 16 beit. Gall Rhaglen ddarllen ac ysgrifennu'r blociau unwaith y bydd wedi rhoi'r allwedd gywir, felly gall cerdyn gario enw, balans neu gyfrif. Mae bloc 0 yn dal yr UID ac ni ellir ei newid.

Yn yr efelychydd, mae'r Ysgogiad **Tag wrth y darllenydd** yn dal y cerdyn, y ffob allwedd neu gerdyn anhysbys at y darllenydd, neu ddim. Mae gan bob un ei UID ei hun, ac mae'r hyn y mae Rhaglen yn ei ysgrifennu i gerdyn yn aros arno am weddill y Rhediad.

Mae'n rhedeg ar 3.3 V yn unig: mae 5 V ar ei Bin 3.3V yn ei niweidio. Ei Bin SDA yw dewis sglodyn SPI.

Mae'n addas ar gyfer cloeon drws, mewngofnodi ac unrhyw beth sy'n agor ar gyfer y cerdyn cywir.
