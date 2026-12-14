<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **PCF8574** yn rhoi wyth Pin ychwanegol i fwrdd, **P0** i **P7**, dros I2C. Mae'r bwrdd yn ysgrifennu un beit i osod pob un o'r wyth ar unwaith ac yn darllen un beit i'w gweld i gyd.

Mae Pin a osodir i 0 yn tynnu'n galed i'r ddaear, felly gall suddo cerrynt LED sydd wedi'i weirio o'r cyflenwad. Dim ond gwrthydd tynnu i fyny gwan yw Pin a osodir i 1, felly gall botwm i'r ddaear ei dynnu'n isel, ac mae'r bwrdd yn ei ddarllen fel mewnbwn. Dyna pam mae pob Pin yn dechrau ar 1 a pham mae LEDau arno'n goleuo pan fydd y Pin yn 0.

Mae **A0**, **A1** ac **A2** yn gosod ei gyfeiriad o 0x20 i 0x27, felly gall wyth rannu bws. Mae **INT** yn mynd yn isel pan fydd mewnbwn yn newid, nes bod y bwrdd yn darllen y Pinnau. Mae'n rhedeg o 2.5 V i 6 V.

Dyma'r sglodyn ar y bag cefn y tu ôl i'r rhan fwyaf o LCDau cymeriadau, a defnyddir ef ar gyfer botymau, LEDau a bysellfyrddau ychwanegol.
