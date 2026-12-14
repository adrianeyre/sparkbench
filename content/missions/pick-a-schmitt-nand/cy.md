## title

Dewis NAND Schmitt

## summary

Fflachiwr NAND Schmitt sy'n rhedeg dim ond tra bydd ei switsh ymlaen.

## complete

Y switsh yw galluogi'r giât. Gydag ef ymlaen, mae'r NAND yn gweithredu fel gwrthdroydd ac mae'r fflachiwr yn rhedeg. Gydag ef i ffwrdd, mae'r allbwn yn aros yn uchel ac mae'r LED yn aros yn dywyll. Mae'r 74HC132 a'r CD4093 ill dau'n gweithio fel hyn.

## step:add-chip

Mae **switsh togl** a'i wrthydd 10 kΩ yn barod. Ychwanega sglodyn **giât NAND Schmitt** ar draws y bwlch canol, wrth y switsh. Bydd y naill neu'r llall yn gwneud y tro: 74HC132 neu CD4093.

## step:add-timing

Ychwanega **wrthydd** 47 kΩ o allbwn y giât i'w hail fewnbwn. Ychwanega **gynhwysydd** 10 µF o'r mewnbwn hwnnw i'r ochr −, gyda'r goes + ar y mewnbwn. Ychwanega **LED** las a **gwrthydd** 330 Ω o'r ochr + i'r allbwn. Dewisa'r switsh a thicia **Switsh ymlaen**. Gwasga **Rhedeg**.

## hint:needs-gate

Llusga'r sglodyn NAND Schmitt o'r drôr **Rhannau** i'r bwlch canol.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:needs-resistor

Llusga'r gwrthyddion o'r drôr **Rhannau**.

## hint:needs-capacitor

Llusga gynhwysydd o'r drôr **Rhannau**.

## hint:needs-led

Llusga LED o'r drôr **Rhannau**.

## hint:keep-running

Cadwa hi'n rhedeg am ychydig eiliadau er mwyn i ti weld y fflachio.

## hint:never-on

Dydy'r LED ddim wedi dod ymlaen. Ydy'r switsh wedi'i dicio **Switsh ymlaen**, ac ydy'r LED yn wynebu'r ffordd iawn?

## hint:never-off

Mae'r LED yn aros ymlaen. Gwna'n siŵr fod y gwrthydd a'r cynhwysydd wedi'u gosod i 47 kΩ a 10 µF.

## deeper:enable

Mae giât NAND gydag un mewnbwn wedi'i ddal yn uchel yn gweithredu fel giât NOT. Gyda'r mewnbwn hwnnw'n isel, mae'r allbwn yn sownd yn uchel. Felly mae'r ail fewnbwn yn **galluogi**: mae'n gadael i'r cloc redeg, neu'n ei stopio.
