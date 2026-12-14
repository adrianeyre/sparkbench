## title

Dau fflachiwr ar 556

## summary

Mae 556 yn dal dau amserydd 555. Gall dau sglodyn wneud y gwaith hwn, ac mae pob hanner yn fflachio ei LED ei hun.

## complete

Mae'r ddau hanner yn fflachio. Maen nhw'n rhannu pŵer, ond mae gan bob un ei wrthyddion a'i gynhwysydd ei hun, felly mae pob un yn cadw ei amser ei hun. Byddai 556 neu ICM7556 yn gwneud y gwaith hwn.

## step:add-chip

Mae dwy set o wrthyddion yn barod, un ar gyfer pob amserydd. Ychwanega **amserydd deuol**. Mae **556** yn ddechrau da. Bydd **ICM7556** yn gwneud y tro hefyd. Mae pin 14 yn mynd i'r wifren goch a phin 7 i'r wifren ddu. Mae pinnau 4 a 10 yn mynd i'r wifren goch hefyd. Mae amserydd un yn defnyddio pinnau 1, 2, 5 a 6. Mae amserydd dau yn defnyddio pinnau 8, 9, 12 a 13.

## step:add-capacitors

Ychwanega ddau **gynhwysydd**, un ar ddiwedd pob gwrthydd hir, i'r wifren ddu. Mae pob coes + wrth ei gwrthydd. Dewisa bob un a gosod ei **Cynhwysedd** i 22 µF. Ychwanega'r ddau **LED** hefyd, o bob gwrthydd 470 Ω i'r wifren ddu. Gwasga **Rhedeg** a gwylia'r ddau'n fflachio.

## hint:needs-chip

Llusga amserydd deuol o'r drôr **Rhannau**. Mae 556 yn ddewis da.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:no-power

Rhaid i bin 14 rannu colofn â'r wifren goch.

## hint:no-ground

Rhaid i bin 7 rannu colofn â'r wifren ddu.

## hint:first-timer-wrong

Rhaid i bin 1, Pin gollwng yr amserydd cyntaf, rannu colofn â'r gwrthydd 1 kΩ.

## hint:needs-two-capacitors

Ychwanega ddau gynhwysydd, un ar gyfer pob amserydd.

## hint:needs-two-leds

Ychwanega ddau LED, un ar gyfer pob amserydd.

## hint:first-cap-plus

Rhaid i goes + cynhwysydd ymuno â diwedd y gwrthydd 22 kΩ, ym Mhin trothwy'r amserydd cyntaf (pin 2).

## hint:second-cap-plus

Rhaid i goes + cynhwysydd ymuno â diwedd y gwrthydd 47 kΩ, ym Mhin trothwy'r ail amserydd (pin 12).

## hint:keep-running

Cadwa fe'n rhedeg am ychydig eiliadau fel y gelli di weld y LEDau'n fflachio.

## hint:never-on

Nid yw'r LED wedi dod ymlaen. Gwiria fod ei goes hir wrth y gwrthydd.

## hint:never-off

Mae'r LED yn aros ymlaen. Gwiria fod y cynwysyddion wedi'u gosod i 22 µF.

## deeper:two-halves

Dau amserydd 555 mewn un sglodyn yw 556, gyda phŵer a rennir. Mae gan y cyntaf wrthydd 22 kΩ, felly mae'n fflachio tua dwywaith mor gyflym â'r ail, sydd â gwrthydd 47 kΩ. Fersiwn CMOS pŵer isel yw'r ICM7556, gyda'r un coesau.
