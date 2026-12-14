## title

Camu modur stepiwr gyda gêr

## summary

Mae stepiwr 28BYJ-48 bach angen mwy o gerrynt nag y mae pin bwrdd yn ei roi. Mae bwrdd gyrrwr ULN2003 yn ei gamu i ti.

## complete

Mae dy stepiwr yn troi un tro llawn, yna hanner tro yn ôl. Mae'r bwrdd yn anfon pedwar pin mewn patrwm. Mae'r gyrrwr ULN2003 yn hybu pob un, fel bod coiliau'r modur yn cael digon o gerrynt. Mae'r pedwar LED ar y gyrrwr yn goleuo yn eu tro wrth i'r modur gamu. Mae gêr y tu mewn i'r modur yn troi 2048 cam yn un tro o'r siafft.

## step:add-driver

Ychwanega fwrdd **gyrrwr ULN2003**. Mae ei binnau IN1 i IN4 yn mynd i binnau 8, 9, 10 ac 11 y bwrdd. Mae ei bin VCC wrth y wifren goch a'i bin GND wrth y wifren ddu.

## step:add-motor

Ychwanega **stepiwr 28BYJ-48**. Mae ei bedair gwifren coil yn mynd i bedwar pin allbwn y gyrrwr, glas, pinc, melyn ac oren. Mae ei wifren goch yn mynd i'r rheilen +. Gwasga **Rhedeg**: mae'r modur yn troi un tro, yna hanner tro yn ôl.

## hint:needs-driver

Llusga **yrrwr ULN2003** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:in1-not-on-pin

Mae'n rhaid i IN1 y gyrrwr rannu colofn â phin 8 y bwrdd.

## hint:in4-not-on-pin

Mae'n rhaid i IN4 y gyrrwr rannu colofn â phin 11 y bwrdd.

## hint:vcc-not-to-plus

Mae'n rhaid i VCC y gyrrwr rannu colofn â'r wifren goch.

## hint:gnd-not-to-minus

Mae'n rhaid i GND y gyrrwr rannu colofn â'r wifren ddu.

## hint:needs-motor

Llusga **stepiwr 28BYJ-48** o'r drôr **Rhannau**.

## hint:red-not-to-plus

Mae'n rhaid i wifren goch y modur ymuno â'r rheilen +.

## hint:blue-not-on-driver

Mae'n rhaid i wifren las y modur rannu colofn ag OUT4 y gyrrwr.

## hint:orange-not-on-driver

Mae'n rhaid i wifren oren y modur rannu colofn ag OUT1 y gyrrwr.

## hint:program-silent

Gwasga **Rhedeg** ac aros eiliad i'r bwrdd ddechrau ei Raglen.

## deeper:why-a-driver

Mae pob coil yn y modur hwn yn cymryd tua 100 mA. Mae pin bwrdd yn rhoi tua 20 mA, felly ni all wneud y gwaith ar ei ben ei hun. Mae'r ULN2003 yn dal saith switsh transistor Darlington. Mae pob un yn gadael i gerrynt pin bach droi cerrynt coil mawr ymlaen. Mae'r LEDau bach ar y bwrdd yn dangos pa goiliau sydd ymlaen.

## deeper:gearing

Mae'r stepiwr yn cymryd 32 cam i droi unwaith. Mae blwch gêr y tu mewn yn arafu hynny 64 gwaith. Felly mae'r siafft angen 2048 cam am un tro. Mae'n troi'n araf, ond gyda chryfder da.
