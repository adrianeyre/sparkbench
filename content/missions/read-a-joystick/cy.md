## title

Darllen ffon reoli

## summary

Dau botensiomedr a botwm yw ffon reoli bawd. Mae bwrdd yn darllen ble mae'r ffon.

## complete

Darllenodd y bwrdd eich ffon. Wrth orffwys mae pob echel yn agos at y canol, tua 512. Pan gaiff ei gwthio i'r pen mae'n darllen tua 1023. Mae'r ffon yn ddau botensiomedr, un ar gyfer chwith a dde ac un ar gyfer i fyny ac i lawr. Mae gwasgu'r ffon i lawr yn fotwm.

## step:add-stick

Ar y bwrdd mae **microreolydd** gydag LED coch ac LED gwyrdd. Ychwanegwch **ffon reoli**. Cysylltwch VRx a VRy â phinnau A0 ac A1 y bwrdd, ac SW â phin 2. Cysylltwch **+5V** â phin 5V y bwrdd a GND â'r wifren ddu.

## step:press-stick

Pwyswch **Rhedeg** ac agorwch y **Monitor Serial**. Mae'r bwrdd yn argraffu X ac Y, y ddau'n agos at 512. Dewiswch y ffon reoli a defnyddiwch **Gwasgu a dal**. Mae'r bwrdd yn ychwanegu'r gair “pressed”.

## tip:press-stick

Pwyswch **Rhedeg**. Agorwch y **Monitor Serial**. Gwasgwch y ffon i lawr.

## hint:needs-stick

Llusgwch **ffon reoli** o'r drôr **Rhannau** i'r fainc.

## hint:short-circuit

Mae'r ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynnwch y Gwifren sy'n eu huno.

## hint:vrx-not-on-a0

Dylai VRx y ffon reoli gysylltu â phin A0 y bwrdd.

## hint:vry-not-on-a1

Dylai VRy y ffon reoli gysylltu â phin A1 y bwrdd.

## hint:sw-not-on-pin

Dylai SW y ffon reoli gysylltu â phin 2 y bwrdd.

## hint:vcc-not-on-5v

Dylai pin +5V y ffon reoli gysylltu â phin 5V y bwrdd.

## hint:gnd-not-to-minus

Dylai pin GND y ffon reoli gysylltu â'r wifren ddu.

## hint:press-not-seen

Ni welodd y bwrdd y gwasgiad. Pwyswch **Rhedeg**, yna dewiswch y ffon reoli a defnyddiwch **Gwasgu a dal**. Gwiriwch y pum gwifren.

## deeper:two-pots

Potensiomedr 10 kΩ yw pob echel, gyda'r sychwr yn cael ei ddal gan y ffon. Yn y canol mae'r sychwr hanner ffordd i foltedd y cyflenwad, felly mae'r bwrdd yn darllen tua 512 allan o 1023. Gwthiwch y ffon un ffordd ac mae'r foltedd yn codi. Gwthiwch hi'r ffordd arall ac mae'n disgyn.
