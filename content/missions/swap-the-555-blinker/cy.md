## title

Cyfnewid y fflachiwr 555

## summary

Mae pedwar sglodyn 555 gwahanol yn gwneud yr un gwaith. Defnyddiwch pa un bynnag a fynnwch i fflachio LED.

## complete

Mae eich LED yn fflachio. Mae'r amserydd yn gwefru'r cynhwysydd drwy ddau wrthydd, yna'n ei ollwng drwy un, ac mae'r allbwn yn newid bob tro. Mae'r 555, yr ICM7555, y TLC555 a'r LMC555 i gyd yn gwneud hyn. Mae angen llawer llai o gerrynt ar y rhai CMOS.

## step:add-timer

Mae dau wrthydd a chynhwysydd yn barod ar gyfer yr amserydd. Ychwanegwch **amserydd 555**. Mae **555** plaen yn lle da i ddechrau. Gall hefyd fod yn **ICM7555**, **TLC555** neu **LMC555**. Mae pin 1 yn mynd at y wifren ddu. Mae pinnau 4 ac 8 yn mynd at y wifren goch. Mae pinnau 2 a 6 yn mynd wrth ymyl coes + y cynhwysydd.

## step:add-led

O'r gwrthydd 470 Ω ar allbwn yr amserydd (pin 3) i'r wifren ddu, ychwanegwch **LED**. Mae ei goes hir yn wynebu'r gwrthydd. Pwyswch **Rhedeg** a gwyliwch ef yn fflachio am ychydig eiliadau.

## hint:needs-timer

Llusgwch amserydd 555 o'r drôr **Rhannau**.

## hint:short-circuit

Mae'r ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynnwch y Gwifren sy'n eu huno.

## hint:no-power

Dylai pin 8 rannu colofn â'r wifren goch.

## hint:no-ground

Dylai pin 1 rannu colofn â'r wifren ddu.

## hint:threshold-not-on-capacitor

Dylai pin 6 (trothwy) rannu colofn â choes + y cynhwysydd.

## hint:trigger-not-on-threshold

Dylai pin 2 (sbardun) gysylltu â phin 6 (trothwy) gyda Gwifren.

## hint:needs-led

Llusgwch LED o'r drôr **Rhannau**.

## hint:led-not-on-output

Dylai'r LED ffurfio cadwyn o allbwn yr amserydd (pin 3) i'r wifren ddu, gyda'r gwrthydd 470 Ω. Mae ei goes hir yn mynd wrth ymyl y gwrthydd.

## hint:keep-running

Cadwch ef i redeg am ychydig eiliadau fel y gallwch ei weld yn fflachio.

## hint:never-on

Ni oleuodd yr LED erioed. Gwiriwch fod ei goes hir wrth ymyl y gwrthydd.

## hint:never-off

Mae'r LED yn aros ymlaen. Gwiriwch y cynhwysydd a bod pinnau 2 a 6 wedi'u cysylltu.

## deeper:cmos-timers

Sglodyn deubegwn yw'r 555 plaen. Mae'r ICM7555, y TLC555 a'r LMC555 yn CMOS. Maen nhw'n gosod yr un amseroedd gyda'r un mathemateg:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Yma mae hynny'n 1.44 ÷ (21 000 × 0.00001), tua 6.9 fflach yr eiliad. Mae sglodion CMOS yn tynnu ceryntau bach iawn, felly gallan nhw ddefnyddio gwrthyddion enfawr a chynwysyddion bach ar gyfer amseroedd araf. Mae eu hallbwn hefyd yn codi hyd at foltedd y cyflenwad.
