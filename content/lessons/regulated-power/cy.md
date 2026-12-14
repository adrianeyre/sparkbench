## title

Pŵer wedi'i reoli

## summary

Mae rheolydd 7805 yn troi cyflenwad garw yn 5 V cyson.

## overview

Dydy batri ddim yn rhoi foltedd cyson. Mae'n gostwng yn araf wrth iddo ddod i ben. Gall cyflenwad plygio i mewn siglo hefyd. Mae angen yr un foltedd drwy'r amser ar lawer o gylchedau.

Mae **rheolydd foltedd** yn trwsio hyn. Mae'r 7805 yn cymryd foltedd uwch i mewn ac yn rhoi 5 V cyson allan, cyn belled â bod y mewnbwn yn aros ychydig yn uwch na 5 V.

Mae pris i'w dalu. Dim ond dal yn ôl y foltedd ychwanegol mae'r rheolydd yn ei wneud. Mae'n troi'r rhan ychwanegol honno'n wres. Gelwir hyn yn **bŵer wedi'i wastraffu**. Po fwyaf yw'r bwlch rhwng y mewnbwn a'r allbwn, mwyaf i gyd o wres.

Mae angen **gollyngiad** (dropout) ar y rheolydd hefyd. Rhaid i'r mewnbwn fod ychydig yn uwch na'r allbwn, neu mae'r allbwn yn gostwng hefyd.

## components

- **Cyflenwad DC**: 9 V i ddechrau. Gallwch ei newid.
- **Cynhwysydd**: 100 µF ar y mewnbwn. Mae'n llyfnhau newidiadau sydyn.
- **Rheolydd 7805**: tri phin. Y mewnbwn, y ddaear a'r allbwn 5 V cyson.
- **Cynhwysydd bach**: 100 nF ar yr allbwn. Mae'n cadw'r allbwn yn dawel.
- **Gwrthydd**: 330 Ω, i gadw'r LED yn ddiogel.
- **LED**: gwyrdd. Dyma'r llwyth.

## circuit

Gwasga **Rhedeg**. Mae'r LED gwyrdd yn goleuo o 5 V cyson.

Dewisa'r cyflenwad a newid ei **Foltedd**. Ar 12 V mae'r LED yn edrych yr un fath yn union. Mae'r rheolydd yn ymdopi.

Nawr gostynga ef i 5 V. Mae'r LED yn pylu. Mae'r mewnbwn yn rhy isel i'r rheolydd ddal 5 V. Dyna'r gollyngiad.

## maths

Mae tua 2 V ar draws yr LED. Mae'r gweddill ar draws y gwrthydd:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Ar hyn o bryd mae {{ I(led-resistor) }} yn llifo. Mae'r rheolydd yn gollwng y foltedd ychwanegol. Mae'n gwastraffu:

$$ P = (Vin − 5) × I $$

Gyda {{ supply.voltage }} i mewn, mae hynny tua {{ (supply.voltage - 5) * I(led-resistor) : W }}. Dim ond {{ 5 * I(led-resistor) : W }} sy'n cyrraedd y llwyth.

## deeper:dropout

Mae angen tua 2 V yn fwy ar fewnbwn 7805 nag y mae'n ei roi allan. Felly mae angen o leiaf 7 V i mewn ar 7805. Dim ond ychydig ddegfedau o foltiau'n fwy sydd eu hangen ar reolydd **gollyngiad isel**. Dyna pam maen nhw'n cael eu defnyddio gyda batris: maen nhw'n dal i weithio wrth i'r batri ddod i ben, ac yn gwastraffu llai.
