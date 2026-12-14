## title

Dewis modiwl canfod

## summary

Mae modiwl fflam, llinell, rhwystr IR neu reed yn tynnu ei bin OUT yn isel pan fydd yn synhwyro rhywbeth. Goleua LED gydag ef.

## complete

Mae dy ganfodydd yn gweithio. Mae'r modiwl yn cadw OUT yn uchel tra bydd yn synhwyro dim, felly nid oes gan y LED unrhyw gerrynt. Pan fydd yn synhwyro rhywbeth, mae'n tynnu OUT yn isel. Mae hynny'n gadael i'r cerrynt lifo o'r wifren goch drwy'r gwrthydd a'r LED i mewn i'r modiwl. Mae synhwyrydd fflam, synhwyrydd dilyn llinell, synhwyrydd rhwystr IR a modiwl switsh corsen i gyd yn gweithio fel hyn. Mae'r modiwlau nwy, gwres, dŵr, golau a chyffwrdd yn gweithio'r ffordd arall.

## step:add-module

Ychwanega **fodiwl canfod**. Mae **Modiwl synhwyrydd fflam** yn ddewis da. Mae **Synhwyrydd dilyn llinell**, **synhwyrydd rhwystr IR** neu **Fodiwl switsh corsen** yn gweithio yr un fath. Mae ei VCC yn mynd wrth y wifren goch, ei GND wrth y wifren ddu a'i OUT wrth goes fer y LED. Gwasga **Rhedeg**. Mae'n synhwyro dim, felly mae'r LED yn aros yn dywyll.

## step:sense-something

Dewisa'r modiwl a dod â **Pellter y rhwystr** i lawr i 10 cm, fel petai fflam yn agos. Mae'r modiwl yn tynnu OUT yn isel ac mae'r LED yn goleuo.

## tip:sense-something

Dewisa'r modiwl, yna newid ei Ysgogiad tra bydd y Gylched yn rhedeg. Ar gyfer synhwyrydd fflam, llithra **Pellter y rhwystr** i lawr.

## hint:needs-module

Llusga **fodiwl canfod** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:vcc-not-to-plus

Mae'n rhaid i VCC y modiwl rannu colofn â'r wifren goch.

## hint:gnd-not-to-minus

Mae'n rhaid i GND y modiwl rannu colofn â'r wifren ddu.

## hint:out-not-to-led

Mae'n rhaid i OUT y modiwl rannu colofn â choes fer y LED.

## hint:led-dark

Mae'r LED wedi'i oleuo, ond nid yw'r modiwl yn synhwyro dim. Gwna'n siŵr fod coes fer y LED ar OUT, nid ar y wifren ddu.

## hint:led-lit-early

Mae'r LED wedi'i oleuo, ond nid yw'r modiwl yn synhwyro dim. Gwna'n siŵr fod coes fer y LED ar OUT, nid ar y wifren ddu.

## hint:led-lit

Nid yw cerrynt y LED yn iawn eto.

## hint:senses-nothing

Mae'r LED yn dal yn dywyll. Dewisa'r modiwl a dod â **Pellter y rhwystr** i lawr i 10 cm.

## deeper:open-collector-style

Mae gan bob modiwl wrthydd bach sy'n dal OUT yn uchel, a switsh sy'n uno OUT â'r ddaear pan fydd yn synhwyro rhywbeth. Mae'r LED yn eistedd rhwng y wifren goch ac OUT, felly dim ond pan fydd y switsh yn tynnu OUT i lawr y mae'n goleuo. Mae'r modiwlau nwy, gwres, dŵr, golau a chyffwrdd yn gwneud y gwrthwyneb. Maen nhw'n dal OUT yn isel wrth orffwys ac yn ei wthio'n uchel pan fyddan nhw'n synhwyro rhywbeth. I'r rheini, mae'r LED yn mynd rhwng OUT a'r wifren ddu.
