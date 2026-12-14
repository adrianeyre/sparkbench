## title

Dewis sglodyn alaw

## summary

Mae sglodyn alaw yn storio cân ac yn ei chwarae ar ei ben ei hun. Mae'r UM66 yn chwarae Jingle Bells, ac mae'r UM3481 yn chwarae Ode to Joy.

## complete

Mae dy sglodyn yn chwarae ei gân. Mae'n storio'r gân y tu mewn ac yn anfon pob nodyn i'r piezo fel signal ymlaen ac i ffwrdd cyflym. Dim ond tair coes sydd eu hangen ar y ddau sglodyn, felly maen nhw'n ffitio mewn cerdyn cerddorol. Maen nhw'n rhedeg o 3 V: byddai mwy na thua 4.5 V yn eu niweidio.

## step:add-chip

Mae'r batri'n rhoi 3 V, fel cell darn arian mewn cerdyn. Ychwanega **sglodyn alaw**. Mae'r **IC alaw (UM3481)** yn chwarae Ode to Joy. Bydd yr **IC alaw (UM66)** yn gwneud hefyd. Mae ei goes VDD yn mynd i + ac mae ei goes VSS yn mynd i −.

## step:add-piezo

Ychwanega **ddisg piezo** o goes OUT y sglodyn i'r rheilen −. Gwasga **Rhedeg** a throi'r sain ymlaen.

## hint:needs-chip

Llusga **IC alaw** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:chip-power

Mae'n rhaid i goes VDD y sglodyn fynd i'r rheilen +.

## hint:chip-ground

Mae'n rhaid i goes VSS y sglodyn fynd i'r rheilen −.

## hint:needs-piezo

Llusga **ddisg piezo** o'r drôr **Rhannau**.

## hint:piezo-not-on-out

Mae'n rhaid i goes + y piezo rannu colofn â choes OUT y sglodyn.

## hint:keep-running

Cadwa'r Gylched yn rhedeg ychydig yn hirach.

## hint:no-sound

Nid yw'r piezo yn cael signal. Gwna'n siŵr fod coesau'r sglodyn a choes + y piezo yn iawn.

## hint:stuck-on

Nid yw foltedd y piezo byth yn gostwng. Gwna'n siŵr fod ei goes − yn mynd i'r rheilen −.

## deeper:same-chip-new-tune

Mae'r ddau sglodyn yr un dyluniad gyda chân wahanol wedi'i llosgi i mewn. Mae'r UM3481 yn chwarae ychydig yn gyflymach, ar tua 180 curiad y funud. Mae pob un yn cymryd tua 0.1 mA, felly gall cell darn arian eu rhedeg am ddyddiau.
