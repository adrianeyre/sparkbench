## title

Pêl ar yr OLED SPI

## summary

Mae gan yr OLED hwn saith pin, nid pedwar. Gwifra fe i binnau SPI y bwrdd a rholia bêl ar draws y sgrin.

## complete

Mae'r bêl yn rholio. Mae SPI yn defnyddio gwifren cloc a gwifren data, a thair arall: un i ddewis y sgrin, un i ddweud "gorchymyn yw hwn neu ddot", ac un i'w ailosod. Mae'n gyflymach nag I2C, ond mae angen mwy o wifrau.

## step:add-power

Mae gan y bwrdd Raglen **C** sy'n rholio pêl. Dewisa'r bwrdd i'w darllen.

Ychwanega'r **Sgrin OLED (SPI, 7 pin)**. Gwifra **GND** i **GND** a **VCC** i **5V**. Yna'r pum gwifren signal. Mae **SCK** (y cloc) yn mynd i **D13** a **MOSI** (y data) i **D11**. Mae **CS** yn mynd i **D10**, **DC** i **D9** a **RES** i **D8**.

## step:run-it

Gwasga **Rhedeg**. Mae'r bêl yn rholio ar draws y sgrin.

## tip:run-it

Gwasga **Rhedeg** a gwylia'r OLED.

## hint:needs-oled

Llusga **Sgrin OLED (SPI, 7 pin)** o'r drôr **Rhannau**.

## hint:oled-not-powered

Mae angen **GND** ar **GND** a **VCC** ar **5V** ar yr OLED.

## hint:oled-not-wired

Gwiria y pum gwifren signal: **SCK** i **D13**, **MOSI** i **D11**, **CS** i **D10**, **DC** i **D9** a **RES** i **D8**.

## hint:oled-blank

Nid yw'r sgrin yn dangos dim eto. Gwna'n siŵr nad yw **SCK** a **MOSI** wedi'u cyfnewid, yna gwasga **Rhedeg**.

## deeper:spi

Ar SPI mae'r bwrdd, y meistr, yn anfon darnau i lawr MOSI, ac mae un curiad ar SCK yn dweud "darllena un nawr". Mae'r dewis sglodyn, CS, yn mynd yn isel i ddeffro'r sgrin hon yn unig, felly gall sawl rhan rannu SCK a MOSI.
