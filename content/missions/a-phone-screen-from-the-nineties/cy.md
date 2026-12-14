## title

Sgrin ffôn o'r nawdegau

## summary

Mae sgrin Nokia 5110 yn fach, yn llwyd ac yn rhad iawn. Mae'n rhedeg ar 3.3 V, felly pwysa hi o Bin 3.3 V y bwrdd a dangosa deitl.

## complete

Mae'r hen sgrin ffôn yn gweithio. Mae ganddi 84 dot ar draws a 48 i lawr, a dim ond ar 3.3 V y mae'n rhedeg. Mae ei phin golau cefn yn LED, felly mae'n rhannu'r un 3.3 V.

## step:add-power

Mae gan y bwrdd Raglen **C** sy'n ysgrifennu teitl. Dewisa'r bwrdd i'w darllen.

Ychwanega'r sgrin **Nokia 5110**. Gwifra **GND** i **GND**. Gwifra **VCC** a **LIGHT** i Bin **3V3** y bwrdd, nid **5V**. Yna'r pum gwifren signal. Mae **SCK** yn mynd i **D13** a **MOSI** i **D11**. Mae **CS** yn mynd i **D4**, **DC** i **D5** a **RES** i **D3**.

## step:run-it

Gwasga **Rhedeg**. Mae'r teitl yn ymddangos, gyda llinell oddi tano.

## tip:run-it

Gwasga **Rhedeg** a gwylia'r sgrin.

## hint:needs-screen

Llusga sgrin **Nokia 5110** o'r drôr **Rhannau**.

## hint:screen-not-powered

Mae'r sgrin angen **GND** ar **GND**, a **VCC** a **LIGHT** ill dau ar **3V3**.

## hint:screen-not-wired

Gwiria'r pum gwifren signal: **SCK** i **D13**, **MOSI** i **D11**, **CS** i **D4**, **DC** i **D5** a **RES** i **D3**.

## hint:screen-blank

Nid yw'r sgrin yn dangos teitl eto. Mae angen **3V3** arni, nid **5V**, felly gwiria ei gwifrau pŵer. Yna gwasga **Rhedeg**.

## deeper:voltage

Mae sglodyn y 5110 wedi'i wneud ar gyfer 3.3 V. Ar 5 V gall gael ei niweidio. Mae'r bwrdd hwn yn rhoi 5 V ar ei Bins signal hefyd, y mae adeiladwyr go iawn yn ei drwsio gyda gwrthyddion sy'n torri'r signal i lawr. Mae'r efelychydd yn fwy caredig na'r peth go iawn.
