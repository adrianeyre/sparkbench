## title

Bariau lliw ar TFT bach

## summary

Mae'r TFT 1.8 modfedd yn dangos lliw. Cysyllta ef a thynna dri bar: coch, gwyrdd a glas.

## complete

Tri bar o liw. Mae pob dot yn cael 16 did: pump ar gyfer coch, chwech ar gyfer gwyrdd a phump ar gyfer glas. Mae unrhyw TFT bach ar y gwifrau hyn yn gwneud yr un gwaith, a dim ond llyfrgell y Rhaglen sy'n newid.

## step:add-power

Mae gan y bwrdd Raglen **C** sy'n tynnu'r bariau. Dewisa'r bwrdd i'w darllen.

Ychwanega'r **TFT 1.8"**. Mae unrhyw TFT o'r drôr **Rhannau** yn rhannu'r Pinnau hyn, ond defnyddia'r un hwn. Cysyllta **GND** i **GND**. Cysyllta **VCC** a **LED** (y golau cefn) i **5V**. Yna'r pum gwifren signal. Mae **SCK** yn mynd i **D13** a **MOSI** i **D11**. Mae **CS** yn mynd i **D10**, **DC** i **D9** a **RESET** i **D8**.

## step:run-it

Gwasga **Rhedeg**. Mae tri bar o liw yn ymddangos: coch, gwyrdd a glas.

## tip:run-it

Gwasga **Rhedeg** a gwylia'r TFT.

## hint:needs-tft

Llusga **TFT 1.8"** o'r drôr **Rhannau**.

## hint:tft-not-powered

Mae'r TFT angen **GND** ar **GND**, a **VCC** a **LED** ill dau ar **5V**.

## hint:tft-not-wired

Gwiria'r pum gwifren signal: **SCK** i **D13**, **MOSI** i **D11**, **CS** i **D10**, **DC** i **D9** a **RESET** i **D8**.

## hint:tft-blank

Dydy'r sgrin ddim yn dangos bariau eto. Gwiria nad yw **SCK** a **MOSI** wedi'u cyfnewid, yna gwasga **Rhedeg**.

## deeper:rgb565

Mae dot lliw yn 16 did: 5 ar gyfer coch, 6 ar gyfer gwyrdd a 5 ar gyfer glas. Mae gwyrdd yn cael y did ychwanegol oherwydd bod ein llygaid yn gorau am wahaniaethu rhwng gwyrddion. Mae hynny'n rhoi 65 536 o liwiau.
