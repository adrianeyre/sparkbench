## title

Bar sy'n dilyn bwlyn

## summary

Mae stribed o 8 LED cyfeiriadwy yn gwneud graff bar. Po bellaf y troi'r bwlyn, y mwyaf o LEDau sy'n goleuo.

## complete

Mae'r bar yn dilyn y bwlyn. Cadwyn hir o LEDau ar un wifren ddata yw'r stribed. Mae stribedi hirach yn gweithio yr un ffordd, ond mae angen llawer mwy o gerrynt arnyn nhw o'r cyflenwad.

## step:add-strip

Mae cyflenwad USB yn bwydo 5 V i'r rheilen goch, ac mae bwlyn eisoes wedi'i wifro i **A0**. Mae gan y bwrdd Raglen **C** sy'n goleuo bar. Dewisa'r bwrdd i'w darllen.

Ychwanega'r **stribed LED RGB**, gyda **gwrthydd 330 Ω** o **D6** i'w **DIN**. Ychwanega **gynhwysydd 1000 µF** ar draws y rheiliau. Gwifra **VCC** y stribed i **+** a **GND** i **−**.

## step:turn-it

Gwasga **Rhedeg**. Gyda'r bwlyn yn y canol, mae tua hanner y LEDau'n goleuo mewn bar gwyrdd. Tro'r bwlyn i fyny ac i lawr: mae'r bar yn tyfu ac yn crebachu.

## tip:turn-it

Gwasga **Rhedeg**, yna tro'r bwlyn.

## hint:needs-strip

Llusga **stribed LED RGB** o'r drôr **Rhannau**.

## hint:strip-not-powered

Mae'r stribed angen **VCC** ar y rheilen **+** goch a **GND** ar y rheilen **−** las.

## hint:needs-capacitor

Ychwanega **gynhwysydd 1000 µF** ar draws y rheiliau: **+** i **+**, **−** i **−**.

## hint:strip-dark

Mae rhy ychydig o LEDau ymlaen. Gwiria fod pin canol y bwlyn yn mynd i **A0**. Gwiria fod y **gwrthydd 330 Ω** yn mynd o **D6** i **DIN**, nid i **DOUT**.

## deeper:current

Gall pob LED gymryd tua 60 mA ar wyn llawn. Gallai wyth LED gymryd bron hanner amper, a gallai stribed o 60 LED gymryd 3.6 A. Mae'r Rhaglen yn gosod disgleirdeb isel, ac mae angen cyflenwad pŵer ei hun ar stribedi hir, nid y bwrdd.
