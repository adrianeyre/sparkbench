## title

Enfys ar gylch o 16 LED

## summary

Tro gylch o 16 LED y gellir mynd i'r afael â nhw yn enfys sy'n troelli. Mae un wifren ddata yn gosod lliw pob LED.

## complete

Mae'r enfys yn troi. Mae pob LED yn pasio'r data ymlaen i'r nesaf, felly mae un wifren yn cyrraedd y pump ar ddeg arall. Mae unrhyw ran LED y gellir mynd i'r afael â hi yn gweithio yr un fath: dim ond nifer y LEDau sy'n newid.

## step:add-ring

Mae cyflenwad USB yn bwydo 5 V i'r rheilen goch, ac mae'r bwrdd yn cymryd ei bŵer oddi yno. Mae gan y bwrdd Raglen **C** sy'n gwneud enfys. Dewisa'r bwrdd i'w darllen.

Ychwanega'r **cylch LED RGB (16 LED)**, gyda **gwrthydd 330 Ω** o **D6** i'w **DIN**. Ychwanega **gynhwysydd 1000 µF** ar draws y rheiliau. Cysyllta **VCC** y cylch â **+** a **GND** â **−**.

## step:run-it

Gwasga **Rhedeg**. Mae pob un o'r un ar bymtheg LED yn goleuo, ym mhob lliw'r enfys, ac mae'r lliwiau'n troi o amgylch y cylch.

## tip:run-it

Gwasga **Rhedeg** a gwylia'r cylch.

## hint:needs-ring

Llusga **gylch LED RGB (16 LED)** o'r drôr **Rhannau**.

## hint:ring-not-powered

Mae'r cylch angen **VCC** ar y rheilen **+** goch a **GND** ar y rheilen **−** las.

## hint:needs-capacitor

Ychwanega **gynhwysydd 1000 µF** ar draws y rheiliau: **+** i **+**, **−** i **−**.

## hint:ring-dark

Mae'r cylch yn aros yn dywyll. Gwna'n siŵr fod y **gwrthydd 330 Ω** yn mynd o **D6** i **DIN**, nid i **DOUT**. Yna gwasga **Rhedeg**.

## deeper:hue

Mae'r Rhaglen yn dewis lliw ar gyfer pob LED yn ôl ei gwerth lliw (hue), rhif o 0 i 255 sy'n mynd o amgylch yr olwyn liwiau. Mae LED 0 yn cael y rhif cychwyn ac mae pob LED nesaf yn cael 16 yn fwy. Bob tro rownd, mae'r rhif cychwyn yn symud ychydig, ac mae'r enfys yn troi.
