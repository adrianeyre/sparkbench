## title

Llythrennau ar ddangosydd segment

## summary

Dim ond ychydig o lythrennau y gall saith segment eu tynnu. Gall dangosydd 14 segment sillafu geiriau go iawn. Gwna iddo ddweud COOL.

## complete

Mae'r dangosydd yn sillafu COOL. Mae pedwar segment ar ddeg i bob nod yn ddigon ar gyfer yr wyddor gyfan, ac mae sglodyn bach ar y cefn, yr HT16K33, yn cymryd y llythrennau dros I2C.

## step:add-display

Mae gan y bwrdd Raglen **C** sy'n ysgrifennu pedair llythyren. Dewisa'r bwrdd i'w darllen.

Ychwanega'r **dangosydd 14 segment**. Gwifra **GND** i **GND**, **VCC** i **5V**, **SDA** i **A4** a **SCL** i **A5**.

## step:run-it

Gwasga **Rhedeg**. Mae'r dangosydd yn sillafu **COOL**. Newid llythyren yn y Rhaglen a'i rhedeg eto.

## tip:run-it

Gwasga **Rhedeg** a darllen y dangosydd.

## hint:needs-display

Llusga **ddangosydd 14 segment** o'r drôr **Rhannau**.

## hint:display-not-wired

Mae angen pedair gwifren ar y dangosydd: **GND** i **GND**, **VCC** i **5V**, **SDA** i **A4** a **SCL** i **A5**.

## hint:display-dark

Mae'r dangosydd yn dywyll. Gwiria nad yw **SDA** a **SCL** wedi'u cyfnewid. Mae'r Rhaglen yn chwilio amdano yng nghyfeiriad 0x70, felly gad lonydd i'w Osodiad **Cyfeiriad**.

## deeper:address

Ar I2C mae gan bob rhan gyfeiriad, fel rhif tŷ. Mae'r dangosydd hwn yn dechrau ar 0x70, a gall ei badiau sodro ei symud hyd at 0x77. Rhaid i'r Rhaglen ofyn am y rhif cywir, neu does neb yn ateb.
