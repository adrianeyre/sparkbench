## title

Anfon signalau

## summary

Mae un bwrdd yn anfon neges mewn fflachiadau o olau isgoch, ac mae un arall yn ei darllen.

## overview

Does gan declyn teledu ddim gwifren i'r teledu. Mae'n anfon ei neges mewn fflachiadau o **olau isgoch**. Ni elli di ei weld, ond gall y teledu.

Dydy'r fflachiadau ddim yn hap. Maen nhw'n gwneud patrwm o fylchau byr a hir. Cod yw e. Mae'r anfonwr yn gwneud y cod, ac mae'r derbynnydd yn ei ddarllen yn ôl. Rhaid i'r ddau gytuno ar y cod. Mae teclynnau'n aml yn defnyddio un o'r enw **NEC**.

Rhan fach yw'r derbynnydd gyda synhwyrydd a sglodyn mewn un. Mae'n anwybyddu golau cyson ac yn gwrando am y patrwm. Mae'n anfon y canlyniad glân i bin ar fwrdd.

## components

- **Batri**: 9 V, ar gyfer y ddau fwrdd.
- **Bwrdd anfon**: microreolydd gyda Rhaglen. Mae'n anfon yr allweddi 1, 2 a 3, un bob eiliad.
- **Gwrthydd**: 220 Ω, i gadw'r LED isgoch yn ddiogel.
- **LED isgoch**: yn anfon y fflachiadau.
- **Derbynnydd IR**: yn darllen y fflachiadau.
- **Bwrdd derbyn**: ail ficroreolydd. Mae ei Raglen yn darllen pob neges ac yn troi'r LED.
- **LED a gwrthydd**: melyn, gyda 330 Ω.

## circuit

Gwasga **Rhedeg** ac agor y **Monitor Serial** ar gyfer y bwrdd derbyn. Unwaith yr eiliad mae'n dangos allwedd newydd: 12, 24 a 94.

Bob tro, mae'r LED melyn yn troi. Does dim Gwifren yn cysylltu signalau'r ddau fwrdd. Mae'r neges yn croesi'r bwlch fel golau.

Dewisa bob bwrdd i ddarllen ei Raglen. Rho'r LED isgoch y ffordd anghywir a does dim yn mynd drwodd.

## maths

Mae tua 1.2 V ar draws y LED isgoch. Mae'r gwrthydd yn cymryd y gweddill o'r pin 5 V:

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Anfonir y cod ar tua 38 000 o fflachiadau yr eiliad. Dyna'r **cludydd**. Dim ond am y gyfradd honno mae'r derbynnydd yn gwrando. Felly dydy lamp na'r haul ddim yn ei dwyllo.

Mae gan neges NEC 32 did. Mae pob did yn cymryd tua 1.1 i 2.2 ms. Felly mae un neges yn para tua {{ 32 * 0.00169 : s }}.

## deeper:other-ways

Un ffordd yn unig o anfon signal yw golau. Gall dau fwrdd hefyd siarad dros wifrau. Dyma **serial**, gydag un wifren ar gyfer pob cyfeiriad. Mae radio'n ei wneud heb wifrau a heb linell welediad. Maen nhw i gyd yn gwneud yr un gwaith. Mae anfonwr yn troi neges yn batrwm, ac mae derbynnydd yn troi'r patrwm yn ôl.
