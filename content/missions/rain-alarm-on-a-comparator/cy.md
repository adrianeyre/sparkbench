## title

Larwm glaw ar gymharydd

## summary

Mae cymharydd yn gwylio synhwyrydd glaw ac yn goleuo LED pan fydd y synhwyrydd yn gwlychu. Gall dau sglodyn wneud y gwaith hwn.

## complete

Mae dy larwm glaw yn gweithio. Dim ond gofyn pa fewnbwn sydd uchaf y mae'r cymharydd. Pan fydd y synhwyrydd gwlyb yn codi'r mewnbwn − uwchlaw'r cyfeirnod 4.5 V, mae'r allbwn yn tynnu'n isel ac mae'r LED yn goleuo. Byddai LM393 neu LM2903 yn gwneud y gwaith hwn.

## step:add-comparator

Mae cyfeirnod o 4.5 V a synhwyrydd glaw yn barod. Ychwanega **gymharydd deuol**. Mae **LM393** yn ddechrau da. Bydd **LM2903** yn gwneud y tro hefyd. Mae ei Bin cyflenwad (**vcc**) yn mynd i'r wifren goch a'i Bin **gnd** i'r wifren ddu. Mae ei fewnbwn + yn mynd wrth y cyfeirnod. Mae ei fewnbwn − yn mynd wrth y synhwyrydd glaw.

## step:add-led

Ychwanega **LED** o'r gwrthydd 1 kΩ i allbwn y cymharydd. Mae ei goes hir yn wynebu'r gwrthydd. Gwasga **Rhedeg**. Mae'n sych, felly mae'r LED i ffwrdd. Dewisa'r synhwyrydd glaw a llithra **Lleithder** i fyny i 80.

## hint:needs-comparator

Llusga gymharydd deuol o'r drôr **Rhannau**. Mae LM393 yn ddewis da.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:no-power

Rhaid i Bin **vcc** y cymharydd rannu colofn â'r wifren goch. Mae ei Bin **gnd** yn mynd i'r wifren ddu.

## hint:minus-not-on-sensor

Rhaid i fewnbwn − y cymharydd rannu colofn â choes isaf y synhwyrydd glaw, lle mae'r gwrthydd 10 kΩ yn mynd.

## hint:reference-wrong

Dylai'r mewnbwn + eistedd ar tua 4.5 V. Gwiria ei fod yn rhannu colofn â'r ddau wrthydd 10 kΩ sy'n gwneud y cyfeirnod.

## hint:led-not-to-output

Rhaid i'r gwrthydd a'r LED wneud cadwyn o'r wifren goch i allbwn y cymharydd, gyda choes fer y LED wrth yr allbwn.

## hint:led-current

Nid yw'r LED yn gwneud yr hyn y dylai eto.

## hint:still-dry

Mae'r LED yn dywyll. Gwlycha'r synhwyrydd: dewisa fe a chodi **Lleithder** tra bo'r Cylched yn rhedeg.

## deeper:open-collector

Mae gan y cymharyddion hyn allbwn casglwr agored. Dim ond tynnu i lawr y gall. Pan fydd − yn uwch na +, mae'n cysylltu'r allbwn â 0 V ac mae'r LED yn goleuo. Fel arall mae'n gollwng gafael ac nid oes gan y LED lwybr. Yn sych, mae'r synhwyrydd tua 40 kΩ ac mae − yn eistedd ger 1.8 V. Ar 80 % lleithder mae'n gostwng i tua 4 kΩ ac mae − yn codi i tua 6.4 V.
