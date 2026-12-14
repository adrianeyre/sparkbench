## title

Newid llwythi mawr

## summary

Mae signal bach yn gweithio relái, ac mae'r relái yn newid llwyth ar wahân.

## overview

Dim ond ychydig o gerrynt y gall pin neu fotwm ei roi. Mae lamp, modur neu wresogydd angen llawer mwy. Felly rydyn ni'n defnyddio **switsh y mae cylched arall yn ei reoli**.

Mae dwy brif ffordd.

- Does gan **transistor** ddim rhannau symudol. Mae'n gyflym ac yn fach. Ond dim ond un ffordd mae'n pasio cerrynt, ac mae ganddo ostyngiad bach mewn foltedd.
- Coil sy'n tynnu cyswllt metel yw **relái**. Mae ganddo switsh go iawn y tu mewn. Mae'n cadw'r llwyth ar wahân i'r signal. Mae'n arafach, ac mae'n clicio.

Yma mae transistor yn newid coil y relái. Yna mae cysylltiadau'r relái yn newid y goleuadau. Mae'n dangos y ddwy syniad yn gweithio gyda'i gilydd.

## components

- **Cyflenwad DC**: 5 V.
- **Botwm gwthio**: y signal bach.
- **Gwrthydd sylfaen**: 4.7 kΩ.
- **Transistor NPN**: yn newid coil y relái.
- **Relái**: mae'r coil yn tynnu cyswllt drosodd. COM yw'r cyswllt canol. Mae NC ar gau pan fydd y relái yn gorffwys. Mae NO yn cau pan fydd y coil ymlaen.
- **Deuod ôl-fflam**: ar draws y coil, i ddal y gic.
- **Dau LED**: coch ar NC a gwyrdd ar NO. Mae gan bob un wrthydd 330 Ω.

## circuit

Gwasga **Rhedeg**. Mae'r relái yn gorffwys, felly mae'r golau coch ymlaen.

Dal y botwm i lawr. Mae'r transistor yn troi ymlaen, mae'r coil yn cael cerrynt ac mae'r cyswllt yn newid. Mae'r coch yn diffodd ac mae'r gwyrdd yn goleuo.

Gollwng y botwm. Mae'r relái yn disgyn yn ôl ac mae'r coch yn dychwelyd. Efallai y gweli'r deuod yn dal y gic.

## maths

Dim ond y cerrynt sylfaen sy'n rhaid i'r botwm ei gario:

$$ I_B = (V − 0.7) / R_B $$

Mae hynny tua {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. Mae'r coil yn cymryd llawer mwy, tua 70 mA. Mae'r transistor yn llenwi'r bwlch.

Gall cysylltiadau'r relái gario hyd at 10 A. Felly mae un gwthiad bach yn newid llwyth sawl gwaith yn fwy nag y gallai'r botwm ei gario. Mae gan gylched y llwyth ei llwybr ei hun hefyd, ar wahân i'r coil.

## deeper:thyristor

Switsh sy'n cloi yw **thyristor**. Mae pwls bach yn ei droi ymlaen, ac mae'n aros ymlaen nes i'r cerrynt stopio. Caiff ei ddefnyddio ar gyfer llwythi mawr, fel pylu'r prif gyflenwad. Does gan yr efelychydd hwn ddim thyristor eto, felly mae relái neu transistor yn gwneud y gwaith yma.
