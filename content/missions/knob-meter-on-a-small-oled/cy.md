## title

Mesurydd bwlyn ar OLED bach

## summary

Mae bwlyn yn gosod rhif o 0 i 1023. Dangos ef ar OLED main sydd ddim ond 32 dot o uchder, gyda bar sy'n llenwi i gyfateb.

## complete

Mae'r sgrin fach yn dilyn y bwlyn. Byddai unrhyw OLED ar y gwifrau hyn yn gweithio: maen nhw i gyd yn rhannu pedair gwifren, pŵer, daear, SCL ac SDA, ac mae'r Rhaglen yn dewis maint y sgrin.

## step:add-oled

Mae gan y bwrdd Raglen **C**, ac mae bwlyn eisoes wedi'i wifro i **A0**. Dewisa'r bwrdd i ddarllen y Rhaglen.

Ychwanega **OLED 128×32**. Bydd unrhyw OLED bach o'r drôr **Rhannau** yn gwneud y tro, ond defnyddia'r un hwn. Gwifra **GND** i **GND**, **VCC** i **5V**, **SDA** i **A4** a **SCL** i **A5**.

## step:turn-it

Gwasga **Rhedeg**. Mae'r rhif a'r bar yn dilyn y bwlyn. Tro'r bwlyn i fyny'n llwyr: mae'r bar yn llenwi'r sgrin.

## tip:turn-it

Gwasga **Rhedeg**, yna tro'r bwlyn i fyny.

## hint:needs-oled

Llusga **OLED 128×32** o'r drôr **Rhannau**.

## hint:oled-not-wired

Mae angen pedair gwifren ar yr OLED: **GND** i **GND**, **VCC** i **5V**, **SDA** i **A4** a **SCL** i **A5**.

## hint:oled-blank

Dydy'r sgrin ddim yn dangos dim eto. Gwiria nad yw **SDA** a **SCL** wedi'u cyfnewid, yna gwasga **Rhedeg**.

## deeper:sizes

Mae gan yr OLED 128×32 128 dot ar draws a 32 i lawr: hanner uchder yr un 128×64 cyffredin. Mae'n defnyddio'r un sglodyn a'r un pedair gwifren. Dim ond y Rhaglen sy'n newid: mae'n dweud 32 yn lle 64.
