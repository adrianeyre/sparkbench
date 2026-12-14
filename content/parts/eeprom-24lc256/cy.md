<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

EEPROM yw'r **24LC256**: mae'n cadw 32 KB o ddata, 32,768 beit, hyd yn oed gyda'r pŵer i ffwrdd. Mae bwrdd yn ei ysgrifennu a'i ddarllen dros I2C, gan ddefnyddio cyfeiriad dwy-beit ar gyfer pob beit.

Mae'n ysgrifennu mewn tudalennau o 64 beit. Mae ysgrifennu sy'n mynd heibio diwedd tudalen yn lapio'n ôl i ddechrau'r un dudalen. Ar ôl pob ysgrifennu mae'r sglodyn yn brysur am hyd at 5 ms ac nid yw'n ateb ar y bws, felly mae'n rhaid i'r rhaglen aros neu ofyn eto.

Mae **A0**, **A1** ac **A2** yn gosod ei gyfeiriad o 0x50 i 0x57. Tra bo **WP** yn UCHEL, mae'n anwybyddu ysgrifennu. Mae'n rhedeg o 2.5 V i 5.5 V, a gellir ysgrifennu pob beit tua miliwn o weithiau.

Defnyddir ef i gadw gosodiadau, sgorau uchel a darlleniadau wedi'u logio drwy doriad pŵer.
