## title

Croes ar grid LED

## summary

Mae gan grid 8×8 64 LED y gellir eu cyfeirio. Tynna groeslin goch a chroeslin las sy'n gwneud croes.

## complete

Mae'r groes wedi'i thynnu. Mae'r 64 LED mewn un gadwyn hir sy'n igam-ogamu yn ôl ac ymlaen, felly mae pob ail res yn rhedeg am yn ôl. Mae ffwythiant bach yn y Rhaglen yn troi x ac y yn lle'r LED yn y gadwyn.

## step:add-grid

Mae cyflenwad USB yn bwydo 5 V i'r rheilen goch. Mae gan y bwrdd Raglen **C** sy'n tynnu dwy groeslin. Dewisa'r bwrdd i'w darllen.

Ychwanega'r **Matrics LED RGB 8×8**, gyda **gwrthydd 330 Ω** o **D6** i'w **DIN**. Ychwanega **gynhwysydd 1000 µF** ar draws y rheiliau. Gwifra **VCC** y grid i **+** a'i **GND** i **−**.

## step:run-it

Gwasga **Rhedeg**. Mae croeslin goch a chroeslin las yn croesi yn y canol. Mae un ar bymtheg o LEDs wedi'u goleuo.

## tip:run-it

Gwasga **Rhedeg** a gwylia'r grid.

## hint:needs-grid

Llusga **Matrics LED RGB 8×8** o'r drôr **Rhannau**.

## hint:grid-not-powered

Mae angen **VCC** y grid ar y rheilen **+** goch a **GND** ar y rheilen **−** las.

## hint:needs-capacitor

Ychwanega **gynhwysydd 1000 µF** ar draws y rheiliau: **+** i **+**, **−** i **−**.

## hint:grid-dark

Mae'r grid yn dywyll. Gwna'n siŵr fod y **gwrthydd 330 Ω** yn mynd o **D6** i **DIN**, nid i **DOUT**. Yna gwasga **Rhedeg**.

## deeper:snake

Mae gwifro'r gadwyn fel neidr yn arbed gwifrau hir: mae diwedd un rhes reit wrth ymyl dechrau'r nesaf. Mae'r gost yn y Rhaglen. Ar resi odrif mae rhif y LED yn mynd o'r dde i'r chwith, felly mae'r ffwythiant yn cyfrif yn ôl o ddiwedd y rhes.
