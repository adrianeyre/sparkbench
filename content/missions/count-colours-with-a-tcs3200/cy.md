## title

Cyfrif lliwiau gyda TCS3200

## summary

Mae TCS3200 yn troi pob lliw golau yn llif o guriadau. Mae bwrdd yn eu hamseru ac yn goleuo LED y lliw cryfaf.

## complete

Mae dy synhwyrydd lliw yn gweithio. Mae gan y TCS3200 bedwar hidlydd lliw. Mae'r bwrdd yn dewis un gyda phinnau S2 ac S3 ac yn amseru am ba hyd mae OUT yn aros yn isel. Mae curiad byrrach yn golygu mwy o'r lliw hwnnw. Mae'r bwrdd yn goleuo'r LED coch, gwyrdd neu las ar gyfer yr un cryfaf.

## step:add-sensor

Ychwanega **Synhwyrydd lliw TCS3200**. Mae ei binnau S0, S1, S2 ac S3 yn mynd i binnau'r bwrdd **D4**, **D5**, **D6** a **D7**. Mae ei OUT yn mynd i **D8**. Mae ei VCC yn mynd i bin **5V** y bwrdd a'i GND wrth y wifren ddu.

## step:show-red

Gwasga **Rhedeg**. Mae'r bwrdd yn argraffu hyd curiad ar gyfer pob lliw. Yna dewisa'r synhwyrydd a dewis y rhagosodiad **Tomato aeddfed** ar gyfer ei **Lliw**. Mae'r LED coch yn goleuo.

## tip:show-red

Gwasga **Rhedeg**, yna dewisa'r synhwyrydd a dewis y rhagosodiad **Tomato aeddfed** ar gyfer **Lliw**.

## hint:needs-sensor

Llusga **Synhwyrydd lliw TCS3200** o'r drôr **Rhannau**.

## hint:short-circuit

Mae'r ochrau + a − wedi'u huno'n uniongyrchol. Tynna'r wifren sy'n eu huno.

## hint:vcc-not-to-5v

Mae'n rhaid i VCC y synhwyrydd rannu colofn â phin **5V** y bwrdd.

## hint:gnd-not-to-minus

Mae'n rhaid i GND y synhwyrydd rannu colofn â'r wifren ddu.

## hint:s0-not-on-d4

Mae'n rhaid i S0 y synhwyrydd rannu colofn â phin **D4** y bwrdd.

## hint:s3-not-on-d7

Mae'n rhaid i S3 y synhwyrydd rannu colofn â phin **D7** y bwrdd.

## hint:out-not-on-d8

Mae'n rhaid i OUT y synhwyrydd rannu colofn â phin **D8** y bwrdd.

## hint:no-reading

Nid yw'r bwrdd wedi argraffu darlleniad lliw. Gwasga **Rhedeg** a gwiria'r gwifrau o'r synhwyrydd.

## hint:red-lit

Nid yw cerrynt y LED coch yn iawn eto.

## hint:colour-not-red

Mae'r LED coch yn dywyll. Dewisa'r synhwyrydd a dewis y rhagosodiad **Tomato aeddfed** ar gyfer **Lliw** tra mae'r Cylched yn rhedeg.

## deeper:pulse-timing

Mae'r TCS3200 yn troi golau yn don sgwâr. Po fwyaf o olau'r lliw a ddewiswyd, y cyflymaf yw'r don. Mae'r pinnau S0 ac S1 yn graddio'r don i lawr, fel y gall bwrdd ei dilyn. Mae'r bwrdd yn mesur am ba hyd mae OUT yn aros yn isel: curiad byr yw ton gyflym, a thon gyflym yw lliw cryf.
