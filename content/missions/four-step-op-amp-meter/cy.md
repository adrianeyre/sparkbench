## title

Mesurydd mwyhadur gweithredol pedwar cam

## summary

Mae mwyhadur gweithredol cwad yn cymharu bwlyn â phedwar cam ysgol wrthyddion, ac yn goleuo mwy o LEDau wrth i'r bwlyn godi.

## complete

Mae dy fesurydd yn gweithio. Mae pob mwyhadur gweithredol yn gofyn un cwestiwn: ydy'r bwlyn uwchben fy ngham i? Mae'r bwlyn ar 4.5 V, uwchben y ddau gam cyntaf, felly mae dau LED yn goleuo. Tro'r bwlyn i fyny ac mae mwy yn ymuno â nhw. Byddai LM324 neu TL074 yn gwneud y gwaith hwn.

## step:add-op-amp

Mae bwlyn ac ysgol o bum gwrthydd 10 kΩ yn barod. Ychwanega **fwyhadur gweithredol cwad**. Mae **LM324** yn ddechrau da. Bydd **TL074** yn gwneud y tro hefyd. Mae pin 4 yn mynd at y wifren goch a phin 11 at y wifren ddu. Mae ei bedwar mewnbwn + (pinnau 3, 5, 10 a 12) i gyd yn mynd wrth goes ganol y bwlyn. Mae ei bedwar mewnbwn − yn mynd i bedwar cam yr ysgol.

## step:add-leds

Ychwanega bedwar **LED**, un o bob gwrthydd 1 kΩ i'r wifren ddu. Mae pob coes hir yn wynebu ei gwrthydd. Gwasga **Rhedeg**. Mae'r bwlyn ar 4.5 V, felly mae'r ddau LED cyntaf yn goleuo. Dewisa'r bwlyn a llithra **Safle'r bwlyn** i fyny i oleuo mwy.

## hint:needs-op-amp

Llusga fwyhadur gweithredol cwad o'r drôr **Rhannau**. Mae LM324 yn ddewis da.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:no-power

Rhaid i bin 4 rannu colofn gyda'r wifren goch. Rhaid i bin 11 rannu colofn gyda'r wifren ddu.

## hint:input-not-on-knob

Rhaid i bin 3, mewnbwn + y mwyhadur gweithredol cyntaf, rannu colofn gyda choes ganol y bwlyn.

## hint:step-wrong

Dylai pin 2 eistedd ar gam cyntaf yr ysgol, tua 1.8 V. Gwiria fod y mwyhadur gweithredol yn eistedd yn y colofnau cywir.

## hint:needs-four-leds

Ychwanega bedwar LED, un ar gyfer pob allbwn mwyhadur gweithredol.

## hint:first-step-low

Dylai'r allbwn cyntaf fod yn uchel. Gwiria fod y bwlyn ar 4.5 V, uwchben y cam cyntaf.

## hint:second-step-low

Dylai'r ail allbwn fod yn uchel. Gwiria fod y bwlyn ar 4.5 V, uwchben yr ail gam.

## hint:third-step-high

Dylai'r trydydd allbwn fod yn isel. Mae ei gam ar 5.4 V, uwchben y bwlyn. Gwiria fod **Safle'r bwlyn** yn y canol.

## deeper:four-in-one

Pedwar mwyhadur gweithredol mewn un sglodyn yw mwyhadur gweithredol cwad, sy'n rhannu'r un ddwy goes cyflenwad. Yma does gan yr un ohonyn nhw adborth, felly mae pob un yn gymharydd. Mae eu hallbynnau'n mynd yn uchel pan fydd y bwlyn uwchben eu cam. Mae'r ysgol yn rhannu 9 V yn gamau o 1.8 V, felly mae'r camau ar 1.8, 3.6, 5.4 a 7.2 V.
