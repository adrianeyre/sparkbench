## title

Switsh Darlington NPN

## summary

Mae transistor Darlington yn dal dau drawsnewidydd mewn un cas. Defnyddia un i switsio LED o fotwm.

## complete

Mae dy switsh Darlington yn gweithio. Mae dau transistor mewn un cas yn rhoi cynnydd enfawr, felly mae cerrynt gwaelod bach yn switsio'r LED. Byddai MPSA13, TIP122 neu'r Darlington NPN plaen i gyd yn gwneud y gwaith hwn. Mae Darlington angen tua 1.4 V wrth ei waelod, ac nid yw byth yn troi'n llawn ymlaen.

## step:add-darlington

Ychwanega **transistor Darlington NPN**. Mae **MPSA13** yn ddechrau da. Bydd **TIP122** neu'r **Darlington NPN** plaen yn gwneud hefyd. Mae ei allyrrydd (E) yn mynd at y wifren ddu. Mae ei waelod (B) yn mynd wrth y gwrthydd 10 kΩ. Mae ei gasglydd (C) yn mynd wrth goes fer y LED.

## step:add-button

Ychwanega **botwm gwthio** o'r wifren goch i'r gwrthydd 10 kΩ. Gwasga **Rhedeg** a'i ddal gyda **Gwasgu a dal**. Mae'r LED yn goleuo.

## hint:needs-darlington

Llusga transistor Darlington NPN o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:emitter-not-to-minus

Mae'n rhaid i'r allyrrydd (E) rannu colofn â'r wifren ddu, fel ei fod yn ymuno â −.

## hint:base-not-to-resistor

Mae'n rhaid i'r gwaelod (B, y goes ganol) rannu colofn â'r gwrthydd 10 kΩ.

## hint:collector-not-to-led

Mae'n rhaid i'r casglydd (C) rannu colofn â choes fer y LED.

## hint:needs-button

Llusga botwm gwthio o'r drôr **Rhannau**.

## hint:led-current

Nid yw cerrynt y LED yn iawn eto.

## hint:led-off

Mae'r LED wedi'i ddiffodd. Dal y botwm gyda **Gwasgu a dal**. Gwna'n siŵr fod y botwm yn cysylltu'r wifren goch â'r gwrthydd 10 kΩ.

## deeper:gain

Mae gan Darlington gynnydd o filoedd, felly gall switsio llwyth mawr o gerrynt bach iawn. Y pris yw foltedd: dau ostyngiad gwaelod–allyrrydd, tua 1.4 V. Mae gan y TIP122 wrthyddion bach y tu mewn hefyd, felly mae angen mwy o gerrynt gwaelod arno nag MPSA13. Dyna pam mae'r Genhadaeth hon yn defnyddio 10 kΩ ac nid 1 MΩ. Gall y TIP122 gario 5 A.
