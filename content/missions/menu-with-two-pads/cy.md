## title

Dewislen gyda dau bad

## summary

Mae switsh 5 ffordd yn defnyddio Pin ar gyfer pob ffordd. Mae bysellbad AD yn rhoi pum botwm ar un Pin analog.

## complete

Enwodd y bwrdd bob botwm a wasgaist. Roedd angen pum Pin a gwifren gyffredin ar y switsh 5 ffordd. Dim ond un Pin oedd angen ar y bysellbad AD: mae pob botwm yn gwneud ei foltedd ei hun, ac mae'r bwrdd yn eu gwahaniaethu yn ôl y darlleniad.

## step:add-ad

Mae bwrdd **microreolydd** gyda LED melyn eisoes yno. Ychwanega **fysellbad AD**. Gwifra ei Bin OUT i Bin A0 y bwrdd, ei Bin **+** i'r Pin 5V, a'i Bin GND i'r wifren ddu. Gwasga **Rhedeg**, dewisa'r bysellbad a gwasga **Botwm 3**.

## step:add-nav

Ychwanega **switsh llywio 5 ffordd**. Gwifra ei Bin COM i'r wifren ddu. Gwifra ei Binnau UP, DWN, LFT, RHT a MID i binnau 2, 3, 4, 5 a 6 y bwrdd. Gwasga **Rhedeg**, dewisa'r switsh a gwthia **Gwthio i fyny**.

## hint:needs-ad

Llusga **fysellbad AD** o'r drôr **Rhannau** ar y fainc.

## hint:out-not-on-a0

Rhaid i Bin OUT y bysellbad ymuno â Phin A0 y bwrdd.

## hint:vcc-not-on-5v

Rhaid i Bin + y bysellbad ymuno â Phin 5V y bwrdd.

## hint:ad-gnd-not-to-minus

Rhaid i Bin GND y bysellbad ymuno â'r wifren ddu.

## hint:button-not-seen

Dydy'r bwrdd ddim wedi gweld “Button 3”. Gwasga **Rhedeg**, yna dewisa'r bysellbad a gwasga **Botwm 3**.

## hint:needs-nav

Llusga **switsh llywio 5 ffordd** o'r drôr **Rhannau** ar y fainc.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:com-not-to-minus

Rhaid i Bin COM y switsh ymuno â'r wifren ddu.

## hint:up-not-on-pin

Rhaid i Bin UP y switsh ymuno â phin 2 y bwrdd.

## hint:mid-not-on-pin

Rhaid i Bin MID y switsh ymuno â phin 6 y bwrdd.

## hint:up-not-seen

Dydy'r bwrdd ddim wedi gweld “Up”. Gwasga **Rhedeg**, yna dewisa'r switsh a gwthia **Gwthio i fyny**.

## deeper:ladder-of-voltages

Y tu mewn i'r bysellbad AD, mae rhes o wrthyddion rhwng y cyflenwad a'r Pin OUT. Mae pob botwm yn tapio'r rhes mewn lle gwahanol, felly mae pob un yn gwneud ei foltedd ei hun. Gall un Pin analog wahaniaethu pum botwm. Y pris yw bod dau fotwm a wasgir gyda'i gilydd yn rhoi darlleniad cymysglyd.
