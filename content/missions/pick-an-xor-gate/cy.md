## title

Dewis giât XOR

## summary

Mae unrhyw sglodyn XOR yn goleuo LED pan fydd y ddau fotwm yn wahanol.

## complete

Ystyr XOR yw “NEU neilltuol”. Mae'r LED yn goleuo pan fydd un botwm yn union wedi'i ddal. Os yw'r ddau wedi'u dal, neu'r un ohonynt, mae'n aros yn dywyll. Mae'r 74HCT86 a'r CD4070 yn gweithio fel hyn.

## step:add-chip

Mae dau **fotwm gwthio** a'u gwrthyddion 10 kΩ yn barod. Ychwanega sglodyn **giât XOR** ar draws y bwlch canol, wrth y botymau. Bydd unrhyw sglodyn XOR yn gwneud: 74HCT86 neu CD4070.

## step:add-led

Ychwanega **wrthydd** 330 Ω a **LED** gwyrdd o allbwn y sglodyn i'r ochr −. Gwasga **Rhedeg** a dal y botwm cyntaf yn unig. Mae'r LED yn goleuo.

## hint:needs-gate

Llusga'r sglodyn giât o'r drôr **Rhannau** i fwlch canol y bwrdd.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:needs-led

Llusga LED o'r drôr **Rhannau**.

## hint:led-off-when-it-should-be-on

Mae'r LED wedi'i ddiffodd. Gwna'n siŵr fod gan y sglodyn bŵer, ei fod yn eistedd lle mae'r awgrym Ysbryd yn ei ddangos, a bod y LED yn wynebu'r ffordd iawn.

## deeper:checking-bits

Mae XOR yn dweud wrthyt pryd mae dwy ychydig yn wahanol. Mae cyfrifiaduron yn ei ddefnyddio i adio darnau ac i wirio bod dau rif yn cyfateb: os yw pob allbwn XOR yn isel, mae'r rhifau yr un fath.
