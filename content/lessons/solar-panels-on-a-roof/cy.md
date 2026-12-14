## title

Paneli solar ar do

## summary

Mae panel ar y to yn bwydo gwrthdröydd, sy'n cynnau lampau tŷ. Rhaid i'r panel roi mwy o bŵer nag maen nhw'n ei ddefnyddio.

## overview

Mae paneli solar ar do yn wynebu'r haul. Mae pob un yn rhoi hyd at tua 300 W yn llygad yr haul. Mae **gwrthdröydd** yn troi eu cerrynt union yn drydan prif gyflenwad i'r tŷ.

Dydy'r gwrthdröydd ddim yn berffaith. Mae'n colli ychydig o bŵer fel gwres, ac yn defnyddio ychydig i redeg ei hun. Felly rhaid i'r paneli roi mwy nag mae'r lampau a phopeth arall yn ei ddefnyddio.

Pan fydd yr haul yn mynd y tu ôl i gwmwl, mae'r paneli'n rhoi llai. Mae tai go iawn wedi'u cysylltu â'r prif gyflenwad hefyd, sy'n llenwi'r bwlch.

## components

- **Panel solar**: 300 W yn llygad yr haul.
- **Gwrthdröydd**: tua 90 % effeithlon, ac mae'n defnyddio 10 W ei hun.
- **Dwy lamp**: lamp 100 W yn y gegin ac un 60 W yn y cyntedd.

## circuit

Pwyswch **Rhedeg**. Mae'r ddwy lamp yn tywynnu. Dewiswch y panel solar i weld ei foltedd a'i gerrynt.

Llithrwch y **Golau'r haul** i lawr yn araf. I ddechrau mae'r lampau'n aros ynghyn. Pan na all y panel roi digon o bŵer mwyach, mae ei foltedd yn disgyn ac mae'r gwrthdröydd yn diffodd.

## maths

Mae'r lampau'n defnyddio {{ kitchen.wattage + hall.wattage : W }}. Mae'r gwrthdröydd yn ychwanegu 10 W ac mae'n 90 % effeithlon, felly rhaid i'r panel roi:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Mae'r efelychydd yn mesur {{ P(panel) }} allan o'r panel.

## deeper:mppt

Mae panel yn rhoi ei bŵer mwyaf ar un foltedd, yma tua 31 V: ei bwynt pŵer mwyaf. Mae gwrthdröyddion go iawn yn symud eu foltedd mewnbwn drwy'r amser i ddod o hyd i'r pwynt hwnnw wrth i'r golau newid. Enw hynny yw MPPT, olrhain y pwynt pŵer mwyaf. Mae paneli to'n aml wedi'u cysylltu mewn llinynnau o ddeg neu fwy, felly mae'r gwrthdröydd yn gweld ychydig gannoedd o foltiau.
