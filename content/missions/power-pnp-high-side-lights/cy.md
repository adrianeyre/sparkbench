## title

Goleuadau ochr uchel PNP pŵer

## summary

Mae transistor PNP pŵer yn newid llwythi o'r ochr +. Defnyddia un i oleuo dau LED ar unwaith.

## complete

Mae dy oleuadau'n gweithio. Mae'r gwaelod yn cael ei ddal yn uchel, felly maen nhw'n dechrau wedi diffodd. Mae'r botwm yn tynnu'r gwaelod i lawr, ac mae'r transistor PNP pŵer yn gadael i gerrynt lifo o + i'r ddau LED. Byddai TIP32C, TIP42C neu BD140 i gyd yn gwneud y gwaith hwn.

## step:add-pnp

Ychwanega **transistor PNP pŵer**. Mae **TIP32C** yn ddechrau da. Bydd **TIP42C** neu **BD140** yn gwneud y tro hefyd. Mae ei allyrrydd (E) yn mynd i'r wifren goch. Mae ei waelod (B) yn mynd rhwng y ddau wrthydd 4.7 kΩ. Mae ei gasglwr (C) yn mynd lle mae'r ddau wrthydd 470 Ω yn cwrdd. Gwasga **Rhedeg**. Mae'r LEDau'n aros wedi diffodd.

## step:add-button

Ychwanega **fotwm gwthio** o'r gwrthydd 4.7 kΩ isaf i'r wifren ddu. Gwasga **Rhedeg** a'i ddal gyda **Gwasgu a dal**. Mae'r ddau LED yn goleuo.

## hint:needs-pnp

Llusga transistor PNP pŵer o'r drôr **Rhannau**. Mae TIP32C yn ddewis da.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:emitter-not-to-plus

Mae allyrrydd (E) PNP yn mynd i +. Rho ef yng ngholofn y wifren goch.

## hint:base-not-to-divider

Rhaid i'r gwaelod (B) rannu colofn â'r pwynt rhwng y ddau wrthydd 4.7 kΩ.

## hint:collector-not-to-leds

Rhaid i'r casglwr (C) rannu colofn â gwrthyddion 470 Ω y LEDau.

## hint:led-on-too-soon

Mae'r LEDau ymlaen cyn i'r botwm gael ei wasgu. Gwiria'r coesau: allyrrydd i +, gwaelod i'r gwrthyddion.

## hint:needs-button

Llusga fotwm gwthio o'r drôr **Rhannau**.

## hint:led-current

Dydy cerrynt y LED ddim yn iawn eto.

## hint:led-off

Mae'r LEDau wedi diffodd. Dal y botwm gyda **Gwasgu a dal**.

## deeper:complementary

Mae NPN pŵer a PNP pŵer yn **bâr cyflenwol**: y TIP31C a'r TIP32C, y TIP41C a'r TIP42C, y BD139 a'r BD140. Mae un yn newid ar yr ochr − a'r llall ar yr ochr +. Rho nhw gyda'i gilydd a gall cylched wthio cerrynt allan a'i dynnu'n ôl.
