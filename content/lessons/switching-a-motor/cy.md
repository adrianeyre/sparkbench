## title

Gyrru modur

## summary

Mae transistor yn switsio modur, ac mae deuod yn dal y gic pan fydd yn stopio.

## overview

Mae modur angen llawer mwy o gerrynt na LED. Ni all switsh bach na phin meicroreolydd ei gario. Felly mae **transistor** yn gwneud y gwaith trwm. Mae cerrynt bach iawn i mewn i'w waelod yn gadael i gerrynt mawr lifo drwy'r modur.

Mae modur hefyd yn goil o wifren. Pan fyddi di'n torri'r cerrynt, mae'r goil yn gwthio'n ôl. Mae'n gwneud pigyn byr, uchel o foltedd. Dyma'r **gic**. Gall dorri'r transistor.

Mae **deuod olwyn rydd** yn trwsio hyn. Mae'n eistedd ar draws y modur, y ffordd anghywir rownd. Fel arfer nid yw'n gwneud dim. Pan ddaw'r gic, mae'n rhoi llwybr diogel i'r cerrynt o gwmpas y goil.

## components

- **Pecyn batri**: 4 × cell AA, tua 6 V.
- **Switsh**: yn sefyll i mewn dros fotwm neu bin meicroreolydd. Mae'n dechrau wedi'i ddiffodd.
- **Gwrthydd gwaelod**: 2.2 kΩ. Mae'n cyfyngu cerrynt y gwaelod.
- **Transistor Darlington**: TIP120. Mae'n switsio'r modur.
- **Modur DC**: y llwyth.
- **Deuod unionydd**: y deuod olwyn rydd, ar draws y modur.

## circuit

Gwasga **Rhedeg**. Mae'r modur yn llonydd.

Dewisa'r switsh a thicia **Switsh ymlaen**. Mae'r modur yn cyflymu. Mae'n cymryd eiliad, achos mae ganddo bwysau i'w symud.

Diffodda eto. Mae'r modur yn arafu i stop. Mae'r deuod yn cymryd y gic, felly mae'r transistor yn aros yn ddiogel.

## maths

Mae'r gwrthydd gwaelod yn gosod cerrynt y gwaelod. Mae'r Darlington angen tua 1.4 V:

$$ I_B = (V − 1.4) / R_B $$

Mae hynny tua {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Mae'r transistor yn troi hwnnw'n gerrynt modur llawer mwy.

Mae modur sy'n troelli yn gwneud ei foltedd ei hun, y **foltedd cefn**. Mae'n gwthio yn erbyn y batri. Felly mae modur sy'n rhedeg yn cymryd llai o gerrynt na modur sy'n sownd. Ar hyn o bryd mae'r modur yn cymryd {{ I(motor) }}, a'i bŵer yw {{ P(motor) }}.

## deeper:speed

I newid cyflymder modur, switsia ef ymlaen ac i ffwrdd yn gyflym iawn. Dyma **PWM**. Os yw ymlaen hanner yr amser, mae'r modur yn cael tua hanner y pŵer. Mae'r deuod yn bwysicach fyth fan hyn, achos mae'r gic yn digwydd ym mhob cylchred.
